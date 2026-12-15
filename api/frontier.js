'use strict';
const crypto=require('node:crypto'),Q=require('../src/combat.js');
const room=new Map(),TTL=14000,retention=120000,turnMs=30000;
const integer=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
function fighter(v){if(!v||!integer(v.xp,Q.xpAt(100))||!integer(v.kills,Number.MAX_SAFE_INTEGER)||!Array.isArray(v.gear)||v.gear.length!==7||!v.gear.every(row=>Array.isArray(row)&&row.length===4&&row.every(n=>integer(n,Number.MAX_SAFE_INTEGER)))||!Array.isArray(v.traits)||v.traits.length>Q.points(v)||!v.traits.every(i=>integer(i,Q.talents.length-1))||!Array.isArray(v.slots)||v.slots.length!==4||!v.slots.every((i,j)=>i===-1||integer(i,Q.skills.length-1)&&v.slots.indexOf(i)===j))return;
 const {xp,kills,traits,gear,slots}=v,a={xp,kills,traits,gear,slots};a.b=Q.stats(a);a.pets=(Array.isArray(v.pets)?v.pets:[]).filter((i,j,arr)=>integer(i,9)&&arr.indexOf(i)===j).slice(0,9);return a}
function transfer(w,l){const xp=Math.min(Q.xpRisk(l.fighter.xp),Q.xpAt(100)-w.fighter.xp),item=Q.lootOptions(l.fighter)[0];return w.wantXP&&xp?{xp}:item||(xp?{xp}:null)}
function summary(p){return {id:p.id,lv:Q.level(p.fighter.xp),hp:p.fighter.b.hp,atk:p.fighter.b.attack}}
function finish(m,w,now){if(m.done)return;m.done=true;const loot=w<0?null:transfer(m.pair[w],m.pair[1-w]);m.pair.forEach((p,i)=>{p.expires=now+retention;p.result={match:m.id,opponent:m.pair[1-i].id,side:i,won:w<0?null:i===w,loot,trace:m.team.trace,team:m.team};delete p.battle})}
function advance(m,now){if(m.done)return;if(m.orders.every(Boolean)||now>=m.deadline){Q.teamRound(m.team,m.orders.map((q,i)=>q||Q.teamDefault(m.team,i)));if(m.team.winner!==null)finish(m,m.team.winner,now);else{m.orders=[null,null];m.deadline=now+turnMs}}}
function orders(v,team,side){if(!Array.isArray(v)||v.length!==team.sides[side].length)return null;return v.map(q=>({action:['attack','skill','guard'].includes(q?.action)?q.action:'attack',slot:integer(q?.slot,3)?q.slot:-1,target:integer(q?.target,9)?q.target:0}))}
module.exports=function frontier(req,res){
 res.setHeader('Cache-Control','private, no-store');const send=(d,status=200)=>res.status(status).json(d);
 if(req.method==='GET')return send({online:true,version:104});if(req.method!=='POST'||!String(req.headers['content-type']).startsWith('application/json'))return send({error:'method'},405);
 const body=req.body;if(!body||typeof body!=='object'||JSON.stringify(body).length>6500)return send({error:'input'},400);
 const {op,key,against}=body,now=Date.now();if(typeof key!=='string'||!/^[0-9a-f]{48}$/.test(key))return send({error:'key'},400);
 for(const [k,p] of room)if(p.expires<now){if(p.battle&&!p.battle.done)finish(p.battle,1-p.battle.pair.indexOf(p),now);room.delete(k)}
 let me=room.get(key);if(me?.result)return send({result:me.result});
 if(op==='join'&&!me){const a=fighter(body.profile);if(!a)return send({error:'profile'},400);if(room.size>=500)return send({error:'full'},503);me={id:crypto.randomBytes(8).toString('hex'),fighter:a,wantXP:body.preference===1,expires:now+TTL};room.set(key,me)}
 if(!me)return send({expired:true});
 if(me.battle){const m=me.battle,side=m.pair.indexOf(me);me.expires=now+retention;advance(m,now);if(me.result)return send({result:me.result});if(op==='leave'){finish(m,1-side,now);return send({result:me.result})}if(op==='turn'&&body.round===m.team.round&&!m.orders[side]){const o=orders(body.orders,m.team,side);if(o)m.orders[side]=o;advance(m,now)}if(me.result)return send({result:me.result});return send({battle:{match:m.id,side,team:m.team,submitted:!!m.orders[side],deadline:m.deadline}})}
 if(op==='leave'){room.delete(key);return send({left:true})}
 const near=p=>p!==me&&!p.result&&!p.battle&&Math.abs(Q.level(me.fighter.xp)-Q.level(p.fighter.xp))<=3;
 if(op==='attack'){const other=Array.from(room.values()).find(p=>p.id===against&&near(p));if(other){const pair=[me,other],m={id:crypto.randomUUID(),pair,team:Q.teamCreate(me.fighter,other.fighter,me.fighter.pets,other.fighter.pets,['旅人 '+me.id.slice(0,5),'旅人 '+other.id.slice(0,5)]),orders:[null,null],deadline:now+turnMs};pair.forEach(p=>{p.battle=m;p.expires=now+retention});return send({battle:{match:m.id,side:0,team:m.team,submitted:false,deadline:m.deadline}})}}
 me.expires=now+TTL;return send({self:summary(me),nearby:Array.from(room.values()).filter(near).slice(0,12).map(summary),miss:op==='attack'})
};
