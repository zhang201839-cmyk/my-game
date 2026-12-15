'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const h=fs.readFileSync('public/index.html','utf8'),css=fs.readFileSync('src/town14.css','utf8');
assert(h.includes('function town14CanvasAnimal('));assert(h.includes("town13Art(v.pet)"));assert(h.includes("town14CanvasAnimal(ac,id"));assert(h.includes("town14CanvasAnimal(g,life().pet.type"));assert(h.includes("class=\"gearDoll town14Portrait\""));
const i=h.indexOf('function resize(){'),j=h.indexOf('function label(',i);const src=h.slice(i,j);assert(i>=0&&j>i);assert(!h.includes('ctx.translate(0,dstY);ctx.scale(1,-1)'));
const test=vm.createContext({innerWidth:390,innerHeight:844,townZoom:0,vw:0,vh:0,sx:0,sy:0,cy:0,map:{naturalHeight:490},canvas:{},ctx:{},clamp:(v,a,b)=>Math.max(a,Math.min(b,v))});
vm.runInContext(src,test);for(const [w,k] of [[320,568],[390,844],[428,926],[852,393],[1366,768],[2560,720]]){test.innerWidth=w;test.innerHeight=k;let prev=0;for(let z=0;z<3;z++){test.townZoom=z;vm.runInContext('resize()',test);assert(test.vw>=prev);prev=test.vw;assert(Math.abs(test.sx/test.sy-1)<.012,'nonuniform scaling '+w+'x'+k);assert(test.vw<=1561);assert(Number.isFinite(test.cy));}}
for(const t of ['--q-paper','--q-green','#modal:has(.gearScreen)','#arenaFull .arDock','#adventureWorld #awActions','#pixelFarm #pfToolbar','.pxSlots'])assert(css.includes(t),t);
console.log('v14 consistency: shared animal art, original portrait, six viewport geometries, non-mirrored map and theme contract passed');
