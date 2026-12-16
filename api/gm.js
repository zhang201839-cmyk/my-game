'use strict';
const A=require('../lib/auth22.js');
const MAX_XP=105000;
const fail=(res,n,error)=>res.status(n).json({error});
const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
function allowed(id){
 return /^[a-f0-9]{32}$/.test(id||'')&&String(process.env.GM_ADMIN_ACCOUNT_IDS||'').split(',').map(s=>s.trim()).includes(id);
}
function level(xp){let l=1;while(l<100&&xp>=50*(l+1)+10*(l+1)*(l+1))l++;return l}
function xpOf(save){
 if(!A.validSave(save)||!object(save.life)||save.life.adventure!=null&&!object(save.life.adventure))return null;
 const xp=save.life.adventure?.xp??0;
 return Number.isSafeInteger(xp)&&xp>=0&&xp<=MAX_XP?xp:null;
}
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','private, no-store');res.setHeader('Vary','Cookie');res.setHeader('X-Content-Type-Options','nosniff');
 try{
  const session=A.session(req);
  if(!session)return fail(res,401,'login');
  if(!allowed(session.id))return fail(res,403,'admin-required');
  const admin=await A.read(session.user);
  if(!admin||admin.record.id!==session.id)return fail(res,403,'admin-required');
  if(req.method==='GET')return res.status(200).json({ok:true,admin:session.user});
  if(req.method!=='POST'||typeof req.headers?.origin!=='string'||!A.originOK(req))return fail(res,403,'origin');
  const b=req.body;
  if(!object(b)||!['inspect','maxLevel'].includes(b.op)||JSON.stringify(b).length>2000)return fail(res,400,'input');
  const user=A.username(typeof b.user==='string'?b.user.trim().toLowerCase():null);
  if(!user)return fail(res,400,'input');
  if(A.limited('gm:'+session.id))return fail(res,429,'rate');
  if(b.op==='maxLevel'){
   if(!A.password(b.password)||!A.eq(await A.hashPassword(b.password,admin.record.salt),admin.record.hash))return fail(res,401,'admin-password');
   if(!Number.isSafeInteger(b.rev)||b.rev<0||b.rev>=Number.MAX_SAFE_INTEGER||b.confirm!==user)return fail(res,400,'confirmation');
  }
  const v=await A.current(user);
  if(!v)return fail(res,404,'player-not-found');
  const xp=xpOf(v.record.save);
  if(xp===null)return fail(res,409,'no-valid-save');
  if(b.op==='inspect')return res.status(200).json({user,xp,level:level(xp),rev:v.record.rev,maxLevel:100,maxXp:MAX_XP});
  if(v.record.rev!==b.rev)return fail(res,409,'revision-conflict');
  if(xp===MAX_XP)return res.status(200).json({user,xp,level:100,rev:v.record.rev,unchanged:true});
  if(v.record.save.life.adventure?.run||v.record.save.life.adventure?.arena)return fail(res,409,'active-battle');
  const next=structuredClone(v.record.save);
  next.life.adventure={...(next.life.adventure||{}),xp:MAX_XP};
  if(!A.validSave(next))return fail(res,409,'invalid-update');
  const audit={action:'maxLevel',actorId:session.id,actor:session.user,target:user,oldXp:xp,newXp:MAX_XP,at:Date.now(),previousRev:v.record.rev};
  try{await A.writeProgress(v.record.id,next,v.record.rev+1,v.etag,audit)}catch(e){if(e.name==='BlobPreconditionFailedError')return fail(res,409,'revision-conflict');throw e}
  const check=await A.current(user);
  if(!check||check.record.rev!==v.record.rev+1||!A.sameSave(check.record.save,next))return fail(res,409,'verify-again');
  console.info('GM maxLevel verified',JSON.stringify({...audit,revision:check.record.rev}));
  return res.status(200).json({user,xp:MAX_XP,level:100,rev:check.record.rev,verified:true});
 }catch(e){console.error('GM request failed',e.name);return fail(res,503,'storage')}
};
