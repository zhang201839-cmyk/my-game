'use strict';
const A=require('../lib/auth22.js');const crypto=require('node:crypto'),party21=require('./party21.js');
const TTL=20000, GRACE=300000, ROOM_TTL=3600, MAX=32, rooms=new Map();
const redisURL=process.env.UPSTASH_REDIS_REST_URL||process.env.KV_REST_API_URL;
const redisToken=process.env.UPSTASH_REDIS_REST_TOKEN||process.env.KV_REST_API_TOKEN;
const shared=!!(redisURL&&redisToken);
const demo=process.env.VERCEL_ENV!=='production'||process.env.NODE_ENV==='test';
const empty=()=>({players:{},messages:[],seq:0});
const digest=k=>crypto.createHash('sha256').update(k).digest('hex');
const text=(x,n)=>typeof x==='string'?Array.from(x.replace(/[\x00-\x1f\x7f]/g,'').trim()).slice(0,n).join(''):'';
const num=(x,min,max)=>Number.isFinite(x)?Math.round(Math.max(min,Math.min(max,x))):null;
const validRoom=x=>typeof x==='string'&&/^[A-Z0-9]{4,12}$/.test(x);
const validKey=x=>typeof x==='string'&&/^[0-9a-f]{48}$/.test(x);
const publicRooms=['dine','goods','hotel','clinic','bank','adopt','vet','market','mill','ranch','dealer','garage','fish','karaoke','office','police'];
function sceneOf(s){return s==='town'||s==='farm'||s==='busy'||/^wild:(?:[0-9]|1[0-9]|2[0-3])$/.test(s||'')||typeof s==='string'&&s.startsWith('room:')&&publicRooms.includes(s.slice(5))?s:'town'}
function bounds(s){return s==='farm'?[160,1225,105,852]:s.startsWith('wild:')?[30,1643,45,1122]:s.startsWith('room:')?[20,220,261,338]:[-1100,2660,100,490]}
const publicPlayer=p=>({id:p.id,name:p.name,x:p.x,y:p.y,back:p.back,move:p.move,party:p.party||null,scene:sceneOf(p.scene),allow:p.allow!==false,online:p.online!==false,follow:p.follow||null,pvpReady:!!p.pvpReady});
function prune(r,now){
 for(const [k,p] of Object.entries(r.players)){if(p.until+GRACE<=now)delete r.players[k];else p.online=p.until>now}
 for(const p of Object.values(r.players)){if(p.invite&&(!r.players[p.invite.from]||p.invite.until<=now))delete p.invite}
 r.messages=r.messages.filter(m=>now-m.at<300000).slice(-60);
}
function transition(r,b,now){
 prune(r,now);party21.init(r,now);const id=digest(b.key).slice(0,32);let p=r.players[id];
 const lookup=k=>typeof k==='string'&&/^[0-9a-f]{32}$/.test(k)?r.players[k]:null;
 if(b.op==='leave'){delete r.players[id];return {left:true}}
 if(!p&&b.op!=='join')return {expired:true};
 if(b.op==='join'&&!p){if(Object.values(r.players).filter(v=>v.online!==false).length>=MAX)return {error:'full'};if(Object.keys(r.players).length>=MAX*2){const old=Object.values(r.players).filter(v=>!v.online).sort((a,b)=>a.until-b.until)[0];if(old)delete r.players[old.id];else return {error:'full'}}p=r.players[id]={id,name:text(b.name,16)||'旅人',x:720,y:274,back:false,move:false,until:now+TTL,party:null,lastChat:0,lastInvite:0,lastSync:0}}
 if(p.online===false&&Object.values(r.players).filter(v=>v.online!==false).length>=MAX)return {error:'full'};p.until=now+TTL;p.online=true;
 if(b.op==='join'||b.op==='sync'){
  p.scene=sceneOf(b.scene);p.allow=b.allow!==false;p.pvpReady=b.pvpReady===true;const [x0,x1,y0,y1]=bounds(p.scene),x=num(b.x,x0,x1),y=num(b.y,y0,y1);
  if(x!==null&&y!==null){p.x=x;p.y=y;p.back=!!b.back;p.move=!!b.move}
 }
 let notice='',meet=null;if(party21.actions.includes(b.op))notice=party21.handle(r,p,b,now);
 if(b.op==='meet'){const t=lookup(b.target);if(!t||t===p||!t.online)notice='好友暂时不在线';else if(t.allow===false)notice='好友关闭了汇合';else if(sceneOf(t.scene)==='busy')notice='好友正在独立副本或私人场景';else meet=publicPlayer(t)}
 if(b.op==='chat'){
  const msg=text(b.message,120);if(b.scope==='party'&&!p.party)notice='请先加入队伍';else if(!msg)notice='消息不能为空';else if(now-p.lastChat<1500)notice='发送太快';else{p.lastChat=now;r.messages.push({seq:++r.seq,from:id,name:p.name,text:msg,at:now,party:b.scope==='party'&&p.party?p.party:null})}
 }
 if(b.op==='invite'){
  const t=lookup(b.target);if(!t||t===p||!t.online)notice='玩家已离线';else if(now-p.lastInvite<3000)notice='邀请太快';else if(t.party||t.invite)notice='对方已有队伍或邀请';else if(p.party&&Object.values(r.players).filter(v=>v.party===p.party).length>=4)notice='队伍已满';else{p.lastInvite=now;t.invite={from:id,name:p.name,until:now+30000};notice='邀请已发出'}
 }
 if(b.op==='accept'&&p.invite){const t=lookup(p.invite.from);delete p.invite;if(t&&!p.party){const party=t.party||crypto.randomBytes(8).toString('hex');if(Object.values(r.players).filter(v=>v.party===party).length>=4)notice='队伍已满';else{t.party=party;p.party=party;notice='已加入队伍'}}}
 if(b.op==='decline')delete p.invite;
 if(b.op==='leaveParty'){const a=party21.view(r,p);if(a&&!a.done)notice='请先结束组队活动再退队';else{p.party=null;p.follow=null;p.pvpReady=false;delete p.invite}}
 for(const t of Object.values(r.players))if(t.party&&Object.values(r.players).filter(v=>v.party===t.party).length<2)t.party=null;
 party21.init(r,now);return {activity:party21.view(r,p),self:publicPlayer(p),players:Object.values(r.players).filter(v=>v!==p&&v.online).map(publicPlayer),away:Object.values(r.players).filter(v=>v!==p&&!v.online&&v.party&&v.party===p.party).map(publicPlayer),meet,messages:r.messages.filter(m=>!m.party||m.party===p.party),invite:p.invite?{name:p.invite.name}:null,notice,mode:shared?'shared':'instance-demo',max:MAX};
}
async function redis(...args){
 const res=await fetch(redisURL,{method:'POST',headers:{Authorization:'Bearer '+redisToken,'Content-Type':'application/json'},body:JSON.stringify(args),signal:AbortSignal.timeout(3500)});
 const data=await res.json();if(!res.ok||data.error)throw Error('storage');return data.result;
}
const CAS="local v=redis.call('GET',KEYS[1]);if (v or '')~=ARGV[1] then return 0 end;redis.call('SET',KEYS[1],ARGV[2],'EX',ARGV[3]);return 1";
async function operate(b){
 const k='qingchuan:v21:room:'+b.room,now=Date.now();
 if(shared){for(let i=0;i<7;i++){const raw=await redis('GET',k),r=raw?JSON.parse(raw):empty(),result=transition(r,b,now);if(await redis('EVAL',CAS,1,k,raw||'',JSON.stringify(r),ROOM_TTL))return result}return {error:'busy'}}
 if(!demo)return {error:'storage_required'};
 for(const [k,v] of rooms)if(now-v.at>ROOM_TTL*1000)rooms.delete(k);
 if(!rooms.has(k)&&rooms.size>=100)return {error:'full'};
 const r=rooms.get(k)?.r||empty(),result=transition(r,b,now);rooms.set(k,{r,at:now});return result;
}
async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store');
 if(req.method==='GET')return res.status(200).json({version:21,partyActivities:true,mode:shared?'shared':demo?'instance-demo':'disabled',max:MAX});
 if(req.method!=='POST')return res.status(405).json({error:'method'});
 const session=A.session(req);if(!session||!A.originOK(req))return res.status(401).json({error:'login'});const b=req.body;if(!b||typeof b!=='object'||JSON.stringify(b).length>1600||!validRoom(b.room)||!validKey(b.key)||!['join','sync','leave','chat','invite','accept','decline','leaveParty','meet',...party21.actions].includes(b.op))return res.status(400).json({error:'input'});
 b.key=A.sha('world:'+session.id).slice(0,48);try{const result=await operate(b);return res.status(result.error==='storage_required'?503:200).json(result)}catch{return res.status(503).json({error:'storage_unavailable'})}
}
module.exports=handler;module.exports.transition=transition;module.exports.empty=empty;
