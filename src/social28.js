// v28: independent social entry points, one accessible adaptive dialog shell.
let socialMode='residents',socialData=null,socialTarget=null,socialBusy=false,socialMessage='',socialTab='friends',socialPrevious=null;
const socialDock=document.createElement('nav');socialDock.id='socialDock28';socialDock.setAttribute('aria-label','社交');
socialDock.innerHTML='<button type="button" data-social-open="chat" aria-label="世界聊天"><span aria-hidden="true">💬</span><small>世界聊天</small></button><button type="button" data-social-open="friends" aria-label="好友"><span aria-hidden="true">♥</span><small>好友</small><i id="socialBadge28" hidden></i></button>';
document.body.append(socialDock);
const socialPane=document.createElement('div');socialPane.id='socialPane28';socialPane.hidden=true;
socialPane.innerHTML='<div class="socialTabs28" role="group" aria-label="好友分类"><button type="button" data-social-tab="friends">我的好友</button><button type="button" data-social-tab="search">添加好友</button><button type="button" data-social-tab="requests">好友申请</button></div><form id="socialSearch28" hidden><input id="socialUser28" maxlength="24" autocomplete="off" autocapitalize="none" placeholder="输入对方完整登录账号" aria-label="好友账号"><button type="submit">搜索</button></form><div id="socialNotice28" role="status"></div><div id="socialList28"></div><button type="button" id="socialRefresh28">刷新好友</button>';
mpEl('mpPanel').insertBefore(socialPane,mpEl('mpLive'));
const socialPanel=mpEl('mpPanel');socialPanel.setAttribute('role','dialog');socialPanel.setAttribute('aria-modal','true');const socialTitle=socialPanel.querySelector('header b');socialTitle.id='socialTitle28';socialPanel.setAttribute('aria-labelledby',socialTitle.id);
mpEl('mpClose').setAttribute('aria-label','关闭社交窗口');const chatRetry28=document.createElement('button');chatRetry28.type='button';chatRetry28.id='chatRetry28';chatRetry28.textContent='重连';chatRetry28.hidden=true;socialPanel.querySelector('header').insertBefore(chatRetry28,mpEl('mpClose'));chatRetry28.onclick=()=>{if(!mp.active)mpJoinPublic();else{mp.connected=false;mpResume()}};
mpEl('mpScope').options[0].textContent='世界';mpEl('mpScope').options[1].textContent='队伍';mpEl('mpText').placeholder='输入聊天消息（最多120字）';
const socialErrors={self:'不能添加自己',already:'已经是好友',pending:'申请已发送，请等待对方确认',incoming:'对方已向你发送申请，请在好友申请中处理',limit:'好友或申请数量已达上限',missing:'申请或好友关系已不存在',not_found:'未找到此账号，请检查完整账号',rate:'操作太频繁，请稍后重试',storage:'好友服务器暂不可用，请稍后重试',capacity:'好友服务容量已满',login:'登录已失效，请重新登录',input:'请输入4–24位账号（字母、数字或下划线）'};
function socialButton(op,user,label,disabled=false){return '<button type="button" data-social-action="'+mpEsc(op)+'" data-social-user="'+mpEsc(user)+'" '+(disabled?'disabled':'')+'>'+mpEsc(label)+'</button>'}
function socialPerson(p,actions,detail){const live=mp.connected&&mp.remotes.get(p.id);return '<article class="socialPerson28"><div class="socialAvatar28" aria-hidden="true">'+mpEsc((live?.name||p.user).slice(0,1).toUpperCase())+'</div><div class="socialInfo28"><b>'+mpEsc(live?.name||p.user)+'</b><small>'+mpEsc(detail||('@'+p.user+' · '+(live?'在线 · '+mpSceneName(live.scene):mp.connected?'离线':'在线状态未知')))+'</small></div><div class="socialActions28">'+actions+'</div></article>'}
function socialPaint(){
 const f=socialData?.friends||[],inc=socialData?.incoming||[],out=socialData?.outgoing||[];
 const badge=$('#socialBadge28');badge.hidden=!inc.length;badge.textContent=String(Math.min(99,inc.length));
 if(socialMode!=='friends'||!mp.open)return;
 for(const b of socialPane.querySelectorAll('[data-social-tab]')){b.setAttribute('aria-pressed',String(b.dataset.socialTab===socialTab));b.textContent=({friends:'我的好友',search:'添加好友',requests:'好友申请'})[b.dataset.socialTab]+(b.dataset.socialTab==='requests'&&inc.length?' ('+inc.length+')':'')}
 $('#socialSearch28').hidden=socialTab!=='search';
 $('#socialNotice28').textContent=socialMessage||(socialBusy?'正在连接好友服务…':!socialData?'尚未获取好友数据':'');
 $('#socialRefresh28').disabled=socialBusy;let html='';
 if(socialTab==='friends'){
  const ordered=f.slice().sort((a,b)=>Number(mp.remotes.has(b.id))-Number(mp.remotes.has(a.id))||a.user.localeCompare(b.user));
  html=ordered.map(p=>{const live=mp.connected&&mp.remotes.get(p.id);return socialPerson(p,(live?'<button type="button" data-mp-meet="'+mpEsc(p.id)+'" '+(live.allow===false||live.scene==='busy'?'disabled':'')+'>汇合</button><button type="button" data-mp-invite="'+mpEsc(p.id)+'" '+(live.party?'disabled':'')+'>组队</button>':'')+socialButton('remove',p.user,'删除',socialBusy))}).join('');
  if(!html)html='<div class="socialEmpty28"><strong>♥</strong><b>'+(socialData?'还没有好友':'好友列表尚未加载')+'</b><small>通过账号发送申请，对方同意后才成为好友。</small><button type="button" data-social-tab="search">添加第一位好友</button></div>';
 }else if(socialTab==='search'){
  if(socialTarget){const p=socialTarget,friend=f.some(x=>x.id===p.id),pending=out.some(x=>x.id===p.id),incoming=inc.some(x=>x.id===p.id);
   html=socialPerson(p,friend?'<small>已是好友</small>':pending?'<small>等待确认</small>':incoming?socialButton('accept',p.user,'接受申请',socialBusy):socialButton('request',p.user,'发送申请',socialBusy),'@'+p.user)}
  else html='<div class="socialEmpty28"><strong>⌕</strong><b>寻找真实玩家</b><small>输入对方注册时的完整账号，不是游戏昵称。</small></div>';
 }else{
  html='<h4>收到的申请 · '+inc.length+'</h4>'+inc.map(p=>socialPerson(p,socialButton('accept',p.user,'接受',socialBusy)+socialButton('decline',p.user,'拒绝',socialBusy),'等待你的确认')).join('')+'<h4>发出的申请 · '+out.length+'</h4>'+out.map(p=>socialPerson(p,socialButton('cancel',p.user,'撤回',socialBusy),'等待对方确认')).join('');
  if(!inc.length&&!out.length)html+='<div class="socialEmpty28"><b>暂时没有好友申请</b><small>新的申请会显示在这里。</small></div>';
 }
 const list=$('#socialList28');if(list.innerHTML!==html)list.innerHTML=html;
}
async function socialRequest(op,user=''){
 if(socialBusy||testMode)return;socialBusy=true;socialMessage='';if(op==='search')socialTarget=null;socialPaint();
 try{const res=await fetch('/api/social',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op,user}),cache:'no-store',signal:typeof AbortSignal.timeout==='function'?AbortSignal.timeout(8000):undefined});const d=await res.json();
  if(!res.ok||d.error||!Array.isArray(d.friends)||!Array.isArray(d.incoming)||!Array.isArray(d.outgoing))throw Error(socialErrors[d.error]||'好友服务暂不可用，请重试');
  socialData=d;if(op==='search')socialTarget=d.target||null;socialMessage=({request:'好友申请已发送',accept:'已成为好友',decline:'已拒绝申请',cancel:'已撤回申请',remove:'好友已删除'})[op]||'';
 }catch(e){socialMessage=e.message==='Failed to fetch'?'网络连接失败，请重试':e.message||'好友服务暂不可用'}finally{socialBusy=false;socialPaint()}
}
socialPane.addEventListener('click',e=>{const t=e.target.closest('[data-social-tab]');if(t){socialTab=t.dataset.socialTab;socialMessage='';socialPaint();return}const b=e.target.closest('[data-social-action]');if(b&&!b.disabled){if(b.dataset.socialAction==='remove'&&!confirm('确定解除双方好友关系？'))return;socialRequest(b.dataset.socialAction,b.dataset.socialUser)}});
$('#socialSearch28').onsubmit=e=>{e.preventDefault();socialRequest('search',$('#socialUser28').value.trim())};
$('#socialRefresh28').onclick=()=>socialRequest('list');
const socialOldPaint=mpPaint;mpPaint=function(){socialOldPaint();if(socialMode==='chat'&&mp.open){mpEl('mpLive').hidden=false;mpEl('mpText').disabled=false;mpEl('mpForm').querySelector('button').disabled=!mp.connected;chatRetry28.hidden=mp.connected;chatRetry28.disabled=mp.busy;mpEl('mpStatus').textContent=mp.connected?('在线 · '+(mp.remotes.size+(mp.self?1:0))+' 人'):(mp.lastError||'正在连接…');const chat=mpEl('mpChat');if(!mp.messages.some(m=>mpEl('mpScope').value==='party'?!!m.party:!m.party)){chat.innerHTML='<div class="socialEmpty28"><b>'+(mp.connected?'还没有消息':'尚未连接')+'</b><small>'+(mp.connected?'发出第一条消息吧':'可先输入文字，连接恢复后发送。')+'</small></div>'}}socialPaint()};
mpEl('mpScope').onchange=()=>mpPaint();
const socialOldOpen=mpOpenDialog,socialOldClose=mpCloseDialog;
mpOpenDialog=function(mode='residents'){
 socialPrevious=document.activeElement;socialMode=['chat','friends','residents'].includes(mode)?mode:'residents';socialPanel.dataset.socialMode=socialMode;
 socialTitle.textContent=({chat:'世界聊天',friends:'我的好友',residents:'联机小镇 · 在线居民'})[socialMode];
 socialPane.hidden=socialMode!=='friends';document.body.classList.toggle('socialChatOpen28',socialMode==='chat');chatRetry28.hidden=socialMode!=='chat'||mp.connected;socialOldOpen();socialViewport();mpEl('mpClose').focus();if(socialMode==='chat'&&!mp.connected&&!mp.busy){if(mp.active)mpResume();else mpJoinPublic()}
 if(socialMode==='friends')socialRequest('list');
};
mpCloseDialog=function(){document.body.classList.remove('socialChatOpen28');socialOldClose();if(socialPrevious&&socialPrevious.isConnected)try{socialPrevious.focus({preventScroll:true})}catch{}socialPrevious=null};
mpEl('mpClose').onclick=()=>mpCloseDialog();
socialDock.addEventListener('click',e=>{const b=e.target.closest('[data-social-open]');if(b&&!S.crime)mpOpenDialog(b.dataset.socialOpen)});
mpRoot.addEventListener('click',e=>{if(e.target===mpRoot&&mp.open)mpCloseDialog()});
mpRoot.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();mpCloseDialog()}if(e.key==='Tab'&&mp.open){const a=Array.from(socialPanel.querySelectorAll('button,input,select')).filter(x=>!x.disabled&&x.getClientRects().length);if(a.length&&((e.shiftKey&&document.activeElement===a[0])||(!e.shiftKey&&document.activeElement===a[a.length-1]))){e.preventDefault();(e.shiftKey?a[a.length-1]:a[0]).focus()}}});
function socialViewport(){const v=window.visualViewport;mpRoot.style.setProperty('--socialH28',Math.floor(v?v.height:innerHeight)+'px');mpRoot.style.setProperty('--socialY28',Math.floor(v?v.offsetTop:0)+'px')}
window.addEventListener('resize',socialViewport);if(window.visualViewport){window.visualViewport.addEventListener('resize',socialViewport);window.visualViewport.addEventListener('scroll',socialViewport)}
socialViewport();
const socialQuick=town14Quick;town14Quick=function(){socialQuick();const old=quick.querySelector('[data-do="p16Rooms"]');if(old)old.remove()};town14Quick();
setInterval(()=>{if(!document.hidden&&!testMode&&!socialBusy&&mp.open&&socialMode==='friends')socialRequest('list')},15000);
