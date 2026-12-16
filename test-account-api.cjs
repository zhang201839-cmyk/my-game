'use strict';
const assert=require('node:assert/strict'),A=require('./lib/auth22.js'),handler=require('./api/account.js');
process.env.BLOB_READ_WRITE_TOKEN='unit-test-only';
const records=new Map();A.read=async u=>records.has(u)?{record:structuredClone(records.get(u)),etag:'mock'}:null;
A.current=async u=>{const v=await A.read(u);if(!v)return null;v.record=A.resetRecord(v.record);records.set(u,v.record);return v};
A.write=async(u,r)=>{records.set(u,structuredClone(r));return {etag:'mock'}};
A.health=async()=>true;
async function call(method,body,cookie,query={}){const headers={host:'example.com',origin:'https://example.com',cookie:cookie||''},out={headers:{},code:200,setHeader(k,v){this.headers[k]=v},status(n){this.code=n;return this},json(v){this.body=v;return this}};await handler({method,body,headers,query},out);return out}
(async()=>{
 const credentials={user:'test_player',password:'test-password-42'};
 let r=await call('POST',{op:'register',...credentials});assert.equal(r.code,201);assert.equal(r.body.save,null);assert.equal(r.body.rev,0);assert.equal(r.body.season,A.SEASON);
 let cookie=r.headers['Set-Cookie'].split(';')[0];r=await call('GET',null,cookie);assert.equal(r.code,200);
 const save={season:A.SEASON,town:[8,...Array(80).fill(0)],life:{}};
 r=await call('POST',{op:'save',save,rev:0},cookie);assert.equal(r.code,200);
 r=await call('POST',{op:'login',...credentials});assert.equal(r.code,200);assert.deepEqual(r.body.save,save);assert.equal(r.body.rev,1);
 r=await call('POST',{op:'login',...credentials,password:'bad-password'});assert.equal(r.code,401);
 r=await call('POST',{op:'save',save,rev:0},cookie);assert.equal(r.code,409);
 r=await call('GET',null,null,{health:'1'});assert.equal(r.body.ready,true);
 console.log('Account API mock: register, login, save, reload, bad password, conflict and health passed');
})().catch(e=>{console.error(e);process.exitCode=1});