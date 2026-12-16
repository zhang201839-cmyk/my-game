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
