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
async function updateIdentity(u,r,etag){if(!etag)throw Error('Missing identity revision');return writeJson(pathOf(u),r,etag)}
function resetRecord(r){if(r.season===SEASON&&(!r.save||r.save.season===SEASON))return r;return {...r,season:SEASON,save:null,rev:(Number.isSafeInteger(r.rev)?r.rev:0)+1,updated:Date.now()}}
function savePath(id){if(!/^[a-f0-9]{32}$/.test(id))throw Error('Invalid account ID');return 'saves/'+SEASON+'/'+id+'.json'}
function initialProgress(r){return r.season===SEASON&&r.save?.season===SEASON?{save:r.save,rev:Number.isSafeInteger(r.rev)?r.rev:0}:{save:null,rev:0}}
function combine(account,progress){
 const r=account.record,initial=initialProgress(r);
 if(progress){const p=progress.record;if(p.id!==r.id||p.season!==SEASON||!Number.isSafeInteger(p.rev)||p.rev<0||!validSave(p.save))throw Error('Invalid season save');return {record:{...r,season:SEASON,save:p.save,rev:p.rev},etag:progress.etag}}
 return {record:{...r,season:SEASON,...initial},etag:null}
}
// Immutable revision objects avoid overwriting a cached object and never discard the prior save.
function journalPrefix(id){savePath(id);return 'saves/s23-journal/'+id+'/'}
function journalPath(id,rev){if(!Number.isSafeInteger(rev)||rev<1)throw Error('Invalid revision');return journalPrefix(id)+String(rev).padStart(16,'0')+'.json'}
function sameSave(a,b){return JSON.stringify(a)===JSON.stringify(b)}
function conflictError(){const e=Error('Save revision conflict');e.name='BlobPreconditionFailedError';return e}
async function latestJournal(id){
 const {list}=await import('@vercel/blob'),prefix=journalPrefix(id);
 let cursor,latest=null;
 do{
  const page=await list({prefix,limit:1000,token:secret(),...(cursor?{cursor}:{})});
  for(const b of page.blobs){const name=b.pathname.slice(prefix.length);if(/^\d{16}\.json$/.test(name)&&(!latest||b.pathname>latest))latest=b.pathname}
  cursor=page.hasMore?page.cursor:undefined;
 }while(cursor);
 return latest?readJson(latest):null
}
async function current(u,known){
 const account=known||await read(u);if(!account)return null;
 const id=account.record.id,legacy=await readJson(savePath(id)),journal=await latestJournal(id);
 const progress=journal&&(!legacy||journal.record.rev>=legacy.record.rev)?journal:legacy;
 return combine(account,progress)
}
async function writeProgress(id,save,rev,etag){
 const path=journalPath(id,rev),record={id,season:SEASON,save,rev,updated:Date.now()};
 const existing=await readJson(path);
 if(existing){if(existing.record.id===id&&existing.record.rev===rev&&sameSave(existing.record.save,save))return {etag:existing.etag};throw conflictError()}
 for(let i=0;i<3;i++){
  try{
   const {put}=await import('@vercel/blob');
   await put(path,Buffer.from(JSON.stringify(record),'utf8'),{access:'private',token:secret(),addRandomSuffix:false,allowOverwrite:false,contentType:'application/json'});
   const check=await readJson(path);if(!check||check.record.id!==id||check.record.rev!==rev||!sameSave(check.record.save,save))throw Error('Save read-back mismatch');
   return {etag:check.etag}
  }catch(e){
   const actual=await readJson(path);
   if(actual){if(actual.record.id===id&&actual.record.rev===rev&&sameSave(actual.record.save,save))return {etag:actual.etag};throw conflictError()}
   if(e.name==='BlobPreconditionFailedError')throw conflictError();
   if(i===2)throw e;await new Promise(r=>setTimeout(r,350*(i+1)))
  }
 }
}
function validSave(s){return s&&typeof s==='object'&&s.season===SEASON&&Array.isArray(s.town)&&s.town.length>70&&s.town.length<1000&&s.town[0]===8&&s.town.every(n=>Number.isInteger(n)&&n>=0&&n<=1000000000)&&typeof s.life==='object'&&JSON.stringify(s).length<=300000}
const attempts=new Map();function limited(k,now=Date.now()){for(const [a,v] of attempts)if(v.until<now)attempts.delete(a);if(attempts.size>10000)return true;const v=attempts.get(k)||{n:0,until:now+60000};v.n++;attempts.set(k,v);return v.n>8}
// Exercise the exact game-save journal implementation using a random isolated synthetic account.
let probeUntil=0,probePromise=null;
async function health(){
 if(Date.now()<probeUntil)return true;if(probePromise)return probePromise;
 probePromise=(async()=>{
 const id=crypto.randomBytes(16).toString('hex'),account={record:{id,season:SEASON,rev:0,save:null}};
 const first={season:SEASON,town:[8,...Array(99).fill(0)],name:'probe',life:{health:100},cloudAux:{quota:'{}'},world17:{nodes:Array.from({length:1800},(_,i)=>({id:i,hp:3,at:0}))}};
 const second={...first,town:first.town.map((n,i)=>i===1?680:n)};
 if(!validSave(first)||!validSave(second))throw Error('Probe save invalid');
 await writeProgress(id,first,1,null);
 let loaded=await current('system-probe',account);if(loaded.record.rev!==1||!sameSave(loaded.record.save,first))throw Error('First game save probe failed');
 await writeProgress(id,second,2,loaded.etag);
 loaded=await current('system-probe',account);if(loaded.record.rev!==2||!sameSave(loaded.record.save,second))throw Error('Second game save probe failed');
 await writeProgress(id,second,2,loaded.etag);
 let rejected=false;try{await writeProgress(id,first,2,loaded.etag)}catch(e){rejected=e.name==='BlobPreconditionFailedError'}if(!rejected)throw Error('Conflict probe failed');
 // Only synthetic probe paths are removed; player records are never deleted here.
 const {del}=await import('@vercel/blob');try{await del([journalPath(id,1),journalPath(id,2)],{token:secret()})}catch{}
 probeUntil=Date.now()+600000;return true
 })();try{return await probePromise}finally{probePromise=null}
}
module.exports={health,SEASON,sha,username,password,issue,verify,session,cookie,originOK,hashPassword,read,write,updateIdentity,validSave,limited,eq,current,resetRecord,writeProgress,initialProgress,combine,sameSave,journalPath};
