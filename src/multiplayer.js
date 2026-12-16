// v12: original pixel town, real remote presence, room chat and party invitations.
const mp={key:'',room:'',active:false,busy:false,gen:0,remotes:new Map(),messages:[],self:null,invite:null,mode:'',lastError:'',timer:0,open:false,scope:'room',queue:[],connected:false,retries:0,allow:true,away:[],activity:null,pvpReady:false};
const mpRoot=document.createElement('section');mpRoot.id='mpRoot';mpRoot.innerHTML='<button id="mpToggle" class="panel" type="button">联机小镇</button><div id="mpPanel" hidden><header><b>晴川 · 在线居民</b><button type="button" id="mpClose">×</button></header><div id="mpStatus">正在连接公共小镇</div><div id="mpJoin"><input id="mpRoom" type="hidden" value="QINGCHUAN"><button id="mpEnter">重新连接公共小镇</button></div><div id="mpLive" hidden><label class="mpAllow"><input type="checkbox" id="mpAllow" checked> 允许同房间好友一键汇合</label><div id="mpPlayers"></div><div id="mpParty21"></div><div id="mpInvite"></div><div id="mpChat" aria-live="polite"></div><form id="mpForm"><select id="mpScope"><option value="room">全服</option><option value="party">队伍</option></select><input id="mpText" maxlength="120" autocomplete="off" placeholder="向全镇居民发消息"><button>发送</button></form><div class="mpFoot"><button id="mpPartyLeave">退出队伍</button><button id="mpLeave">重新连接</button></div></div></div>';
document.body.append(mpRoot);const mpEl=id=>mpRoot.querySelector('#'+id);
const mpEsc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function mpPaint(){
 if(mpEl('mpToggle'))mpEl('mpToggle').textContent=mp.active?'联机 '+(mp.remotes.size+1)+'人':'联机小镇';
 mpEl('mpJoin').hidden=mp.active;mpEl('mpLive').hidden=!mp.active;
 const count=mp.remotes.size+(mp.self?1:0),here=[...mp.remotes.values()].filter(p=>p.scene==='town').length;mpEl('mpStatus').textContent=mp.lastError||(mp.active?'全服在线 '+count+' 人 · 镇上其他居民 '+here+' 人 · '+(!mp.connected?'自动重连中':mp.mode==='shared'?'公共服务器':'体验模式'):'正在连接公共小镇');
 if(!mp.active)return;
 const list=[mp.self,...Array.from(mp.remotes.values()),...mp.away].filter(Boolean),teamSize=mp.self?.party?list.filter(p=>p.party===mp.self.party).length:1;
 const people=list.map(p=>'<div class="mpPerson"><span>'+mpEsc(p.name)+(p.id===mp.self?.id?'（你）':'')+(p.party&&p.party===mp.self?.party?' · 队友':'')+'<small>#'+mpEsc(p.id.slice(-4))+' · '+mpEsc(mpSceneName(p.scene))+(p.online===false?' · 重连中':'')+'</small></span><span class="mpPersonActions">'+(p.id!==mp.self?.id&&p.online!==false?'<button data-mp-meet="'+mpEsc(p.id)+'" '+(p.allow===false||p.scene==='busy'?'disabled':'')+'>去找TA</button>':'')+(p.id!==mp.self?.id&&!p.party&&p.online!==false?'<button data-mp-invite="'+mpEsc(p.id)+'" '+(teamSize>=8?'disabled':'')+'>组队</button>':'')+'</span></div>').join('');
 if(mpEl('mpPlayers').innerHTML!==people)mpEl('mpPlayers').innerHTML=people;
 const invite=mp.invite?'<div class="mpInvite">'+mpEsc(mp.invite.name)+' 邀请你组队 <button id="mpAccept">加入</button><button id="mpDecline">拒绝</button></div>':'';
 if(mpEl('mpInvite').innerHTML!==invite)mpEl('mpInvite').innerHTML=invite;
 const chat=mp.messages.map(m=>'<div><b>'+mpEsc(m.name)+(m.party?' [队伍]':'')+'：</b>'+mpEsc(m.text)+'</div>').join('');
 if(mpEl('mpChat').innerHTML!==chat){mpEl('mpChat').innerHTML=chat;mpEl('mpChat').scrollTop=mpEl('mpChat').scrollHeight}
 mp21Paint();mpEl('mpPartyLeave').hidden=!mp.self?.party;mpEl('mpScope').options[1].disabled=!mp.self?.party;if(!mp.self?.party)mpEl('mpScope').value='room';
}
function mpStop(){mp.gen++;clearTimeout(mp.timer);mp.active=false;mp.connected=false;mp.busy=false;mp.retries=0;mp.away=[];mp.activity=null;mp.pvpReady=false;mpPersist(false);for(const q of mp.queue.splice(0))q.resolve(false);mp.remotes.clear();mp.self=null;mp.invite=null;mp.messages=[];mpPaint()}
async function mpRequest(op,extra={}){
 if(!mp.active&&op!=='join')return false;
 if(mp.busy){if(op==='sync'||mp.queue.length>=6)return false;return new Promise(resolve=>mp.queue.push({op,extra,resolve}))}
 const gen=mp.gen;mp.busy=true;clearTimeout(mp.timer);
 try{
  const res=await fetch('/api/world',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op,key:mp.key,room:mp.room,name:prefs.name,...mpSnapshot(),allow:mp.allow,pvpReady:mp.pvpReady,...extra}),signal:typeof AbortSignal.timeout==='function'?AbortSignal.timeout(20000):undefined,cache:'no-store'});
  const data=await res.json();if(gen!==mp.gen)return false;
  if(data.expired){mp.connected=false;mp.lastError='会话恢复中';mp.retries++;return false}
  if(data.error){mp.connected=false;mp.retries++;mp.lastError=({full:'房间已满',storage_required:'共享数据库尚未接通',storage_unavailable:'联机服务器暂时不可用',busy:'服务器繁忙，请重试'})[data.error]||'联机请求失败';return false}
  if(data.left){mp.lastError='';mpStop();return true}
  mp.active=true;mp.connected=true;mp.retries=0;mpPersist(true);mp.mode=data.mode;mp.self=data.self;mp.away=data.away||[];const oldActivity=mp.activity;mp.activity=data.activity||null;if(mp.activity&&mp.activity.id!==oldActivity?.id&&!mp.open)toast(({sleep:'队友发起一起睡觉',mine:'队友开启共享矿洞',pvp:'真人'+(mp.activity.teams?.[0]?.length||1)+'V'+(mp.activity.teams?.[1]?.length||1)+'已开始'})[mp.activity.kind]+' · 打开好友面板');if(mp.activity?.kind==='pvp')mp.pvpReady=false;else mp.pvpReady=!!data.self?.pvpReady;const oldInvite=mp.invite;mp.invite=data.invite;if(mp.invite&&!oldInvite&&!mp.open)toast(mp.invite.name+' 邀请你组队 · 打开居民面板');mp.messages=data.messages||[];mp.lastError=data.notice||'';
  const seen=new Set();
  for(const p of data.players||[]){seen.add(p.id);const prev=mp.remotes.get(p.id);mp.remotes.set(p.id,{...p,tx:p.x,ty:p.y,x:prev?.scene===p.scene?prev.x:p.x,y:prev?.scene===p.scene?prev.y:p.y})}
  for(const id of mp.remotes.keys())if(!seen.has(id))mp.remotes.delete(id);
  if(mp.activity?.kind==='mine'&&!mp.activity.done&&mp.activity.id!==oldActivity?.id)pm25Enter();mp21Follow();if(mp.activity?.kind==='sleep'&&mp.activity.done)mp21Sleep(mp.activity);if(op==='meet'&&data.meet){try{return mpMeet(data.meet)}catch(e){console.error('Rendezvous',e);toast('暂时无法进入好友场景');return false}}return !((op==='chat'||op==='meet')&&data.notice)
 }catch{if(gen===mp.gen){mp.connected=false;mp.retries++;mp.lastError='网络中断 · 自动重连中'}return false}
 finally{if(gen===mp.gen){mp.busy=false;mpPaint();if(mp.active){const next=mp.queue.shift();if(next&&mp.connected)mpRequest(next.op,next.extra).then(next.resolve);else{if(next)next.resolve(false);mp.timer=setTimeout(()=>mpRequest(mp.connected?'sync':'join'),mp.connected?(mp.lastError?3000:(mp.open||mpSnapshot().move||(typeof pm25!=='undefined'&&pm25.open)?1500:4000)):Math.min(15000,800*2**Math.min(mp.retries,5)))}}else for(const q of mp.queue.splice(0))q.resolve(false)}}
}
mpEl('mpToggle').onclick=()=>{mp.open=!mp.open;mpEl('mpPanel').hidden=!mp.open;mpPaint()};
mpEl('mpClose').onclick=()=>{mp.open=false;mpEl('mpPanel').hidden=true};
function mpJoinPublic(){if(mp.busy||testMode)return;mp.room='QINGCHUAN';mp.key=account.id.padEnd(48,'0');mp.gen++;mpRenderFault=false;mp.active=true;mp.connected=false;mp.allow=mpEl('mpAllow').checked;mpRequest('join')}
mpEl('mpEnter').onclick=mpJoinPublic;
mpEl('mpLeave').onclick=()=>{if(mp.busy)return;mp.connected=false;mpResume()};
mpEl('mpAllow').onchange=()=>{mp.allow=mpEl('mpAllow').checked;mpPersist(true);if(mp.connected)mpRequest('sync')};
mpEl('mpPartyLeave').onclick=()=>mpRequest('leaveParty');
mpRoot.addEventListener('click',e=>{const meet=e.target.closest('[data-mp-meet]');if(meet&&!meet.disabled)return mpRequest('meet',{target:meet.dataset.mpMeet});const b=e.target.closest('[data-mp-invite]');if(b)mpRequest('invite',{target:b.dataset.mpInvite});else if(e.target.id==='mpAccept')mpRequest('accept');else if(e.target.id==='mpDecline')mpRequest('decline')});
mpEl('mpForm').onsubmit=async e=>{e.preventDefault();const msg=mpEl('mpText').value.trim();if(msg&&mp.connected&&await mpRequest('chat',{message:msg,scope:mpEl('mpScope').value})&&mpEl('mpText').value.trim()===msg)mpEl('mpText').value=''};
mpRoot.addEventListener('keydown',e=>e.stopPropagation());mpRoot.addEventListener('focusin',()=>keys.clear());
window.addEventListener('pagehide',()=>{if(mp.active)mpPersist(true)});window.addEventListener('online',mpResume);document.addEventListener('visibilitychange',()=>{if(!document.hidden)mpResume()});
function mpDraw(){
 if(!mp.active||!mp.connected||mpSnapshot().scene!=='town')return;
 for(const p of mp.remotes.values()){if(p.scene!=='town')continue;p.x+=(p.tx-p.x)*.12;p.y+=(p.ty-p.y)*.12;if(p.x<cx-50||p.x>cx+vw+50)continue;
 stand(p.x,p.y,1+(parseInt(p.id.slice(0,2),16)%5),p.move,p.back);
 ctx.save();ctx.font='bold 10px sans-serif';ctx.textAlign='center';ctx.textBaseline='bottom';const x=Math.round(p.x-cx),y=Math.round(p.y-cy-46),name=p.name+(p.party&&p.party===mp.self?.party?' · 队友':'');const w=Math.min(150,ctx.measureText(name).width+8);ctx.fillStyle='#613c2be8';ctx.fillRect(x-w/2,y-12,w,14);ctx.fillStyle='#fff0bd';ctx.fillText(name,x,y,145);ctx.restore()
 }
}

// Main map lives outside this module's IIFE. Register a guarded renderer instead of a free identifier.
let mpRenderFault=false;paintMultiplayer=()=>{if(mpRenderFault)return;try{mpDraw()}catch(e){mpRenderFault=true;console.error('Multiplayer renderer isolated',e);mp.lastError='联机画面异常，已隔离；单机仍可操作';mpPaint()}};

// v19: reconnectable presence and opt-in rendezvous, without sharing local inventories.
const mpRooms={dine:'site:dine',goods:'site:goods',hotel:'site:hotel',clinic:'site:clinic',bank:'site:bank',adopt:'site:adopt',vet:'site:vet',market:'market',mill:'mill',ranch:'ranch',dealer:'site:dealer',garage:'site:garage',fish:'fish',karaoke:'ktv',office:'hall',police:'police'};
const mpRoomNames={dine:'餐厅',goods:'百货',hotel:'酒店大堂',clinic:'诊所',bank:'银行',adopt:'宠物商店',vet:'宠物医院',market:'市场',mill:'磨坊',ranch:'牧场',dealer:'车行',garage:'车库',fish:'钓鱼区',karaoke:'KTV',office:'镇公所',police:'警局'};
function mpSceneName(s){if(s==='town')return '晴川镇';if(s==='farm')return '河湾农场';if(s?.startsWith('wild:'))return w17Regions[Number(s.slice(5))]?.[0]||'野外';if(s?.startsWith('room:'))return mpRoomNames[s.slice(5)]||'室内';return '独立副本／私人场景'}
function mpSnapshot(){
 if(typeof pm25!=='undefined'&&pm25.open)return {scene:'busy',x:0,y:0};
 if(S.crime||motor||zoneSession||aw||!arLayer.hidden||advState().run||advState().arena)return {scene:'busy',x:0,y:0};
 if(typeof w17!=='undefined'&&w17)return {scene:'wild:'+w17.region,x:w17.x,y:w17.y,back:w17.back,move:w17.moving};
 if(!pfLayer.hidden)return {scene:'farm',x:pfHero.x,y:pfHero.y,move:!!pfTarget,back:pfFacing<0};
 if(inside)return inside.domestic||!mpRooms[inside.kind]?{scene:'busy',x:0,y:0}:{scene:'room:'+inside.kind,x:inside.x,y:inside.y,move:!!inside.dest};
 return {scene:'town',x:hero.x,y:hero.y,back:hero.back,move:hero.move}
}
function mpPersist(on){} // The authenticated public room is recovered by account identity, not local storage.
function mpResume(){if(mp.active&&!mp.busy){clearTimeout(mp.timer);mpRequest(mp.connected?'sync':'join')}}
function mpCloseDialog(){mp.open=false;mpEl('mpPanel').hidden=true;document.body.classList.remove('mpDialogOpen');if(typeof w17!=='undefined'&&w17)w17.keys.clear();keys.clear()}
function mpOpenDialog(){keys.clear();if(typeof w17!=='undefined'&&w17)w17.keys.clear();if(!$('#veil').hidden)closeMenu();document.body.append(mpRoot);mp.open=true;mpEl('mpPanel').hidden=false;document.body.classList.add('mpDialogOpen');mpPaint()}
function mpMeet(p,quiet=false){
 if(mpSnapshot().scene==='busy'&&(S.crime||motor||zoneSession||aw||advState().run||advState().arena)){mp.lastError='先安全结束当前副本或驾驶';mpPaint();return false}
 if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.y)||p.scene==='busy')return false;
 const dest=p.scene,old=mpSnapshot().scene;
 if(dest!=='town'&&dest!=='farm'&&!/^wild:(?:[0-9]|1[0-9]|2[0-3])$/.test(dest)&&!(dest.startsWith('room:')&&mpRooms[dest.slice(5)]))return false;
 mpCloseDialog();
 if(old!==dest){if(typeof w17!=='undefined'&&w17)w17Close();if(!pfLayer.hidden)pfHide();if(inside)dispatch('exitInterior');closeMenu()}
 if(dest==='town'){route=[];hero.x=clamp(p.x+20,WEST+23,EAST-23);hero.y=clamp(p.y,ceiling(hero.x),floorLimit(hero.x));resetView()}
 else if(dest==='farm'){if(pfLayer.hidden)farmView();pfTarget=pfPending=null;pfPath=[];pfPane='';pfRefreshPane();const pt=mpFarmPoint(p.x,p.y);if(!pt){toast('好友附近暂无可站立地块');return false}pfHero.x=pt.x;pfHero.y=pt.y}
 else if(dest.startsWith('wild:')){const region=Number(dest.slice(5));if(!w17&&!w17Open(false,region))return false;if(w17.region!==region)w17Enter(region);w17.target=w17.goal=null;w17.x=clamp(p.x+24,30,W17W-85);w17.y=clamp(p.y,45,W17H-30)}
 else{const kind=dest.slice(5);if(!inside||inside.kind!==kind)dispatch(mpRooms[kind]);if(!inside||inside.kind!==kind){toast('该场景暂不可汇合');return false}inside.dest=null;inside.x=clamp(p.x+20,21-inside.x0,219+inside.x0);inside.y=clamp(p.y,261,338);hideSheet()}
 if(!quiet)toast('已前往好友附近 · 可以各自行动');return true
}
function mpDrawScene(c,scene,size=40){
 if(!mp.active||!mp.connected||!art.naturalWidth)return;
 c.save();try{for(const p of mp.remotes.values()){if(p.scene!==scene)continue;p.x+=(p.tx-p.x)*.14;p.y+=(p.ty-p.y)*.14;const k='p0'+((p.back?3:0)+(p.move?1+Math.floor(performance.now()/120)%2:0)),a=atlas[k]||atlas.p00;if(!a)continue;c.fillStyle='#354b3555';c.fillRect(p.x-10,p.y-2,20,4);c.drawImage(art,...a,p.x-size/2,p.y-size,size,size);c.font='bold 10px sans-serif';c.textAlign='center';c.strokeStyle='#304735';c.lineWidth=3;c.strokeText(p.name,p.x,p.y-size-5,110);c.fillStyle='#fff4ce';c.fillText(p.name,p.x,p.y-size-5,110)}}catch(e){console.error('Remote scene draw',e)}finally{c.restore()}
}
function mpRestore(){if(!mp.active)mpJoinPublic()}
window.addEventListener('pagehide',()=>{if(mp.active)fetch('/api/world',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op:'sync',key:mp.key,room:mp.room,name:prefs.name,...mpSnapshot(),allow:mp.allow,pvpReady:mp.pvpReady}),keepalive:true}).catch(()=>{})});


function mpFarmPoint(x,y){
 const blocks=[...pfSites.slice(0,6).map(q=>({x:q.x+4,y:q.y+18,w:q.w-8,h:q.h-20})),...pfMachines.filter((_,i)=>pfState().machine[i].owned).map(q=>({x:q.x+6,y:q.y+7,w:q.w-12,h:q.h-12}))];
 const candidates=[];for(let dy=-64;dy<=64;dy+=16)for(let dx=-64;dx<=64;dx+=16){if(dx===0&&dy===0)continue;const q={x:Math.round(x+dx),y:Math.round(y+dy)};if(q.x>=160&&q.x<=1225&&q.y>=105&&q.y<=852&&!blocks.some(b=>q.x>=b.x&&q.x<=b.x+b.w&&q.y>=b.y&&q.y<=b.y+b.h))candidates.push(q)}return candidates.sort((a,b)=>Math.hypot(a.x-x-22,a.y-y)-Math.hypot(b.x-x-22,b.y-y))[0]||null
}

// v21 shared party activities, opt-in follow, no bot substitutes or local asset payouts.
let mp21LastFollow=0,mp21Target=0,mp21ActivityId='';
function mp21Follow(){
 const id=mp.self?.follow;if(!id||!mp.connected||mp.activity&&!mp.activity.done||mp.open||!$('#veil').hidden)return;
 const p=mp.remotes.get(id);if(!p||p.allow===false||p.scene==='busy')return;
 const here=mpSnapshot();if(here.scene==='busy')return;
 if(p.scene===here.scene&&Math.hypot(p.tx-here.x,p.ty-here.y)<90)return;
 if(performance.now()-mp21LastFollow<1600)return;mp21LastFollow=performance.now();
 try{mpMeet({...p,x:p.tx,y:p.ty},true)}catch(e){console.error('Party follow paused',e)}
}
function mp21Button(cmd,label,disabled=false){return '<button type="button" data-p21="'+mpEsc(cmd)+'" '+(disabled?'disabled':'')+'>'+mpEsc(label)+'</button>'}
function mp21Paint(){
 const el=mpEl('mpParty21');if(!el)return;const a=mp.activity,party=mp.self?.party,people=Array.from(mp.remotes.values()),friends=people.filter(p=>party&&p.party===party);let h='';
 const team=party?[mp.self,...friends,...mp.away.filter(p=>p.party===party)]:mp.self?[mp.self]:[],size=team.length;
 if(party){h='<div class="p21Section"><b>队伍协作 · '+size+'/8 人</b><p>'+team.map(p=>mpEsc(p.name)+(p.online===false?'（重连中）':'')).join(' · ')+'</p><p>'+(mp.self.follow?'跟随队友中':'自由行动')+'</p><div class="p21Actions">'+(mp.self.follow?mp21Button('follow','停止跟随'):friends.map(p=>mp21Button('follow:'+p.id,'跟随 '+p.name,p.allow===false||!!p.follow)).join(''))+mp21Button('partySleep','一起睡觉',!!a)+mp21Button('partyMine','组队矿洞',!!a)+'</div></div>'}
 if(mp.self){h+='<div class="p21Section"><b>真人竞技 · 最多8人</b><p>1V1 / 2V2 / 3V3 / 4V4 · 全员主动准备</p><div class="p21Actions">'+mp21Button('ready',mp.pvpReady?'取消竞技准备':'竞技准备',!!a)+'</div>';
 if(mp.pvpReady&&!a){const allReady=team.every(p=>p.online!==false&&p.scene!=='busy'&&p.pvpReady),seen=new Set(),opponents=people.filter(p=>{if(p.party&&p.party===party||!p.pvpReady||p.scene==='busy')return false;const k=p.party||p.id;if(seen.has(k))return false;seen.add(k);const other=p.party?people.filter(q=>q.party===p.party):[p];return size<=4&&other.length===size&&other.every(q=>q.pvpReady&&q.scene!=='busy')});
 h+='<p>本队准备 '+team.filter(p=>p.pvpReady).length+'/'+size+'</p><div class="p21Actions">'+(party&&[2,4,6,8].includes(size)?mp21Button('partyPvp:internal','队内 '+size/2+'V'+size/2, !allReady):'')+opponents.map(p=>mp21Button('partyPvp:'+p.id,'挑战 '+p.name+' · '+size+'V'+size,!allReady)).join('')+'</div>';if(!opponents.length)h+='<small>等待同人数对手全部准备；2、4、6、8人队伍也可队内分组竞技。</small>'}h+='</div>'}

 if(a){if(a.id!==mp21ActivityId){mp21ActivityId=a.id;mp21Target=0}
  h+='<div class="p21Section p21Activity"><b>'+({sleep:'全队休息',mine:'共享矿洞',pvp:'真人 '+(a.teams?.[0]?.length||1)+'V'+(a.teams?.[1]?.length||1)}[a.kind])+'</b>';
  if(a.kind==='sleep'){h+='<p>'+a.ids.map(id=>mpEsc(a.names[id])+': '+(a.ready.includes(id)?'已准备':'未准备')).join(' · ')+'</p>';if(a.done)h+=mp21Button('sleepApply','一起睡到明天',mp21Slept(a.id));else h+=mp21Button('sleepReady','准备休息',a.ready.includes(a.me))}
  if(a.kind==='mine'){h+='<p>'+mpEsc(a.log)+'</p><p>全队共享同一矿洞场景，点击地面行走、点击岩石采集。</p><div class="p21Actions">'+mp21Button('mineEnter','进入像素矿洞',a.done)+mp21Button('mineLeave','结束组队采矿',a.done)+'</div><small>矿石由服务器同步，本局积分暂不兑换金币。</small>'}
  if(a.kind==='pvp'){const side=a.teams.findIndex(t=>t.includes(a.me)),i=a.teams[side].indexOf(a.me),unit=a.team.sides[side][i],submitted=a.submitted.includes(a.me);h+='<p>第 '+a.team.round+' 回合 · '+(a.done?(a.team.winner===-1?'平局':a.team.winner===side?'我方获胜':'对方获胜'):'双方真人主动提交，超时不代打')+'</p><div class="p21Teams">'+a.team.sides.map((t,s)=>'<div>'+t.map((v,j)=>'<div><b>'+mpEsc(v.name)+'</b><small> HP '+v.u.hp+'/'+v.p.b.hp+' · MP '+v.u.mp+'</small>'+(s!==side?mp21Button('target:'+j,mp21Target===j?'已选目标':'选择目标',a.done||!v.u.hp):'')+'</div>').join('')+'</div>').join('')+'</div>';if(!a.done){h+='<p>已提交 '+a.submitted.length+'/'+a.team.sides.reduce((n,t)=>n+t.filter(v=>v.u.hp>0).length,0)+'</p><div class="p21Actions">'+mp21Button('turn:attack','攻击',submitted||!unit.u.hp)+mp21Button('turn:guard','防御',submitted||!unit.u.hp)+unit.p.slots.map((id,j)=>mp21Button('turn:skill:'+j,Q.skills[id][0],submitted||!unit.u.hp||unit.u.mp<Q.skills[id][1]||!!unit.u.cd[j])).join('')+'</div>'+mp21Button('pvpLeave','认输')}h+='<small>公平练习，无资产转移，无机器人补位。</small>'}
  if(a.done)h+=mp21Button('partyClose','关闭活动');h+='</div>'
 }
 if(el.innerHTML!==h)el.innerHTML=h
}
function mp21Slept(id){try{return JSON.parse(localStorage.getItem(account.key+'.partySleep')||'[]').includes(id)}catch{return false}}
mpRoot.addEventListener('click',e=>{
 const btn=e.target.closest('[data-p21]');if(!btn||btn.disabled)return;const [op,x,y]=btn.dataset.p21.split(':'),a=mp.activity;
 if(op==='mineEnter'){pm25Enter();return}
 if(op==='ready'){if(mp.busy)return;mp.pvpReady=!mp.pvpReady;mpRequest('sync');return}
 if(op==='target'){mp21Target=Number(x);mp21Paint();return}
 if(op==='follow'){mpRequest('follow',{target:x||null}).then(ok=>{if(ok&&mp.self?.follow)mpCloseDialog()});return}
 if(op==='sleepApply'){mp21Sleep(a);return}
 if(op==='mineMove'||op==='mineHit'){if(a)mpRequest(op,op==='mineMove'?{activity:a.id,x:Number(x),y:Number(y)}:{activity:a.id,node:Number(x)});return}
 if(op==='turn'){if(a)mpRequest('pvpTurn',{activity:a.id,round:a.team.round,action:x,slot:Number(y),target:mp21Target});return}
 if(op==='partyPvp'){mpRequest(op,{target:x});return}
 if(op==='partyMine'){mpRequest(op).then(ok=>{if(ok)pm25Enter()});return}
 if(['partySleep','sleepReady','mineLeave','pvpLeave','partyClose'].includes(op))mpRequest(op)
});

function mp21Sleep(a){
 if(a?.kind!=='sleep'||!a.done||!a.ready.includes(a.me)||mp21Slept(a.id)||mpSnapshot().scene==='busy')return false;
 let old;try{old=JSON.parse(localStorage.getItem(account.key+'.partySleep')||'[]');if(!Array.isArray(old))old=[];localStorage.setItem(account.key+'.partySleep',JSON.stringify([...old,a.id].slice(-100)))}catch{return false}
 const before=S.day;try{mpCloseDialog();if(typeof w17!=='undefined'&&w17)w17Close();if(!pfLayer.hidden)pfHide();if(inside)dispatch('exitInterior');dispatch('sleep')}catch(e){console.error('Party rest',e)}
 if(S.day===before){try{localStorage.setItem(account.key+'.partySleep',JSON.stringify(old))}catch{}return false}
 toast('全队休息 · 新的一天');return true
}
