(function(){
 'use strict';
 function define(obj,key,fn){if(obj&&!obj[key])Object.defineProperty(obj,key,{value:fn,writable:true,configurable:true})}
 define(Element.prototype,'replaceChildren',function(){while(this.firstChild)this.removeChild(this.firstChild);for(var i=0;i<arguments.length;i++){var child=arguments[i];this.appendChild(child&&child.nodeType?child:document.createTextNode(String(child)))}});
 function at(index){var n=this.length,i=Math.trunc(Number(index)||0);if(i<0)i+=n;return i>=0&&i<n?this[i]:undefined}
 define(Array.prototype,'at',at);define(String.prototype,'at',at);
 define(Array.prototype,'flat',function(depth){var d=depth===undefined?1:Math.max(0,Math.trunc(depth)||0),out=[];function add(a,n){for(var i=0;i<a.length;i++){if(!(i in a))continue;var x=a[i];if(n>0&&Array.isArray(x))add(x,n-1);else out.push(x)}}add(this,d);return out});
 define(Array.prototype,'flatMap',function(fn,that){return this.map(fn,that).flat(1)});
 define(Object,'fromEntries',function(entries){var obj={};Array.from(entries).forEach(function(pair){Object.defineProperty(obj,pair[0],{value:pair[1],writable:true,configurable:true,enumerable:true})});return obj});
 define(Object,'hasOwn',function(o,k){return Object.prototype.hasOwnProperty.call(o,k)});
 define(HTMLImageElement.prototype,'decode',function(){var img=this;return new Promise(function(resolve,reject){if(img.complete){if(img.naturalWidth)resolve();else reject(new Error('Image load failed'));return}function done(e){img.removeEventListener('load',done);img.removeEventListener('error',done);if(e.type==='load'&&img.naturalWidth)resolve();else reject(new Error('Image load failed'))}img.addEventListener('load',done);img.addEventListener('error',done)})});
 window.qcBootPhase='login';window.qcReady=false;
 window.qcAssetReady=function(img){return new Promise(function(resolve,reject){function done(){img.removeEventListener('load',done);img.removeEventListener('error',bad);if(img.naturalWidth)resolve();else reject(new Error('Image asset empty'))}function bad(){img.removeEventListener('load',done);img.removeEventListener('error',bad);reject(new Error('Image asset failed'))}if(img.complete&&img.naturalWidth){resolve();return}img.addEventListener('load',done);img.addEventListener('error',bad);if(img.complete){done()}})};
 window.qcBootError=function(error){
  if(window.qcReady||document.getElementById('gameLoadError'))return;
  var code=String(window.qcBootPhase||'boot'),kind=error&&error.name||'Error',detail=String(error&&error.message||'').replace(/https?:[^\s]+/g,'[url]').slice(0,130);
  console.error('Qingchuan startup',code,kind,detail);
  var n=document.createElement('div');n.id='gameLoadError';n.setAttribute('role','alert');n.style.cssText='position:fixed;z-index:31000;left:5%;right:5%;top:12%;background:#fff4d9;color:#5c3428;padding:16px;border:2px solid #a64d3a;border-radius:8px;font:16px system-ui';
  var p=document.createElement('p');p.textContent='晴川小镇 v24.0.2 启动异常。云端存档不会因此清除。';n.appendChild(p);
  var d=document.createElement('small');d.style.cssText='display:block;overflow-wrap:anywhere;margin:8px 0';d.textContent='诊断码：'+code+' / '+kind+(detail?' / '+detail:'');n.appendChild(d);
  var link=document.createElement('a');link.href='https://qingchuan-town-eta.vercel.app/?v=24.0.2&retry='+Date.now();link.textContent='打开最新正式版';link.style.cssText='display:block;padding:12px;background:#486b4e;color:white;border-radius:6px;text-align:center';n.appendChild(link);
  var note=document.createElement('p');note.textContent='若仍失败，请把链接复制到系统 Chrome 浏览器，或发送上方诊断码。';note.style.fontSize='13px';n.appendChild(note);document.body.appendChild(n)
 };
 window.addEventListener('error',function(e){if(e.error&&!window.qcReady)window.qcBootError(e.error)});
 window.addEventListener('unhandledrejection',function(e){if(!window.qcReady)window.qcBootError(e.reason)});
})();
