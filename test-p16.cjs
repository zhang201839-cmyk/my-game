const assert=require('node:assert/strict'),fs=require('node:fs'),{transition,empty}=require('./api/frontier.js');
const r=empty(),A='a'.repeat(48),B='b'.repeat(48);let now=100000;const act=(key,op,extra={})=>transition(r,{key,op,...extra},now+=500);
const a=act(A,'join',{profile:{xp:999999999,gear:[],slots:[0,1,3,4]}});assert.equal(a.self.lv,20);
const b=act(B,'join',{profile:{xp:0,slots:[0,1,3,4]}});assert(b.battle);const c=act(A,'poll');assert.equal(c.battle.match,b.battle.match);assert.equal(c.battle.team.sides[0][0].p.b.hp,c.battle.team.sides[1][0].p.b.hp);
const ord=[{action:'attack',target:0},{action:'attack',target:0},{action:'attack',target:0}];assert.equal(act(A,'turn',{round:1,orders:ord}).battle.submitted,true);assert.equal(act(B,'turn',{round:1,orders:ord}).battle.team.round,2);
const out=act(B,'leave').result;assert.equal(out.won,false);assert.equal(out.loot,null);assert.equal(act(A,'poll').result.won,true);assert.equal(act(A,'poll').result.match,out.match);assert.equal(JSON.stringify(r).includes(A),false);
const h=fs.readFileSync('public/index.html','utf8');for(const x of ['function p16OpenRooms','p16RoomHost','p16MineTools','p16MineUtility','真人练习赛','#mpRoot{display:none!important','公平练习赛 · 无资产或经验变动'])assert(h.includes(x),x);
console.log('v16: two-player match, equal loadouts, round submission, forfeit, idempotent zero-asset results, settings and mine UI markers passed');
