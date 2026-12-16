'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('public/index.html','utf8'),start=html.indexOf('const w17Regions='),end=html.indexOf('\nzoneRecover();',start);assert(start>=0&&end>start);
let drawCalls=0;const ctx={getImageData:()=>({data:[0,0,0,255]})};for(const m of ['fillRect','drawImage','beginPath','ellipse','fill','save','restore','translate','setTransform','strokeRect','strokeText','fillText'])ctx[m]=()=>{drawCalls++};
const els=new Map();function el(id=''){return {id,hidden:false,innerHTML:'',textContent:'',events:{},getContext:()=>ctx,getBoundingClientRect:()=>({left:0,top:0,width:390,height:660}),addEventListener(k,f){this.events[k]=f},setPointerCapture(){},querySelector(s){return s.startsWith('#')?get(s):null},insertAdjacentHTML(where,str){this.innerHTML+=str}}}
function get(id){if(!els.has(id))els.set(id,el(id));return els.get(id)}
const cl=new Set(),store={},a={xp:0},S={day:1,minute:480,energy:100,crime:0};
let saves=0,notice='',callbacks=[],clock=100;
const sandbox={S,C:{maximum:()=>100},life:()=>store,dayReal:()=>100,advState:()=>a,advLv:()=>1,xpAt:()=>105000,clock:()=> '08:00',icon:()=>'',btn:(cmd,n)=>'<button data-do="'+cmd+'">'+n+'</button>',button:(cmd,n)=>'<button data-do="'+cmd+'">'+n+'</button>',clamp:(x,m,n)=>Math.max(m,Math.min(n,x)),save:()=>{saves++},hud:()=>{},q15State:()=>{},spend:(g,m,e)=>{if(S.energy<e)return false;S.energy-=e;S.minute+=m;return true},set:(k,v)=>{S[k]=v},art:{naturalWidth:1},atlas:{p00:[0,0,20,30],p01:[0,0,20,30],p02:[0,0,20,30],stone:[0,0,20,20],home00:[0,0,40,40]},town14CanvasAnimal:()=>{},petMask:()=>0,document:{createElement:()=>el(),body:{append(){},classList:{add:k=>cl.add(k),remove:k=>cl.delete(k)}}},window:{addEventListener(){}},performance:{now:()=>clock},requestAnimationFrame:f=>{callbacks.push(f);return callbacks.length},cancelAnimationFrame(){},keys:new Set(),arLayer:{hidden:true},pfLayer:{hidden:true},testMode:false,zoneSession:null,motor:null,inside:null,aw:null,closeMenu(){get('#veil').hidden=true},toast:m=>{notice=m},quick:el(),town14Quick(){},page(){get('#veil').hidden=false},dispatch(){get('#veil').hidden=false},$:get,console:{error:(...a)=>{throw Error(a.join(' '))}}};
vm.createContext(sandbox);vm.runInContext(html.slice(start,end),sandbox);
const run=s=>vm.runInContext(s,sandbox);
assert(run("dispatch('w17Explore')"));assert(cl.has('inWorld17'));assert.equal(run('w17.region'),0);assert.equal(run('w17.panel'),'');assert(callbacks.length);
run('w17Frame(200)');assert(drawCalls>0);assert(cl.has('inWorld17'));
const before=a.xp;run("var testNode=w17.nodes.find(n=>n.type===0); for(let j=0;j<4;j++)w17Interact(testNode);w17Interact(testNode)");
assert(store.world17.materials[0]>=5);assert(a.xp>before);assert(S.energy<100);assert(saves>0);
run("w17Panel('map')");assert(run('w17El("w17SheetBody").innerHTML').includes('晴川远望台'));
run('w17Enter(23)');run('w17Frame(300)');assert.equal(run('w17.region'),23);assert(store.world17.seen[23]);run('w17Close()');assert(!cl.has('inWorld17'));
run("dispatch('travel')");assert(get('#body').innerHTML.includes('进入森林'));assert(get('#body').innerHTML.includes('世界地图'));
assert(run("dispatch('w17Map')"));assert.equal(run('w17.panel'),'map');run('w17Close()');
sandbox.inside={};assert.equal(run("dispatch('w17Explore')"),false);assert(notice.includes('室外小镇'));assert(!cl.has('inWorld17'));
console.log('v18.1 bundled exploration interaction: entry, render callback, wood pickup, XP, 24th map, map menu, close and guarded entry passed (mock DOM/canvas)');