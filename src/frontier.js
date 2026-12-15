// Join only on an explicit action. Keep the active character and build locked
// until this encounter settles. No town name, family data or save is uploaded.
let zoneSession=null;
const zoneKey='qingchuan.frontier.10';

const arenaPets=a=>{const m=petMask(a),ids=battlePets.map((_,i)=>i).filter(i=>m&(1<<i));if(m&256)ids.push(life().pet.type==='狗'?8:9);return ids};

let arenaOrderKey='',arenaOrders=[],arenaUnit=0,arenaReady=[],arScene=null,arBusy=false,arToken=0,arTimer=null,arLast='';
const arLayer=document.createElement('section');arLayer.id='arenaFull';arLayer.hidden=true;document.body.append(arLayer);
const arEsc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const arSleep=ms=>new Promise(r=>setTimeout(r,ms));
function arHide(){arToken++;arBusy=false;clearInterval(arTimer);arScene=null;arLayer.hidden=true;arLayer.innerHTML='';document.body.classList.remove('inTacticalArena')}
function arLand(){return '<svg class="arLand" viewBox="0 0 900 650" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="arSky" x2="0" y2="1"><stop stop-color="#193f55"/><stop offset=".6" stop-color="#9bc4ba"/><stop offset="1" stop-color="#f1c7a0"/></linearGradient><linearGradient id="arGrass" x2=".1" y2="1"><stop stop-color="#779571"/><stop offset="1" stop-color="#28554a"/></linearGradient><linearGradient id="arStone" x2=".1" y2="1"><stop stop-color="#d7c4a1"/><stop offset="1" stop-color="#8f9072"/></linearGradient><pattern id="arTile" width="72" height="40" patternUnits="userSpaceOnUse"><path d="M0 20L36 0 72 20 36 40Z" fill="none" stroke="#6c6856" stroke-opacity=".3"/></pattern></defs><rect width="900" height="650" fill="url(#arSky)"/><circle cx="704" cy="102" r="44" fill="#ffe7b2"/><path d="M0 260L130 75 215 186 293 49 405 212 494 133 570 223 700 88 780 188 900 112V400H0Z" fill="#4d7378"/><path d="M0 296L117 168 210 257 316 144 420 268 550 173 640 283 766 160 900 247V420H0Z" fill="#3c6461"/><path d="M0 291Q170 246 425 320T900 290V650H0Z" fill="url(#arGrass)"/><path d="M42 465L454 245 860 417 470 640Z" fill="#1c433b"/><path d="M42 449L454 229 860 401 470 624Z" fill="url(#arStone)" stroke="#e4ce9f" stroke-width="5"/><path d="M42 449L454 229 860 401 470 624Z" fill="url(#arTile)"/><path d="M80 449L454 251 820 402 470 600Z" fill="none" stroke="#f2dfae" stroke-width="3"/><ellipse cx="452" cy="427" rx="133" ry="65" fill="#7b8872" opacity=".3" stroke="#eee0b1" stroke-width="4"/><path d="M350 427L452 378 554 427 452 476Z" fill="none" stroke="#eee0b1" stroke-width="3"/>'+Array.from({length:14},(_,i)=>{let x=(i*163+26)%900,y=290+(i*67)%89;return '<g transform="translate('+x+' '+y+')"><path d="M0 12V-62M0-25L-18-45M0-30L18-54" stroke="#584738" stroke-width="7"/><path d="M-37-44Q-44-69-18-74Q0-96 20-75Q47-71 35-42Q0-29-37-44Z" fill="#27564c"/><path d="M-25-63Q0-81 21-65L30-53Q0-43-25-63Z" fill="#568773"/></g>'}).join('')+'<g fill="#f5d9a1" opacity=".7">'+Array.from({length:34},(_,i)=>'<circle cx="'+(i*137%900)+'" cy="'+(i*61%620)+'" r="'+(1+i%2)+'"/>').join('')+'</g></svg>'}
function arActor(v,enemy){
 const id=v.pet,c=enemy?'#b85952':'#3c899b',trim=enemy?'#f0ac80':'#cce1bb';
 if(id<0)return '<svg viewBox="0 0 100 132" class="arModel"><ellipse cx="51" cy="120" rx="31" ry="7" fill="#172a28" opacity=".42"/><g '+(enemy?'transform="translate(100 0) scale(-1 1)"':'')+'><path d="M43 57Q16 64 18 110L42 104 51 69Z" fill="'+c+'" stroke="#293d45" stroke-width="2"/><path d="M43 89L34 119 47 120 53 99 59 120 71 117 65 87Z" fill="#25373f"/><path d="M34 53Q51 42 67 54L76 95 55 108 30 96Z" fill="'+c+'" stroke="#223c43" stroke-width="2"/><path d="M42 54L51 72 63 53M31 92L53 101 72 92" fill="none" stroke="'+trim+'" stroke-width="3"/><path d="M38 57L24 77 32 85 45 69M67 57L81 74 73 84 61 67" fill="'+c+'" stroke="#203842" stroke-width="3"/><path d="M31 78L37 84 33 92 24 89Z M75 75L82 77 80 86 72 84Z" fill="#edbc91"/><path d="M32 83L13 50 4 33 14 39 39 78Z" fill="#e0e8df" stroke="#607a81" stroke-width="2"/><path d="M24 79L42 73" stroke="#d9ac5f" stroke-width="5" stroke-linecap="round"/><path d="M32 30Q29 9 51 8Q73 11 73 35L65 51 39 48Z" fill="#26333f"/><path d="M38 29Q46 22 63 28L65 39Q61 53 51 54Q40 51 37 40Z" fill="#f1c39a"/><path d="M30 31Q27 8 50 7Q72 6 76 23L69 35 58 21 48 29 38 26 35 37Z" fill="#354751"/><path d="M48 9Q48-2 56 2L61 11" fill="#273842"/><path d="M43 37L48 36M57 36L62 37" stroke="#283941" stroke-width="2.5" stroke-linecap="round"/><path d="M49 45Q53 47 57 44" fill="none" stroke="#a46661" stroke-width="1.5"/><path d="M33 27L43 22 54 26 69 20" fill="none" stroke="'+trim+'" stroke-width="2"/><circle cx="54" cy="26" r="3" fill="#f4c870"/><path d="M33 84L70 84" stroke="#bc945c" stroke-width="5"/><rect x="48" y="80" width="10" height="8" rx="2" fill="#e7ca88"/></g></svg>';
 const colors=['#dbc2a2','#a7b8ac','#718da7','#b59d6e','#98735d','#c06d5f','#69b4ab','#a491d0','#c49c72','#c1b5a9'],p=colors[id]||colors[0],d='#39464a',ear=id===0?'M31 48Q20 6 33 7Q48 8 45 44M56 44Q55 4 70 7Q82 10 69 50':id===3?'M27 57L6 31 29 40 44 52M63 53L94 26 88 61 70 78':id===6||id===7?'M29 49L13 11 47 30M60 31L86 9 72 56':'M23 54L23 23 45 43M57 42L78 22 80 57';
 return '<svg viewBox="0 0 100 132" class="arModel"><ellipse cx="52" cy="120" rx="31" ry="6" fill="#172a28" opacity=".38"/><g '+(enemy?'transform="translate(100 0) scale(-1 1)"':'')+'>'+((id===3||id===6)?'<path d="M35 66Q2 25 3 79L29 88M64 64Q97 27 98 77L71 88" fill="'+p+'" stroke="'+d+'" stroke-width="3"/>':'')+'<path d="M68 94Q94 94 88 65" fill="none" stroke="'+p+'" stroke-width="12" stroke-linecap="round"/><ellipse cx="53" cy="93" rx="'+(id===4?34:26)+'" ry="23" fill="'+p+'" stroke="'+d+'" stroke-width="2"/><path d="M30 105L25 119 42 119 45 106M61 105L64 119 80 119 74 105" fill="'+p+'" stroke="'+d+'" stroke-width="2"/><path d="'+ear+'" fill="'+p+'" stroke="'+d+'" stroke-width="2.8"/><path d="M21 60Q20 40 49 39Q79 39 81 62L74 82Q53 99 28 83Z" fill="'+p+'" stroke="'+d+'" stroke-width="2.5"/><path d="M34 72Q50 63 65 72L65 85Q51 91 37 85Z" fill="#f1e3ca"/><path d="M34 60L41 60M61 60L68 60" stroke="'+d+'" stroke-width="5" stroke-linecap="round"/><path d="M48 75L55 75 52 79Z" fill="'+d+'"/><path d="M34 91L53 98 72 90" stroke="#e3c575" stroke-width="4" fill="none"/><circle cx="53" cy="99" r="4" fill="#f4d98d"/></g></svg>'
}
function arPos(i,enemy){if(!i)return enemy?[73,30]:[29,72];const j=i-1,r=Math.floor(j/4),c=j%4;return enemy?[50+c*11-r*9,44-c*7+r*13]:[11+c*12+r*9,87-c*8-r*14]}
function arLabel(o){return o.action==='skill'?'法术':o.action==='guard'?'防御':'攻击'}
function arUnit(v,i,enemy,n,sub){const [x,y]=arPos(i,enemy),sel=enemy?arenaOrders[arenaUnit]?.target===i:arenaUnit===i;return '<button class="arFighter '+(enemy?'enemy':'ally')+(sel?' selected':'')+(!v.u.hp?' fallen':'')+'" data-ar-key="'+(enemy?'e':'m')+i+'" data-do="team'+(enemy?'Target':'Unit')+':'+i+'" style="--x:'+x+'%;--y:'+y+'%;--depth:'+Math.round(y)+';--size:'+(n>5?62:n>3?78:i===0?112:91)+'px" '+(!v.u.hp||sub?'disabled':'')+'><span class="arRing"></span><span class="arBody">'+arActor(v,enemy)+'</span><span class="arName">'+arEsc(v.name)+'</span><span class="arBars"><i class="arHp" style="width:'+100*v.u.hp/v.p.b.hp+'%"></i></span><span class="arBars mana"><i class="arMp" style="width:'+100*v.u.mp/v.p.b.mp+'%"></i></span><span class="arStatus">'+(v.u.shield?'盾 '+v.u.shield:'')+(v.u.stun?' · 封印':'')+'</span><span class="arOrder">'+(!enemy&&arenaReady[i]?'✓ '+arLabel(arenaOrders[i]):'')+'</span></button>'}
function arClock(){const n=arLayer.querySelector('#arClock');if(n&&arScene)n.textContent=arScene.online&&zoneSession?.battle?.deadline?Math.max(0,Math.ceil((zoneSession.battle.deadline-Date.now())/1000))+'秒':'自由操作'}
function arenaTeamPage(team,side,online=false,submitted=false){
 if(!team||arBusy)return;const key=(online?'on':'local')+':'+team.round+':'+side+':'+(online?zoneSession?.match:advState().arena?.teamId||'');
 if(arenaOrderKey!==key){arenaOrderKey=key;arenaOrders=team.sides[side].map(()=>({action:'attack',slot:-1,target:0}));arenaReady=team.sides[side].map(()=>false);arenaUnit=Math.max(0,team.sides[side].findIndex(v=>v.u.hp))}
 const mine=team.sides[side],foes=team.sides[1-side],unit=mine[arenaUnit]||mine[0],order=arenaOrders[arenaUnit]||arenaOrders[0],alive=mine.filter(v=>v.u.hp).length,ready=arenaReady.filter((v,i)=>v&&mine[i].u.hp).length,disabled=submitted||!unit.u.hp;
 arScene={team,side,online,submitted};if(arLayer.hidden){if(aw)awExit();else closeMenu();arLayer.hidden=false;document.body.classList.add('inTacticalArena')}
 const cmd=(op,title,sub,active=false,dis=false)=>button(op,'<b>'+title+'</b><small>'+sub+'</small>','arCmd'+(active?' active':''),dis);
 const skills=unit.p.slots.map((id,j)=>id<0?'':cmd('teamSkill:'+j,Q.skills[id][0],unit.u.cd[j]?'冷却 '+unit.u.cd[j]+'回合':Q.skills[id][1]+' 法力 · '+Q.skills[id][4],order.action==='skill'&&order.slot===j,disabled||unit.u.mp<Q.skills[id][1]||!!unit.u.cd[j])).join('');
 arLayer.innerHTML='<header class="arHeader"><div class="arTitle"><small>晴川小镇 · '+(online?'真人竞技':'擂台演武')+'</small><b>赤砂原</b></div><div class="arRound"><small>回合</small><strong>'+team.round+'</strong><span id="arClock"></span></div>'+button('teamQuit','认输','arExit')+'</header><main class="arField">'+arLand()+'<div class="arBanner">'+(submitted?'等待对方下达指令':'点击战场人物或宠物选择目标')+'</div>'+foes.map((v,i)=>arUnit(v,i,true,foes.length,submitted)).join('')+mine.map((v,i)=>arUnit(v,i,false,mine.length,submitted)).join('')+'<div class="arEffects"></div><div class="arBattleLog">'+(team.trace.length?arEsc(team.trace.at(-1)[1])+' · '+team.trace.at(-1)[2]+'伤害':'双方列阵，战斗开始')+'</div></main><footer class="arDock"><div class="arParty">'+mine.map((v,i)=>button('teamUnit:'+i,'<span>'+arActor(v,false)+'</span><b>'+arEsc(v.name)+'</b><small>'+(!v.u.hp?'倒地':arenaReady[i]?'✓ 已就绪':i===arenaUnit?'指令中':'待命')+'</small>','arPartyUnit'+(i===arenaUnit?' active':''),submitted||!v.u.hp)).join('')+'</div><div class="arCurrent"><div><b>'+arEsc(unit.name)+'</b><small>生命 '+unit.u.hp+'/'+unit.p.b.hp+' · 法力 '+unit.u.mp+'/'+unit.p.b.mp+'</small></div><div><small>当前指令 '+arLabel(order)+'</small><b>目标 '+arEsc(foes[order.target]?.name||'自动')+'</b></div></div><div class="arCommands">'+cmd('teamAttack','攻击','普通攻击',order.action==='attack',disabled)+cmd('teamGuard','防御','护盾 / 回蓝',order.action==='guard',disabled)+skills+'</div><div class="arBottom">'+button('teamAuto','智能配招','arMinor',submitted)+button('teamReady','确定当前单位','arMinor',disabled)+button('teamSubmit',submitted?'等待对方':'开始回合 · '+ready+'/'+alive+' 就绪','arSubmit',submitted)+'</div></footer>';
 clearInterval(arTimer);arClock();arTimer=setInterval(arClock,350)
}
function arUpdate(q,hp,mp,shield){if(!q)return;const k=q.dataset.arKey,side=k[0]==='e'?1-arScene.side:arScene.side,v=arScene.team.sides[side][+k.slice(1)];q.querySelector('.arHp').style.width=Math.max(0,hp/v.p.b.hp*100)+'%';if(Number.isFinite(mp))q.querySelector('.arMp').style.width=Math.max(0,mp/v.p.b.mp*100)+'%';q.classList.toggle('fallen',hp<=0);if(shield!==undefined)q.querySelector('.arStatus').textContent=shield?'盾 '+shield:''}
async function arAnimate(team,side,online,finish,sub=false){
 if(!arScene||arLayer.hidden){if(finish)return finish();return arenaTeamPage(team,side,online,sub)}
 const id=(online?zoneSession?.match:advState().arena?.teamId)+':'+team.eventRound;if(arLast===id||!team.events?.length){if(finish){arHide();return finish()}return arenaTeamPage(team,side,online,sub)}arLast=id;
 const token=++arToken;arBusy=true;arLayer.classList.add('resolving');arLayer.querySelectorAll('button').forEach(b=>b.disabled=true);const get=(s,i)=>arLayer.querySelector('[data-ar-key="'+(s===side?'m':'e')+i+'"]');
 for(const e of team.events){if(token!==arToken||arLayer.hidden)return;const actor=get(e.side,e.i),target=get(1-e.side,e.target),stage=arLayer.querySelector('.arField');if(!actor||!target||!stage)continue;
 arLayer.querySelector('.arBattleLog').textContent=(e.side===side?'我方':'敌方')+' · '+e.name+(e.hit?' · '+e.hit+' 伤害':'');actor.classList.add('acting');const a=actor.getBoundingClientRect(),b=target.getBoundingClientRect(),f=stage.getBoundingClientRect(),physical=e.kind==='strike',dx=b.left-a.left,dy=b.top-a.top,visual=actor.querySelector('.arBody');
 if(visual.animate)visual.animate(physical&&e.hit?[{transform:'translate(0,0)'},{transform:'translate('+dx*.84+'px,'+dy*.84+'px) scale(1.1)',offset:.47},{transform:'translate(0,0)'}]:[{transform:'scale(1)'},{transform:'scale(1.16) translateY(-8px)'},{transform:'scale(1)'}],{duration:550,easing:'ease-in-out'});
 await arSleep(physical?240:160);if(token!==arToken)return;
 const hit=document.createElement('div');hit.className='arHit '+(e.hit?'damage':e.kind==='heal'?'heal':'ward');const r=e.hit?b:a;hit.style.left=(r.left+r.width/2-f.left)+'px';hit.style.top=(r.top+r.height*.35-f.top)+'px';hit.innerHTML='<i></i><em>'+arEsc(e.hit?'-'+e.hit:e.name)+'</em>';stage.querySelector('.arEffects').append(hit);
 if(e.hit){target.classList.add('struck');setTimeout(()=>target.classList.remove('struck'),300)}arUpdate(actor,e.hp,e.mp,e.shield);arUpdate(target,e.targetHP,undefined,e.targetShield);setTimeout(()=>hit.remove(),950);try{tone(e.hit?44:72,.12,.035)}catch{}await arSleep(365);actor.classList.remove('acting')
 }
 if(token!==arToken)return;arBusy=false;arLayer.classList.remove('resolving');if(finish){arHide();finish()}else arenaTeamPage(team,side,online,sub)
}
function arLocalFinish(team){const a=advState();if(team.winner===-1){battleRepair(a);a.arena=null;asave();awOpen('camp');toast('平局，双方没有损失')}else endDuel(team.winner===0)}
function arenaTeamCommand(cmd){const [op,x]=cmd.split(':'),i=Number(x),online=!!zoneSession?.battle,team=online?zoneSession.battle.team:advState().arena?.ver===4?advState().arena.team:null;if(!team||!op.startsWith('team'))return false;const side=online?zoneSession.battle.side:0,submitted=online&&zoneSession.battle.submitted,mine=team.sides[side],foes=team.sides[1-side];if(arBusy)return true;
 if(op==='teamQuit'){if(!window.confirm('认输将按战败结算，确定退出？'))return true;arHide();if(online)zoneRequest('leave');else endDuel(false);return true}if(submitted)return true;
 if(op==='teamUnit'&&Number.isInteger(i)&&mine[i]?.u.hp)arenaUnit=i;
 else if(op==='teamTarget'&&Number.isInteger(i)&&foes[i]?.u.hp){arenaOrders[arenaUnit].target=i;arenaReady[arenaUnit]=false}
 else if(op==='teamAttack'){arenaOrders[arenaUnit].action='attack';arenaReady[arenaUnit]=false}
 else if(op==='teamGuard'){arenaOrders[arenaUnit].action='guard';arenaReady[arenaUnit]=false}
 else if(op==='teamSkill'&&Number.isInteger(i)&&i>=0&&i<4&&mine[arenaUnit].p.slots[i]>=0){arenaOrders[arenaUnit].action='skill';arenaOrders[arenaUnit].slot=i;arenaReady[arenaUnit]=false}
 else if(op==='teamReady'){arenaReady[arenaUnit]=true;const n=mine.findIndex((v,j)=>v.u.hp&&!arenaReady[j]);if(n>=0)arenaUnit=n}
 else if(op==='teamAuto'){arenaOrders=Q.teamDefault(team,side);arenaReady=mine.map(v=>!!v.u.hp)}
 else if(op==='teamSubmit'){if(!mine.every((v,j)=>!v.u.hp||arenaReady[j])){if(!window.confirm('还有单位未确认，将执行当前已设置或默认普攻指令。继续？'))return true}if(online){zoneSession.battle.submitted=true;arenaTeamPage(team,side,true,true);zoneRequest('turn',{round:team.round,orders:arenaOrders});return true}Q.teamRound(team,[arenaOrders,Q.teamDefault(team,1)]);asave();arAnimate(team,0,false,team.winner!==null?()=>arLocalFinish(team):null);return true}
 arenaTeamPage(team,side,online,false);return true
}

function onlinePage(preference=0){
 const a=advState();
 if(a.run||a.arena)return toast('请先结束当前战斗');
 const offline=location.protocol==='file:'||testMode;
 const risk=Q.lootOptions(a)[0],xp=Q.xpRisk(a.xp);
 qPanel('真人战斗区',qHero(8,'赤砂原 · 临时遭遇房','进入后，同房间等级相差不超过 3 级的玩家可以直接向你开战。')+
 qNote(riskInfo)+qNote('当前可能损失 '+(risk?aname(risk.s,risk.t)+' ×1':'无可掠夺装备')+'　或 '+xp+' 经验。')+
 '<h3>胜利时优先掠夺</h3>'+strip(btn('advLootMode:0','一件装备',preference?'':'good'),btn('advLootMode:1','对方经验',preference?'good':''))+
 qNote('没有首选奖励时改取另一项。双方角色和全部上阵宠物分别选择行动，双方提交后结算；30秒超时自动行动，最多40回合。')+
 qNote(offline?'离线文件和测试模式仅开放本地 AI 对决。':'入场会临时提交匿名战斗属性与配招。只匹配同时在场的人，断线或房间重启可能无法同步。存档保存在本机，请勿多开。')+
 strip(btn('advArena','返回'),btn('advJoin:'+preference,'进入并接受挑战','war',offline)))
}
function joinZone(preference){
 const a=advState();if(zoneSession||testMode||a.arena||a.run||location.protocol==='file:'||!repairReady())return;
 const key=Array.from(crypto.getRandomValues(new Uint8Array(24)),n=>n.toString(16).padStart(2,'0')).join('');
 zoneSession={key,a,preference,fail:0};
 try{localStorage.setItem(zoneKey,JSON.stringify({key,at:Date.now(),who:familyState().active}))}catch{}
 qPanel('真人战斗区',qNote('正在进入赤砂原…')+btn('zoneLeave','离开'));
 zoneRequest('join')
}
function zoneEnd(){
 arHide();clearTimeout(zoneSession?.timer);zoneSession=null;
 try{localStorage.removeItem(zoneKey)}catch{}
}
function zoneResult(z,r){
 const a=z.a;
 if(!a||a!==advState()||a.lastMatch===r.match){zoneEnd();return aarpage()}
 a.lastMatch=r.match;
 battleRepair(a);
 const win=r.won===true,draw=r.won===null;
 if(!draw)win?a.wins++:a.losses++;
 const msg=draw?'平局，无战损':applyPrize(a,r.loot,win);
 asave();zoneEnd();
 const rows=r.trace.map(([who,name,hit,hp,left,mp],i)=>'<div class="qNote">'+(i+1)+'　'+(who===r.side?'我方':'对方')+' · '+name+'　−'+hit+'　剩余 '+mp+' 蓝<br>　　生命 '+(who===r.side?hp:left)+' / '+(who===r.side?left:hp)+'</div>').join('');
 qPanel('真人战报',qHero(win?6:3,draw?'势均力敌':win?'对决胜利':'对决失败',msg)+strip(btn('advArena','战斗区'),btn('adv','返回和平营地','good'))+'<h3>逐回合记录 · 我方 / 对方</h3>'+rows)
}
async function zoneRequest(op,against){
 const z=zoneSession;if(!z)return;
 if(z.pending){if(op==='leave'||op==='attack'||op==='turn')z.next=[op,against];return}
 clearTimeout(z.timer);z.pending=true;
 const data={key:z.key,op,against};if(op==='turn'){data.round=against.round;data.orders=against.orders;delete data.against}
 if(op==='join'){
  const a=z.a;
  data.profile={xp:a.xp,kills:a.kills,gear:a.gear,traits:a.traits,slots:a.slots,pet:petAtk(a),spell:petMagic(a),pets:arenaPets(a)};data.preference=z.preference
 }
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),6500);
 try{
  const res=await fetch('/api/frontier',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),cache:'no-store',signal:controller.signal});
  if(!res.ok)throw Error();
  const result=await res.json();
  if(z!==zoneSession)return;
  if(result.result){const f=result.result;if(arBusy){z.final=f;return}if(f.team&&arScene){arAnimate(f.team,f.side,true,()=>zoneResult(z,f));return}return zoneResult(z,f)}
  if(result.left||result.expired){
   zoneEnd();aarpage();return toast(result.expired?'临时房间已失效，请重新进入':'已离开真人战斗区')
  }
  z.fail=0;if(result.battle){z.match=result.battle.match;z.battle=result.battle;const k=JSON.stringify([result.battle.team.round,result.battle.submitted,result.battle.team.winner]);if(z.view!==k&&!arBusy){z.view=k;const t=result.battle.team;if(arScene&&t.round>arScene.team.round)arAnimate(t,result.battle.side,true,null,result.battle.submitted);else arenaTeamPage(t,result.battle.side,true,result.battle.submitted)}return}z.others=result.nearby;
  if(result.miss)toast('对方已离开或正在战斗');
  const view=JSON.stringify([result.self,result.nearby]);
  if(z.view!==view||!$('#zoneList')){
   z.view=view;
   qPanel('真人战斗区',qHero(8,'旅人 '+result.self.id.slice(0,5)+' · Lv.'+result.self.lv,'当前可被强制开战 · 胜利优先获取'+(z.preference?'经验':'装备'))+
    '<div id="zoneList">'+(z.others.map((p,i)=>qLine(2,'旅人 '+p.id.slice(0,5)+' · Lv.'+p.lv,'生命 '+p.hp+' · 攻击 '+p.atk,btn('zoneAttack:'+i,'强制开战','war'))).join('')||qNote('附近暂无同级玩家，正在等待其他玩家入场…'))+'</div>'+btn('zoneLeave','离开真人区','good'))
  }
 }catch{
  if(zoneSession!==z)return;
  z.view='';z.fail++;
  if(z.fail>=3||op==='join'||op==='leave'){zoneEnd();aarpage();return toast('在线房间未连接，结算未确认。可尝试本地对决。')}
  toast('连接不稳，正在重新连接')
 }finally{
  clearTimeout(timeout);z.pending=false;
  if(zoneSession===z){
   if(z.next){const n=z.next;z.next=null;zoneRequest(...n)}
   else z.timer=setTimeout(()=>{if(z.final&&!arBusy){const f=z.final;z.final=null;zoneResult(z,f)}else zoneRequest('poll')},arBusy?800:2600)
  }
 }
}
function zoneCommand(cmd){
 if(cmd.startsWith('team')&&arenaTeamCommand(cmd))return;
 if(cmd.startsWith('zoneAttack:')){
  const p=zoneSession?.others?.[+cmd.split(':')[1]];if(p)zoneRequest('attack',p.id)
 }else if(['zoneLeave','close','lifeDirectory'].includes(cmd))zoneRequest('leave')
}
function zoneRecover(){
 try{
  const cached=JSON.parse(localStorage.getItem(zoneKey));
  if(cached&&Date.now()-cached.at<120000&&cached.who===familyState().active&&!S.crime&&!testMode&&!familyBusy()){
   zoneSession={key:cached.key,a:advState(),fail:0};zoneRequest('leave')
  }
 }catch{}
}
