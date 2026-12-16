'use strict';
// Explicitly requested S23 reset, idempotent and limited to game account records.
// Run manually only in an authorized production environment; never prints account names, contents, or secrets.
const A=require('../lib/auth22.js');
async function main(){
 if(process.env.VERCEL_ENV!=='production'){console.log('S23 reset skipped outside production');return}
 if(!process.env.BLOB_READ_WRITE_TOKEN)throw Error('Missing private save storage configuration');
 const {list,get,put}=await import('@vercel/blob');
 let cursor,reset=0,checked=0;
 do{const page=await list({prefix:'accounts/s22/',limit:100,...(cursor?{cursor}:{})});
 for(const blob of page.blobs){if(!/^accounts\/s22\/[a-f0-9]{64}\.json$/.test(blob.pathname))continue;checked++;
 let done=false;for(let attempt=0;attempt<5;attempt++){const v=await get(blob.pathname,{access:'private',useCache:false});if(!v){done=true;break}
 const old=JSON.parse(await new Response(v.stream).text()),next=A.resetRecord(old);if(next===old){done=true;break}
 try{await put(blob.pathname,JSON.stringify(next),{access:'private',addRandomSuffix:false,allowOverwrite:true,ifMatch:v.blob.etag,contentType:'application/json',cacheControlMaxAge:60});reset++;done=true;break}catch(e){if(e.name!=='BlobPreconditionFailedError')throw e}}
 if(!done)throw Error('S23 reset conflict');
 }cursor=page.hasMore?page.cursor:undefined}while(cursor);
 console.log('S23 reset complete: '+checked+' accounts checked, '+reset+' old saves reset');
}
main().catch(e=>{console.error('S23 reset failed:',e.name);process.exitCode=1});
