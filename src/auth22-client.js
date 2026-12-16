// Gate the entire game runtime until the server has verified the account.
window.qcAuth=async function(){
 const root=document.createElement('section');root.id='qcAuth';root.innerHTML='<div class="qcLogin"><div class="qcEmblem">晴</div><small>晴川小镇 · 新赛季 S1</small><h1>欢迎来到晴川</h1><p>创建你的专属账号，开启全新的小镇生活。</p><div class="qcTabs"><button type="button" id="qcLoginTab">登录</button><button type="button" id="qcRegTab">注册</button></div><form id="qcForm"><label>账号<input id="qcUser" required minlength="4" maxlength="24" pattern="[a-zA-Z0-9_]+" autocomplete="username" placeholder="4–24位字母、数字或下划线"></label><label>密码<input id="qcPass" type="password" required minlength="10" maxlength="100" autocomplete="current-password" placeholder="至少10位字符"></label><label id="qcConfirmLabel" hidden>确认密码<input id="qcConfirm" type="password" autocomplete="new-password"></label><button id="qcSubmit" type="submit">登录游戏</button></form><p id="qcNotice" role="status">正在检查登录状态…</p><small>所有账号从新赛季开始。旧进度不导入。</small></div>';document.body.append(root);document.body.classList.add('qcLocked');
 const $=id=>root.querySelector('#'+id),notice=$('qcNotice'),form=$('qcForm'),submit=$('qcSubmit');let register=false,busy=false;
 const errors={storage:'账户服务器暂不可用，请稍后再试。',credentials:'账号或密码不正确。',exists:'该账号已注册，请登录。',input:'请检查账号和密码格式。',rate:'操作过于频繁，请稍后重试。',origin:'请求来源无效。'};
 const api=async(body)=>{const r=await fetch('/api/account',{...(body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{}),credentials:'same-origin',cache:'no-store'});return {status:r.status,data:await r.json()}};
 const mode=v=>{register=v;$('qcLoginTab').classList.toggle('active',!v);$('qcRegTab').classList.toggle('active',v);$('qcConfirmLabel').hidden=!v;$('qcConfirm').required=v;$('qcPass').autocomplete=v?'new-password':'current-password';submit.textContent=v?'注册并进入':'登录游戏';notice.textContent=''};mode(false);
 $('qcLoginTab').onclick=()=>mode(false);$('qcRegTab').onclick=()=>mode(true);
 const enter=async()=>{const {status,data}=await api();if(status!==200){if(status===401){notice.textContent='请登录或注册账号。';return null}notice.textContent=errors[data.error]||'连接失败';return null}
  const key='qingchuan.s22.'+data.id;try{if(data.save)localStorage.setItem(key,JSON.stringify(data.save));else localStorage.removeItem(key);sessionStorage.removeItem('qingchuan.mp19')}catch{notice.textContent='浏览器存储不可用，无法安全加载存档。';return null}
  let rev=data.rev,last=JSON.stringify(data.save),pending=null,saving=false,conflict=false;
  const flush=async()=>{if(saving||conflict||!pending||pending===last)return true;saving=true;const current=pending;try{const r=await api({op:'save',save:JSON.parse(current),rev});if(r.status===200){rev=r.data.rev;last=current;return true}if(r.status===409){conflict=true;alert('另一设备已更新存档，请刷新后继续，避免覆盖。')}if(r.status===401){location.reload()}return false}catch{return false}finally{saving=false}};
  const saveCloud=s=>{pending=s;};setInterval(flush,20000);
  window.addEventListener('pagehide',()=>{if(!saving&&!conflict&&pending&&pending!==last)fetch('/api/account',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op:'save',save:JSON.parse(pending),rev}),keepalive:pending.length<50000}).catch(()=>{})});
  root.remove();document.body.classList.remove('qcLocked');
  return {...data,key,saveCloud,logout:async()=>{if(!await flush()){alert('云端存档尚未保存，暂不退出。');return}await api({op:'logout'});location.reload()}};
 };
 return new Promise(resolve=>{const check=()=>enter().then(a=>{if(a)resolve(a)}).catch(()=>{notice.textContent='网络连接失败，请重新登录。'});check();
 form.onsubmit=async e=>{e.preventDefault();if(busy)return;const user=$('qcUser').value,password=$('qcPass').value;if(register&&password!==$('qcConfirm').value){notice.textContent='两次密码不一致。';return}busy=true;submit.disabled=true;notice.textContent=register?'正在创建账号…':'正在登录…';try{const r=await api({op:register?'register':'login',user,password});if(r.status>=200&&r.status<300){$('qcPass').value='';$('qcConfirm').value='';await check()}else notice.textContent=errors[r.data.error]||'操作失败'}catch{notice.textContent='网络连接失败，请重试。'}finally{busy=false;submit.disabled=false}};
 });
};
