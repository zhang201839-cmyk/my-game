'use strict';
const crypto=require('node:crypto'),{promisify}=require('node:util'),scrypt=promisify(crypto.scrypt);
const SEASON='s23',COOKIE='qc_session23',DAY=86400000;
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const username=s=>typeof s==='string'&&/^[a-z0-9_]{4,24}$/.test(s)?s:null;
const password=s=>typeof s==='string'&&s.length>=10&&s.length<=100&&Buffer.byteLength(s)<=300;
const secret=()=>process.env.BLOB_READ_WRITE_TOKEN;
const sign=s=>crypto.createHmac('sha256',secret()).update('qingchuan-account-v22:'+s).digest('base64url');
function eq(a,b){const x=Buffer.from(a||''),y=Buffer.from(b||'');return x.length===y.length&&crypto.timingSafeEqual(x,y)}
function issue(user,id,now=Date.now()){const p=Buffer.from(JSON.stringify({user,id,exp:now+7*DAY,season:SEASON})).toString('base64url');return p+'.'+sign(p)}
function verify(token,now=Date.now()){try{if(!secret()||typeof token!=='string'||token.length>600)return null;const [p,s,...rest]=token.split('.');if(rest.length||!p||!s||!eq(sign(p),s))return null;const d=JSON.parse(Buffer.from(p,'base64url').toString());return d.season===SEASON&&username(d.user)&&/^[a-f0-9]{32}$/.test(d.id)&&Number.isFinite(d.exp)&&d.exp>now?d:null}catch{return null}}
function session(req){const cookie=String(req.headers?.cookie||'').split(';').map(v=>v.trim()).find(v=>v.startsWith(COOKIE+'='));return verify(cookie?.slice(COOKIE.length+1))}
function cookie(res,t){res.setHeader('Set-Cookie',COOKIE+'='+t+'; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age='+(t?7*86400:0))}
function originOK(req){const o=req.headers?.origin;if(!o)return req.headers?.['sec-fetch-site']!=='cross-site';try{return new URL(o).protocol==='https:'&&new URL(o).host===req.headers.host}catch{return false}}
async function hashPassword(p,salt){return (await scrypt(p,salt,64,{N:32768,r:8,p:1,maxmem:64*1024*1024})).toString('hex')}
function pathOf(u){return 'accounts/s22/'+sha(u)+'.json'}
// Account identity is stable across seasons. Progress has its own private object.
async function readJson(path){
 const {get}=await import('@vercel/blob');
 for(let i=0;i<3;i++){try{
  const v=await get(path,{access:'private',useCache:false,token:secret(),abortSignal:AbortSignal.timeout(5000)});
  if(v==null)return null;
  if(!v.stream||!v.blob?.etag)throw Error('Invalid storage response');
  const record=JSON.parse(await new Response(v.stream).text());
  if(!record||typeof record!=='object')throw Error('Invalid storage record');
  return {record,etag:v.blob.etag}
 }catch(e){if(i===2||e instanceof SyntaxError)throw e;await new Promise(r=>setTimeout(r,150*(i+1)))}}
}
async function writeJson(path,r,etag){
 const {put}=await import('@vercel/blob');
 return put(path,JSON.stringify(r),{access:'private',token:secret(),abortSignal:AbortSignal.timeout(10000),addRandomSuffix:false,allowOverwrite:!!etag,...(etag?{ifMatch:etag}:{}),contentType:'application/json',cacheControlMaxAge:60})
}
async function read(u){const v=await readJson(pathOf(u));if(v&&typeof v.record.id!=='string')throw Error('Invalid account record');return v}
async function write(u,r){return writeJson(pathOf(u),r)}
function resetRecord(r){if(r.season===SEASON&&(!r.save||r.save.season===SEASON))return r;return {...r,season:SEASON,save:null,rev:(Number.isSafeInteger(r.rev)?r.rev:0)+1,updated:Date.now()}}
function savePath(id){if(!/^[a-f0-9]{32}$/.test(id))throw Error('Invalid account ID');return 'saves/'+SEASON+'/'+id+'.json'}
function initialProgress(r){return r.season===SEASON&&r.save?.season===SEASON?{save:r.save,rev:Number.isSafeInteger(r.rev)?r.rev:0}:{save:null,rev:0}}
function combine(account,progress){
 const r=account.record,initial=initialProgress(r);
 if(progress){const p=progress.record;if(p.id!==r.id||p.season!==SEASON||!Number.isSafeInteger(p.rev)||p.rev<0||!validSave(p.save))throw Error('Invalid season save');return {record:{...r,season:SEASON,save:p.save,rev:p.rev},etag:progress.etag}}
 return {record:{...r,season:SEASON,...initial},etag:null}
}
async function current(u,known){const account=known||await read(u);if(!account)return null;return combine(account,await readJson(savePath(account.record.id)))}
async function writeProgress(id,save,rev,etag){
 const path=savePath(id),record={id,season:SEASON,save,rev,updated:Date.now()};
 try{return await writeJson(path,record,etag)}catch(e){
  // A concurrent initial save or a lost response is handled as a revision conflict.
  const actual=await readJson(path);
  if(actual&&actual.record.rev===rev&&JSON.stringify(actual.record.save)===JSON.stringify(save))return {etag:actual.etag};
  if(e.name==='BlobPreconditionFailedError'||(actual&&(!etag||actual.etag!==etag))){const x=Error('Save revision conflict');x.name='BlobPreconditionFailedError';throw x}
  throw e
 }
}
function validSave(s){return s&&typeof s==='object'&&s.season===SEASON&&Array.isArray(s.town)&&s.town.length>70&&s.town.length<1000&&s.town[0]===8&&s.town.every(n=>Number.isInteger(n)&&n>=0&&n<=1000000000)&&typeof s.life==='object'&&JSON.stringify(s).length<=300000}
const attempts=new Map();function limited(k,now=Date.now()){for(const [a,v] of attempts)if(v.until<now)attempts.delete(a);if(attempts.size>10000)return true;const v=attempts.get(k)||{n:0,until:now+60000};v.n++;attempts.set(k,v);return v.n>8}
// Check both initial create and conditional update on a dedicated non-player object.
let probeUntil=0,probePromise=null;
async function health(){
 if(Date.now()<probeUntil)return true;
 if(probePromise)return probePromise;
 probePromise=(async()=>{
 const path='system/health-s23-2.json';
 let v=await readJson(path);
 if(!v){try{await writeJson(path,{phase:1})}catch(e){if(!await readJson(path))throw e}v=await readJson(path)}
 if(v?.record.phase===1){try{await writeJson(path,{phase:2},v.etag)}catch(e){const next=await readJson(path);if(next?.record.phase!==2)throw e}v=await readJson(path)}
 if(v?.record.phase!==2)throw Error('Storage update probe mismatch');
 probeUntil=Date.now()+600000;return true
 })();try{return await probePromise}finally{probePromise=null}
}
module.exports={health,SEASON,sha,username,password,issue,verify,session,cookie,originOK,hashPassword,read,write,validSave,limited,eq,current,resetRecord,writeProgress,initialProgress,combine};
