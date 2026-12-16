'use strict';
const A=require('../lib/auth22.js');const crypto=require('node:crypto'),Q=require('../src/combat.js');
const url=process.env.UPSTASH_REDIS_REST_URL||process.env.KV_REST_API_URL,token=process.env.UPSTASH_REDIS_REST_TOKEN||process.env.KV_REST_API_TOKEN,shared=!!(url&&token),demo=process.env.VERCEL_ENV!=='production'||process.env.NODE_ENV==='test';
const empty=()=>({players:{},matches:{}});let local=empty();
const hash=k=>crypto.createHash('sha256').update(k).digest('hex').slice(0,32);
const profile=slots=>({xp:Q.xpAt(20),kills:0,gear:Array.from({length:7},()=>[1,0,0,0]),traits:[],slots:Array.isArray(slots)&&slots.length===4&&slots.every((n,i)=>Number.isInteger(n)&&n>=-1&&n<Q.skills.length&&(n===-1||slots.indexOf(n)===i))?slots:[0,1,3,4]});
const card=(id,p)=>({id,lv:20,hp:Q.stats(p.fighter).hp,atk:Q.stats(p.fighter).attack});
function settle(m,w,now,reason='battle'){if(m.team.winner===null)m.team.winner=w;m.done=true;m.reason=reason;m.until=now+600000}
function advance(m,now){if(m.done)return;if(now>=m.deadline){const [a,b]=m.orders.map(Boolean);settle(m,a===b?-1:a?0:1,now,'timeout');return}if(m.orders.every(Boolean)){Q.teamRound(m.team,m.orders);if(m.team.winner!==null)settle(m,m.team.winner,now);else{m.orders=[null,null];m.deadline=now+30000}}}
function transition(r,b,now){
 const id=hash(b.key);for(const [k,m] of Object.entries(r.matches)){if(m.until<now){delete r.matches[k];for(const p of m.ids)delete r.players[p]}}
 for(const [k,p] of Object.entries(r.players))if(p.until<now&&!p.match)delete r.players[k];
 let p=r.players[id];if(!p&&b.op==='join'){if(Object.keys(r.players).length>=64)return {error:'full'};p=r.players[id]={fighter:profile(b.profile?.slots),until:now+20000,match:null,queued:true}}
 if(!p)return {expired:true};
 if(!p.match&&b.op==='leave'){delete r.players[id];return {left:true}}
 p.until=now+20000;
 if(!p.match&&b.op==='join')p.queued=true;
 if(!p.match&&['join','poll','attack'].includes(b.op)){
  const other=Object.keys(r.players).find(k=>k!==id&&r.players[k].queued&&!r.players[k].match&&r.players[k].until>=now&&(b.op!=='attack'||k===b.against));
  if(other){const mid=crypto.randomUUID(),q=r.players[other],a=p.fighter,c=q.fighter;a.b=Q.stats(a);c.b=Q.stats(c);
   const m={id:mid,ids:[id,other],team:Q.teamCreate(a,c,[0,8],[0,8],['旅人 '+id.slice(0,5),'旅人 '+other.slice(0,5)]),orders:[null,null],deadline:now+30000,until:now+600000,done:false};r.matches[mid]=m;p.match=q.match=mid;p.queued=q.queued=false}
 }
 if(p.match){const m=r.matches[p.match];if(!m)return {expired:true};const side=m.ids.indexOf(id);
  if(!m.done){m.until=now+600000;const opponent=r.players[m.ids[1-side]];if(!opponent||now-opponent.until>90000)settle(m,side,now,'disconnect');
   else if(b.op==='leave')settle(m,1-side,now,'forfeit');
   else {if(now>=m.deadline)advance(m,now);if(!m.done&&b.op==='turn'&&b.round===m.team.round&&!m.orders[side]&&Array.isArray(b.orders)&&b.orders.length===m.team.sides[side].length)m.orders[side]=b.orders.map(o=>({action:['attack','guard','skill'].includes(o?.action)?o.action:'attack',slot:Number.isInteger(o?.slot)&&o.slot>=0&&o.slot<4?o.slot:-1,target:Number.isInteger(o?.target)&&o.target>=0&&o.target<m.team.sides[1-side].length?o.target:0}));advance(m,now)}
  }
  if(m.done)return {result:{match:m.id,side,won:m.team.winner===-1?null:m.team.winner===side,loot:null,practice:true,humanOnly:true,reason:m.reason,trace:m.team.trace,team:m.team}};
  return {battle:{match:m.id,side,humanOnly:true,team:m.team,submitted:!!m.orders[side],deadline:m.deadline},mode:shared?'shared':'instance-demo'}
 }
 return {waiting:true,humanOnly:true,self:card(id,p),nearby:Object.entries(r.players).filter(([k,v])=>k!==id&&!v.match&&v.queued).map(([k,v])=>card(k,v)),mode:shared?'shared':'instance-demo'}
}
async function redis(...args){const r=await fetch(url,{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(args),signal:AbortSignal.timeout(3500)});const d=await r.json();if(!r.ok||d.error)throw Error('storage');return d.result}
const CAS="local v=redis.call('GET',KEYS[1]);if (v or '')~=ARGV[1] then return 0 end;redis.call('SET',KEYS[1],ARGV[2],'EX',ARGV[3]);return 1";
async function run(b){if(!shared){if(!demo)return {error:'storage_required'};return transition(local,b,Date.now())}const k='qingchuan:v20:human-practice';for(let i=0;i<8;i++){const raw=await redis('GET',k),r=raw?JSON.parse(raw):empty(),out=transition(r,b,Date.now());if(await redis('EVAL',CAS,1,k,raw||'',JSON.stringify(r),1800))return out}return {error:'busy'}}
module.exports=async function(req,res){res.setHeader('Cache-Control','private, no-store');if(req.method==='GET')return res.status(200).json({online:shared||demo,version:200,humanOnly:true,botFallback:false,mode:shared?'shared':demo?'instance-demo':'disabled',practice:true});const session=A.session(req);if(!session||!A.originOK(req))return res.status(401).json({error:'login'});const b=req.body;if(req.method!=='POST'||!b||typeof b!=='object'||JSON.stringify(b).length>6500||!/^[0-9a-f]{48}$/.test(b.key||'')||!['join','poll','attack','turn','leave'].includes(b.op))return res.status(400).json({error:'input'});b.key=A.sha('arena:'+session.id).slice(0,48);try{const out=await run(b);return res.status(out.error?503:200).json(out)}catch{return res.status(503).json({error:'storage_unavailable'})}};
module.exports.transition=transition;module.exports.empty=empty;
