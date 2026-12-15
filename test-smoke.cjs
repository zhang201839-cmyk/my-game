// Node smoke test using the actual embedded WebAssembly and published game JS,
// with a lightweight DOM shim. This does not replace real browser/visual testing.
const fs=require('node:fs'),assert=require('node:assert/strict');
const html=fs.readFileSync('public/index.html','utf8');
const m=html.match(/const fields=(.*?), atlas=(.*?), wasm='([^']+)'/);
assert(m,'embedded game data');
const fields=JSON.parse(m[1]),atlas=JSON.parse(m[2]),wasm=m[3];
const src=html.slice(html.indexOf("'use strict';"),html.lastIndexOf('</script>'));
const ctx=new Proxy({}, {get:(t,k)=>t[k]||(t[k]=()=>{}),set:(t,k,v)=>(t[k]=v,true)});
function el(){return {firstElementChild:{textContent:""},style:{setProperty(){}},dataset:{},hidden:false,innerHTML:'',textContent:'',classList:{add(){},remove(){},toggle(){},contains(){return false}},getContext:()=>ctx,append(){},replaceChildren(){this.innerHTML=''},insertAdjacentHTML(p,v){this.innerHTML=p==='afterbegin'?v+this.innerHTML:this.innerHTML+v},querySelector(){return this.innerHTML.includes('life-scene')?{}:null},querySelectorAll(){return[]},remove(){this.isConnected=false},isConnected:true}}
function boot(storage=new Map()){
 const els=new Map(),listeners=[];
 const document={querySelector(q){if(q==='#body [data-setting]')return null;if(!els.has(q))els.set(q,el());return els.get(q)},createElement:el,documentElement:el(),head:el(),body:el(),addEventListener(n,fn){if(n==='click')listeners.push(fn)}};
 const run=new Function('document','window','Image','WebAssembly','atob','wasm','scenery','sprites','fields','atlas','localStorage','setInterval','setTimeout','clearTimeout','requestAnimationFrame','innerWidth','innerHeight','performance',src+'\nreturn {state:()=>({money:S.money,day:S.day,minute:S.minute,crime:S.crime,life:JSON.parse(snapshot()).life}),tick:()=>advanceCar(.05),render:()=>render()};');
 const g=run(document,{addEventListener(){},matchMedia:()=>({matches:false})},class{decode(){return new Promise(()=>{})}},WebAssembly,atob,wasm,'','',fields,atlas,{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},()=>0,()=>0,()=>{},()=>{},926,428,{now:()=>0});
 return {...g,storage,click(cmd){const button={dataset:{do:cmd},disabled:false};for(const fn of listeners)fn({target:{closest:q=>q==='button[data-do]'||q==='button'?button:null}})},screen:()=>document.querySelector('#heading').innerHTML+document.querySelector('#body').innerHTML}
}
let g=boot();g.click('lifeDirectory');assert.match(g.screen(),/全部功能/);g.click('hubTab:3');assert.match(g.screen(),/汽车销售/);g.click('hubTab:1');assert.match(g.screen(),/综合百货/);
g.click('enterHome');assert.match(g.screen(),/晴川老宅 · 客厅/);
g.click('room:1');assert.match(g.screen(),/卧室/);
g.click('site:dealer');g.click('buyCar:1');assert.equal(g.state().money,200);assert.equal(g.state().life.car,1);
g.click('driveConfirm:0');g.click('driveGo:0');for(let n=0;n<160;n++)g.tick();assert.equal(g.state().life.driveCount,1);assert(g.state().life.fuel<80);
g.click('site:goods');g.click('goodsBuy:10');assert.equal(g.state().life.goods[10],1);g.click('itemUse:10');assert.equal(g.state().life.goods[10],0);
g.click('sleep');assert.equal(g.state().day,2);assert.equal(g.state().money,155);
const saved=g.storage;g=boot(saved);assert.equal(g.state().life.car,1);assert.equal(g.state().money,155);
g.render();
g=boot();g.click('site:adopt');g.click('adoptPet:0');assert.equal(g.state().life.pet.type,'猫');assert.equal(g.state().money,2700);
g.click('butlerHire');g.click('sleep');assert(g.state().life.butler);assert.equal(g.state().money,2610);
g.click('site:hotel');g.click('hotelBook:0');assert.match(g.screen(),/标准间/);
g.click('npcChat:0');g.click('chatChoice:0:1');assert.match(g.screen(),/美食节/);
g.click('questsLife');assert.match(g.screen(),/海湾美食节/);
g.click('storyConflict:1');g.click('storyDeath:1');assert.equal(g.state().crime,2);g.click('policeHearing');g.click('courtHearing');assert.match(g.screen(),/法院/);g.click('enterJail');assert.match(g.screen(),/监狱/);
for(let day=0;day<5;day++){g.click('jailTask:0');g.click('jailTask:1');g.click('jailSafe');g.click('jailTask:1');g.click('jailTask:2')}
g.click('serve');assert.equal(g.state().crime,0);assert.equal(g.state().life.deadMask,2);
console.log('Qingchuan v9.0 smoke tests passed');
