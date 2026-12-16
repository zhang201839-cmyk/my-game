
// v9.3: playable maps; retain the existing saved combat and economy.
const awW=360,awH=440;let aw=null,awDir=null,awGoal=null,awFx=[];
const awLayer=document.createElement('section');awLayer.id='adventureWorld';awLayer.hidden=true;
awLayer.innerHTML='<header class="awHead"><div id="awTitle"></div><button data-aw="exit">返回</button></header><div id="awVitals"></div><div class="awStage"><canvas id="awCanvas" width="720" height="880" aria-label="点击地图行走，点击矿洞、矿脉、店铺互动"></canvas><div id="awHint"></div></div><div id="awLog"></div><footer class="awFoot"><div class="awPad"><button data-move="up">▲</button><button data-move="left">◀</button><button data-move="down">▼</button><button data-move="right">▶</button></div><div id="awActions"></div></footer>';document.body.append(awLayer);
const awCanvas=$('#awCanvas'),ac=awCanvas.getContext('2d'),abtn=(c,n,k='',off=false)=>'<button data-aw="'+c+'" class="'+k+'" '+(off?'disabled':'')+'>'+n+'</button>',adist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const node=(x,y,n,cmd,k,c)=>({x,y,n,cmd,k,c});
function nodes(){const a=advState();if(aw.mode==='camp')return [...adepth.map((q,i)=>node(48+88*i,100,q[0],'advEnter:'+i,'gate',['#8cc49e','#6db5d3','#b79be1','#e4b769'][i])),node(65,237,'装备铺','advShop','shop'),node(180,237,'制造炉','advForge','forge'),node(295,237,'战斗区','advArena','arena'),node(65,365,'战宠驿站','advPet','pet'),node(295,365,'坐骑驿站','advMount','mount')];if(aw.mode==='mine'&&a.run){const r=a.run;return [node(75,385,'撤离口',r.enemy?'advRetreat':'advExtract','exit'),node(285,155,r.mined?'已搜索矿脉':mineLabels[r.d]+'矿脉','advMine','ore',['#81c6aa','#70bce1','#bd9ae9','#f0c374'][r.d]),node(77,185,r.searched&1?'工具箱 · 已搜':'废弃工具箱','advMine:1','cache','#81a6a5'),node(277,310,r.searched&2?'物资箱 · 已搜':'遗迹物资箱','advMine:2','cache','#c8ac70'),node(180,75,r.s<2?'下一层':'通关出口',r.s<2?'advNext':'advExtract','gate','#a1d0a2')]}return []}
function awOpen(mode){const a=advState(),r=a.run,du=a.arena,key=mode==='mine'&&r?'mine:'+r.d+':'+r.s:mode==='arena'&&du?'arena:'+du.lv:mode;if(!aw||aw.key!==key){aw={mode,key,x:180,y:350,ex:mode==='arena'?180:210,ey:mode==='arena'?125:172,px:158,py:360,back:true,walk:false,last:'',confirm:null};awGoal=awDir=null;awFx=[]}if(!$('#veil').hidden)closeMenu();awLayer.hidden=false;document.body.classList.add('inAdventure');awRefresh(true);awDraw(0)}
function awExit(){aw=null;awGoal=awDir=null;keys.clear();awFx=[];awLayer.hidden=true;document.body.classList.remove('inAdventure');closeMenu()}
function combatFX(e,reply){
 const {x,y,ex:tx,ey:ty}=aw;
 awFx.push({k:e.kind==='strike'?'slash':e.kind==='ward'||e.kind==='heal'||e.kind==='boost'?'ward':'magic',x,y:y-18,tx,ty:ty-18,ttl:.58});
 awFx.push({k:'heal',text:e.name,x:aw.mode==='mine'?x:clamp(x,58,302),y:y-66,ttl:.8});
 if(e.hit)awFx.push({k:'hit',text:'−'+e.hit,x:tx,y:ty-44,ttl:.8});
 if(reply?.hit)awFx.push({k:'hurt',text:'−'+reply.hit,x:x+23,y:y-26,ttl:.8});
 if(reply?.name==='冻结')awFx.push({k:'heal',text:'冻结',x:tx+42,y:ty-29,ttl:.8});
 if(prefs.sound)tone(e.kind==='strike'?57:74)
}
function awRefresh(force=false){
 if(!aw)return;
 const a=advState(),r=aw.mode==='mine'?a.run:aw.mode==='arena'?a.arena:null;
 if(aw.mode!=='camp'&&!r)return awOpen('camp');
 const sig=[aw.key,S.money,S.energy,S.minute,a.xp,gearCount(a),a.ammo,a.med,petMask(a),r?.me.hp,r?.me.mp,r?.enemy,r?.round,r?.mined,r?.searched,r?.loot?.join(','),r?.xp,r?.log,aw.confirm?.cmd,a.traits,a.slots,a.books,a.auto,a.tempo,r?.loop,!!a.arena].join('|');
 if(!force&&aw.last===sig)return;aw.last=sig;
 const lv=advLv(a),b=stats(a),u=r?.me||b,free=Q.points(a)-a.traits.length;
 awLayer.dataset.mode=aw.mode;
 const title=!r?'晴川 · 矿区营地':a.run?adepth[r.d][0]+'　'+(r.s+1)+' / 3':'赤砂原 · 本地对决';
 $('#awTitle').innerHTML='<strong>'+title+'</strong><small>'+(testMode?'∞ 金币':coins(S.money)+' 金币')+'　体力 '+S.energy+'　'+clock()+'</small>';
 const bar=(n,v,m,k)=>'<div class="'+k+'"><span>'+n+' '+v+' / '+m+'</span><i style="width:'+Math.round(100*v/m)+'%"></i></div>';
 $('#awVitals').innerHTML='<div class="awLevel"><b>Lv.'+lv+'</b><small>'+(lv===100?'MAX':(a.xp-xpAt(lv))+'/'+(xpAt(lv+1)-xpAt(lv))+' EXP')+'</small></div><div class="awBars">'+bar('生命',u.hp,b.hp,'')+bar('法力',u.mp,b.mp,'mana')+'</div><div class="awStats">攻 '+b.attack+'<br>法 '+b.magic+'</div>';
 let h='',msg='',tips='';
 if(!r){
  h=abtn('advLootMarket','战利品回收')+abtn('warehouse','仓库 / 维修')+abtn('advTalent','天赋'+(free?' · '+free:''),free?'gold':'')+abtn('advBuild','技能'+(a.books.some(Boolean)?' · 新':''))+abtn('advGear','战备 ×'+gearCount(a))+abtn('advBooks','技能书铺');
  h+=abtn('chooseMine','和平区 · 刷怪','primary wide',!!a.arena)+abtn('advArena',a.arena?'领取战利品':'战斗区 · PK','danger wide');
  if(S.energy<5||S.minute+20>1380)h+=abtn('rest','休息','wide');
  if(testMode)h+=abtn('advTestReady','测试补给','wide');
  tips='和平营地　·　点击建筑或矿洞前往';
  msg=free?'有 '+free+' 次天赋可选。试试「疾风」配「追风」，或用「悟性」加快升级。':'战力 '+fightScore(a)+'　·　宠物 '+petSquad(a).length+' 只　·　击败 '+a.kills+' 只怪物';
 }else{
  const foe=foeAt(a,r),busy=!!r.enemy;
  tips=busy?[u.shield?'护盾 '+u.shield:'',u.charge?'强化 ×'+u.charge:'',u.mirror?'反伤 ×'+u.mirror:'',u.drain?'窃取 '+Math.round(u.drain*100)+'%':'',Q.rank(a,0)?'攻速 +'+(12*Q.rank(a,0)*u.haste)+'%':'',u.stun?'冻结':'',b.pet?'助攻 '+b.pet:''].filter(Boolean).join(' · ')||'第 '+(r.round+1)+' 回合 · '+(a.auto?'自动战斗':'手动操作'):'背包 '+aload(r)+' / '+acap(a)+' 格 · 估值 '+coins(lootWorth(r.loot))+' 金';
  msg=r.log;
  h=abtn('advAuto',a.auto?'Ⅱ 暂停自动':'▷ 自动战斗',a.auto?'primary':'gold')+abtn('advTempo',a.tempo+'× 速度')+(a.run?abtn('advLootBag','查看背包'):abtn('advBuild','查看配招'))+abtn(a.run?'advRetreat':'advDuelQuit',a.run?'撤退':'认输','muted');
  if(busy){
   h+=a.slots.map((id,i)=>{
    const sk=Q.skills[id],cost=sk?.[1],cd=u.cd[i];
    return abtn(sk?'advSkill:'+i:'advBuild','<div>'+(sk?qRune(id):'＋')+'<b>'+(sk?sk[0]:'空槽')+'</b></div><small>'+(sk?(cd?'冷却 '+cd+' 回合':cost+' 蓝'+(u.mp<cost?' · 不足':'')):'配招')+'</small>','cast',!sk||!!cd||u.mp<cost||!!u.stun)
   }).join('');
   const ammo=a.ammo.reduce((n,q,i)=>n+(a.gear[0][i]?q:0),0);
   h+=abtn('advHit:1',u.stun?'解除冻结':'普攻 · 回 3 蓝','gold wide');
   if(a.run)h+=abtn('advHit:0','远程 '+ammo,'',!ammo||!!u.stun)+abtn('heal','药品','',!u.mp||!!u.stun||u.hp===b.hp||!a.med.some((n,i)=>n&&canTier(a,i+1)));
   else h+=abtn('advTalent','天赋详情','wide');
   msg=foe.name+' '+r.enemy+'/'+foe.b.hp+(r.them.shield?' 盾 '+r.them.shield:'')+'　'+(!u.mp?'蓝已空 · 普攻回蓝':r.log)
  }else{
   h+=abtn('advMine',r.mined?'查看矿脉':'挖矿','gold',!r.mined&&!a.eq[6]||r.mined&&!r.containers?.[0])+abtn('advMine:1',r.searched&1?'查看工具箱':'搜工具箱','',!!(r.searched&1)&&!r.containers?.[1])+abtn('advMine:2',r.searched&2?'查看物资箱':'搜物资箱','',!!(r.searched&2)&&!r.containers?.[2])+abtn('advLootBag','背包 · '+coins(lootWorth(r.loot))+' 金','gold')+abtn(r.s<2?'advNext':'advExtract',r.s<2?'下一层':'通关撤离','primary wide')+abtn('advExtract','撤离','wide')
  }
 }
 if(aw.confirm)h=abtn('yes','确认 '+aw.confirm.label,'danger wide')+abtn('no','取消','wide');
 $('#awActions').innerHTML=h;$('#awLog').textContent=msg;$('#awHint').textContent=tips
}
function rect(x,y,w,h,c){ac.fillStyle=c;ac.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h))}
function poly(p,c){ac.fillStyle=c;ac.beginPath();p.forEach(([x,y],i)=>i?ac.lineTo(x,y):ac.moveTo(x,y));ac.closePath();ac.fill()}
function ellipse(x,y,rx,ry,c){ac.fillStyle=c;ac.beginPath();ac.ellipse(x,y,rx,ry,0,0,Math.PI*2);ac.fill()}
function txt(s,x,y,c='#fff1cf',size=10){ac.font='bold '+size+'px system-ui,sans-serif';ac.textAlign='center';ac.textBaseline='middle';ac.lineWidth=3;ac.strokeStyle='#192329';ac.strokeText(s,x,y);ac.fillStyle=c;ac.fillText(s,x,y)}
function sprite(k,x,y,w,h){if(atlas[k]&&art.naturalWidth){ac.drawImage(art,...atlas[k],Math.round(x-w/2),Math.round(y-h),w,h);return true}return false}
function rock(x,y,s,c='#65716e'){ellipse(x,y,s*.9,s*.27,'#20262c77');poly([[x-s,y],[x-s*.84,y-s*.56],[x-s*.3,y-s],[x+s*.45,y-s*.8],[x+s*.9,y-s*.39],[x+s,y],[x+s*.4,y+2],[x-s*.6,y+2]],'#303943');poly([[x-s*.85,y-3],[x-s*.64,y-s*.55],[x-s*.3,y-s*.85],[x+s*.34,y-s*.68],[x+s*.68,y-s*.39],[x+s*.82,y-4]],c);poly([[x-s*.64,y-s*.55],[x-s*.3,y-s*.85],[x+s*.34,y-s*.68],[x+s*.04,y-s*.4]],'#ffffff20');rect(x-s*.26,y-s*.2,s*.36,2,'#252f3155')}
function gem(x,y,h,c){poly([[x-8,y],[x-9,y-h*.65],[x-2,y-h],[x+6,y-h*.8],[x+8,y-4],[x+2,y+3]],'#26313e');poly([[x-6,y-2],[x-6,y-h*.63],[x-2,y-h+2],[x+4,y-h*.77],[x+6,y-5],[x+2,y]],c);poly([[x-2,y-h+2],[x-6,y-h*.63],[x-4,y-3],[x,y-5]],'#ffffff77')}
function torch(x,y){rect(x-3,y,6,24,'#4d3d35');rect(x-2,y,3,20,'#93704d');ellipse(x,y-7,16,15,'#edb96c22');poly([[x-5,y],[x-6,y-8],[x,y-19-Math.sin(time*11)*3],[x+6,y-9],[x+5,y]],'#e18a43');poly([[x-2,y-1],[x-3,y-7],[x+1,y-13],[x+3,y-1]],'#ffe3a0')}
function gate(n,lock){const {x,y,c}=n;ellipse(x,y+4,37,12,'#17232988');poly([[x-38,y+3],[x-36,y-34],[x-24,y-54],[x-7,y-65],[x+18,y-60],[x+33,y-43],[x+38,y+3]],'#29343d');for(let i=0;i<7;i++){const a=Math.PI+i*Math.PI/6;rock(x+Math.cos(a)*28,y-3+Math.sin(a)*37,12,i%2?'#68776f':'#899087')}poly([[x-19,y+2],[x-20,y-21],[x-12,y-37],[x+1,y-44],[x+15,y-34],[x+20,y-17],[x+20,y+2]],'#111b24');rect(x-17,y-4,34,7,c+'88');rect(x-24,y+3,48,4,'#a58b69');if(lock){for(let i=-14;i<=14;i+=7)rect(x+i,y-28,3,30,'#938474');rect(x-17,y-12,34,3,'#a89a77')}else{torch(x-31,y-16);torch(x+31,y-16)}txt(n.n,x,y+17,lock?'#c6b8aa':c)}
function stall(n){const {x,y,k}=n;ellipse(x,y+3,38,10,'#1d2a2d66');if(k==='shop')sprite('shop',x,y,84,81);else if(k==='arena')sprite('hall',x,y,84,81);else if(k==='pet'||k==='mount')sprite('barn',x,y,81,76);else{rect(x-32,y-38,64,39,'#4d3f36');rect(x-29,y-35,58,33,'#9b8066');for(let i=0;i<3;i++)for(let j=0;j<4;j++)rect(x-26+j*14+(i%2?3:0),y-31+i*10,11,7,'#b29a7c');rect(x-13,y-26,26,26,'#392c2a');rect(x-10,y-22,20,18,'#bf5933');poly([[x-9,y-5],[x-8,y-16],[x-3,y-12],[x+2,y-23],[x+8,y-13],[x+9,y-5]],'#ffd16b');rect(x+11,y-61,15,28,'#65564d');rect(x+9,y-64,20,5,'#a4927b');for(let j=0;j<3;j++)ellipse(x+19+j*3,y-69-j*7-Math.sin(time+j)*3,6+j*2,4+j,'#d3bd9a33')}txt(n.n,x,y+14)}
function ground(mode,d){const p=mode==='mine'?[['#4a504c','#505a52','#626a5f','#373e3d'],['#3e5059','#4a5e66','#60727a','#293941'],['#3c4156','#4b4e67','#60627a','#292b40'],['#50434b','#63515a','#756370','#332d39']][d]:mode==='arena'?['#77634e','#826e55','#958061','#4f4650']:['#597963','#64836a','#7b916b','#344f4b'];rect(0,0,360,440,p[0]);for(let y=0;y<440;y+=12)for(let x=0;x<360;x+=12){const n=((x*17+y*31+x*y*7)>>>3)%11;rect(x,y,12,12,n<3?p[1]:n===4?p[2]:p[0]);if(n%3===0){rect(x+2,y+3,3,1,'#ffffff13');rect(x+7,y+9,4,1,'#101a2028')}}
 if(mode==='camp'){rect(145,106,70,334,'#b7a27a');rect(0,260,360,58,'#b7a27a');rect(0,118,360,35,'#b7a27a');for(let y=115;y<440;y+=11)for(let x=0;x<360;x+=11)if(x>=145&&x<215||y>=260&&y<318||y>=118&&y<153){rect(x+2,y+2,3+(x+y)%4,2,(x+y)%2?'#d1bb8b':'#a58d68')}for(let i=0;i<28;i++){let x=(i*61+21)%360,y=(i*47+172)%440;if((x<130||x>230)&&Math.abs(y-280)>35){rect(x,y,3,6,'#446448');rect(x-3,y+3,9,2,'#77976a');if(i%4===0)rect(x,y-1,3,3,'#e9d7a0')}}}
 else if(mode==='mine'){for(let i=0;i<15;i++){const y=16+i*31;rock(9+(i%3)*4,y,24,p[3]);rock(352-(i%3)*5,y+5,24,p[3])}for(let i=0;i<13;i++)rock(i*30,30+(i%3)*9,25,p[3]);for(let i=0;i<9;i++){const x=40+(i*67)%285,y=95+(i*43)%270;rock(x,y,4+i%3,p[2])}for(let y=112;y<440;y+=14)rect(156,y,48,4,'#775d49');rect(162,110,4,330,'#afb3a9');rect(194,110,4,330,'#afb3a9');rect(164,110,2,330,'#515763');rect(196,110,2,330,'#515763');rock(65,171,23,p[2]);rock(304,300,20,p[2]);rock(85,302,15,p[2]);torch(37,110);torch(326,225)}
 else{ellipse(180,210,143,161,'#b29a75');ellipse(180,210,132,150,'#907b62');ellipse(180,210,124,142,'#a9916d');for(let x=27;x<=333;x+=34){rect(x-4,45,8,22,'#50434a');rect(x-6,42,12,5,'#b9a177');rect(x-4,375,8,25,'#50434a')}}}
function monster(x,y,d,s){const boss=s===2,c=['#719b78','#6fa0ad','#8b78ae','#b58d63'][d],dark=['#3b6853','#3b6374','#534867','#6b4940'][d];ac.save();ac.translate(Math.round(x),Math.round(y));ac.scale(boss?1.3:1,boss?1.3:1);ellipse(0,1,22,6,'#18222a88');ac.translate(0,Math.round(Math.sin(time*4)*2));if(d===0&&s===0){poly([[-22,-12],[-34,-24],[-29,-6],[-15,-2],[-8,-13],[8,-13],[15,-2],[29,-6],[34,-24],[22,-12],[8,-21],[-8,-21]],'#473e5a');poly([[-9,-23],[0,-28],[9,-23],[12,-7],[0,-2],[-12,-7]],'#827292');rect(-7,-18,4,4,'#ffeaa0');rect(3,-18,4,4,'#ffeaa0')}else if(d===0&&s===1){poly([[-24,-4],[-21,-21],[-12,-32],[10,-34],[22,-22],[25,-5],[16,1],[-16,1]],'#24473c');poly([[-21,-5],[-17,-20],[-10,-29],[9,-30],[18,-20],[21,-5],[12,-1],[-12,-1]],c);rect(-14,-21,10,4,'#cee6ae');rect(-10,-15,5,6,'#263e38');rect(7,-15,5,6,'#263e38')}else{poly([[-22,-3],[-27,-18],[-19,-31],[-15,-43],[-3,-50],[15,-44],[21,-33],[29,-18],[24,-4],[14,0],[-15,0]],'#292e39');poly([[-19,-4],[-23,-18],[-13,-30],[-12,-41],[0,-45],[13,-40],[17,-29],[24,-17],[20,-5]],dark);poly([[-13,-31],[-10,-42],[0,-45],[11,-39],[13,-30],[5,-24],[-8,-25]],c);rect(-9,-35,5,5,'#fff0a6');rect(5,-35,5,5,'#fff0a6');rock(-21,-9,10,c);rock(21,-9,10,c);rock(-8,-2,8,c);rock(10,-2,8,c);if(boss){gem(-14,-42,17,'#f6bd70');gem(14,-42,17,'#f6bd70');gem(0,-49,17,'#ffce89')}}ac.restore()}
function pet(x,y,p){if(!p)return;const id=town13Species.findIndex(v=>v[0]===p[0]);if(id<0)return;ellipse(x,y,10,3,'#18222a77');town14CanvasAnimal(ac,id,x,y+Math.round(Math.sin(time*8)*1.3),id===6||id===7?36:28)}
function awLight(x,y,size,colour){
 const g=ac.createRadialGradient(x,y,1,x,y,size);
 g.addColorStop(0,colour);g.addColorStop(1,'#00000000');
 ac.fillStyle=g;ac.fillRect(x-size,y-size,size*2,size*2)
}
function atmosphere(d,r){
 if(aw.mode==='mine'){
  rect(0,0,360,440,'#00162849');
  const hue=['#56ecc5','#60c8ff','#ba96ff','#ffab66'][d];
  for(let i=0;i<12;i++){
   const x=i%2?333-i%5*6:24+i%5*6,y=30+i*35,h=14+(i*17)%27;
   gem(x+7,y+2,h*.64,hue);gem(x,y,h,hue);awLight(x,y-h*.5,43,hue+'52')
  }
  for(const [x,y] of [[37,100],[326,215]])awLight(x,y,66+4*Math.sin(8*time),'#ffbc5799');
  awLight(aw.ex,aw.ey,80,r?.s===2?'#ff786544':'#66baed39');
 }else if(aw.mode==='camp'){
  for(let j=0;j<29;j++){
   const x=(j*53)%380-8,y=j%3?30+j%5*5:435-j%5*4;
   const h=27+j%4*7;
   ellipse(x,y,16,5,'#12352c66');rect(x-3,y-22,6,22,'#64503b');
   for(let i=0;i<3;i++){
    const w=(h*.55-i*4),t=y-h*.24-i*h*.24;
    poly([[x-w,t],[x,t-h*.63],[x+w,t]],['#17453f','#246052','#368062'][i]);
    poly([[x,t-h*.63],[x+w*.25,t-3],[x+w,t]],'#9ad47f4d')
   }
  }
  for(let i=0;i<4;i++){
   const x=48+88*i;
   awLight(x,83,53,['#6cffc928','#71d4ff3a','#e288ff32','#fcbd6033'][i])
  }
  for(const [x,y] of [[22,267],[338,267],[125,357],[235,357]]){
   rect(x-2,y-33,4,33,'#473f32');rect(x-5,y-35,10,13,'#7d503a');
   rect(x-4,y-34,8,10,'#ffd584');rect(x-7,y-37,14,3,'#3e3c32');
   awLight(x,y-28,34,'#ffbd6077')
  }
  for(let i=0;i<8;i++){const x=10+i*47;rect(x,141+Math.sin(i)*3,5,3,'#e7cda2')}
 }else{
  for(let i=0;i<20;i++){
   const phi=i*Math.PI/10;
   ac.save();ac.translate(180+108*Math.cos(phi),210+129*Math.sin(phi));ac.rotate(phi);
   rect(-5,-5,10,10,'#6d433d');rect(-3,-3,6,6,'#ffbc72');ac.restore()
  }
  awLight(180,210,149,'#d36c333d')
 }
 const edge=ac.createRadialGradient(180,214,125,180,214,296);
 edge.addColorStop(0,'#0a252800');edge.addColorStop(1,'#06171d99');ac.fillStyle=edge;ac.fillRect(0,0,360,440)
}
function awDraw(dt){if(!aw)return;const a=advState(),r=aw.mode==='mine'?a.run:aw.mode==='arena'?a.arena:null,d=aw.mode==='mine'?r?.d||0:0;ac.setTransform(2,0,0,2,0,0);ac.imageSmoothingEnabled=false;ground(aw.mode,d);atmosphere(d,r);const ns=nodes();for(const [i,n] of ns.entries()){if(n.k==='gate')gate(n,aw.mode==='camp'&&advLv(a)<depthReq[i]||aw.mode==='mine'&&!!r?.enemy);else if(n.k==='ore'){rock(n.x,n.y,24);if(!r.mined){gem(n.x-10,n.y-5,27,n.c);gem(n.x+7,n.y-2,34,n.c);gem(n.x+18,n.y-1,17,n.c)}txt(n.n,n.x,n.y+15)}else if(n.k==='cache'){const done=r.searched&(n.cmd.endsWith(':1')?1:2);ellipse(n.x,n.y,27,8,'#182b3188');rect(n.x-25,n.y-25,50,25,done?'#394b4d':n.c);rect(n.x-25,n.y-29,50,7,done?'#24383d':'#d5c499');rect(n.x-19,n.y-25,4,25,'#4a5554');rect(n.x+15,n.y-25,4,25,'#4a5554');rect(n.x-4,n.y-15,8,6,done?'#68797a':'#ffe6a8');txt(n.n,n.x,n.y+14)}else if(n.k==='exit'){ellipse(n.x,n.y,24,9,'#203c3d');ellipse(n.x,n.y-1,18,6,'#7ba98e');rect(n.x-2,n.y-27,4,25,'#8b6950');rect(n.x+2,n.y-27,23,15,'#8ac5a4');txt(n.n,n.x,n.y+15)}else stall(n)}
 if(awGoal)ellipse(awGoal.x,awGoal.y,9,4,'#f5e2a477');if(r?.enemy){const f=foeAt(a,r),foe=[f.name,f.b.hp];if(aw.mode==='arena')sprite('p50',aw.ex,aw.ey,43,47);else monster(aw.ex,aw.ey,d,r.s);rect(aw.ex-30,aw.ey-72,60,6,'#202631');rect(aw.ex-29,aw.ey-71,58*r.enemy/foe[1],4,'#d77065');txt(foe[0],aw.ex,aw.ey-81,'#ffe1a9')}else if(r&&aw.mode==='mine')sprite('gold',aw.ex,aw.ey,20,20);
 if(r){
  const u=r.me;
  const aura=ac.createRadialGradient(aw.x,aw.y-20,5,aw.x,aw.y-20,53);
  aura.addColorStop(0,u.charge?'#ffab5088':'#62ead639');aura.addColorStop(1,'#8efcfa00');
  ac.fillStyle=aura;ac.fillRect(aw.x-55,aw.y-75,110,110);
  if(u.shield||u.mirror){ac.strokeStyle=u.mirror?'#cdabff':'#84daff';ac.lineWidth=2;ac.beginPath();ac.arc(aw.x,aw.y-21,28+Math.sin(time*5),0,Math.PI*2);ac.stroke()}
  for(let i=0;i<25;i++){
    const x=(i*137+Math.sin(time+i)*9)%360,y=440-((i*67+time*12)%440);
    rect(x,y,1.8,1.8,i%2?'#ffcf8188':'#9effe888')
  }
 }
 ellipse(aw.x,aw.y,14,5,'#17222a88');sprite('p0'+((aw.back?3:0)+(aw.walk?1+Math.floor(time*9)%2:0)),aw.x,aw.y,43,47);if(a.eq[2])rect(aw.x-9,aw.y-42,18,4,['#a18f70','#a1bdc6','#b9a1dc','#edc57d'][a.eq[2]-1]);txt(prefs.name,aw.x,aw.y-53,'#f7f3ce');petSquad(a).forEach((p,i)=>pet(clamp(aw.px+(i%3)*23-23,14,346),clamp(aw.py+Math.floor(i/3)*22,30,430),p));
 for(const e of awFx){ac.save();ac.globalAlpha=Math.min(1,e.ttl/.22);if(e.k==='ward'){ac.strokeStyle='#87eaff';ac.lineWidth=3;ac.beginPath();ac.arc(e.x,e.y,32-e.ttl*13,0,Math.PI*2);ac.stroke()}else if(e.k==='shot'){ac.strokeStyle='#ffd889';ac.lineWidth=2;ac.beginPath();ac.moveTo(e.x,e.y);ac.lineTo(e.tx,e.ty);ac.stroke();ellipse(e.tx,e.ty,7,7,'#fff2ad99')}else if(e.k==='magic'){ellipse(e.tx,e.ty,18,11,'#87c7ff77');gem(e.tx,e.ty,25,'#8bbcff')}else if(e.k==='slash'){ac.strokeStyle='#ffe8bc';ac.lineWidth=4;ac.beginPath();ac.arc(e.tx,e.ty,23,-2.2,.2);ac.stroke()}else if(e.k==='mine'){for(let i=0;i<6;i++)rect(e.x+Math.cos(i)*e.ttl*22,e.y+Math.sin(i)*e.ttl*22,4,4,'#fff1a8')}else txt(e.text,e.x,e.y-(1-e.ttl/.8)*28,e.k==='heal'?'#b9f7a2':'#ffbe9d',16);ac.restore();e.ttl-=dt}awFx=awFx.filter(e=>e.ttl>0)}
function move(x,y,cmd=null,radius=3){awGoal={x:clamp(x,22,338),y:clamp(y,57,413),cmd,radius};awDir=null}
function awAction(cmd,fromMap=false,arrived=false){if(!aw)return;const a=advState(),r=aw.mode==='mine'?a.run:aw.mode==='arena'?a.arena:null;if(cmd==='exit'){if(r)r.loop=false;awExit();return toast('已返回小镇，副本进度保留')}if(cmd==='no'){aw.confirm=null;return awRefresh(true)}if(cmd==='yes'){const c=aw.confirm?.cmd;aw.confirm=null;if(c){if(c==='advNext'||c==='advExtract'){const n=nodes().find(n=>n.cmd===c);if(n&&adist(aw,n)>38){move(n.x,n.y,c,30);return awRefresh(true)}return awAction(c,false,true)}advCommand(c)}return awRefresh(true)}if((cmd==='advNext'||cmd==='advExtract')&&!arrived&&a.run&&!r.enemy&&(r.containers||[]).some(q=>q?.some(n=>n>0))){aw.confirm={cmd,label:'放弃本层未拾取物品'};return awRefresh(true)}if(cmd==='advRetreat'||cmd==='advDuelQuit'){aw.confirm={cmd,label:cmd==='advRetreat'?'放弃战利品':'认输并结算'};return awRefresh(true)}if(cmd==='rest'){awExit();return dispatch('rest')}
 if(cmd==='chooseMine')return chooseMine();
 if(aw.mode==='camp'&&cmd.startsWith('advEnter:')&&arrived)return chooseMine(+cmd.split(':')[1]);
 if(cmd==='advLoop'&&r&&!r.loop)toast('连刷会反复扣门票与维修费，随时可停止');
 if(cmd==='heal'){let h=hint('治疗消耗一个回合。');for(let i=0;i<4;i++)h+=row('heart',ag[i]+'回血药','剩余 '+a.med[i]+' · 恢复 '+aheals[i],btn('awHeal:'+i,'使用','good',!a.med[i]||!canTier(a,i+1)));return custom('使用药品',h)}
 if(!arrived&&r){if((cmd.startsWith('advHit:')||cmd.startsWith('advSkill:'))&&r.enemy){const k=+cmd.split(':')[1],range=cmd.startsWith('advSkill:')?135:k===1?55:152;if(adist(aw,{x:aw.ex,y:aw.ey})>range){move(aw.ex,aw.ey,cmd,range-5);return}}if((cmd==='advMine'||cmd.startsWith('advMine:')||['advNext','advExtract'].includes(cmd))){if(r.enemy)return toast('先击败当前怪物');const n=nodes().find(n=>n.cmd===cmd);if(n&&adist(aw,n)>38){move(n.x,n.y,cmd,30);return}}}
 if(!arrived&&aw.mode==='camp'&&fromMap){const n=nodes().find(n=>n.cmd===cmd);if(n&&adist(aw,n)>38){move(n.x,n.y,cmd,30);return}}
 if(cmd==='warehouse')return warehousePage();
 if(cmd.startsWith('advSkill:')||cmd.startsWith('advHit:'))awGoal=null;
 if(aw.mode==='camp'&&cmd.startsWith('advEnter:'))return chooseMine(+cmd.split(':')[1]);
 const old=aw.key;advCommand(cmd);
 if(aw&&aw.key===old){if(cmd==='advMine'||cmd.startsWith('advMine:')){const n=nodes().find(n=>n.cmd===cmd);if(n)awFx.push({k:'mine',x:n.x,y:n.y-18,ttl:.65})}awRefresh(true)}
}
function awTick(dt){if(!aw||awLayer.hidden)return false;const a=advState(),r=aw.mode==='mine'?a.run:aw.mode==='arena'?a.arena:null;if(aw.mode!=='camp'&&!r){awOpen('camp');return true}if($('#veil').hidden&&!aw.confirm){const dx=Number(awDir==='right'||keys.has('arrowright')||keys.has('d'))-Number(awDir==='left'||keys.has('arrowleft')||keys.has('a')),dy=Number(awDir==='down'||keys.has('arrowdown')||keys.has('s'))-Number(awDir==='up'||keys.has('arrowup')||keys.has('w'));aw.walk=false;
 if(dx||dy){awGoal=null;const n=Math.hypot(dx,dy);aw.x=clamp(aw.x+dx/n*dt*114,22,338);aw.y=clamp(aw.y+dy/n*dt*114,57,413);aw.back=dy<0;aw.walk=true}
 else if(awGoal){const g=awGoal,h=adist(aw,g),m=dt*120;if(h<=g.radius+m+.05){if(h>g.radius&&h>.01){aw.x+=(g.x-aw.x)*(h-g.radius)/h;aw.y+=(g.y-aw.y)*(h-g.radius)/h}awGoal=null;if(g.cmd)awAction(g.cmd,false,true)}else{aw.back=g.y<aw.y;aw.x+=(g.x-aw.x)*m/h;aw.y+=(g.y-aw.y)*m/h;aw.walk=true}}
 if(aw&&r?.enemy&&aw.mode==='mine'&&adist(aw,{x:aw.ex,y:aw.ey})<135&&adist(aw,{x:aw.ex,y:aw.ey})>48){const h=adist(aw,{x:aw.ex,y:aw.ey}),m=Math.min(dt*29,h-48);aw.ex+=(aw.x-aw.ex)*m/h;aw.ey+=(aw.y-aw.ey)*m/h}}
 if(!aw)return true;if(r&&r===(a.run||a.arena)&&!aw.walk)autoStep(a,r,dt);if(!aw)return true;aw.px+=(aw.x-22-aw.px)*Math.min(1,dt*7);aw.py+=(aw.y+9-aw.py)*Math.min(1,dt*7);awRefresh();awDraw(dt);return true}
awCanvas.onpointerdown=e=>{if(!aw||!$('#veil').hidden||aw.confirm)return;const b=awCanvas.getBoundingClientRect(),scale=Math.min(b.width/awW,b.height/awH),x=(e.clientX-b.left-(b.width-awW*scale)/2)/scale,y=(e.clientY-b.top-(b.height-awH*scale)/2)/scale,n=nodes().find(n=>Math.hypot(n.x-x,n.y-16-y)<39);if(n){awAction(n.cmd,true)}else if(aw.mode!=='camp'&&Math.hypot(aw.ex-x,aw.ey-15-y)<34)move(aw.ex,aw.ey,null,45);else move(x,y)};
awLayer.onpointerdown=e=>{const b=e.target.closest('[data-move]');if(!b||!aw)return;e.preventDefault();awDir=b.dataset.move;awGoal=null;awLayer.setPointerCapture(e.pointerId)};
awLayer.onpointerup=awLayer.onpointercancel=awLayer.onlostpointercapture=()=>{awDir=null};awLayer.onclick=e=>{const b=e.target.closest('[data-aw]');if(b&&!b.disabled)awAction(b.dataset.aw)};
window.addEventListener('blur',()=>{awDir=null;keys.clear()});const awOldKeys=window.onkeydown;window.onkeydown=e=>{if(zoneSession&&e.key==='Escape')return zoneCommand('close');if(aw&&$('#veil').hidden){const k=e.key.toLowerCase();if(['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d'].includes(k)){e.preventDefault();keys.add(k);return}if(k==='escape'){awExit();return}}return awOldKeys(e)};
const oldDraw=drawInterior;drawInterior=dt=>awTick(dt)||oldDraw(dt);
const oldAdvCommand=advCommand;advCommand=function(cmd){if(cmd.startsWith('awHeal:')){const n=+cmd.split(':')[1];if(Number.isInteger(n)&&n>=0&&n<4){closeMenu();awAction('advHeal:'+n)}return true}return oldAdvCommand(cmd)};

const minePoint=k=>({x:(k%mineCols+.5)*32,y:(Math.floor(k/mineCols)+.5)*32});
const mineCell=(x,y)=>Math.floor(clamp(y,0,mineRows*32-1)/32)*mineCols+Math.floor(clamp(x,0,mineCols*32-1)/32);
let mineCam={x:0,y:0,w:360,h:440},minePath=[],mineSelected=-1;
function mineNodes(r){const m=mineMap(r),out=m.sites.map((q,i)=>({...minePoint(q.k),k:q.kind,i,cell:q.k,cmd:'advMine:'+i})).filter(q=>r.hits[q.i]>0||r.containers[q.i]?.some(Boolean));for(let i=0;i<m.waves;i++)if(r.containers[18+i]?.some(Boolean))out.push({...minePoint(r.dropCells[i]),k:'drop',i:18+i,cell:r.dropCells[i],cmd:'advMine:'+(18+i)});out.push({...minePoint(m.start),k:'exit',i:-1,cell:m.start,cmd:'advExtract'});if(mineLadderReady(r)){const k=['infested','boss'].includes(m.type)?r.dropCells[m.waves-1]:m.sites[m.hidden].k;out.push({...minePoint(k),k:'ladder',i:-2,cell:k,cmd:r.floor===30?'advExtract':'advNext'})}return out}
function mineAtExit(r){return !!aw&&mineNodes(r).some(n=>(n.k==='exit'||n.k==='ladder'&&r.floor===30)&&adist(aw,n)<44)}
function mineLine(r,a,b){const m=mineMap(r),d=adist(a,b),steps=Math.max(1,Math.ceil(d/9)),last=mineCell(b.x,b.y),blocked=new Set(m.sites.filter((q,i)=>r.hits[i]>0).map(q=>q.k));for(let i=1;i<steps;i++){const k=mineCell(a.x+(b.x-a.x)*i/steps,a.y+(b.y-a.y)*i/steps);if(!m.tiles[k]||k!==last&&blocked.has(k))return false}return true}
function mineEnemyStep(r,dt){if(!r.enemy)return;const m=mineMap(r),a={x:aw.ex,y:aw.ey},distance=adist(a,aw),free=k=>m.tiles[k]&&!m.sites.some((n,i)=>n.k===k&&r.hits[i]);if(distance<37){aw.enemyGoal=null;return}if(aw.enemyGoal){const q=aw.enemyGoal,h=adist(a,q),step=Math.min(h,dt*(distance<145?62:29));if(h<2){aw.enemyGoal=null;aw.enemyWait=.4}else{aw.ex+=(q.x-aw.ex)*step/h;aw.ey+=(q.y-aw.ey)*step/h;r.enemyCell=mineCell(aw.ex,aw.ey)}return}aw.enemyWait=(aw.enemyWait??.8)-dt;if(aw.enemyWait>0)return;const at=mineCell(aw.ex,aw.ey),choices=mineNeighbors(at).filter(free);if(!choices.length)return;const chase=distance<145&&mineLine(r,a,aw);if(chase)choices.sort((x,y)=>adist(minePoint(x),aw)-adist(minePoint(y),aw));const k=chase?choices[0]:choices[Math.floor(Math.random()*choices.length)];if(!chase||adist(minePoint(k),aw)<distance)aw.enemyGoal=minePoint(k);aw.enemyWait=chase?.25:1.15}
function mineRoute(r,x,y,radius=0){const m=mineMap(r),start=mineCell(aw.x,aw.y),target=mineCell(x,y),blocked=new Set(m.sites.filter((q,i)=>r.hits[i]>0).map(q=>q.k)),prev=new Int32Array(m.tiles.length);prev.fill(-2);prev[start]=-1;const queue=[start];let best=start,dist=Infinity;for(let j=0;j<queue.length;j++){const k=queue[j],d=adist(minePoint(k),{x,y});if(d<dist){best=k;dist=d}if((k===target||radius&&d<=radius)&&mineLine(r,minePoint(k),{x,y})){best=k;dist=d;break}for(const n of mineNeighbors(k))if(m.tiles[n]&&!blocked.has(n)&&prev[n]===-2){prev[n]=k;queue.push(n)}}if(radius&&(dist>radius||!mineLine(r,minePoint(best),{x,y})))return null;const list=[];for(let k=best;k!==-1;k=prev[k])list.push(minePoint(k));return list.reverse().slice(1)}
function mineMove(x,y,cmd=null,radius=0){const r=advState().run;if(!r)return;if(cmd&&adist(aw,{x,y})<=radius&&mineLine(r,aw,{x,y})){minePath=[];awGoal=null;return awAction(cmd,false,true)}const path=mineRoute(r,x,y,radius);if(!path)return toast('前方被岩石挡住，请先开采');minePath=path;awGoal={cmd,x,y,radius};if(!path.length){awGoal=null;if(cmd)awAction(cmd,false,true)}}
function mineReveal(r){const k=mineCell(aw.x,aw.y),cx=k%mineCols,cy=Math.floor(k/mineCols);for(let y=Math.max(0,cy-4);y<=Math.min(mineRows-1,cy+4);y++)for(let x=Math.max(0,cx-4);x<=Math.min(mineCols-1,cx+4);x++)if(Math.hypot(x-cx,y-cy)<=4.3)r.seen[y*mineCols+x]=1;r.pos=k}
const mineOldOpen=awOpen,mineOldDraw=awDraw,mineOldTick=awTick,mineOldRefresh=awRefresh,mineOldAction=awAction,mineOldPointer=awCanvas.onpointerdown;
awOpen=function(mode){if(mode!=='mine'){awCanvas.width=720;awCanvas.height=880;return mineOldOpen(mode)}const r=advState().run;if(!r)return mineOldOpen('camp');const m=mineMap(r),key='deep:'+r.d+':'+r.floor+':'+r.mineSeed;if(!aw||aw.key!==key){const pos=minePoint(r.pos),enemy=minePoint(r.enemyCell);aw={mode,key,x:pos.x,y:pos.y,ex:enemy.x,ey:enemy.y,px:pos.x-18,py:pos.y+13,walk:false,back:true,last:'',confirm:null};awGoal=awDir=null;minePath=[];awFx=[];mineSelected=-1}if(!$('#veil').hidden)closeMenu();awLayer.hidden=false;awLayer.dataset.mode='mine';document.body.classList.add('inAdventure');mineReveal(r);awRefresh(true);awDraw(0)};
awDraw=function(dt){if(!aw||aw.mode!=='mine')return mineOldDraw(dt);const a=advState(),r=a.run;if(!r)return;const b=awCanvas.getBoundingClientRect();if(!b.width||!b.height)return;const dpr=Math.min(2,devicePixelRatio||1),w=Math.round(b.width*dpr),h=Math.round(b.height*dpr);if(awCanvas.width!==w||awCanvas.height!==h){awCanvas.width=w;awCanvas.height=h}const scale=Math.max(1.1,Math.min(1.85,b.width/310),b.width/800,b.height/640);mineCam.w=b.width/scale;mineCam.h=b.height/scale;mineCam.x=clamp(aw.x-mineCam.w/2,0,Math.max(0,800-mineCam.w));mineCam.y=clamp(aw.y-mineCam.h/2,0,Math.max(0,640-mineCam.h));ac.setTransform(w/mineCam.w,0,0,h/mineCam.h,-mineCam.x*w/mineCam.w,-mineCam.y*h/mineCam.h);ac.imageSmoothingEnabled=false;
const m=mineMap(r),pal=[['#a08a66','#c1aa82','#51483d','#d0aa72','#8fd6ac'],['#3c5767','#658494','#293e50','#91c7dc','#8adbe6'],['#4d425e','#77638a','#342d46','#b49bd5','#be96f4'],['#614438','#8e634d','#42342e','#d3a46c','#ffd07e']][r.d];rect(0,0,800,640,pal[2]);
for(let i=0;i<m.tiles.length;i++){const x=i%25*32,y=Math.floor(i/25)*32;if(x+32<mineCam.x||x>mineCam.x+mineCam.w||y+32<mineCam.y||y>mineCam.y+mineCam.h)continue;const v=(i*17+r.mineSeed)%11;if(!m.tiles[i]){if(m.type==='晶湖洞室'&&i%25>11&&i%25<16&&Math.floor(i/25)>5&&Math.floor(i/25)<15){rect(x,y,32,32,'#285969');for(let j=0;j<3;j++)rect(x+((i*11+j*9+Math.floor(time*5))%22),y+5+j*9,8,2,'#508a9b');continue}if(m.tiles[i+25]){rect(x,y+5,32,26,pal[0]);rect(x+1,y+4,30,6,pal[1]);rect(x+3,y+17,25,2,pal[2]);rect(x+15,y+8,2,9,pal[2]);rect(x+3,y+6,11,8,pal[1]);rect(x+18,y+19,11,8,pal[1]+'99');rect(x+3,y+28,26,4,pal[2]);if(v%4===0){rect(x+14,y+9,4,14,'#835a39');rect(x+11,y+6,10,7,'#f7ae55');rect(x+14,y+4,4,6,'#fff0ab')}}else if(v<3)rock(x+16,y+23,13,pal[0]);continue}rect(x,y,32,32,pal[0]);for(let j=0;j<5;j++){const k=(i*97+j*71+r.mineSeed)>>>0,ox=k%29,oy=(k>>>5)%29;rect(x+ox,y+oy,2+k%3,1+(k%2),j%3===0?pal[1]+'99':pal[2]+'50')}if(!m.tiles[i-25]){rect(x,y,32,4,pal[2]);rect(x,y+4,32,2,pal[1])}if(i%25>0&&!m.tiles[i-1])rect(x,y,3,32,pal[2]+'88');rect(x+v*2,y+5,5,2,pal[3]+'70');if(v%3===0){rect(x+4,y+21,8,2,pal[2]+'80');rect(x+21,y+12,2,4,pal[2]+'80')}if(m.type==='废弃矿场'&&i%25%5===0){rect(x+6,y,2,32,pal[3]);rect(x+24,y,2,32,pal[3]);rect(x+3,y+11,26,4,'#715540')}}
for(const n of mineNodes(r)){if(!r.seen[n.cell])continue;const {x,y,k}=n;if(k==='exit'||k==='ladder'){rect(x-15,y-11,30,23,'#1a2225');rect(x-15,y-12,30,3,'#d4b17b');for(let j=0;j<4;j++)rect(x-10,y-7+j*5,20,2,'#a58b69');txt(k==='exit'?'返回入口':r.floor===30?'通关出口':'下层楼梯',x,y+19,k==='exit'?'#ade5ae':'#ffe0a0');continue}
if(k==='drop'||!r.hits[n.i]){ellipse(x,y,11,5,'#25282c88');gem(x-3,y,11,'#e8cf83');gem(x+6,y,8,'#90d9b8');continue}if(['crate','relic','barrel'].includes(k)){ellipse(x,y,16,5,'#30271e88');rect(x-13,y-22,26,22,k==='relic'?'#b49b5d':'#a37346');rect(x-14,y-24,28,5,'#d3b178');rect(x-10,y-17,4,16,'#71553e');rect(x+6,y-17,4,16,'#71553e');rect(x-3,y-12,6,6,'#edcb7c')}else{rock(x,y,15,pal[1]);if(k==='vein'||k==='ore'){gem(x-5,y-5,k==='vein'?25:17,pal[4]);gem(x+6,y-2,17,pal[4])}if(r.hits[n.i]<m.sites[n.i].hits){ac.strokeStyle='#252e31';ac.lineWidth=2;ac.beginPath();ac.moveTo(x-7,y-13);ac.lineTo(x+2,y-8);ac.lineTo(x-4,y-3);ac.stroke()}}if(n.i===mineSelected)txt(mineSiteLabel(r,n.i)+' · '+r.hits[n.i],x,y+15,'#ffe7a9')}
if(r.enemy&&r.seen[mineCell(aw.ex,aw.ey)]){monster(aw.ex,aw.ey,r.d,r.s);rect(aw.ex-22,aw.ey-58,44,5,'#1b262c');rect(aw.ex-21,aw.ey-57,42*r.enemy/foeAt(a,r).b.hp,3,'#e87970');txt(foeAt(a,r).name,aw.ex,aw.ey-65,'#ffe5b9',9)}
if(awGoal)ellipse(awGoal.x,awGoal.y,8,4,'#fff0ae77');petSquad(a).forEach((p,i)=>pet(aw.px+(i%3)*15,aw.py+Math.floor(i/3)*14,p));ellipse(aw.x,aw.y,12,4,'#1a282c88');sprite('p0'+((aw.back?3:0)+(aw.walk?1+Math.floor(time*9)%2:0)),aw.x,aw.y,42,49);txt(prefs.name,aw.x,aw.y-53,'#fff1cf',10);
for(const e of awFx){ac.save();ac.globalAlpha=Math.min(1,e.ttl/.2);if(e.k==='mine'){const phase=Math.max(0,e.ttl/.7),angle=-1.8+Math.sin(phase*Math.PI)*2.8;ac.save();ac.translate(aw.x+10,aw.y-18);ac.rotate(angle);rect(-2,-21,4,25,'#ad8356');rect(-11,-24,22,5,'#b8ccd1');rect(-12,-20,3,6,'#74858a');rect(9,-20,3,6,'#74858a');ac.restore();for(let i=0;i<7;i++)rect(e.x+Math.cos(i)*e.ttl*24,e.y+Math.sin(i)*e.ttl*24,3,3,pal[4])}else if(e.text)txt(e.text,e.x,e.y-(1-e.ttl/.8)*20,'#ffe2a4',13);else if(e.tx!==undefined){ac.strokeStyle=e.k==='slash'?'#ffe2a4':'#9adfff';ac.lineWidth=3;ac.beginPath();ac.arc(e.tx,e.ty,18,-2.2,.8);ac.stroke()}ac.restore();e.ttl-=dt}awFx=awFx.filter(e=>e.ttl>0);
for(let i=0;i<m.tiles.length;i++){const x=i%25*32,y=Math.floor(i/25)*32;if(!r.seen[i])rect(x,y,32,32,m.tiles[i]?'#1d29349a':'#1d293438');else if(Math.hypot(x+16-aw.x,y+16-aw.y)>180)rect(x,y,32,32,'#1d29342e')}const x=mineCam.x+mineCam.w-85,y=mineCam.y+10;rect(x-3,y-3,81,66,'#111c22da');for(let i=0;i<m.tiles.length;i++)if(r.seen[i]&&m.tiles[i])rect(x+i%25*3,y+Math.floor(i/25)*3,3,3,'#85987a');const k=mineCell(aw.x,aw.y);rect(x+k%25*3,y+Math.floor(k/25)*3,3,3,'#ffe07b')
};
awRefresh=function(force=false){if(!aw||aw.mode!=='mine')return mineOldRefresh(force);const a=advState(),r=a.run;if(!r)return awOpen('camp');const m=mineMap(r),b=stats(a),u=r.me,lv=advLv(a),sig=[aw.key,r.floor,r.enemy,r.round,r.hits.join(),r.ladder,r.loot.join(),r.log,a.auto,a.tempo,S.money,aw.confirm?.cmd,r.pos,u.hp,u.mp,a.slots.join()].join('|');if(!force&&aw.last===sig)return;aw.last=sig;const kind={boss:'首领层',infested:'怪物层',treasure:'藏宝层'}[m.type]||m.type;$('#awTitle').innerHTML='<strong>'+adepth[r.d][0]+' · B'+(r.d*30+r.floor)+'</strong><small>'+kind+'　'+coins(S.money)+'金　'+clock()+'</small>';const bar=(n,v,max,k)=>'<div class="'+k+'"><span>'+n+' '+v+'/'+max+'</span><i style="width:'+100*v/max+'%"></i></div>';$('#awVitals').innerHTML='<div class="awLevel"><b>Lv.'+lv+'</b><small>'+r.floor+'/30层</small></div><div class="awBars">'+bar('生命',u.hp,b.hp,'')+bar('法力',u.mp,b.mp,'mana')+'</div><div class="awStats">'+(r.ladder?'楼梯✓':'探索中')+'</div>';
let h='<div class="p16MineTools">'+abtn('deepPick','开采','gold')+(r.enemy?abtn('advHit:1','攻击','primary'):abtn('deepNext',r.floor===30?'通关':'下层','',!mineLadderReady(r)))+abtn('advLootBag','背包 '+aload(r)+'/'+acap(a))+abtn('advAuto',a.auto?'自动✓':'自动关',a.auto?'primary':'')+'</div>';
if(r.enemy){const skills=a.slots.map((id,i)=>id<0?'':abtn('advSkill:'+i,Q.skills[id][0]+' '+Q.skills[id][1]+'蓝','magic',u.mp<Q.skills[id][1]||!!u.cd[i])).join('');h+='<div class="p16MineSkills">'+skills+(a.ammo.some((n,i)=>n&&a.gear[0][i])?abtn('advHit:0','远程'):'')+'</div>'}
h+='<div class="p16MineUtility">'+(r.enemy?abtn('deepNext','下层','',!mineLadderReady(r)):'')+abtn('deepExit','撤离入口')+abtn('heal','药品')+abtn('advTempo',a.tempo+'×')+abtn('friends','好友')+abtn('advRetreat','放弃','danger')+'</div>';if(aw.confirm)h='<div class="p16MineUtility">'+abtn('yes','确认 '+aw.confirm.label,'danger')+abtn('no','取消')+'</div>';$('#awActions').innerHTML=h;$('#awLog').textContent=r.log;$('#awHint').textContent='已探索 '+m.tiles.filter((v,i)=>v&&r.seen[i]).length+'/'+m.tiles.filter(Boolean).length+' 格 · 背包 '+coins(lootWorth(r.loot))+'金'};
awAction=function(cmd,fromMap=false,arrived=false){if(!aw||aw.mode!=='mine')return mineOldAction(cmd,fromMap,arrived);if(cmd==='friends'){if(typeof mpOpenDialog==='function')mpOpenDialog();return}const a=advState(),r=a.run;if(!r)return;const ns=mineNodes(r);if(cmd==='exit'){mineReveal(r);asave();return awExit()}if(cmd==='no'){aw.confirm=null;aw.justConfirmed=false;return awRefresh(true)}if(cmd==='yes'){const c=aw.confirm?.cmd;aw.confirm=null;aw.justConfirmed=true;if(c)return awAction(c,false,true);return awRefresh(true)}if(cmd==='advRetreat'&&!arrived){aw.confirm={cmd,label:'放弃本局物资'};return awRefresh(true)}if(cmd==='deepPick'){const n=ns.filter(n=>n.i>=0&&r.seen[n.cell]).sort((x,y)=>Number(y.i===mineSelected)-Number(x.i===mineSelected)||adist(aw,x)-adist(aw,y))[0];if(!n)return toast('请先探索附近房间');cmd=n.cmd}if(cmd==='deepNext'){const n=ns.find(n=>n.k==='ladder');if(!n)return toast('楼梯尚未发现');return mineMove(n.x,n.y,n.cmd,36)}if(cmd==='deepExit'){const n=ns.find(n=>n.k==='exit');return mineMove(n.x,n.y,'advExtract',36)}
if(cmd.startsWith('advMine:')){const i=+cmd.split(':')[1],n=ns.find(n=>n.i===i);if(!n||!r.seen[n.cell])return;if(!arrived&&(adist(aw,n)>39||!mineLine(r,aw,n)))return mineMove(n.x,n.y,cmd,39);if(adist(aw,n)>45||!mineLine(r,aw,n))return;mineSelected=i;awFx.push({k:'mine',x:n.x,y:n.y-8,ttl:.7});mineReveal(r);return mineOre(a,i)}
if(cmd==='advNext'||cmd==='advExtract'){const n=ns.find(n=>n.cmd===cmd&&adist(aw,n)<44);if(!n){const q=ns.find(n=>n.cmd===cmd);if(q)return mineMove(q.x,q.y,cmd,36);return}if(ns.some(n=>n.i>=0&&r.containers[n.i]?.some(Boolean)))toast('未拾取物品留在本层');aw.justConfirmed=false;mineReveal(r);return advCommand(cmd)}
if(cmd.startsWith('advHit:')||cmd.startsWith('advSkill:')){if(!r.enemy)return;const range=cmd.startsWith('advSkill:')?126:cmd==='advHit:0'?145:48;if(adist(aw,{x:aw.ex,y:aw.ey})>range||!mineLine(r,aw,{x:aw.ex,y:aw.ey})){if(arrived)return;return mineMove(aw.ex,aw.ey,cmd,range-4)}minePath=[];awGoal=null;return advCommand(cmd)}return mineOldAction(cmd,fromMap,arrived)};
awTick=function(dt){if(!aw||aw.mode!=='mine')return mineOldTick(dt);const a=advState(),r=a.run;if(!r){awOpen('camp');return true}if($('#veil').hidden&&!aw.confirm){let dx=Number(awDir==='right'||keys.has('arrowright')||keys.has('d'))-Number(awDir==='left'||keys.has('arrowleft')||keys.has('a')),dy=Number(awDir==='down'||keys.has('arrowdown')||keys.has('s'))-Number(awDir==='up'||keys.has('arrowup')||keys.has('w'));aw.walk=false;if(dx||dy){minePath=[];awGoal=null;let n=Math.hypot(dx,dy),x=aw.x+dx/n*dt*135,y=aw.y+dy/n*dt*135,k=mineCell(x,y),m=mineMap(r);if(m.tiles[k]&&!m.sites.some((q,i)=>q.k===k&&r.hits[i])){aw.x=x;aw.y=y;aw.walk=true;aw.back=dy<0}}else if(awGoal){const q=minePath[0];if(!q){const goal=awGoal;awGoal=null;mineReveal(r);asave();if(goal.cmd)awAction(goal.cmd,false,true)}else{const d=adist(aw,q),step=Math.min(d,dt*165);if(d<2)minePath.shift();else{aw.x+=(q.x-aw.x)*step/d;aw.y+=(q.y-aw.y)*step/d;aw.walk=true;aw.back=q.y<aw.y}}}if(!aw||a.run!==r)return true;mineReveal(r);mineEnemyStep(r,dt);if(!aw.walk)autoStep(a,r,dt)}if(!aw||a.run!==r)return true;aw.px+=(aw.x-19-aw.px)*Math.min(1,dt*6);aw.py+=(aw.y+10-aw.py)*Math.min(1,dt*6);awRefresh();awDraw(dt);return true};
awCanvas.onpointerdown=e=>{if(!aw||aw.mode!=='mine')return mineOldPointer(e);if(!$('#veil').hidden||aw.confirm)return;const b=awCanvas.getBoundingClientRect(),x=mineCam.x+(e.clientX-b.left)/b.width*mineCam.w,y=mineCam.y+(e.clientY-b.top)/b.height*mineCam.h,r=advState().run;if(!r)return;const ns=mineNodes(r).filter(n=>r.seen[n.cell]).sort((a,b)=>Number(b.k==='ladder')-Number(a.k==='ladder'));const n=ns.find(n=>Math.hypot(n.x-x,n.y-8-y)<20);if(n){mineSelected=n.i;return awAction(n.cmd,true)}if(r.enemy&&Math.hypot(aw.ex-x,aw.ey-15-y)<27)return awAction('advHit:1');mineMove(x,y)};

