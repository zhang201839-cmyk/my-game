'use strict';
// A temporary encounter room per warm instance. Never accepts a client-provided
// outcome, price or opponent build. Saves remain on each player's device.
const crypto=require('node:crypto');
const Q=require('../src/combat.js');
const room=new Map(),TTL=14000,retention=120000;
const integer=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
function fighter(v){
 if(!v||!integer(v.xp,Q.xpAt(100))||!integer(v.kills,Number.MAX_SAFE_INTEGER)||!integer(v.pet,500)||!integer(v.spell,160))return;
 if(!Array.isArray(v.gear)||v.gear.length!==7||!v.gear.every(row=>Array.isArray(row)&&row.length===4&&row.every(n=>integer(n,Number.MAX_SAFE_INTEGER))))return;
 if(!Array.isArray(v.traits)||v.traits.length>Q.points(v)||!v.traits.every(i=>integer(i,Q.talents.length-1)))return;
 if(!Array.isArray(v.slots)||v.slots.length!==4||!v.slots.every((i,j)=>i===-1||integer(i,Q.skills.length-1)&&v.slots.indexOf(i)===j))return;
 const {xp,kills,traits,gear,slots,pet,spell}=v;
 const a={xp,kills,traits,gear,slots};a.b=Q.stats(a,pet,spell);
 return a
}
function transfer(w,l) {
 const xp=Math.min(Q.xpRisk(l.fighter.xp),Q.xpAt(100)-w.fighter.xp);
 const item=Q.lootOptions(l.fighter)[0];
 return w.wantXP&&xp?{xp}:item||(xp?{xp}:null)
}
function summary(p){return {id:p.id,lv:Q.level(p.fighter.xp),hp:p.fighter.b.hp,atk:p.fighter.b.attack}}
module.exports=function frontier(req,res){
 res.setHeader('Cache-Control','private, no-store');
 const send=(data,status=200)=>res.status(status).json(data);
 if(req.method==='GET')return send({online:true,version:10});
 if(req.method!=='POST'||!String(req.headers['content-type']).startsWith('application/json'))return send({error:'method'},405);
 const body=req.body;
 if(!body||typeof body!=='object'||JSON.stringify(body).length>2600)return send({error:'input'},400);
 const {op,key,against}=body,now=Date.now();
 if(typeof key!=='string'||!/^[0-9a-f]{48}$/.test(key))return send({error:'key'},400);
 for(const [k,p] of room)if(p.expires<now)room.delete(k);
 let me=room.get(key);
 if(me?.result)return send({result:me.result});
 if(op==='leave'){room.delete(key);return send({left:true})}
 if(op==='join'&&!me){
  const a=fighter(body.profile);if(!a)return send({error:'profile'},400);
  if(room.size>=500)return send({error:'full'},503);
  me={id:crypto.randomBytes(8).toString('hex'),fighter:a,wantXP:body.preference===1,expires:now+TTL};
  room.set(key,me);
 }
 if(!me)return send({expired:true});
 const near=p=>p!==me&&!p.result&&Math.abs(Q.level(me.fighter.xp)-Q.level(p.fighter.xp))<=3;
 if(op==='attack'){
  const other=Array.from(room.values()).find(p=>p.id===against&&near(p));
  if(other){
   const pair=[me,other],{winner,trace}=Q.match(me.fighter,other.fighter,crypto.randomInt(2));
   const loot=winner<0?null:transfer(pair[winner],pair[1-winner]);
   const match=crypto.randomUUID();
   pair.forEach((p,i)=>{
    p.expires=now+retention;
    p.result={match,opponent:pair[1-i].id,side:i,won:winner<0?null:i===winner,loot,trace}
   });
   return send({result:me.result})
  }
 }
 me.expires=now+TTL;
 return send({self:summary(me),nearby:Array.from(room.values()).filter(near).slice(0,12).map(summary),miss:op==='attack'})
};
