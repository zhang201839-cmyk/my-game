// Gate the entire game runtime until the server has verified the account.
window.qcAuth=async function(){
 // Remove only this game's legacy browser saves, not other websites' data.
 for(const storage of [()=>window.localStorage,()=>window.sessionStorage])try{const s=storage();for(let i=s.length-1;i>=0;i--){const k=s.key(i);if(k&&/^qingchuan(?:\.|$)/.test(k))s.removeItem(k)}}catch{}
 const root=document.createElement('section');root.id='qcAuth';root.innerHTML='<div class="qcLogin"><div class="qcEmblem">晴</div><small>晴川小镇 · S23 · v24.0.2</small><h1>欢迎来到晴川</h1><p>创建你的专属账号，开启全新的小镇生活。</p><div class="qcTabs"><button type="button" id="qcLoginTab">登录</button><button type="button" id="qcRegTab">注册</button></div><form id="qcForm"><label>账号<input id="qcUser" required minlength="4" maxlength="24" pattern="[a-zA-Z0-9_]+" autocomplete="username" placeholder="4–24位字母、数字或下划线"></label><label>密码<input id="qcPass" type="password" required minlength="10" maxlength="100" autocomplete="current-password" placeholder="至少10位字符"></label><label id="qcConfirmLabel" hidden>确认密码<input id="qcConfirm" type="password" autocomplete="new-password"></label><button id="qcSubmit" type="submit">登录游戏</button></form><p id="qcNotice" role="status">正在检查登录状态…</p><small>所有账号从新赛季开始。旧进度不导入。</small></div>';document.body.append(root);document.body.classList.add('qcLocked');
 const $=id=>root.querySelector('#'+id),notice=$('qcNotice'),form=$('qcForm'),submit=$('qcSubmit');let register=false,busy=false;
 const errors={storage:'账户服务器暂不可用，请稍后再试。',credentials:'账号或密码不正确。',exists:'该账号已注册，请登录。',input:'请检查账号和密码格式。',rate:'操作过于频繁，请稍后重试。',origin:'请求来源无效。'};
 const api=async(body)=>{const r=await fetch('/api/account',{...(body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{}),credentials:'same-origin',cache:'no-store'});return {status:r.status,data:await r.json()}};
 const mode=v=>{register=v;$('qcLoginTab').classList.toggle('active',!v);$('qcRegTab').classList.toggle('active',v);$('qcConfirmLabel').hidden=!v;$('qcConfirm').required=v;$('qcPass').autocomplete=v?'new-password':'current-password';submit.textContent=v?'注册并进入':'登录游戏';notice.textContent=''};mode(false);
 $('qcLoginTab').onclick=()=>mode(false);$('qcRegTab').onclick=()=>mode(true);
 let entered=false;
 const enter=async(initial)=>{if(entered)return null;const {status,data}=initial||await api();if(entered)return null;if(status!==200){if(status===401){notice.textContent='请登录或注册账号。';return null}notice.textContent=errors[data.error]||'连接失败';return null}
  if(typeof data.id!=='string'||data.season!=='s23'||!Number.isInteger(data.rev)){notice.textContent='账户响应异常，请重新登录。';return null}entered=true;
  const key='qingchuan.s23.'+data.id, auxKeys=['quota','frontier','partySleep','mp'], mem=new Map();
  if(data.save)mem.set(key,JSON.stringify(data.save));
  for(const suffix of auxKeys){const v=data.save?.cloudAux?.[suffix];if(typeof v==='string'&&v.length<=20000)mem.set(key+'.'+suffix,v)}
  let rev=data.rev,last=JSON.stringify(data.save),pending=null,inFlight=null,conflict=false,timer=null,account,exiting=false,failures=0;
  const snapshotAux=()=>Object.fromEntries(auxKeys.filter(s=>mem.has(key+'.'+s)).map(s=>[s,mem.get(key+'.'+s)]));
  const changed=k=>{if(auxKeys.some(s=>k===key+'.'+s)&&account?.onAux)account.onAux()};
  const storage={getItem:k=>mem.get(String(k))??null,setItem(k,v){k=String(k);if(mem.get(k)===String(v))return;mem.set(k,String(v));changed(k)},removeItem(k){k=String(k);if(mem.delete(k))changed(k)}};
  const indicator=document.createElement('div');indicator.setAttribute('role','status');indicator.style.cssText='position:fixed;right:8px;bottom:4px;z-index:30;pointer-events:auto;cursor:pointer;font:11px system-ui;color:#fff;background:#253c34cc;border-radius:5px;padding:3px 6px';indicator.textContent='云端已连接';indicator.title='点击手动同步云端存档';indicator.tabIndex=0;indicator.addEventListener('click',()=>flush());indicator.addEventListener('keydown',e=>{if(e.key==='Enter')flush()});document.body.append(indicator);
  const flush=async()=>{if(conflict)return false;if(inFlight)return inFlight;if(!pending||pending===last)return true;
   const current=pending;inFlight=(async()=>{try{const r=await api({op:'save',save:JSON.parse(current),rev});if(r.status===200&&Number.isSafeInteger(r.data.rev)){rev=r.data.rev;last=current;failures=0;indicator.textContent=pending===last?'云端已保存':'云端同步中';return true}if(r.status===409){conflict=true;indicator.textContent='存档冲突，请刷新';alert('另一设备已更新存档，请刷新后继续，避免覆盖。')}if(r.status===401){indicator.textContent='登录已失效';alert('登录已失效，请重新登录。');conflict=true}return false}catch{return false}})();
   try{const ok=await inFlight;if(!ok&&!conflict){failures++;indicator.textContent='云端未保存 · 点击重试'}return ok}finally{inFlight=null;if(!conflict&&pending!==last){clearTimeout(timer);timer=setTimeout(flush,Math.min(30000,1500*2**Math.min(failures,4)))}}};
  const saveCloud=s=>{if(s===pending)return;pending=s;indicator.textContent='云端同步中';clearTimeout(timer);timer=setTimeout(flush,500)};
  setInterval(()=>{if(!failures&&!exiting)flush()},5000);window.addEventListener('online',()=>flush());document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()});
  window.addEventListener('beforeunload',e=>{if(pending&&pending!==last){e.preventDefault();e.returnValue=''}});
  window.addEventListener('pagehide',()=>{if(!inFlight&&!conflict&&pending&&pending!==last&&pending.length<50000)fetch('/api/account',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op:'save',save:JSON.parse(pending),rev}),keepalive:true}).catch(()=>{})});
  root.remove();document.body.classList.remove('qcLocked');
  account={...data,key,storage,snapshotAux,saveCloud,onAux:null,flush,saveStatus:()=>conflict?'存档冲突':pending&&pending!==last?'等待云端确认':'云端已保存',logout:async()=>{if(exiting)return;exiting=true;try{indicator.textContent='正在保存并退出…';for(let i=0;i<4&&pending&&pending!==last;i++){if(!await flush()){alert('存档未获服务器确认，已保留本次游戏，请点击云端状态重试。');return}}if(pending&&pending!==last){alert('仍有待保存进度，请停止操作后再退出。');return}const r=await api({op:'logout'});if(r.status===200)location.reload();else alert('退出失败，请重试。')}catch{alert('网络连接失败，请保持游戏打开后重试。')}finally{exiting=false}}};return account;
 };
 return new Promise(resolve=>{const check=initial=>enter(initial).then(a=>{if(a)resolve(a)}).catch(()=>{notice.textContent='网络连接失败，请重新登录。'});check();
 form.onsubmit=async e=>{e.preventDefault();if(busy)return;const user=$('qcUser').value,password=$('qcPass').value;if(register&&password!==$('qcConfirm').value){notice.textContent='两次密码不一致。';return}busy=true;submit.disabled=true;notice.textContent=register?'正在创建账号…':'正在登录…';try{const r=await api({op:register?'register':'login',user,password});if(r.status>=200&&r.status<300){$('qcPass').value='';$('qcConfirm').value='';await check({status:200,data:r.data})}else notice.textContent=errors[r.data.error]||'操作失败'}catch{notice.textContent='网络连接失败，请重试。'}finally{busy=false;submit.disabled=false}};
 });
};
