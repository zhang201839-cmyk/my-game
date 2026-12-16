'use strict';
const A=require('../lib/auth22.js');
const PATH='social/v28/friends.json',LIMIT=100;
const empty=()=>({edges:{},requests:{}});
const worldId=id=>A.sha(A.sha('world:'+id).slice(0,48)).slice(0,32);
const pair=(a,b)=>[a,b].sort().join(':');
const count=(obj,id)=>Object.values(obj).filter(x=>x.a.id===id||x.b.id===id).length;
const other=(x,id)=>x.a.id===id?x.b:x.a;
function view(r,me){
 return {friends:Object.values(r.edges).filter(x=>x.a.id===me.id||x.b.id===me.id).map(x=>other(x,me.id)),
 incoming:Object.values(r.requests).filter(x=>x.b.id===me.id).map(x=>x.a),
 outgoing:Object.values(r.requests).filter(x=>x.a.id===me.id).map(x=>x.b)};
}
function transition(r,me,op,target){
 const key=pair(me.id,target.id),req=r.requests[key],edge=r.edges[key];
 if(me.id===target.id)return {error:'self'};
 if(op==='request'){
  if(edge)return {error:'already'};
  if(req)return {error:req.a.id===me.id?'pending':'incoming'};
  if(count(r.requests,me.id)>=LIMIT||count(r.requests,target.id)>=LIMIT||count(r.edges,me.id)>=LIMIT||count(r.edges,target.id)>=LIMIT)return {error:'limit'};
  r.requests[key]={a:me,b:target};
 }else if(op==='accept'){
  if(!req||req.b.id!==me.id)return {error:'missing'};
  if(count(r.edges,me.id)>=LIMIT||count(r.edges,target.id)>=LIMIT)return {error:'limit'};
  r.edges[key]=req;delete r.requests[key];
 }else if(op==='decline'){
  if(!req||req.b.id!==me.id)return {error:'missing'};delete r.requests[key];
 }else if(op==='cancel'){
  if(!req||req.a.id!==me.id)return {error:'missing'};delete r.requests[key];
 }else if(op==='remove'){
  if(!edge)return {error:'missing'};delete r.edges[key];
 }else return {error:'input'};
 return view(r,me);
}
async function read(){
 const {get}=await import('@vercel/blob');
 const v=await get(PATH,{access:'private',useCache:false,abortSignal:AbortSignal.timeout(4000)});
 return {v,r:v?JSON.parse(await new Response(v.stream).text()):empty()};
}
async function lookup(user){const v=await A.read(user);return v?{id:worldId(v.record.id),user}:null}
async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store');res.setHeader('Vary','Cookie');
 if(req.method!=='POST')return res.status(405).json({error:'method'});
 const s=A.session(req);if(!s||!A.originOK(req))return res.status(401).json({error:'login'});
 const b=req.body;if(!b||typeof b!=='object'||JSON.stringify(b).length>512||!['list','search','request','accept','decline','cancel','remove'].includes(b.op))return res.status(400).json({error:'input'});
 if(b.op!=='list'&&A.limited('social:'+s.id))return res.status(429).json({error:'rate'});
 if(!process.env.BLOB_READ_WRITE_TOKEN)return res.status(503).json({error:'storage'});
 const me={id:worldId(s.id),user:s.user};
 try{
  if(b.op==='list')return res.status(200).json(view((await read()).r,me));
  const user=A.username(typeof b.user==='string'?b.user.trim().toLowerCase():null);if(!user)return res.status(400).json({error:'input'});
  if(user===me.user)return res.status(400).json({error:'self'});
  const target=await lookup(user);if(!target)return res.status(404).json({error:'not_found'});
  if(b.op==='search')return res.status(200).json({target,...view((await read()).r,me)});
  const {put}=await import('@vercel/blob');
  for(let i=0;i<6;i++){
   const {v,r}=await read(),result=transition(r,me,b.op,target);
   if(result.error)return res.status(409).json(result);
   const body=JSON.stringify(r);if(body.length>4000000)return res.status(503).json({error:'capacity'});
   try{await put(PATH,body,{access:'private',addRandomSuffix:false,allowOverwrite:!!v,...(v?{ifMatch:v.blob.etag}:{}),contentType:'application/json',cacheControlMaxAge:60,abortSignal:AbortSignal.timeout(4000)});return res.status(200).json(result)}
   catch(e){if(v&&e.name!=='BlobPreconditionFailedError'||i===5)throw e;await new Promise(r=>setTimeout(r,50*(i+1)))}
  }
 }catch(e){console.error('Social storage',e.name);return res.status(503).json({error:'storage'})}
}
module.exports=handler;module.exports.transition=transition;module.exports.empty=empty;module.exports.worldId=worldId;
