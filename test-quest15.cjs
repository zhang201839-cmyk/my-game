'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const code=fs.readFileSync('src/quest15.js','utf8'),h=fs.readFileSync('public/index.html','utf8'),src=code.slice(0,code.indexOf('// The original WASM'));
const q=vm.runInNewContext(src+';({all:q15All,missions:q15Missions,daily:q15Daily,weekly:q15Weekly,normalize:q15Normalize,decision:q15Decision,progress:q15Progress,reward:q15Reward})');
assert(q.missions.length>=100);assert.equal(new Set(q.all.map(v=>v.id)).size,q.all.length);for(const x of q.all){assert(x.goal>0&&x.xp>0&&x.cmd)}
const m={plant:3,kill:10},s=q.normalize(null,100,14,m),a=q.missions[0];assert.equal(q.decision(a,s,m,{},0,1,105000).gain,90);
s.claimed[a.id]=1;assert.equal(q.decision(a,s,m,{},0,1,105000).error,'奖励已领取');assert.equal(q.decision(q.missions[1],s,m,{},0,1,105000).error,'任务尚未完成');
const d=q.daily.find(x=>x.key==='kill');assert.equal(q.progress(d,s,m,{}),0);assert.equal(q.progress(d,s,{kill:13},{}),3);assert.equal(q.decision(d,s,{kill:13},{},104950,99,105000).gain,50);
for(const x of q.daily.slice(0,5))s.daily.claimed[x.id]=1;assert.equal(q.decision(d,s,{kill:13},{},0,1,105000).error,'今日已结算5项日常');
const next=q.normalize(JSON.parse(JSON.stringify(s)),101,14,{kill:13});assert.equal(Object.keys(next.daily.claimed).length,0);assert.equal(next.claimed[a.id],1);assert.equal(q.progress(d,next,{kill:13},{}),0);
const w=q.weekly.find(x=>x.key==='kill');assert.equal(q.progress(w,next,{kill:30},{}),20);assert.equal(q.decision(w,next,{kill:30},{},105000,100,105000).error,'当前角色已满级，奖励保留');
assert(h.includes('x.quest15=v.quest15;')&&h.includes('function q15Claim(')&&h.includes('a.xp+=r.gain'));console.log('v15 quest catalog '+q.all.length+' entries; unique rewards, daily cap, rollover, weekly progress, max level and save bridge passed');
