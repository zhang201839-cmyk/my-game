'use strict';
const A=require('../lib/auth22.js'),crypto=require('node:crypto');
const bad=(res,n,error)=>res.status(n).json({error});
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','private, no-store');res.setHeader('Vary','Cookie');
 if(!process.env.BLOB_READ_WRITE_TOKEN)return bad(res,503,'storage');
 try{
  if(req.method==='GET'){
   if(req.query?.health==='1'){await A.read('health_probe_22');return res.status(200).json({ready:true,season:A.SEASON})}
   const s=A.session(req);if(!s)return bad(res,401,'login');const v=await A.current(s.user);if(!v||v.record.id!==s.id)return bad(res,401,'login');return res.status(200).json({user:s.user,id:s.id,season:A.SEASON,save:v.record.save||null,rev:v.record.rev||0})
  }
  if(req.method!=='POST'||!A.originOK(req))return bad(res,403,'origin');
  const b=req.body;if(!b||typeof b!=='object'||JSON.stringify(b).length>320000)return bad(res,400,'input');
  if(b.op==='logout'){A.cookie(res,'');return res.status(200).json({ok:true})}
  if(b.op==='register'||b.op==='login'){
   const user=A.username(typeof b.user==='string'?b.user.trim().toLowerCase():null);if(!user||!A.password(b.password))return bad(res,400,'input');
   if(A.limited('ip:'+String(req.headers['x-real-ip']||req.headers['x-forwarded-for']||'unknown').slice(0,80))||A.limited('user:'+user))return bad(res,429,'rate');
   const old=await A.read(user);
   if(b.op==='register'){
    if(old)return bad(res,409,'exists');
    const id=crypto.randomBytes(16).toString('hex'),salt=crypto.randomBytes(16).toString('hex'),hash=await A.hashPassword(b.password,salt);
    try{await A.write(user,{id,salt,hash,season:A.SEASON,rev:0,save:null,created:Date.now()})}catch(e){if(await A.read(user))return bad(res,409,'exists');throw e}
    A.cookie(res,A.issue(user,id));return res.status(201).json({ok:true})
   }
   const hash=await A.hashPassword(b.password,old?.record.salt||'00000000000000000000000000000000');
   if(!old||!A.eq(hash,old.record.hash))return bad(res,401,'credentials');
   A.cookie(res,A.issue(user,old.record.id));return res.status(200).json({ok:true})
  }
  if(b.op==='save'){
   const s=A.session(req);if(!s)return bad(res,401,'login');if(!A.validSave(b.save)||!Number.isInteger(b.rev))return bad(res,400,'save');
   const v=await A.current(s.user);if(!v||v.record.id!==s.id)return bad(res,401,'login');if(v.record.rev!==b.rev)return bad(res,409,'conflict');
   try{await A.write(s.user,{...v.record,save:b.save,rev:b.rev+1,updated:Date.now()},v.etag)}catch(e){if(e.name==='BlobPreconditionFailedError')return bad(res,409,'conflict');throw e}
   return res.status(200).json({rev:b.rev+1})
  }
  return bad(res,400,'input')
 }catch(e){console.error('Account storage error',e.name);return bad(res,503,'storage')}
};
