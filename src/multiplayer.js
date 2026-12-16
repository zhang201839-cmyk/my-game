// v12: original pixel town, real remote presence, room chat and party invitations.
const mp={key:'',room:'',active:false,busy:false,gen:0,remotes:new Map(),messages:[],self:null,invite:null,mode:'',lastError:'',timer:0,open:false,scope:'room',queue:[],connected:false,retries:0,allow:true,away:[]};
const mpRoot=document.createElement('section');mpRoot.id='mpRoot';mpRoot.innerHTML='<button id="mpToggle" class="panel" type="button">联机小镇</button><div id="mpPanel" hidden><header><b>晴川 · 联机广场</b><button type="button" id="mpClose">×</button></header><div id="mpStatus">进入房间与好友见面</div><div id="mpJoin"><label>房间码 <input id="mpRoom" maxlength="12" value="TOWN" autocomplete="off"></label><button id="mpEnter">进入</button></div><div id="mpLive" hidden><label class="mpAllow"><input type="checkbox" id="mpAllow" checked> 允许同房间好友一键汇合</label><div id="mpPlayers"></div><div id="mpInvite"></div><div id="mpChat" aria-live="polite"></div><form id="mpForm"><select id="mpScope"><option value="room">房间</option><option value="party">队伍</option></select><input id="mpText" maxlength="120" autocomplete="off" placeholder="和好友聊天"><button>发送</button></form><div class="mpFoot"><button id="mpPartyLeave">退出队伍</button><button id="mpLeave">离开房间</button></div></div></div>';
document.body.append(mpRoot);const mpEl=id=>mpRoot.querySelector('#'+id);
const mpEsc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function mpPaint(){
 if(mpEl('mpToggle'))mpEl('mpToggle').textContent=mp.active?'联机 '+(mp.remotes.size+1)+'人':'联机小镇';
 mpEl('mpJoin').hidden=mp.active;mpEl('mpLive').hidden=!mp.active;
 mpEl('mpStatus').textContent=mp.lastError||(mp.active?'房间 '+mp.room+' · '+(!mp.connected?'自动重连中':mp.mode==='shared'?'共享服务器':'体验模式：跨实例可能断开'):'输入相同房间码即可相见');
 if(!mp.active)return;
 const list=[mp.self,...Array.from(mp.remotes.values()),...mp.away].filter(Boolean);
 const people=list.map(p=>'<div class="mpPerson"><span>'+mpEsc(p.name)+(p.id===mp.self?.id?'（你）':'')+(p.party&&p.party===mp.self?.party?' · 队友':'')+'<small>'+mpEsc(mpSceneName(p.scene))+(p.online===false?' · 重连中':'')+'</small></span><span class="mpPersonActions">'+(p.id!==mp.self?.id&&p.online!==false?'<button data-mp-meet="'+mpEsc(p.id)+'" '+(p.allow===false||p.scene==='busy'?'disabled':'')+'>去找TA</button>':'')+(p.id!==mp.self?.id&&!p.party&&p.online!==false?'<button data-mp-invite="'+mpEsc(p.id)+'">组队</button>':'')+'</span></div>').join('');
 if(mpEl('mpPlayers').innerHTML!==people)mpEl('mpPlayers').innerHTML=people;
 const invite=mp.invite?'<div class="mpInvite">'+mpEsc(mp.invite.name)+' 邀请你组队 <button id="mpAccept">加入</button><button id="mpDecline">拒绝</button></div>':'';
 if(mpEl('mpInvite').innerHTML!==invite)mpEl('mpInvite').innerHTML=invite;
 const chat=mp.messages.map(m=>'<div><b>'+mpEsc(m.name)+(m.party?' [队伍]':'')+'：</b>'+mpEsc(m.text)+'</div>').join('');
 if(mpEl('mpChat').innerHTML!==chat){mpEl('mpChat').innerHTML=chat;mpEl('mpChat').scrollTop=mpEl('mpChat').scrollHeight}
 mpEl('mpPartyLeave').hidden=!mp.self?.party;mpEl('mpScope').options[1].disabled=!mp.self?.party;if(!mp.self?.party)mpEl('mpScope').value='room';
}
function mpStop(){mp.gen++;clearTimeout(mp.timer);mp.active=false;mp.connected=false;mp.busy=false;mp.retries=0;mp.away=[];mpPersist(false);for(const q of mp.queue.splice(0))q.resolve(false);mp.remotes.clear();mp.self=null;mp.invite=null;mp.messages=[];mpPaint()}
async function mpRequest(op,extra={}){
 if(!mp.active&&op!=='join')return false;
 if(mp.busy){if(op==='sync'||mp.queue.length>=6)return false;return new Promise(resolve=>mp.queue.push({op,extra,resolve}))}
 const gen=mp.gen;mp.busy=true;clearTimeout(mp.timer);
 try{
  const res=await fetch('/api/world',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op,key:mp.key,room:mp.room,name:prefs.name,...mpSnapshot(),allow:mp.allow,...extra}),signal:typeof AbortSignal.timeout==='function'?AbortSignal.timeout(6000):undefined,cache:'no-store'});
  const data=await res.json();if(gen!==mp.gen)return false;
  if(data.expired){mp.connected=false;mp.lastError='会话恢复中';mp.retries++;return false}
  if(data.error){mp.connected=false;mp.retries++;mp.lastError=({full:'房间已满',storage_required:'共享数据库尚未接通',storage_unavailable:'联机服务器暂时不可用',busy:'服务器繁忙，请重试'})[data.error]||'联机请求失败';return false}
  if(data.left){mp.lastError='';mpStop();return true}
  mp.active=true;mp.connected=true;mp.retries=0;mpPersist(true);mp.mode=data.mode;mp.self=data.self;mp.away=data.away||[];mp.invite=data.invite;mp.messages=data.messages||[];mp.lastError=data.notice||'';
  const seen=new Set();
  for(const p of data.players||[]){seen.add(p.id);const prev=mp.remotes.get(p.id);mp.remotes.set(p.id,{...p,tx:p.x,ty:p.y,x:prev?.scene===p.scene?prev.x:p.x,y:prev?.scene===p.scene?prev.y:p.y})}
  for(const id of mp.remotes.keys())if(!seen.has(id))mp.remotes.delete(id);
  if(op==='meet'&&data.meet){try{return mpMeet(data.meet)}catch(e){console.error('Rendezvous',e);toast('暂时无法进入好友场景');return false}}return !((op==='chat'||op==='meet')&&data.notice)
 }catch{if(gen===mp.gen){mp.connected=false;mp.retries++;mp.lastError='网络中断 · 自动重连中'}return false}
 finally{if(gen===mp.gen){mp.busy=false;mpPaint();if(mp.active){const next=mp.queue.shift();if(next&&mp.connected)mpRequest(next.op,next.extra).then(next.resolve);else{if(next)next.resolve(false);mp.timer=setTimeout(()=>mpRequest(mp.connected?'sync':'join'),mp.connected?(mp.lastError?1500:750):Math.min(15000,800*2**Math.min(mp.retries,5)))}}else for(const q of mp.queue.splice(0))q.resolve(false)}}
}
mpEl('mpToggle').onclick=()=>{mp.open=!mp.open;mpEl('mpPanel').hidden=!mp.open;mpPaint()};
mpEl('mpClose').onclick=()=>{mp.open=false;mpEl('mpPanel').hidden=true};
mpEl('mpEnter').onclick=()=>{if(mp.busy)return;if(testMode||location.protocol==='file:'||S.crime){mp.lastError='当前模式不能联机';return mpPaint()}const room=mpEl('mpRoom').value.trim().toUpperCase();if(!/^[A-Z0-9]{4,12}$/.test(room)){mp.lastError='房间码为4–12位英文字母或数字';return mpPaint()}mp.room=room;mp.key=Array.from(crypto.getRandomValues(new Uint8Array(24)),n=>n.toString(16).padStart(2,'0')).join('');mp.gen++;mpRenderFault=false;mp.active=true;mp.connected=false;mp.allow=mpEl('mpAllow').checked;mpPersist(true);mpRequest('join')};
mpEl('mpLeave').onclick=()=>{const payload={op:'leave',key:mp.key,room:mp.room};mpStop();fetch('/api/world',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),keepalive:true}).catch(()=>{})};mpEl('mpAllow').onchange=()=>{mp.allow=mpEl('mpAllow').checked;mpPersist(true);if(mp.connected)mpRequest('sync')};
mpEl('mpPartyLeave').onclick=()=>mpRequest('leaveParty');
mpRoot.addEventListener('click',e=>{const meet=e.target.closest('[data-mp-meet]');if(meet&&!meet.disabled)return mpRequest('meet',{target:meet.dataset.mpMeet});const b=e.target.closest('[data-mp-invite]');if(b)mpRequest('invite',{target:b.dataset.mpInvite});else if(e.target.id==='mpAccept')mpRequest('accept');else if(e.target.id==='mpDecline')mpRequest('decline')});
mpEl('mpForm').onsubmit=async e=>{e.preventDefault();const msg=mpEl('mpText').value.trim();if(msg&&await mpRequest('chat',{message:msg,scope:mpEl('mpScope').value}))mpEl('mpText').value=''};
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
 if(S.crime||motor||zoneSession||aw||!arLayer.hidden||advState().run||advState().arena)return {scene:'busy',x:0,y:0};
 if(typeof w17!=='undefined'&&w17)return {scene:'wild:'+w17.region,x:w17.x,y:w17.y,back:w17.back,move:w17.moving};
 if(!pfLayer.hidden)return {scene:'farm',x:pfHero.x,y:pfHero.y,move:!!pfTarget,back:pfFacing<0};
 if(inside)return inside.domestic||!mpRooms[inside.kind]?{scene:'busy',x:0,y:0}:{scene:'room:'+inside.kind,x:inside.x,y:inside.y,move:!!inside.dest};
 return {scene:'town',x:hero.x,y:hero.y,back:hero.back,move:hero.move}
}
function mpPersist(on){try{if(on)sessionStorage.setItem('qingchuan.mp19',JSON.stringify({room:mp.room,key:mp.key,allow:mp.allow}));else sessionStorage.removeItem('qingchuan.mp19')}catch{}}
function mpResume(){if(mp.active&&!mp.busy){clearTimeout(mp.timer);mpRequest(mp.connected?'sync':'join')}}
function mpCloseDialog(){mp.open=false;mpEl('mpPanel').hidden=true;document.body.classList.remove('mpDialogOpen');if(typeof w17!=='undefined'&&w17)w17.keys.clear();keys.clear()}
function mpOpenDialog(){keys.clear();if(typeof w17!=='undefined'&&w17)w17.keys.clear();if(!$('#veil').hidden)closeMenu();document.body.append(mpRoot);mp.open=true;mpEl('mpPanel').hidden=false;document.body.classList.add('mpDialogOpen');mpPaint()}
function mpMeet(p){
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
 toast('已前往好友附近 · 可以各自行动');return true
}
function mpDrawScene(c,scene,size=40){
 if(!mp.active||!mp.connected||!art.naturalWidth)return;
 c.save();try{for(const p of mp.remotes.values()){if(p.scene!==scene)continue;p.x+=(p.tx-p.x)*.14;p.y+=(p.ty-p.y)*.14;const k='p0'+((p.back?3:0)+(p.move?1+Math.floor(performance.now()/120)%2:0)),a=atlas[k]||atlas.p00;if(!a)continue;c.fillStyle='#354b3555';c.fillRect(p.x-10,p.y-2,20,4);c.drawImage(art,...a,p.x-size/2,p.y-size,size,size);c.font='bold 10px sans-serif';c.textAlign='center';c.strokeStyle='#304735';c.lineWidth=3;c.strokeText(p.name,p.x,p.y-size-5,110);c.fillStyle='#fff4ce';c.fillText(p.name,p.x,p.y-size-5,110)}}catch(e){console.error('Remote scene draw',e)}finally{c.restore()}
}
function mpRestore(){try{const v=JSON.parse(sessionStorage.getItem('qingchuan.mp19')||'null');if(!v||!/^[A-Z0-9]{4,12}$/.test(v.room)||!/^[a-f0-9]{48}$/.test(v.key)||S.crime||testMode)return;mp.room=v.room;mp.key=v.key;mp.allow=v.allow!==false;mpEl('mpRoom').value=mp.room;mpEl('mpAllow').checked=mp.allow;mp.active=true;mp.connected=false;mpResume()}catch(e){console.error('Room recovery',e)}}

function mpFarmPoint(x,y){
 const blocks=[...pfSites.slice(0,6).map(q=>({x:q.x+4,y:q.y+18,w:q.w-8,h:q.h-20})),...pfMachines.filter((_,i)=>pfState().machine[i].owned).map(q=>({x:q.x+6,y:q.y+7,w:q.w-12,h:q.h-12}))];
 const candidates=[];for(let dy=-64;dy<=64;dy+=16)for(let dx=-64;dx<=64;dx+=16){if(dx===0&&dy===0)continue;const q={x:Math.round(x+dx),y:Math.round(y+dy)};if(q.x>=160&&q.x<=1225&&q.y>=105&&q.y<=852&&!blocks.some(b=>q.x>=b.x&&q.x<=b.x+b.w&&q.y>=b.y&&q.y<=b.y+b.h))candidates.push(q)}return candidates.sort((a,b)=>Math.hypot(a.x-x-22,a.y-y)-Math.hypot(b.x-x-22,b.y-y))[0]||null
}
