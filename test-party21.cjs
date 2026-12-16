'use strict';
const assert=require('node:assert/strict'),{transition,empty}=require('./api/world.js');let now=1000000;const r=empty(),keys=['a','b','c','d'].map(x=>x.repeat(48)),act=(i,op,extra={})=>transition(r,{key:keys[i],op,...extra},now+=700);
const ids=keys.map((_,i)=>act(i,'join',{name:'玩家'+i,scene:'town',x:700,y:250}).self.id);
act(0,'invite',{target:ids[1]});act(1,'accept');act(2,'invite',{target:ids[3]});act(3,'accept');
assert.equal(act(1,'follow',{target:ids[0]}).self.follow,ids[0]);assert.equal(act(0,'follow',{target:ids[1]}).self.follow,null);act(1,'follow',{target:null});
let a=act(0,'partySleep').activity;assert.equal(a.kind,'sleep');assert(!a.done);assert(act(1,'sleepReady').activity.done);assert(act(0,'sync',{scene:'town'}).activity.done);act(0,'partyClose');act(1,'partyClose');
a=act(0,'partyMine').activity;assert.equal(a.kind,'mine');assert.equal(a.width,12);assert.equal(a.height,14);assert.equal(a.nodes.length,24);assert.equal(act(0,'mineMove',{activity:a.id,x:11,y:13}).activity.positions[ids[0]].x,0);assert.equal(act(1,'sync',{scene:'town'}).activity.id,a.id);
act(0,'mineMove',{activity:a.id,x:0,y:1});act(0,'mineMove',{activity:a.id,x:1,y:1});act(0,'mineHit',{activity:a.id,node:0});assert.equal(act(1,'sync',{scene:'town'}).activity.nodes[0].hp,1);act(0,'mineHit',{activity:a.id,node:0});assert.equal(act(1,'sync',{scene:'town'}).activity.nodes[0].hp,0);
act(0,'mineLeave');act(0,'partyClose');act(1,'partyClose');
assert(!act(0,'partyPvp',{target:ids[2]}).activity);
for(let i=0;i<4;i++)act(i,'sync',{scene:'town',pvpReady:true});a=act(0,'partyPvp',{target:ids[2]}).activity;assert.equal(a.kind,'pvp');assert.equal(a.ids.length,4);for(let i=0;i<3;i++)assert.equal(act(i,'pvpTurn',{activity:a.id,round:1,action:'attack',target:0}).activity.team.round,1);assert.equal(act(3,'pvpTurn',{activity:a.id,round:1,action:'attack',target:0}).activity.team.round,2);
console.log('v21 follow cycle prevention, unanimous sleep readiness, shared mine depletion, four-player consent and manual 2v2 turn passed');

const html=require('node:fs').readFileSync('public/index.html','utf8');assert(html.includes('function mp21Sleep(a)'));assert(html.includes('mp.activity.done)mp21Sleep(mp.activity)'));console.log('v21 automatic consensual sleep bridge checked');

assert(html.includes('function pm25Enter()'));assert(html.includes('function pm25Route('));assert(html.includes('pm25Canvas'));assert(!html.includes('<div class="p21Mine">'));console.log('v25 shared mine dimensions, illegal movement rejection and real canvas entry checked');


// Eight-player cooperative parties, both external and internal equal-team human-only PK.
function eightFixture(n){let clock=2000000;const room=empty(),ks=Array.from({length:n},(_,i)=>(i+1).toString(16).padStart(48,'0')),go=(i,op,extra={})=>transition(room,{key:ks[i],op,...extra},clock+=100);
 const ids=ks.map((_,i)=>go(i,'join',{name:'真人'+i,scene:'town'}).self.id);
 const refresh=()=>{for(let i=0;i<n;i++)go(i,'sync',{scene:'town'})};
 const add=(leader,i)=>{clock+=3100;refresh();assert.equal(go(leader,'invite',{target:ids[i]}).notice,'邀请已发出');assert(go(i,'accept').self.party);refresh()};
 return {room,go,ids,add,refresh,advance:n=>clock+=n};
}
{
 const {go,ids,add,refresh,advance}=eightFixture(9);
 for(let i=1;i<8;i++)add(0,i);
 advance(3100);refresh();assert.equal(go(0,'invite',{target:ids[8]}).notice,'队伍已满');
 let a=go(0,'partyMine').activity;assert.equal(a.ids.length,8);assert.equal(new Set(Object.values(a.positions).map(p=>p.x+','+p.y)).size,8);
 for(let i=0;i<8;i++)assert.equal(go(i,'sync').activity.id,a.id);
 go(0,'mineLeave');for(let i=0;i<8;i++)go(i,'partyClose');
 a=go(0,'partySleep').activity;assert.equal(a.ids.length,8);
 for(let i=1;i<7;i++)assert(!go(i,'sleepReady').activity.done);
 assert(go(7,'sleepReady').activity.done);for(let i=0;i<8;i++)go(i,'partyClose');
 for(let i=0;i<8;i++)go(i,'sync',{scene:'town',pvpReady:i!==7});
 assert(!go(0,'partyPvp',{target:'internal'}).activity);go(7,'sync',{pvpReady:true});
 a=go(0,'partyPvp',{target:'internal'}).activity;assert.deepEqual(a.teams.map(t=>t.length),[4,4]);
 for(let i=0;i<7;i++)assert.equal(go(i,'pvpTurn',{activity:a.id,round:1,action:'attack',target:3}).activity.team.round,1);
 const done=go(7,'pvpTurn',{activity:a.id,round:1,action:'attack',target:3}).activity;assert.equal(done.team.round,2);assert(done.team.events.some(e=>e.target===3));
}
for(const size of [1,2,3,4]){
 const {go,ids,add}=eightFixture(size*2);
 for(let i=1;i<size;i++){add(0,i);add(size,size+i)}
 for(let i=0;i<size*2;i++)go(i,'sync',{scene:'town',pvpReady:true});
 const a=go(0,'partyPvp',{target:ids[size]}).activity;assert(a);assert.deepEqual(a.teams.map(t=>t.length),[size,size]);assert.equal(a.ids.length,size*2);
 for(let i=0;i<size*2-1;i++)assert.equal(go(i,'pvpTurn',{activity:a.id,round:1,action:'guard',target:size-1}).activity.team.round,1);
 assert.equal(go(size*2-1,'pvpTurn',{activity:a.id,round:1,action:'guard',target:size-1}).activity.team.round,2);
}
{
 const {go,ids,add,advance}=eightFixture(8);for(let i=1;i<4;i++){add(0,i);add(4,4+i)}
 for(let i=0;i<8;i++)go(i,'sync',{scene:'town',pvpReady:true});const a=go(0,'partyPvp',{target:ids[4]}).activity;
 for(let i=0;i<4;i++)go(i,'pvpTurn',{activity:a.id,round:1,action:'guard',target:0});advance(31000);
 const v=go(0,'sync').activity;assert(v.done);assert.equal(v.reason,'timeout');assert.equal(v.team.winner,0);assert.equal(v.team.round,1);assert.equal(v.team.trace.length,0);
}
console.log('v28 eight-player party limit, unique mine spawn, eight-player sleep consent, 1v1/2v2/3v3/4v4, internal 4v4, fourth target and no bot timeout passed');
