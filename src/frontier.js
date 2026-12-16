// Join only on an explicit action. Keep the active character and build locked
// until this encounter settles. No town name, family data or save is uploaded.
let zoneSession=null;
const zoneKey=account.key+'.frontier';

const arenaPets=a=>{const m=petMask(a),ids=battlePets.map((_,i)=>i).filter(i=>m&(1<<i));if(m&256)ids.push(life().pet.type==='狗'?8:9);return ids};

let arenaOrderKey='',arenaOrders=[],arenaUnit=0,arenaAuto=false,arenaAutoTimer=null,arScene=null,arBusy=false,arToken=0,arTimer=null,arLast='';
const arLayer=document.createElement('section');arLayer.id='arenaFull';arLayer.hidden=true;document.body.append(arLayer);
const arEsc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const arSleep=ms=>new Promise(r=>setTimeout(r,ms));
function arHide(){clearTimeout(arenaAutoTimer);arenaAuto=false;arToken++;arBusy=false;clearInterval(arTimer);arScene=null;arLayer.hidden=true;arLayer.innerHTML='';document.body.classList.remove('inTacticalArena')}
// v10.9: use the original town atlas and scenery, not the v10.5 vector illustration.
function arLand(){requestAnimationFrame(arPaint);return '<canvas class="arLand arPixelLand" aria-hidden="true"></canvas>'}
function arPaint(){
 const n=arLayer.querySelector('.arPixelLand');if(!n||!n.isConnected)return;
 const b=n.getBoundingClientRect();if(!b.width||!b.height)return;
 if(!map.naturalWidth){map.addEventListener('load',()=>{if(n.isConnected)arPaint()},{once:true});return}
 const w=Math.max(120,Math.round(b.width/2)),h=Math.max(100,Math.round(b.height/2));n.width=w;n.height=h;
 const c=n.getContext('2d');c.imageSmoothingEnabled=false;
 const sh=Math.min(280,Math.max(160,Math.round(450*h/w))),sw=Math.min(850,Math.round(sh*w/h)),sx=Math.max(0,Math.min(map.naturalWidth-sw,550-Math.round(sw/2))),sy=Math.min(map.naturalHeight-sh,130);
 c.drawImage(map,sx,Math.max(0,sy),sw,sh,0,0,w,h);
 const x=Math.round(w*.055),y=Math.round(h*.13),bw=w-2*x,bh=Math.round(h*.77);
 c.fillStyle='#543b2d55';c.fillRect(x+2,y+4,bw,bh);
 c.fillStyle='#75472b';c.fillRect(x,y,bw,bh);
 c.fillStyle='#f2c580';c.fillRect(x+2,y+2,bw-4,bh-4);
 c.fillStyle='#d4a76a';c.fillRect(x+5,y+5,bw-10,bh-10);
 for(let j=y+8;j<y+bh-7;j+=6)for(let i=x+8;i<x+bw-7;i+=8){const k=(i*31+j*17+i*j)%17;c.fillStyle=k<4?'#bd925d':k<8?'#e7bb7c':'#d4a76a';c.fillRect(i,j,2+k%3,1);}
 c.fillStyle='#f3cf90';c.fillRect(x+8,Math.round(y+bh/2),bw-16,1);
 for(const i of [x+3,x+bw-6])for(const j of [y+3,y+bh-7]){c.fillStyle='#6b402a';c.fillRect(i,j,4,5);c.fillStyle='#ffe3a0';c.fillRect(i+1,j,2,2)}
}
window.addEventListener('resize',arPaint);
function arActor(v,enemy){
 if(v.pet<0)return '<span class="arModel arPixelHero">'+icon(enemy?'p50':'p00',0)+'</span>';
 return '<span class="arModel arSharedAnimal">'+town13Art(v.pet)+'</span>'
}
function arPos(i,enemy,n){
 const cols=Math.min(5,Math.max(1,Math.ceil(n/2))),first=Math.min(cols,n),row=i<first?0:1,j=row?i-first:i,count=row?n-first:first;
 const x=count===1?50:12+76*j/(count-1);
 return [x,enemy?(row?43:24):(row?83:64)]
}
function arLabel(o){return !o?'智能':o.action==='skill'?'法术':o.action==='guard'?'防御':'攻击'}
function arUnit(v,i,enemy,n,sub){const [x,y]=arPos(i,enemy,n),sel=enemy?arenaOrders[arenaUnit]?.target===i:arenaUnit===i;return '<button class="arFighter '+(enemy?'enemy':'ally')+(sel?' selected':'')+(!v.u.hp?' fallen':'')+'" data-ar-key="'+(enemy?'e':'m')+i+'" data-do="team'+(enemy?'Target':'Unit')+':'+i+'" style="--x:'+x+'%;--y:'+y+'%;--depth:'+Math.round(y)+';--size:'+(n>5?62:n>3?76:i===0?96:78)+'px" '+(!v.u.hp||sub?'disabled':'')+'><span class="arRing"></span><span class="arBody">'+arActor(v,enemy)+'</span><span class="arName">'+arEsc(v.name)+'</span><span class="arBars"><i class="arHp" style="width:'+100*v.u.hp/v.p.b.hp+'%"></i></span><span class="arBars mana"><i class="arMp" style="width:'+100*v.u.mp/v.p.b.mp+'%"></i></span><span class="arStatus">'+(v.u.shield?'盾 '+v.u.shield:'')+(v.u.stun?' · 封印':'')+'</span><span class="arOrder">'+(!enemy&&arenaOrders[i]?arLabel(arenaOrders[i]):'')+'</span></button>'}
function arClock(){const n=arLayer.querySelector('#arClock');if(n&&arScene)n.textContent=arScene.online&&zoneSession?.battle?.deadline?Math.max(0,Math.ceil((zoneSession.battle.deadline-Date.now())/1000))+'秒':'自由操作'}
function arenaTeamPage(team,side,online=false,submitted=false){
 if(!team||arBusy)return;const key=(online?'on':'local')+':'+team.round+':'+side+':'+(online?zoneSession?.match:advState().arena?.teamId||'');
 if(online){arenaAuto=false;clearTimeout(arenaAutoTimer)}if(arenaOrderKey!==key){arenaOrderKey=key;arenaOrders=online?team.sides[side].map(()=>({action:'attack',slot:-1,target:Math.max(0,team.sides[1-side].findIndex(v=>v.u.hp))})):Q.teamDefault(team,side);arenaUnit=Math.max(0,team.sides[side].findIndex(v=>v.u.hp))}
 const mine=team.sides[side],foes=team.sides[1-side],unit=mine[arenaUnit]||mine[0],order=arenaOrders[arenaUnit]||arenaOrders[0],disabled=submitted||!unit.u.hp;
 arScene={team,side,online,submitted};if(arLayer.hidden){if(aw)awExit();else closeMenu();arLayer.hidden=false;document.body.classList.add('inTacticalArena')}
 const cmd=(op,title,sub,active=false,dis=false)=>button(op,'<b>'+title+'</b><small>'+sub+'</small>','arCmd'+(active?' active':''),dis);
 const skills=unit.p.slots.map((id,j)=>id<0?'':cmd('teamSkill:'+j,Q.skills[id][0],unit.u.cd[j]?'冷却 '+unit.u.cd[j]+'回合':Q.skills[id][1]+' 法力 · '+Q.skills[id][4],order.action==='skill'&&order.slot===j,disabled||unit.u.mp<Q.skills[id][1]||!!unit.u.cd[j])).join('');
 arLayer.innerHTML='<header class="arHeader"><div class="arTitle"><small>晴川小镇 · '+(online?'真人竞技':'擂台演武')+'</small><b>晴川演武场</b></div><div class="arRound"><small>回合</small><strong>'+team.round+'</strong><span id="arClock"></span></div>'+button('teamQuit','认输','arExit')+'</header><main class="arField">'+arLand()+'<div class="arBanner">'+(submitted?'等待对方下达指令':'点击敌人选目标 · 技能直接生效到指令')+'</div>'+foes.map((v,i)=>arUnit(v,i,true,foes.length,submitted)).join('')+mine.map((v,i)=>arUnit(v,i,false,mine.length,submitted)).join('')+'<div class="arEffects"></div><div class="arBattleLog">'+(team.trace.length?arEsc(team.trace.at(-1)[1])+' · '+team.trace.at(-1)[2]+'伤害':'双方列阵，战斗开始')+'</div></main><footer class="arDock"><div class="arParty">'+mine.map((v,i)=>button('teamUnit:'+i,'<span>'+arActor(v,false)+'</span><b>'+arEsc(v.name)+'</b><small>'+(!v.u.hp?'倒地':arLabel(arenaOrders[i]))+'</small>','arPartyUnit'+(i===arenaUnit?' active':''),submitted||!v.u.hp)).join('')+'</div><div class="arCurrent"><div><b>'+arEsc(unit.name)+'</b><small>生命 '+unit.u.hp+'/'+unit.p.b.hp+' · 法力 '+unit.u.mp+'/'+unit.p.b.mp+'</small></div><div><small>当前指令 '+arLabel(order)+'</small><b>目标 '+arEsc(foes[order.target]?.name||'自动')+'</b></div></div><div class="arCommands">'+cmd('teamAttack','攻击','普通攻击',order.action==='attack',disabled)+cmd('teamGuard','防御','护盾 / 回蓝',order.action==='guard',disabled)+skills+'</div><div class="arBottom">'+(online?'':button('teamAuto',arenaAuto?'自动战斗：开':'自动战斗','arMinor'+(arenaAuto?' active':''),submitted))+button('teamSubmit',submitted?'对方回合':'立即出招','arSubmit',submitted||arenaAuto)+'</div></footer>';
 clearInterval(arTimer);arClock();arTimer=setInterval(arClock,350);clearTimeout(arenaAutoTimer);if(arenaAuto&&!online&&!submitted&&team.winner===null)arenaAutoTimer=setTimeout(()=>{if(arScene?.team===team&&!arBusy&&!arLayer.hidden&&arenaAuto)arenaTeamCommand('teamSubmit')},650)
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
function arenaTeamCommand(cmd){
 const [op,x]=cmd.split(':'),i=Number(x),online=!!zoneSession?.battle,team=online?zoneSession.battle.team:advState().arena?.ver===4?advState().arena.team:null;
 if(!team||!op.startsWith('team'))return false;
 const side=online?zoneSession.battle.side:0,submitted=online&&zoneSession.battle.submitted,mine=team.sides[side],foes=team.sides[1-side];
 if(arBusy)return true;
 if(op==='teamQuit'){if(!window.confirm('认输将按战败结算，确定退出？'))return true;arHide();if(online)zoneRequest('leave');else endDuel(false);return true}
 if(submitted||team.winner!==null)return true;
 if(op==='teamAuto'){
  if(online)return true;
  if(!online){arenaAuto=!arenaAuto;clearTimeout(arenaAutoTimer);if(!arenaAuto){arenaTeamPage(team,side,false,false);return true}}
  arenaOrders=Q.teamDefault(team,side);
  return arenaTeamCommand('teamSubmit')
 }
 if(op==='teamSubmit'){
  clearTimeout(arenaAutoTimer);if(arenaAuto&&!online)arenaOrders=Q.teamDefault(team,side);
  if(online){zoneSession.battle.submitted=true;arenaTeamPage(team,side,true,true);zoneRequest('turn',{round:team.round,orders:arenaOrders});return true}
  Q.teamRound(team,[arenaOrders,Q.teamDefault(team,1)]);asave();arAnimate(team,0,false,team.winner!==null?()=>arLocalFinish(team):null);return true
 }
 if(op==='teamUnit'&&Number.isInteger(i)&&mine[i]?.u.hp)arenaUnit=i;
 else if(op==='teamTarget'&&Number.isInteger(i)&&foes[i]?.u.hp)arenaOrders[arenaUnit].target=i;
 else if(op==='teamAttack'){arenaOrders[arenaUnit].action='attack';arenaOrders[arenaUnit].slot=-1}
 else if(op==='teamGuard'){arenaOrders[arenaUnit].action='guard';arenaOrders[arenaUnit].slot=-1}
 else if(op==='teamSkill'&&Number.isInteger(i)&&i>=0&&i<4&&mine[arenaUnit].p.slots[i]>=0&&!mine[arenaUnit].u.cd[i]&&mine[arenaUnit].u.mp>=Q.skills[mine[arenaUnit].p.slots[i]][1]){arenaOrders[arenaUnit].action='skill';arenaOrders[arenaUnit].slot=i}
 else return true;
 arenaAuto=false;clearTimeout(arenaAutoTimer);arenaTeamPage(team,side,online,false);return true
}

function onlinePage(){
 const a=advState();if(a.run||a.arena)return toast('请先结束当前战斗');
 qPanel('晴川 · 真人竞技场',qHero(8,'公平竞技 · 真人匹配','标准 Lv.20 · 同等装备 · 两只标准战宠')+
 '<div class="p16Modes"><h3>真人练习赛 · 仅真人</h3><p>只匹配其他在线玩家，不安排机器人或本地陪练。无人在线时继续等待，可随时取消。</p><p>每回合30秒，双方主动提交后才结算战斗；单方超时判负，双方超时判平，不由系统代打。练习赛不扣金币、装备或发放经验。</p><p>共享数据库未接通时，跨服务器匹配可能失败。</p></div>'+
 strip(btn('advJoin:0','开始真人匹配','good',location.protocol==='file:'||testMode),btn('close','返回小镇')))
}
function joinZone(preference){
 const a=advState();if(zoneSession||testMode||a.arena||a.run||location.protocol==='file:')return;
 const key=Array.from(crypto.getRandomValues(new Uint8Array(24)),n=>n.toString(16).padStart(2,'0')).join('');
 zoneSession={key,a,preference,fail:0};
 try{localStorage.setItem(zoneKey,JSON.stringify({key,at:Date.now(),who:familyState().active}))}catch{}
 qPanel('真人竞技场',qNote('正在寻找真人对手…')+btn('zoneLeave','取消匹配'));
 zoneRequest('join')
}
function zoneEnd(){
 arHide();clearTimeout(zoneSession?.timer);zoneSession=null;
 try{localStorage.removeItem(zoneKey)}catch{}
}
function zoneResult(z,r){
 const a=z.a;
 if(!a||a!==advState()||a.lastMatch===r.match){zoneEnd();return onlinePage()}
 a.lastMatch=r.match;
 const win=r.won===true,draw=r.won===null;
 const msg='公平练习赛 · 无资产或经验变动'+(r.reason==='timeout'?' · 回合超时结算':r.reason==='forfeit'?' · 认输结算':r.reason==='disconnect'?' · 断线结算':'');
 asave();zoneEnd();
 const rows=r.trace.map(([who,name,hit,hp,left,mp],i)=>'<div class="qNote">'+(i+1)+'　'+(who===r.side?'我方':'对方')+' · '+name+'　−'+hit+'　剩余 '+mp+' 蓝<br>　　生命 '+(who===r.side?hp:left)+' / '+(who===r.side?left:hp)+'</div>').join('');
 qPanel('真人战报',qHero(win?6:3,draw?'势均力敌':win?'对决胜利':'对决失败',msg)+strip(btn('p16PK','继续真人匹配','good'),btn('close','返回小镇'))+'<h3>逐回合记录 · 我方 / 对方</h3>'+rows)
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
  if(result.result){const f=result.result;if(f.humanOnly!==true)throw Error('Invalid opponent protocol');if(arBusy){z.final=f;return}if(f.team&&arScene){arAnimate(f.team,f.side,true,()=>zoneResult(z,f));return}return zoneResult(z,f)}
  if(result.left||result.expired){
   zoneEnd();onlinePage();return toast(result.expired?'匹配会话已失效，请重新进入':'已离开真人战斗区')
  }
  z.fail=0;if(result.battle){if(result.battle.humanOnly!==true||!result.battle.match||!result.battle.team?.sides||result.battle.team.sides.length!==2)throw Error('Invalid opponent protocol');z.match=result.battle.match;z.battle=result.battle;const k=JSON.stringify([result.battle.team.round,result.battle.submitted,result.battle.team.winner]);if(z.view!==k&&!arBusy){z.view=k;const t=result.battle.team;if(arScene&&t.round>arScene.team.round)arAnimate(t,result.battle.side,true,null,result.battle.submitted);else arenaTeamPage(t,result.battle.side,true,result.battle.submitted)}return}if(result.waiting!==true||result.humanOnly!==true)throw Error('Invalid queue protocol');z.others=result.nearby||[];
  if(result.miss)toast('对方已离开或正在战斗');
  const view=JSON.stringify([result.self,result.nearby]);
  if(z.view!==view||!$('#zoneList')){
   z.view=view;
   qPanel('真人战斗区',qHero(8,'正在匹配真人 · Lv.20',result.mode==='shared'?'共享服务器 · 公平练习':'单实例体验 · 跨实例可能无法匹配')+
    '<div id="zoneList">'+(z.others.map((p,i)=>qLine(2,'旅人 '+p.id.slice(0,5)+' · Lv.'+p.lv,'生命 '+p.hp+' · 攻击 '+p.atk,btn('zoneAttack:'+i,'挑战','good'))).join('')||qNote('暂无其他真人在线，继续等待中… 不会匹配机器人'))+'</div>'+btn('zoneLeave','离开真人区','good'))
  }
 }catch{
  if(zoneSession!==z)return;
  z.view='';z.fail++;
  if(z.fail>=3||op==='join'||op==='leave'){zoneEnd();onlinePage();return toast('真人服务器暂时不可用，未匹配任何机器人，未扣除资产。')}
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
