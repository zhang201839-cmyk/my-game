'use strict';
const assert=require('node:assert/strict'),A=require('./lib/auth22.js'),handler=require('./api/account.js');
process.env.BLOB_READ_WRITE_TOKEN='unit-test-only';
const records=new Map(),progress=new Map();let identityWrites=0;A.read=async u=>records.has(u)?{record:structuredClone(records.get(u)),etag:'mock'}:null;
A.current=async(u,known)=>{const v=known||await A.read(u);if(!v)return null;return A.combine(v,progress.get(v.record.id)||null)};
A.write=async(u,r)=>{identityWrites++;records.set(u,structuredClone(r));return {etag:'mock'}};
A.updateIdentity=async(u,r,etag)=>{assert.equal(etag,'mock');records.set(u,structuredClone(r));return {etag:'mock'}};
A.writeProgress=async(id,save,rev,etag)=>{progress.set(id,{record:{id,season:A.SEASON,save:structuredClone(save),rev},etag:'mock-'+rev});return {etag:'mock-'+rev}};
A.health=async()=>true;
async function call(method,body,cookie,query={}){const headers={host:'example.com',origin:'https://example.com',cookie:cookie||''},out={headers:{},code:200,setHeader(k,v){this.headers[k]=v},status(n){this.code=n;return this},json(v){this.body=v;return this}};await handler({method,body,headers,query},out);return out}
(async()=>{
 const credentials={user:'test_player',password:'test-password-42'};
 let r=await call('POST',{op:'register',...credentials});assert.equal(r.code,201);assert.equal(r.body.save,null);assert.equal(r.body.rev,0);assert.equal(r.body.season,A.SEASON);
 let cookie=r.headers['Set-Cookie'].split(';')[0];const accountId=r.body.id;records.get(credentials.user).season='s22';records.get(credentials.user).save={season:'s22',town:[999]};records.get(credentials.user).rev=99;
 r=await call('POST',{op:'login',...credentials});assert.equal(r.code,200);assert.equal(r.body.save,null);assert.equal(r.body.rev,0);assert.equal(identityWrites,1);assert.equal(records.get(credentials.user).rev,99);r=await call('GET',null,cookie);assert.equal(r.code,200);
 const save={season:A.SEASON,town:[8,...Array(80).fill(0)],life:{}};
 r=await call('POST',{op:'save',save,rev:0},cookie);assert.equal(r.code,200);r=await call('POST',{op:'save',save,rev:0},cookie);assert.equal(r.code,200);assert.equal(r.body.rev,1);
 r=await call('POST',{op:'login',...credentials});assert.equal(r.code,200);assert.deepEqual(r.body.save,save);assert.equal(r.body.rev,1);assert.equal(r.body.id,accountId);assert.equal(identityWrites,1);r=await call('POST',{op:'save',save,rev:1},cookie);assert.equal(r.code,200);r=await call('GET',null,cookie);assert.equal(r.body.rev,2);
 r=await call('POST',{op:'login',...credentials,password:'bad-password'});assert.equal(r.code,401);
 r=await call('POST',{op:'save',save,rev:0},cookie);assert.equal(r.code,409);assert(A.journalPath(accountId,1).endsWith('/0000000000000001.json'));
 r=await call('POST',{op:'gender',gender:'女'},cookie);assert.equal(r.code,200);assert.equal(r.body.genderChangesRemaining,1);
 r=await call('POST',{op:'gender',gender:'男'},cookie);assert.equal(r.code,200);assert.equal(r.body.genderChangesRemaining,0);
 r=await call('POST',{op:'gender',gender:'女'},cookie);assert.equal(r.code,409);
 r=await call('POST',{op:'gender',gender:'男'},cookie);assert.equal(r.code,200);assert.equal(r.body.genderChangesRemaining,0);
 r=await call('GET',null,cookie);assert.equal(r.body.gender,'男');assert.equal(r.body.genderChangesRemaining,0);
 r=await call('POST',{op:'rechargeStatus'},cookie);assert.equal(r.code,200);assert.equal(r.body.enabled,false);
 r=await call('GET',null,null,{health:'1'});assert.equal(r.body.ready,true);
 console.log('Account API mock: legacy login without identity rewrite, register, two cloud writes, reload, bad password, conflict and health passed');
})().catch(e=>{console.error(e);process.exitCode=1});