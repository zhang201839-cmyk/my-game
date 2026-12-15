'use strict';
const assert=require('node:assert/strict'),{transition,empty}=require('./api/world.js');
const r=empty(),A='a'.repeat(48),B='b'.repeat(48);let now=1000000;
const act=(key,op,extra={})=>transition(r,{key,op,...extra},now+=1600);
let a=act(A,'join',{name:'甲',x:700,y:250}),b=act(B,'join',{name:'乙',x:720,y:250});
assert.equal(b.players.length,1);assert.equal(b.players[0].name,'甲');
a=act(A,'sync',{x:800,y:280});assert.equal(a.players[0].name,'乙');assert.equal(act(B,'sync').players[0].x,800);
act(A,'chat',{message:'你好'});assert.equal(act(B,'sync').messages.at(-1).text,'你好');
act(A,'invite',{target:b.self.id});assert.equal(act(B,'sync').invite.name,'甲');b=act(B,'accept');assert.ok(b.self.party);assert.equal(act(A,'sync').self.party,b.self.party);
act(A,'chat',{message:'队伍消息',scope:'party'});assert.equal(act(B,'sync').messages.at(-1).text,'队伍消息');
act(B,'leave');assert.equal(act(A,'sync').players.length,0);assert.equal(act(A,'sync').self.party,null);
assert.equal(JSON.stringify(r).includes(A),false);console.log('Multiplayer protocol: two-player movement, chat, party, leave and private key checks passed');

const isolated=empty();assert.equal(transition(isolated,{key:B,op:'sync'},now).expired,true);assert.equal(act(A,'chat',{message:'secret',scope:'party'}).notice,'请先加入队伍');assert.equal(r.messages.some(m=>m.text==='secret'),false);const cap=empty();for(let i=0;i<32;i++)assert.ok(transition(cap,{key:i.toString(16).padStart(48,'0'),op:'join'},now).self);assert.equal(transition(cap,{key:'f'.repeat(48),op:'join'},now).error,'full');assert.equal(transition(cap,{key:'f'.repeat(48),op:'join'},now+21000).players.length,0);console.log('Room cap, isolation, expiry and party privacy passed');
