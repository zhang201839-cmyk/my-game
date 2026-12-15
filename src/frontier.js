// Join only on an explicit action. Keep the active character and build locked
// until this encounter settles. No town name, family data or save is uploaded.
let zoneSession=null;
const zoneKey='qingchuan.frontier.10';
function onlinePage(preference=0){
 const a=advState();
 if(a.run||a.arena)return toast('请先结束当前战斗');
 const offline=location.protocol==='file:'||testMode;
 const risk=Q.lootOptions(a)[0],xp=Q.xpRisk(a.xp);
 qPanel('真人战斗区',qHero(8,'赤砂原 · 临时遭遇房','进入后，同房间等级相差不超过 3 级的玩家可以直接向你开战。')+
 qNote(riskInfo)+qNote('当前可能损失 '+(risk?aname(risk.s,risk.t)+' ×1':'无可掠夺装备')+'　或 '+xp+' 经验。')+
 '<h3>胜利时优先掠夺</h3>'+strip(btn('advLootMode:0','一件装备',preference?'':'good'),btn('advLootMode:1','对方经验',preference?'good':''))+
 qNote('没有首选奖励时改取另一项。双方使用四槽自动对战，先手随机，最多 80 回合，按剩余生命比例判胜。')+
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
 if(z.pending){if(op==='leave'||op==='attack')z.next=[op,against];return}
 clearTimeout(z.timer);z.pending=true;
 const data={key:z.key,op,against};
 if(op==='join'){
  const a=z.a;
  data.profile={xp:a.xp,kills:a.kills,gear:a.gear,traits:a.traits,slots:a.slots,pet:petAtk(a),spell:petMagic(a)};data.preference=z.preference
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
  z.fail=0;z.others=result.nearby;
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
