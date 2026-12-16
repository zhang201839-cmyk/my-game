'use strict';
const crypto=require('node:crypto'),Q=require('../src/combat.js');
const uid=()=>crypto.randomBytes(12).toString('hex');
const members=(r,p)=>Object.values(r.players).filter(v=>p.party&&v.party===p.party);
const live=p=>p.online!==false;
const actions=['follow','partySleep','sleepReady','partyMine','mineMove','mineHit','mineLeave','partyPvp','pvpTurn','pvpLeave','partyClose'];
const profile=()=>({xp:Q.xpAt(20),gear:Array.from({length:7},()=>[1,0,0,0]),traits:[],slots:[0,1,3,4],kills:0});
function fighter(name){return Q.teamCreate(profile(),profile(),[],[],[name,'对手']).sides[0][0]}
function init(r,now){
 r.activities??={};
 for(const [id,a] of Object.entries(r.activities)){
  if(a.until<now){delete r.activities[id];continue}
  if(!a.done&&a.ids.some(id=>!r.players[id])){a.done=true;a.reason='disconnect';a.until=now+300000;if(a.kind==='pvp')a.team.winner=-1;if(a.kind==='sleep'){delete r.activities[id];continue}}
  if(a.kind==='pvp'&&!a.done&&now>=a.deadline){const complete=a.teams.map(t=>t.every((id,i)=>!a.team.sides[a.teams.indexOf(t)][i].u.hp||!!a.orders[id]));a.team.winner=complete[0]===complete[1]?-1:complete[0]?0:1;a.done=true;a.reason='timeout';a.until=now+300000}
 }
 for(const p of Object.values(r.players)){const t=r.players[p.follow];if(!p.party||!t||t.party!==p.party||t.allow===false||t.follow)p.follow=null}
}
function active(r,p){return Object.values(r.activities||{}).find(a=>a.ids.includes(p.id)&&!a.closed?.includes(p.id))}
function view(r,p){const a=active(r,p);if(!a)return null;const names=Object.fromEntries(a.ids.map(id=>[id,r.players[id]?.name||'离线队友']));const base={id:a.id,kind:a.kind,ids:a.ids,names,done:!!a.done,me:p.id};
 if(a.kind==='sleep')return {...base,ready:a.ready,receipt:a.done?a.id:null};
 if(a.kind==='mine')return {...base,width:a.width||8,height:a.height||6,nodes:a.nodes,positions:a.positions,score:a.score,log:a.log};
 return {...base,teams:a.teams,team:a.team,submitted:Object.keys(a.orders),deadline:a.deadline,reason:a.reason||''}
}
function handle(r,p,b,now){
 const op=b.op;if(!actions.includes(op))return '';
 const group=members(r,p),a=active(r,p);
 if(op==='follow'){if(!b.target){p.follow=null;return '已自由行动'}const t=group.find(v=>v.id===b.target);if(!t||t===p||!live(t)||t.allow===false||t.follow||group.some(v=>v.follow===p.id))return '无法跟随：请选择未跟随他人的在线队友';p.follow=t.id;return '已开启跟随'}
 if(op==='partyClose'){if(a?.done){a.closed??=[];if(!a.closed.includes(p.id))a.closed.push(p.id);return '已关闭活动'}return '活动仍在进行'}
 if(op==='mineLeave'||op==='pvpLeave'){if(!a||a.kind!==(op==='mineLeave'?'mine':'pvp'))return '没有对应活动';if(!a.done){a.done=true;a.reason='leave';if(a.kind==='pvp')a.team.winner=1-a.teams.findIndex(t=>t.includes(p.id));a.until=now+300000}return '活动已结束'}
 if(op==='sleepReady'){
  if(a?.kind!=='sleep'||a.done||!a.ids.includes(p.id))return '没有待准备的休息';
  if(!a.ready.includes(p.id))a.ready.push(p.id);
  if(a.ids.every(id=>a.ready.includes(id)&&live(r.players[id]||{online:false}))){a.done=true;a.until=now+300000}
  return a.done?'全队准备完成':'等待队友准备'
 }
 if(op==='mineMove'||op==='mineHit'){
  if(a?.kind!=='mine'||a.done||a.id!==b.activity)return '组队矿洞未开启';
  const pos=a.positions[p.id];
  if(op==='mineMove'){const x=b.x,y=b.y;if(!Number.isInteger(x)||!Number.isInteger(y)||x<0||x>=(a.width||8)||y<0||y>=(a.height||6)||Math.abs(x-pos.x)+Math.abs(y-pos.y)!==1||a.nodes.some(n=>n.hp&&n.x===x&&n.y===y))return '只能走到相邻空地';pos.x=x;pos.y=y;a.until=now+900000;return ''}
  const n=a.nodes.find(n=>n.id===b.node);if(!n||!n.hp||Math.abs(n.x-pos.x)+Math.abs(n.y-pos.y)!==1)return '请靠近尚未开采的矿石';if(now-(pos.hitAt||0)<600)return '操作太快';pos.hitAt=now;a.until=now+900000;n.hp--;if(n.hp===0){a.score[p.id]+=n.value;a.log=p.name+' 开采了'+n.name+' · 队伍积分 +'+n.value}if(a.nodes.every(n=>!n.hp)){a.done=true;a.until=now+300000}return ''
 }
 if(op==='pvpTurn'){
  if(a?.kind!=='pvp'||a.done||a.id!==b.activity||b.round!==a.team.round||a.orders[p.id])return '回合已结束或已提交';
  const side=a.teams.findIndex(t=>t.includes(p.id)),i=a.teams[side].indexOf(p.id);if(!a.team.sides[side][i].u.hp)return '角色已倒地';
  if(!['attack','guard','skill'].includes(b.action))return '无效技能';
  if(b.action==='skill'&&(!Number.isInteger(b.slot)||b.slot<0||b.slot>=4))return '无效技能槽';
  a.orders[p.id]={action:b.action,slot:b.action==='skill'?b.slot:-1,target:Number.isInteger(b.target)&&b.target>=0&&b.target<a.teams[1-side].length?b.target:0};
  if(a.teams.every((t,s)=>t.every((id,i)=>!a.team.sides[s][i].u.hp||a.orders[id]))){Q.teamRound(a.team,a.teams.map(t=>t.map(id=>a.orders[id]||{action:'guard',target:0})));if(a.team.winner!==null){a.done=true;a.until=now+300000}else{a.orders={};a.deadline=now+30000;a.until=now+900000}}
  return ''
 }
 if(a)return '请先结束或关闭当前组队活动';
 if(op==='partyPvp'){
  const own=group.length?group:[p];let sides;
  if(b.target==='internal'){
   if(!p.party||![2,4,6,8].includes(own.length))return '队内竞技需要2、4、6或8名玩家';
   const half=own.length/2;sides=[own.slice(0,half),own.slice(half)];
  }else{
   const other=r.players[b.target];if(!other||other===p||p.party&&other.party===p.party)return '请选择另一支队伍';
   const rivals=other.party?members(r,other):[other];
   if(own.length<1||own.length>4||rivals.length!==own.length)return '双方人数须相同，每方最多4人';
   sides=[own,rivals];
  }
  const all=sides.flat();if(new Set(all.map(v=>v.id)).size!==all.length||all.length>8||all.some(v=>!live(v)||active(r,v)||v.scene==='busy'||!v.pvpReady))return '所有参战真人须在线、空闲并开启竞技准备';
  const teams=sides.map(t=>t.map(v=>v.id)),id=uid(),team={round:1,sides:sides.map(t=>t.map(v=>fighter(v.name))),winner:null,trace:[]};r.activities[id]={id,kind:'pvp',ids:teams.flat(),teams,team,orders:{},deadline:now+30000,until:now+900000,done:false};for(const v of all)v.pvpReady=false;return '真人 '+teams[0].length+'V'+teams[1].length+' 竞技开始'
 }
 if(group.length<2||group.length>8||group.some(v=>!live(v)||active(r,v)||v.scene==='busy'))return '需要2至8名空闲在线队友';
 if(op==='partySleep'){const v={id:uid(),kind:'sleep',ids:group.map(v=>v.id),ready:[p.id],until:now+120000,done:false};r.activities[v.id]=v;return '已发起全队休息，等待队友'}
 if(op==='partyMine'){const coords=[[2,1],[4,1],[6,1],[1,3],[3,3],[5,3],[7,3],[2,5],[4,5],[6,5],[9,2],[10,5],[3,7],[6,7],[9,8],[1,10],[4,11],[7,12],[10,11],[2,13],[8,13],[5,9],[10,8],[1,7]],nodes=coords.map(([x,y],i)=>({id:i,x,y,hp:2+i%3,max:2+i%3,name:['铜岩','晶石','铁矿'][i%3],value:1+i%3}));const v={id:uid(),kind:'mine',width:12,height:14,ids:group.map(v=>v.id),nodes,positions:Object.fromEntries(group.map((v,i)=>[v.id,{x:i,y:0}])),score:Object.fromEntries(group.map(v=>[v.id,0])),until:now+900000,done:false,log:'点击地面行走，点击矿石自动走近开采'};r.activities[v.id]=v;return '已创建共享矿洞'}

 return ''
}
module.exports={init,handle,view,actions};
