'use strict';
const A=require('../lib/auth22.js'),crypto=require('node:crypto');
const bad=(res,n,error)=>res.status(n).json({error});
const genderOf=r=>['男','女'].includes(r.gender)?r.gender:null;
const identity=r=>({gender:genderOf(r),genderChangesRemaining:r.genderChanged===true?0:1});
const profile=(user,r)=>({user,id:r.id,season:A.SEASON,save:r.save||null,rev:r.rev||0,...identity(r),unlimitedGold:user==='songxiaotian'});
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','private, no-store');res.setHeader('Vary','Cookie');
 if(!process.env.BLOB_READ_WRITE_TOKEN)return bad(res,503,'storage');
 let stage='request';
 try{
  if(req.method==='GET'){
   if(req.query?.health==='1'){stage='health';await A.health();return res.status(200).json({ready:true,storage:'revision-journal',season:A.SEASON,version:'24.0.1',checks:['game-save-create','game-save-reload','game-save-update','duplicate-retry','conflict']})}
   const s=A.session(req);if(!s)return bad(res,401,'login');stage='session-read';const v=await A.current(s.user);if(!v||v.record.id!==s.id)return bad(res,401,'login');return res.status(200).json(profile(s.user,v.record))
  }
  if(req.method!=='POST'||!A.originOK(req))return bad(res,403,'origin');
  const b=req.body;if(!b||typeof b!=='object'||JSON.stringify(b).length>320000)return bad(res,400,'input');
  if(b.op==='logout'){A.cookie(res,'');return res.status(200).json({ok:true})}
  if(b.op==='register'||b.op==='login'){
   const user=A.username(typeof b.user==='string'?b.user.trim().toLowerCase():null);if(!user||!A.password(b.password))return bad(res,400,'input');
   if(A.limited('ip:'+String(req.headers['x-real-ip']||req.headers['x-forwarded-for']||'unknown').slice(0,80))||A.limited('user:'+user))return bad(res,429,'rate');
   stage='account-read';const old=await A.read(user);
   if(b.op==='register'){
    if(old)return bad(res,409,'exists');
    const id=crypto.randomBytes(16).toString('hex'),salt=crypto.randomBytes(16).toString('hex'),hash=await A.hashPassword(b.password,salt);
    const record={id,salt,hash,season:A.SEASON,rev:0,save:null,created:Date.now()};stage='register-write';try{await A.write(user,record)}catch(e){if(await A.read(user))return bad(res,409,'exists');throw e}
    A.cookie(res,A.issue(user,id));return res.status(201).json({ok:true,...profile(user,record)})
   }
   const hash=await A.hashPassword(b.password,old?.record.salt||'00000000000000000000000000000000');
   if(!old||!A.eq(hash,old.record.hash))return bad(res,401,'credentials');
   stage='login-season';const v=await A.current(user,old);if(!v||v.record.id!==old.record.id)return bad(res,401,'credentials');A.cookie(res,A.issue(user,v.record.id));return res.status(200).json({ok:true,...profile(user,v.record)})
  }
  if(b.op==='gender'){
   const s=A.session(req);if(!s)return bad(res,401,'login');if(!['男','女'].includes(b.gender))return bad(res,400,'input');
   stage='identity-read';const v=await A.read(s.user);if(!v||v.record.id!==s.id)return bad(res,401,'login');
   const prev=genderOf(v.record);if(prev===b.gender)return res.status(200).json(identity(v.record));
   if(prev&&v.record.genderChanged===true)return bad(res,409,'gender-used');
   const next={...v.record,gender:b.gender,genderChanged:!!prev||v.record.genderChanged===true};
   stage='identity-write';try{await A.updateIdentity(s.user,next,v.etag)}catch(e){if(e.name==='BlobPreconditionFailedError')return bad(res,409,'identity-conflict');throw e}
   return res.status(200).json(identity(next));
  }
  if(b.op==='rechargeStatus'){
   const s=A.session(req);if(!s)return bad(res,401,'login');const v=await A.read(s.user);if(!v||v.record.id!==s.id)return bad(res,401,'login');
   return res.status(200).json({enabled:false,reason:'not-configured',currency:null,packages:[]});
  }
  if(b.op==='save'){
   const s=A.session(req);if(!s)return bad(res,401,'login');if(!A.validSave(b.save)||!Number.isSafeInteger(b.rev)||b.rev<0||b.rev>=Number.MAX_SAFE_INTEGER)return bad(res,400,'save');
   stage='save-read';const v=await A.current(s.user);if(!v||v.record.id!==s.id)return bad(res,401,'login');if(v.record.rev!==b.rev){if(v.record.rev===b.rev+1&&A.sameSave(v.record.save,b.save))return res.status(200).json({rev:v.record.rev});return bad(res,409,'conflict')}
   stage='save-write';try{await A.writeProgress(s.id,b.save,b.rev+1,v.etag)}catch(e){if(e.name==='BlobPreconditionFailedError')return bad(res,409,'conflict');throw e}
   return res.status(200).json({rev:b.rev+1})
  }
  return bad(res,400,'input')
 }catch(e){console.error('Account storage error',stage,e.name,String(e.cause?.code||e.code||'').replace(/[^A-Z0-9_]/gi,'').slice(0,40),({ 'Save read-back mismatch':'read-back','Invalid storage response':'invalid-response','Invalid storage record':'invalid-record','First game save probe failed':'probe-first','Second game save probe failed':'probe-second','Conflict probe failed':'probe-conflict'})[e.message]||(/rate limit|too many/i.test(e.message||'')?'rate-limit':/permission|forbidden|access denied/i.test(e.message||'')?'access-denied':/timeout|timed out/i.test(e.message||'')?'timeout':'other'));return bad(res,503,'storage')}
};
