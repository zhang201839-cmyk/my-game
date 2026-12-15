const {test}=require('node:test');
const assert=require('node:assert/strict');
const q=require('../src/combat');
const frontier=require('../api/frontier');
const session=require('./game');
const setup=()=>({xp:0,traits:[],gear:Array.from({length:7},()=>[0,0,0,0]),slots:[0,1,2,3],pet:0,spell:0,kills:0});
function play(v={}){
 const a=Object.assign(setup(),v);a.b=q.stats(a);return [a,q.state(a.b)]
}
function api(key,op,more={}){
 let result,status;
 frontier({method:'POST',headers:{'content-type':'application/json'},body:{key:key.repeat(48),op,...more}},
 {setHeader(){},status(s){status=s;return this},json(r){result=r}});
 return {...result,status}
}
test('every milestone, level cap, preserved old levels',()=>{
 for(let i=1;i<=100;i++){
  assert.equal(q.level(q.xpAt(i)),i);
  assert.equal(q.points({xp:q.xpAt(i)}),1+Math.floor(i/10));
  if(i>1)assert.equal(q.level(q.xpAt(i)-1),i-1)
 }
 assert.equal(q.level(999999),100);
});
test('priorities, costs, cooldowns, zero mana and manual rejection',()=>{
 const [a,u]=play(),[b,v]=play();assert.equal(q.pick(a,u,v),0);
 q.act(a,u,b,v,0);assert.equal(u.mp,22);assert.equal(q.pick(a,u,v),1);
 assert.equal(q.act(a,u,b,v,0),null);assert.equal(u.mp,22);
 u.mp=0;assert.equal(q.pick(a,u,v),-1);assert.equal(q.act(a,u,b,v,2),null);
 q.act(a,u,b,v);assert.equal(u.mp,3);assert.equal(u.cd[0],0)
});
test('all skills usable, shield, buff, freeze, drain, regen, haste, mitigation',()=>{
 for(let i=0;i<10;i++){
  const [a,u]=play({slots:[i,-1,-1,-1]}),[b,v]=play();u.hp=40;
  const event=q.act(a,u,b,v,0);assert.equal(event.name,q.skills[i][0]);assert.equal(u.mp,a.b.mp-q.skills[i][1]);
  if(i===1)assert.ok(u.shield>0);
  if(i===2)assert.equal(u.charge,3);
  if(i===3)assert.equal(q.act(b,v,a,u).name,'冻结');
  if([4,7].includes(i))assert.ok(u.hp>40);
  if(i===9)assert.equal(u.mirror,3)
 }
 const [a,u]=play({traits:[0,1,2,3,4]}),[b,v]=play();u.hp=40;u.mp=0;let hit=0;
 for(let i=0;i<4;i++)hit+=q.act(a,u,b,v).extra;
 assert.equal(hit,1);assert.equal(u.mp,28);assert.equal(u.hp,52);assert.ok(u.drain>.10);
 assert.ok(q.act(b,v,a,u).hit<b.b.attack);
});
test('v9 migration, carried ore, ownership bits, buy and forge duplicates, repeat load',()=>{
 const s=session();const save=JSON.parse(s('snapshot()'));
 save.life.adventure={xp:10500,owned:[3,1,7,0,0,0,1],eq:[1,1,2,0,0,0,1],run:{d:0,s:1,hp:77,mp:0,enemy:12,xp:18,loot:[0,2]}};
 const r=session(JSON.stringify(save));
 assert.equal(r('gearCount(advState())'),7);assert.equal(r('advLv(advState())'),30);
 assert.equal(r('advState().run.me.mp'),0);assert.equal(r('advState().run.loot[1]'),2);
 r("dispatch('adv');dispatch('advRetreat');dispatch('advBuy:0:1');dispatch('advBuy:0:1');dispatch('advGear');dispatch('advGearSlot:0');dispatch('advForge:0');dispatch('advForgeDetail:0:1');advState().mat.fill(50);dispatch('advCraft:0:1')");
 assert.equal(r('advState().gear[0][0]'),4);assert.equal(r('Q.total(advState(),0)'),18);
 const reload=session(r('snapshot()'));assert.equal(reload('gearCount(advState())'),10);
 reload('agrant(advState(),0,1,1000000)');assert.equal(reload('Q.total(advState(),0)'),3000018)
});
test('book shop, learn, swap, unset, respec and active run locking',()=>{
 const s=session();s("dispatch('advBooks');dispatch('advBookBuy:3:2');dispatch('advLearn:3:2');dispatch('advSet:3:0')");
 assert.equal(s('advState().slots.join()'),'3,-1,0,-1');
 s("dispatch('advUnset:2');dispatch('advPoint:5');dispatch('advPoint:3')");assert.equal(s('advState().traits.join()'),'5');
 s("dispatch('advUndo');dispatch('advPoint:7');dispatch('advEnter:0');dispatch('advRespec');dispatch('advSet:0:0');dispatch('advDuel:1')");
 assert.equal(s('advState().traits.join()'),'7');assert.equal(s('advState().slots[0]'),3);assert.equal(s('advState().arena'),null)
});
test('a whole automatic mine run, reload and settlement',()=>{
 const s=session();s("dispatch('adv');awAction('advTalent');dispatch('advPoint:0');dispatch('advLearn:1:0');dispatch('adv');awAction('chooseMine');dispatch('advEnter:0');awAction('advTempo');awAction('advAuto');for(let j=0;j<45;j++)awTick(.06)");
 assert.equal(s('advState().run.round'),0);
 const r=session(s('snapshot()'));r("dispatch('adv');awAction('advAuto');for(let i=0;i<600&&advState().run;i++){time+=.06;awTick(.06)}");
 assert.equal(r('advState().kills'),3);assert.equal(r('advState().clears[0]'),1);assert.equal(r('advLv(advState())'),2);
 assert.ok(r('advState().books.some(Boolean)'));assert.ok(r('advState().mat.some(Boolean)'));
 assert.equal(r('advState().run'),null);
});
test('pets shared, child profiles independent and quest screens open',()=>{
 const s=session();s("dispatch('advPoint:0');set('day',40);familyState().children.push({name:'晓晓',born:1,sex:'女',bond:20,careDay:1});life().pet={type:'猫'};advState().bpets=255;dispatch('familySwitch:1');dispatch('advPetAll');dispatch('advPoint:6')");
 assert.equal(s('petSquad(advState()).length'),9);assert.equal(s('advState().traits.join()'),'6');
 s("dispatch('familySwitch:0');dispatch('storyResidents');dispatch('questsLife')");assert.equal(s('advState().traits.join()'),'0')
});
test('duel transfers a single eligible piece, or capped XP, once',()=>{
 const r=session();r("dispatch('advArena');agrant(advState(),0,4,100);dispatch('advDuel:1');turn('basic');dispatch('advClaim:0');dispatch('advClaim:1')");
 assert.equal(r('gearCount(advState())'),101);assert.equal(r('advState().wins'),1);
 r("dispatch('advDuel:1');dispatch('advDuelQuit')");assert.equal(r('gearCount(advState())'),100);
 assert.equal(r('advState().gear[0][3]'),100);
 r("dispatch('advDuel:1');turn('basic');dispatch('advClaim:-1')");assert.equal(r('advState().xp'),7);
 assert.equal(q.xpRisk(q.xpAt(10)+2),2);assert.equal(q.xpRisk(q.xpAt(40)),0)
});
test('two players can force combat and collect matching receipts without double settlement',()=>{
 const x=setup(),y=setup();x.gear[0][3]=50;y.gear[0][3]=1;y.gear[5][0]=1;
 const join=api('a','join',{profile:x});const b=api('b','join',{profile:y});
 assert.equal(b.nearby[0].id,join.self.id);assert.equal(api('a','attack',{against:join.self.id}).miss,true);
 const won=api('a','attack',{against:b.self.id}).result,lost=api('b','poll').result;
 assert.equal(won.won,true);assert.equal(lost.won,false);assert.deepEqual(won.loot,{s:5,t:1});assert.equal(won.match,lost.match);
 assert.equal(api('b','attack',{against:join.self.id}).result.match,won.match);
 assert.equal(api('c','join',{profile:{...x,traits:[1,2]}}).status,400);
 assert.equal(api('c','join',{profile:{...x,slots:[1,1,1,1]}}).status,400);
});
test('online room respects level range, leaving, XP preference and absent players',()=>{
 const x=setup(),y=setup();x.gear[0][3]=200;y.xp=80;y.gear[1][0]=2;
 const c=api('c','join',{profile:x,preference:1});const d=api('d','join',{profile:y});const e=api('e','join',{profile:{...y,xp:10000}});
 assert.equal(e.nearby.length,0);assert.equal(api('c','attack',{against:e.self.id}).miss,true);
 assert.equal(api('e','leave').left,true);assert.equal(api('e','poll').expired,true);
 assert.deepEqual(api('c','attack',{against:d.self.id}).result.loot,{xp:7});assert.equal(api('d','leave').result.opponent,c.self.id)
});
