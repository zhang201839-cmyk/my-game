'use strict';
process.env.AWS_LAMBDA_JS_RUNTIME='nodejs22.x';process.env.AWS_EXECUTION_ENV='AWS_Lambda_nodejs22.x';process.env.LD_LIBRARY_PATH='/tmp/al2023/lib:/tmp/aws/lib:/tmp/al2/lib:'+(process.env.LD_LIBRARY_PATH||'');
const fs=require('node:fs'),http=require('node:http'),assert=require('node:assert/strict'),chromium=require('@sparticuz/chromium'),puppeteer=require('puppeteer-core');
(async()=>{
 const html=fs.readFileSync('public/index.html');
 const account={user:'boot_test',id:'a'.repeat(32),season:'s23',save:null,rev:0};
 const server=http.createServer((req,res)=>{if(req.url.startsWith('/api/')){res.setHeader('Content-Type','application/json');res.end(JSON.stringify(req.url.startsWith('/api/account')?account:{mode:'shared',self:{id:'a'.repeat(32),name:'测试',scene:'town'},players:[],messages:[]}))}else{res.setHeader('Content-Type','text/html; charset=utf-8');res.end(html)}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
 browser=await puppeteer.launch({args:chromium.args,executablePath:await chromium.executablePath(),headless:true});
 for(const legacy of [false,true]){
  const page=await browser.newPage();await page.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  if(legacy)await page.evaluateOnNewDocument(()=>{delete Element.prototype.replaceChildren;delete Array.prototype.at;delete String.prototype.at;delete Array.prototype.flat;delete Array.prototype.flatMap;delete Object.fromEntries;delete HTMLImageElement.prototype.decode;window.ResizeObserver=undefined});
  await page.goto('http://127.0.0.1:'+server.address().port,{waitUntil:'domcontentloaded'});
  try{await page.waitForFunction(()=>window.qcReady===true,{timeout:15000})}catch(e){throw Error('Browser boot '+legacy+': '+JSON.stringify(await page.evaluate(()=>({phase:window.qcBootPhase,error:document.querySelector('#gameLoadError')?.textContent,who:document.querySelector('#who')?.textContent})))+' '+errors.join('; '))}
  assert(await page.$eval('#who',e=>e.textContent.length>0));assert(await page.$eval('#world',e=>e.width>0&&e.height>0));assert.equal(await page.$('#gameLoadError'),null);assert.deepEqual(errors,[]);
  console.log('Real Chromium mobile startup passed: '+(legacy?'legacy browser APIs removed':'normal browser'));await page.close();
 }
 }finally{if(browser)await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});