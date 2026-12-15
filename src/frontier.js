// Join only on an explicit action. Keep the active character and build locked
// until this encounter settles. No town name, family data or save is uploaded.
let zoneSession=null;
const zoneKey='qingchuan.frontier.10';

const arenaPets=a=>{const m=petMask(a),ids=battlePets.map((_,i)=>i).filter(i=>m&(1<<i));if(m&256)ids.push(life().pet.type==='狗'?8:9);return ids};
let arenaOrderKey='',arenaOrders=[],arenaUnit=0;
function arenaTeamPage(team,side,online=false,submitted=false){
 if(!team)return;const key=(online?'on':'local')+':'+team.round+':'+side+':'+(online?zoneSession?.match:advState().arena?.teamId||'');if(arenaOrderKey!==key){arenaOrderKey=key;arenaOrders=team.sides[side].map(()=>({action:'attack',slot:-1,target:0}));arenaUnit=0}
 const mine=team.sides[side],foes=team.sides[1-side],unit=mine[arenaUnit]||mine[0],order=arenaOrders[arenaUnit]||arenaOrders[0];
 const unitCard=(v,i,enemy)=>'<button class="arenaUnit '+(enemy?order.target===i?'target':'':arenaUnit===i?'selected':'')+(v.u.hp?'':' down')+'" data-do="team'+(enemy?'Target':'Unit')+':'+i+'" '+(!v.u.hp||submitted?'disabled':'')+'><span class="arenaPortrait">'+(v.pet<0?'⚔':v.pet<8?petArt(v.pet):'🐾')+'</span><b>'+v.name+'</b><small>HP '+v.u.hp+'/'+v.p.b.hp+'</small><span class="arenaHP"><i style="width:'+100*v.u.hp/v.p.b.hp+'%"></i></span><small>MP '+v.u.mp+'/'+v.p.b.mp+(v.u.shield?' · 盾 '+v.u.shield:'')+'</small></button>';
 let h='<div class="arenaHero"><small>'+(online?'真人同步对战':'AI 回合制陪练')+'</small><h2>赤砂原 · 回合 '+team.round+'</h2><span>'+(submitted?'指令已提交，等待对方':online?'每回合30秒，超时自动行动':'选择每个单位的行动，再提交回合')+'</span></div><div class="arenaBoard"><h3>对方阵容 · 点击选中目标</h3><div class="arenaUnits enemy">'+foes.map((v,i)=>unitCard(v,i,true)).join('')+'</div><div class="arenaVS">VS</div><h3>我方阵容 · 点击切换行动单位</h3><div class="arenaUnits">'+mine.map((v,i)=>unitCard(v,i,false)).join('')+'</div></div><div class="arenaControl"><b>'+unit.name+' · '+(order.action==='skill'?'技能':order.action==='guard'?'防御':'普攻')+' → '+(foes[order.target]?.name||'自动目标')+'</b>'+strip(btn('teamAttack','普通攻击',order.action==='attack'?'good':'',submitted||!unit.u.hp),btn('teamGuard','防御 / 回蓝',order.action==='guard'?'good':'',submitted||!unit.u.hp))+strip(...unit.p.slots.map((id,j)=>id<0?'':btn('teamSkill:'+j,Q.skills[id][0]+' · '+Q.skills[id][1]+'蓝'+(unit.u.cd[j]?' · CD '+unit.u.cd[j]:''),order.action==='skill'&&order.slot===j?'good':'',submitted||!unit.u.hp||unit.u.mp<Q.skills[id][1]||!!unit.u.cd[j])))+strip(btn('teamSubmit',submitted?'等待对方':'确认全队指令 · 开始回合','good',submitted),btn('teamAuto','自动配置', '',submitted),btn('teamQuit','认输'))+'</div><h3>战斗记录</h3>'+team.trace.slice(-12).reverse().map(e=>hint((e[0]===side?'我方':'对方')+' · '+e[1]+' · 伤害 '+e[2])).join('');
 custom('回合制对战 · '+(online?'真人':'练习'),h)
}
function arenaTeamCommand(cmd){const [op,x]=cmd.split(':'),i=Number(x),online=!!zoneSession?.battle,team=online?zoneSession.battle.team:advState().arena?.ver===4?advState().arena.team:null;if(!team)return false;const side=online?zoneSession.battle.side:0,submitted=online&&zoneSession.battle.submitted,mine=team.sides[side],foes=team.sides[1-side];if(!op.startsWith('team'))return false;
 if(op==='teamQuit'){if(online)zoneRequest('leave');else endDuel(false);return true}
 if(submitted)return true;
 if(op==='teamUnit'&&Number.isInteger(i)&&mine[i]?.u.hp)arenaUnit=i;
 else if(op==='teamTarget'&&Number.isInteger(i)&&foes[i]?.u.hp)arenaOrders[arenaUnit].target=i;
 else if(op==='teamAttack')arenaOrders[arenaUnit].action='attack';
 else if(op==='teamGuard')arenaOrders[arenaUnit].action='guard';
 else if(op==='teamSkill'&&Number.isInteger(i)&&i>=0&&i<4&&mine[arenaUnit].p.slots[i]>=0){arenaOrders[arenaUnit].action='skill';arenaOrders[arenaUnit].slot=i}
 else if(op==='teamAuto')arenaOrders=Q.teamDefault(team,side);
 else if(op==='teamSubmit'){if(online){zoneSession.battle.submitted=true;arenaTeamPage(team,side,true,true);zoneRequest('turn',{round:team.round,orders:arenaOrders});return true}
 const a=advState(),r=a.arena;Q.teamRound(team,[arenaOrders,Q.teamDefault(team,1)]);asave();if(team.winner!==null){if(team.winner===-1){battleRepair(a);a.arena=null;asave();awOpen('camp');return toast('平局，双方没有损失')}return endDuel(team.winner===0)}}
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
 clearTimeout(zoneSession?.timer);zoneSession=null;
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
  if(result.result)return zoneResult(z,result.result);
  if(result.left||result.expired){
   zoneEnd();aarpage();return toast(result.expired?'临时房间已失效，请重新进入':'已离开真人战斗区')
  }
  z.fail=0;if(result.battle){z.match=result.battle.match;z.battle=result.battle;const k=JSON.stringify([result.battle.team.round,result.battle.submitted,result.battle.team.winner]);if(z.view!==k){z.view=k;arenaTeamPage(result.battle.team,result.battle.side,true,result.battle.submitted)}return}z.others=result.nearby;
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
   else z.timer=setTimeout(()=>zoneRequest('poll'),2600)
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
