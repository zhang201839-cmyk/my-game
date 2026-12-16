const assert=require('node:assert/strict'),fs=require('node:fs'),{transition,empty}=require('./api/frontier.js');
const r=empty(),A='a'.repeat(48),B='b'.repeat(48);let now=100000;const act=(key,op,extra={})=>transition(r,{key,op,...extra},now+=500);
const a=act(A,'join',{profile:{xp:999999999,gear:[],slots:[0,1,3,4]}});assert.equal(a.self.lv,20);
const b=act(B,'join',{profile:{xp:0,slots:[0,1,3,4]}});assert(b.battle);const c=act(A,'poll');assert.equal(c.battle.match,b.battle.match);assert.equal(c.battle.team.sides[0][0].p.b.hp,c.battle.team.sides[1][0].p.b.hp);
const ord=[{action:'attack',target:0},{action:'attack',target:0},{action:'attack',target:0}];assert.equal(act(A,'turn',{round:1,orders:ord}).battle.submitted,true);assert.equal(act(B,'turn',{round:1,orders:ord}).battle.team.round,2);
const out=act(B,'leave').result;assert.equal(out.won,false);assert.equal(out.loot,null);assert.equal(act(A,'poll').result.won,true);assert.equal(act(A,'poll').result.match,out.match);assert.equal(JSON.stringify(r).includes(A),false);
const h=fs.readFileSync('public/index.html','utf8');for(const x of ['function p16OpenRooms','p16RoomHost','p16MineTools','p16MineUtility','真人练习赛','#mpRoot{display:none!important','公平练习赛 · 无资产或经验变动'])assert(h.includes(x),x);
console.log('v16: two-player match, equal loadouts, round submission, forfeit, idempotent zero-asset results, settings and mine UI markers passed');

const single=empty();let clock=1000000;const solo=(op,extra={})=>transition(single,{key:A,op,...extra},clock+=3000);
assert(solo('join').waiting);for(let i=0;i<30;i++){const out=solo('poll');assert(out.waiting&&out.humanOnly&&!out.battle&&!out.result);assert.equal(Object.keys(single.matches).length,0)}
assert(solo('leave').left);assert.equal(Object.keys(single.players).length,0);
function pair(){const r=empty(),start=2000000;transition(r,{key:A,op:'join'},start);const v=transition(r,{key:B,op:'join'},start+1);assert(v.battle.humanOnly);return {r,v,start}}
let p=pair(),m=p.r.matches[p.v.battle.match];const before=JSON.stringify(m.team);let deadline=m.deadline;
const first=transition(p.r,{key:A,op:'turn',round:1,orders:ord},deadline-100);assert(first.battle.submitted);
let result=transition(p.r,{key:B,op:'poll'},deadline+1).result;assert.equal(result.reason,'timeout');assert.equal(result.won,false);assert.equal(m.team.trace.length,0);assert.equal(m.team.round,1);
p=pair();m=p.r.matches[p.v.battle.match];result=transition(p.r,{key:A,op:'poll'},m.deadline+1).result;assert.equal(result.won,null);assert.equal(m.team.trace.length,0);
const stale=empty();transition(stale,{key:A,op:'join'},100000);assert(transition(stale,{key:B,op:'join'},121000).waiting);assert.equal(Object.keys(stale.matches).length,0);
const online=h.slice(h.indexOf('function onlinePage()'),h.indexOf('function zoneRecover()'));assert(!online.includes("btn('advArena'"));assert(!online.includes('aarpage()'));assert(online.includes('不会匹配机器人'));assert(!fs.readFileSync('api/frontier.js','utf8').includes('Q.teamDefault'));
console.log('v20 human-only: one player never starts a battle, two live sessions required, stale queues excluded, no timeout bot actions, no local practice fallback');
