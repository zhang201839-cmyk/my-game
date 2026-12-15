'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const s=fs.readFileSync('src/town13.js','utf8'),h=fs.readFileSync('public/index.html','utf8');
const start=s.indexOf('const town13Species='),end=s.indexOf('function town13Meter(',start);
const p=vm.runInNewContext(s.slice(start,end)+';({sprites:town13Sprites,progress:town13Progress,art:town13Art})');
assert.equal(p.sprites.length,13);assert.equal(new Set(p.sprites.map(x=>JSON.stringify(x))).size,13);
for(const a of p.sprites)for(const [x,y,w,z,c] of a){assert(x>=0&&y>=0&&w>0&&z>0&&x+w<=34&&y+z<=34);assert.match(c,/^#[0-9a-f]{6}$/)}
assert.equal(p.progress(0).lv,1);assert.equal(p.progress(5).lv,2);assert.equal(p.progress(5000).lv,10);
assert.match(p.art(6),/crispEdges/);assert(h.includes('paintCompanions=()=>{}'));assert(h.includes('paintGrowthHUD=()=>{}'));assert(h.includes('function town13Page('));assert(h.includes('const factor=[1,1.18,1.38]'));
console.log('v13 sprite, progression, camera and module bridge checks passed');
