'use strict';
// Headless harness for the actual standalone HTML, including the WASM save core.
const vm=require('node:vm'),fs=require('node:fs');
function session(data=null){
 const noop=()=>{}, nodes={}, stub=()=>new Proxy({hidden:true,dataset:{},style:{setProperty:noop},classList:{add:noop,remove:noop,toggle:noop,contains:()=>false},getContext:()=>stub(),createRadialGradient:()=>stub(),createLinearGradient:()=>stub(),decode:async()=>{},getBoundingClientRect:()=>({width:390,height:844,left:0,top:0}),querySelector:()=>stub(),children:[]},{get:(obj,k)=>k in obj?obj[k]:noop});
 const document={hidden:false,body:stub(),documentElement:stub(),createElement:stub,addEventListener:noop,querySelector:k=>k.includes('data-setting')?null:(nodes[k]??=stub())};
 const sandbox={document,window:{addEventListener:noop,matchMedia:()=>({matches:false})},localStorage:{getItem:k=>k==='qingchuan.8'?data:null,setItem:(k,v)=>{if(k==='qingchuan.8')data=v}},Image:class{decode(){return Promise.resolve()}},innerWidth:390,innerHeight:844,devicePixelRatio:1,requestAnimationFrame:noop,setInterval:noop,clearInterval:noop,setTimeout:noop,clearTimeout:noop,atob,Math,console,performance};
 const html=fs.readFileSync('public/index.html','utf8');
 const code=html.split('<script>').at(-1).split('</script>')[0].replace(/\}\)\(\);\s*$/, 'globalThis.test=expr=>eval(expr);})();');
 vm.runInNewContext(code,sandbox);
 return sandbox.test
}
module.exports=session;
