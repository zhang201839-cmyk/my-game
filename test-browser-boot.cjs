'use strict';
process.env.AWS_LAMBDA_JS_RUNTIME='nodejs22.x';process.env.AWS_EXECUTION_ENV='AWS_Lambda_nodejs22.x';process.env.LD_LIBRARY_PATH='/tmp/al2023/lib:/tmp/aws/lib:/tmp/al2/lib:'+(process.env.LD_LIBRARY_PATH||'');
const fs=require('node:fs'),http=require('node:http'),assert=require('node:assert/strict'),chromium=require('@sparticuz/chromium'),puppeteer=require('puppeteer-core');
(async()=>{
 const html=fs.readFileSync('public/index.html');
 const account={user:'boot_test',id:'a'.repeat(32),season:'s23',save:null,rev:0};
 const server=http.createServer((req,res)=>{if(req.url.startsWith('/api/')){res.setHeader('Content-Type','application/json');res.end(JSON.stringify(req.url.startsWith('/api/account')?account:req.url.startsWith('/api/social')?{friends:[],incoming:[],outgoing:[]}:{mode:'shared',self:{id:'a'.repeat(32),name:'测试',scene:'town'},players:[],messages:[]}))}else{res.setHeader('Content-Type','text/html; charset=utf-8');res.end(html)}});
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
  if(!legacy){
   for(const [width,height] of [[390,844],[320,568],[667,375]]){
    await page.setViewport({width,height,deviceScaleFactor:2,isMobile:true,hasTouch:true});
    const issues=await page.evaluate(()=>{
     const q=s=>document.querySelector(s),err=[];
     const check=(name,mode)=>{const p=q('#mpPanel'),r=p.getBoundingClientRect();if(p.dataset.socialMode!==mode||r.width<=0||r.height<=0||r.left<0||r.top<0||r.right>innerWidth+1||r.bottom>innerHeight+1||p.scrollWidth>p.clientWidth+2)err.push(name+' '+JSON.stringify(r));};
     const dock=q('#socialDock28'),dr=dock.getBoundingClientRect(),style=getComputedStyle(dock);
     if(dr.width>(innerHeight<=500?94:45)||dr.height>(innerHeight<=500?45:94)||dr.left<innerWidth-115||dr.right>innerWidth||innerWidth-dr.right>30||dr.top<0||dr.bottom>innerHeight||style.transform!=='none'||style.pointerEvents!=='none')err.push('social dock geometry '+JSON.stringify(dr));
     for(const button of dock.querySelectorAll('button')){const r=button.getBoundingClientRect();if(Math.abs(r.width-44)>1||Math.abs(r.height-44)>1||r.left<dr.left-1||r.right>dr.right+1||r.top<dr.top-1||r.bottom>dr.bottom+1)err.push('social button geometry '+JSON.stringify(r));if(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('button')!==button)err.push('social button hit target');}
     q('[data-social-open="chat"]').click();check('chat','chat');const cp=q('#mpPanel').getBoundingClientRect(),input=q('#mpText').getBoundingClientRect(),send=q('#mpForm button').getBoundingClientRect();if(cp.height>Math.min(innerHeight*(innerHeight<=500?.62:.42),innerHeight<=500?225:270)+2||innerHeight-cp.bottom>35||input.bottom>cp.bottom||send.bottom>cp.bottom||q('#mpText').disabled)err.push('compact chat composer '+JSON.stringify({cp,input,send}));if(!q('#mpForm').getClientRects().length||q('#mpPlayers').getClientRects().length)err.push('chat visibility');q('#mpClose').click();
     q('[data-social-open="friends"]').click();check('friends','friends');if(!q('#socialPane28').getClientRects().length||q('#mpForm').getClientRects().length)err.push('friend visibility');q('[data-social-tab="search"]').click();if(!q('#socialSearch28').getClientRects().length)err.push('search visibility');q('#mpClose').click();
     return err;
    });assert.deepEqual(issues,[],'social safe viewport '+width+'x'+height+' '+JSON.stringify(issues));
   }
   await page.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
   console.log('Social29: 44px edge dock, compact bottom chat, visible composer, editable draft, portrait/landscape bounds');
   const ui=await page.evaluate(()=>{
    const q=s=>document.querySelector(s),tap=s=>{const e=q(s);if(!e||e.disabled)throw Error('missing or disabled '+s);e.click()};
    const comp=q('#lifeQuick [data-do="qc27Tab:comp"]'),pet=q('#lifeQuick [data-do="qc27Tab:pet"]');if(!comp||!pet||comp===pet)throw Error('independent companion and pet entries missing');
    comp.click();const a=q('#heading').textContent,rows=q('.qc27Cards').children.length;
    tap('[data-do="qc27Page:1"]');const next=q('.qc27Pager b').textContent;
    tap('[data-do="qc27Tab:pet"]');const b=q('#heading').textContent;
    tap('[data-do="qc27Tab:mount"]');const m=q('#heading').textContent;
    tap('[data-do="qc27Tab:food"]');const food=q('#heading').textContent;
    const first=q('.qc27Cards [data-do^="qc27Buy:food:"]');if(first&&!first.disabled){first.click();if(!q('.qc27Cards [data-do="qc27Use:food:0"]'))throw Error('purchase did not create usable item')}
    const close=q('#modal [data-do="close"]');if(close)close.click();
    return {a,b,m,food,rows,next};
   });assert(ui.a.includes('人物伙伴')&&ui.b.includes('宠物图鉴')&&ui.m.includes('坐骑市场')&&ui.food.includes('美食'));assert.equal(ui.rows,10);assert(ui.next.includes('2 / 10'));console.log('Real browser: distinct companion/pet/mount/market entries, pagination and available purchase interaction passed');
  }
  // Real browser geometry check using actual scene DOM and representative HUD content.
  if(!legacy){
   for(const [width,height] of [[320,568],[390,844],[844,390]]){
    await page.setViewport({width,height,deviceScaleFactor:2,isMobile:true,hasTouch:true});
    const report=await page.evaluate(()=>{
     const $=id=>document.getElementById(id),rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,b:r.bottom,r:r.right}},over=(a,b)=>Math.min(a.r,b.r)-Math.max(a.x,b.x)>1&&Math.min(a.b,b.b)-Math.max(a.y,b.y)>1,issues=[];
     const cloud=$('qcCloud26');if(!cloud)throw Error('missing cloud bar');
     const run=(root,ids,prepare)=>{
      root.hidden=false;prepare?.();
      const parts=ids.map(id=>{const e=id[0]==='.'?root.querySelector(id):$(id);if(!e)throw Error('missing '+id);return [id,rect(e)]});
      const cr=rect(cloud),rr=rect(root);
      for(const [id,r] of parts){if(r.w<1||r.h<1||r.x<rr.x-1||r.r>rr.r+1||r.y<rr.y-1||r.b>rr.b+1||over(r,cr))issues.push([root.id,id,r,rr,cr])}
      for(let i=0;i<parts.length;i++)for(let j=i+1;j<parts.length;j++)if(over(parts[i][1],parts[j][1]))issues.push([root.id,'overlap',parts[i],parts[j]]);
      root.hidden=true;
     };
     const aw=$('adventureWorld'),oldMode=aw.dataset.mode,vit=$('awVitals'),actions=$('awActions'),oldVit=vit.innerHTML,oldActions=actions.innerHTML;
     run(aw,['.awHead','awVitals','awCanvas','awHint','awLog','.awFoot'],()=>{aw.dataset.mode='mine';$('awTitle').innerHTML='<strong>浅层矿道 · B1</strong><small>岩厅 · 1,828金 · 09:35</small>';vit.innerHTML='<div class="awLevel"><b>Lv.5</b></div><div class="awBars"><div><span>生命160/160</span><i style="width:100%"></i></div><div class="mana"><span>法力38/50</span><i style="width:76%"></i></div></div><div class="awStats">探索中</div>';$('awHint').textContent='已探索169/217格 · 背包12金';$('awLog').textContent='发现物品，点击拾取';actions.innerHTML='<div class="p16MineTools">'+Array(4).fill('<button>采矿</button>').join('')+'</div><div class="p16MineSkills">'+Array(4).fill('<button>技能</button>').join('')+'</div><div class="p16MineUtility">'+Array(6).fill('<button>工具</button>').join('')+'</div>'});
     if(oldMode===undefined)delete aw.dataset.mode;else aw.dataset.mode=oldMode;vit.innerHTML=oldVit;actions.innerHTML=oldActions;
     const wild=$('world17'),tools=$('w17Tools'),oldTools=tools.innerHTML;
     run(wild,['.w17Head','.w17Map26','w17Canvas','w17Tip','.w17Foot'],()=>{$('w17Title').textContent='青岚森林';$('w17Info').textContent='Lv.5 · 第1天 09:35';$('w17Mini').textContent='区域1/24 · 松林与野果';$('w17Tip').textContent='点击资源开始采集';tools.innerHTML=Array(7).fill('<button>工具</button>').join('');$('w17Status').textContent='体力100/100 · 采集0/45'});
     tools.innerHTML=oldTools;
     run($('pm25Layer'),['.pm25Hud','pm25Members','pm25Canvas','pm25Log','.pm25Dock'],()=>{$('pm25Members').innerHTML=Array.from({length:8},(_,i)=>'<span>玩家'+(i+1)+' · '+(i===0?'你':'在线')+' · 0分</span>').join('');$('pm25Log').textContent='点击岩石开采'});
     return issues;
    });assert.deepEqual(report,[],'UI safe layout '+width+'x'+height+' '+JSON.stringify(report));
   }
   console.log('Real Chromium safe layout: mine, forest, party mine; 320x568, 390x844, 844x390');
  }
  console.log('Real Chromium mobile startup passed: '+(legacy?'legacy browser APIs removed':'normal browser'));await page.close();
 }
 }finally{if(browser)await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});