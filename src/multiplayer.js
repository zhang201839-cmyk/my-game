// v12: original pixel town, real remote presence, room chat and party invitations.
const mp={key:'',room:'',active:false,busy:false,gen:0,remotes:new Map(),messages:[],self:null,invite:null,mode:'',lastError:'',timer:0,open:false,scope:'room',queue:[]};
const mpRoot=document.createElement('section');mpRoot.id='mpRoot';mpRoot.innerHTML='<button id="mpToggle" class="panel" type="button">联机小镇</button><div id="mpPanel" hidden><header><b>晴川 · 联机广场</b><button type="button" id="mpClose">×</button></header><div id="mpStatus">进入房间与好友见面</div><div id="mpJoin"><label>房间码 <input id="mpRoom" maxlength="12" value="TOWN" autocomplete="off"></label><button id="mpEnter">进入</button></div><div id="mpLive" hidden><div id="mpPlayers"></div><div id="mpInvite"></div><div id="mpChat" aria-live="polite"></div><form id="mpForm"><select id="mpScope"><option value="room">房间</option><option value="party">队伍</option></select><input id="mpText" maxlength="120" autocomplete="off" placeholder="和好友聊天"><button>发送</button></form><div class="mpFoot"><button id="mpPartyLeave">退出队伍</button><button id="mpLeave">离开房间</button></div></div></div>';
document.body.append(mpRoot);const mpEl=id=>mpRoot.querySelector('#'+id);
const mpEsc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function mpPaint(){
 if(mpEl('mpToggle'))mpEl('mpToggle').textContent=mp.active?'联机 '+(mp.remotes.size+1)+'人':'联机小镇';
 mpEl('mpJoin').hidden=mp.active;mpEl('mpLive').hidden=!mp.active;
 mpEl('mpStatus').textContent=mp.lastError||(mp.active?'房间 '+mp.room+' · '+(mp.mode==='shared'?'共享服务器':'体验模式：服务器实例切换可能掉线'):'输入相同房间码即可相见');
 if(!mp.active)return;
 const list=[mp.self,...Array.from(mp.remotes.values())].filter(Boolean);
 const people=list.map(p=>'<div class="mpPerson"><span>'+mpEsc(p.name)+(p.id===mp.self?.id?'（你）':'')+(p.party&&p.party===mp.self?.party?' · 队友':'')+'</span>'+(p.id!==mp.self?.id&&!p.party?'<button data-mp-invite="'+mpEsc(p.id)+'">组队</button>':'')+'</div>').join('');
 if(mpEl('mpPlayers').innerHTML!==people)mpEl('mpPlayers').innerHTML=people;
 const invite=mp.invite?'<div class="mpInvite">'+mpEsc(mp.invite.name)+' 邀请你组队 <button id="mpAccept">加入</button><button id="mpDecline">拒绝</button></div>':'';
 if(mpEl('mpInvite').innerHTML!==invite)mpEl('mpInvite').innerHTML=invite;
 const chat=mp.messages.map(m=>'<div><b>'+mpEsc(m.name)+(m.party?' [队伍]':'')+'：</b>'+mpEsc(m.text)+'</div>').join('');
 if(mpEl('mpChat').innerHTML!==chat){mpEl('mpChat').innerHTML=chat;mpEl('mpChat').scrollTop=mpEl('mpChat').scrollHeight}
 mpEl('mpPartyLeave').hidden=!mp.self?.party;mpEl('mpScope').options[1].disabled=!mp.self?.party;if(!mp.self?.party)mpEl('mpScope').value='room';
}
function mpStop(){mp.gen++;clearTimeout(mp.timer);mp.active=false;mp.busy=false;for(const q of mp.queue.splice(0))q.resolve(false);mp.remotes.clear();mp.self=null;mp.invite=null;mp.messages=[];mpPaint()}
async function mpRequest(op,extra={}){
 if(!mp.active&&op!=='join')return false;
 if(mp.busy){if(op==='sync'||mp.queue.length>=6)return false;return new Promise(resolve=>mp.queue.push({op,extra,resolve}))}
 const gen=mp.gen;mp.busy=true;clearTimeout(mp.timer);
 try{
  const res=await fetch('/api/world',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op,key:mp.key,room:mp.room,name:prefs.name,x:hero.x,y:hero.y,back:hero.back,move:hero.move,...extra}),signal:typeof AbortSignal.timeout==='function'?AbortSignal.timeout(6000):undefined,cache:'no-store'});
  const data=await res.json();if(gen!==mp.gen)return false;
  if(data.expired){mp.lastError='联机已断开，请重新进入';mpStop();return false}
  if(data.error){mp.lastError=({full:'房间已满',storage_required:'共享数据库尚未接通',storage_unavailable:'联机服务器暂时不可用',busy:'服务器繁忙，请重试'})[data.error]||'联机请求失败';return false}
  if(data.left){mp.lastError='';mpStop();return true}
  mp.active=true;mp.mode=data.mode;mp.self=data.self;mp.invite=data.invite;mp.messages=data.messages||[];mp.lastError=data.notice||'';
  const seen=new Set();
  for(const p of data.players||[]){seen.add(p.id);const prev=mp.remotes.get(p.id);mp.remotes.set(p.id,{...p,tx:p.x,ty:p.y,x:prev?.x??p.x,y:prev?.y??p.y})}
  for(const id of mp.remotes.keys())if(!seen.has(id))mp.remotes.delete(id);
  return !(op==='chat'&&data.notice)
 }catch{if(gen===mp.gen)mp.lastError='网络连接不稳定，请重试';return false}
 finally{if(gen===mp.gen){mp.busy=false;mpPaint();if(mp.active){const next=mp.queue.shift();if(next)mpRequest(next.op,next.extra).then(next.resolve);else mp.timer=setTimeout(()=>mpRequest('sync'),mp.lastError?1800:750)}else for(const q of mp.queue.splice(0))q.resolve(false)}}
}
mpEl('mpToggle').onclick=()=>{mp.open=!mp.open;mpEl('mpPanel').hidden=!mp.open;mpPaint()};
mpEl('mpClose').onclick=()=>{mp.open=false;mpEl('mpPanel').hidden=true};
mpEl('mpEnter').onclick=()=>{if(mp.busy)return;if(testMode||location.protocol==='file:'||S.crime){mp.lastError='当前模式不能联机';return mpPaint()}const room=mpEl('mpRoom').value.trim().toUpperCase();if(!/^[A-Z0-9]{4,12}$/.test(room)){mp.lastError='房间码为4–12位英文字母或数字';return mpPaint()}mp.room=room;mp.key=Array.from(crypto.getRandomValues(new Uint8Array(24)),n=>n.toString(16).padStart(2,'0')).join('');mp.gen++;mpRenderFault=false;mpRequest('join')};
mpEl('mpLeave').onclick=()=>mpRequest('leave');
mpEl('mpPartyLeave').onclick=()=>mpRequest('leaveParty');
mpRoot.addEventListener('click',e=>{const b=e.target.closest('[data-mp-invite]');if(b)mpRequest('invite',{target:b.dataset.mpInvite});else if(e.target.id==='mpAccept')mpRequest('accept');else if(e.target.id==='mpDecline')mpRequest('decline')});
mpEl('mpForm').onsubmit=async e=>{e.preventDefault();const msg=mpEl('mpText').value.trim();if(msg&&await mpRequest('chat',{message:msg,scope:mpEl('mpScope').value}))mpEl('mpText').value=''};
mpRoot.addEventListener('keydown',e=>e.stopPropagation());mpRoot.addEventListener('focusin',()=>keys.clear());
window.addEventListener('pagehide',()=>{if(mp.active)navigator.sendBeacon('/api/world',new Blob([JSON.stringify({op:'leave',key:mp.key,room:mp.room})],{type:'application/json'}))});
function mpDraw(){
 if(!mp.active)return;
 for(const p of mp.remotes.values()){p.x+=(p.tx-p.x)*.12;p.y+=(p.ty-p.y)*.12;if(p.x<cx-50||p.x>cx+vw+50)continue;
 stand(p.x,p.y,1+(parseInt(p.id.slice(0,2),16)%5),p.move,p.back);
 ctx.save();ctx.font='bold 10px sans-serif';ctx.textAlign='center';ctx.textBaseline='bottom';const x=Math.round(p.x-cx),y=Math.round(p.y-cy-46),name=p.name+(p.party&&p.party===mp.self?.party?' · 队友':'');const w=Math.min(150,ctx.measureText(name).width+8);ctx.fillStyle='#613c2be8';ctx.fillRect(x-w/2,y-12,w,14);ctx.fillStyle='#fff0bd';ctx.fillText(name,x,y,145);ctx.restore()
 }
}

// Main map lives outside this module's IIFE. Register a guarded renderer instead of a free identifier.
let mpRenderFault=false;paintMultiplayer=()=>{if(mpRenderFault)return;try{mpDraw()}catch(e){mpRenderFault=true;console.error('Multiplayer renderer isolated',e);mp.lastError='联机画面异常，已隔离；单机仍可操作';mpStop()}};
