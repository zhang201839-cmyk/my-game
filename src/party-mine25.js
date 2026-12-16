
// v25: shared mine is a full-screen pixel scene; the server owns all positions and node HP.
const pm25={open:false,raf:0,id:'',path:[],hit:null,working:false,visual:new Map(),cam:{x:0,y:0,w:1,h:1},fx:[],lastNodes:new Map(),last:0};
const pm25Layer=document.createElement('section');pm25Layer.id='pm25Layer';pm25Layer.hidden=true;
pm25Layer.innerHTML='<canvas id="pm25Canvas" aria-label="组队矿洞，点击地面移动，点击岩石采矿"></canvas><header class="pm25Hud"><div class="pm25Pill"><b>组队矿洞 · B1</b><small id="pm25Status">连接中</small></div><button data-pm25="chat">队伍</button><button data-pm25="back">返回</button></header><div id="pm25Members"></div><div id="pm25Log"></div><footer class="pm25Dock"><button data-pm25="pick">⛏ 开采</button><button data-pm25="chat">队伍聊天</button><button data-pm25="back">返回小镇</button><button data-pm25="end">结束活动</button></footer>';
document.body.append(pm25Layer);
const pm25Canvas=pm25Layer.querySelector('canvas'),pm25Ctx=pm25Canvas.getContext('2d');
function pm25Data(){return mp.activity?.kind==='mine'?mp.activity:null}
function pm25Dims(a){return {w:a.width||8,h:a.height||6}}
function pm25Enter(){
 const a=pm25Data();if(!a||a.done||!a.positions[a.me])return;
 if(!pm25Layer.hidden)return;
 if(aw||advState().run||zoneSession||motor||S.crime||advState().arena){toast('先安全退出当前副本');return}
 if(typeof w17!=='undefined'&&w17)w17Close();if(!pfLayer.hidden)pfHide();if(inside)dispatch('exitInterior');closeMenu();mpCloseDialog();keys.clear();
 pm25.open=true;pm25Layer.hidden=false;document.body.classList.add('pm25Open');pm25.path=[];pm25.hit=null;pm25.visual.clear();pm25.lastNodes.clear();pm25.fx=[];pm25.last=0;pm25.id=a.id;pm25.raf=requestAnimationFrame(pm25Frame);
}
function pm25Exit(){pm25.open=false;pm25Layer.hidden=true;document.body.classList.remove('pm25Open');cancelAnimationFrame(pm25.raf);pm25.path=[];pm25.hit=null;keys.clear()}
function pm25Route(a,tx,ty,near){
 const {w,h}=pm25Dims(a),p=a.positions[a.me],start=p.y*w+p.x,blocked=new Set(a.nodes.filter(n=>n.hp).map(n=>n.y*w+n.x)),prev=new Map([[start,-1]]),q=[start];let found=-1;
 for(let i=0;i<q.length;i++){const k=q[i],x=k%w,y=Math.floor(k/w);if(near?Math.abs(tx-x)+Math.abs(ty-y)===1:x===tx&&y===ty){found=k;break}for(const [dx,dy] of [[0,-1],[-1,0],[1,0],[0,1]]){const nx=x+dx,ny=y+dy,n=ny*w+nx;if(nx>=0&&nx<w&&ny>=0&&ny<h&&!blocked.has(n)&&!prev.has(n)){prev.set(n,k);q.push(n)}}}
 if(found<0)return null;const out=[];for(let k=found;k!==start;k=prev.get(k))out.unshift({x:k%w,y:Math.floor(k/w)});return out
}
function pm25Target(x,y,node=null){const a=pm25Data();if(!a||a.done||pm25.working||!mp.connected)return;const path=pm25Route(a,x,y,!!node);if(!path){toast('岩石挡住了道路');return}pm25.path=path;pm25.hit=node?.id??null;pm25Step()}
async function pm25Step(){
 const a=pm25Data();if(!pm25.open||!a||a.done||pm25.working||mp.open||!mp.connected||mp.busy)return;
 const next=pm25.path[0],hit=pm25.hit;if(!next&&hit===null)return;pm25.working=true;
 try{if(next){const ok=await mpRequest('mineMove',{activity:a.id,...next});const p=pm25Data()?.positions[a.me];if(ok&&p?.x===next.x&&p?.y===next.y)pm25.path.shift();else{pm25.path=[];pm25.hit=null}}
 else{pm25.hit=null;await mpRequest('mineHit',{activity:a.id,node:hit})}}finally{pm25.working=false}
}
function pm25Frame(ms){
 if(!pm25.open)return;const a=pm25Data();if(!a||a.id!==pm25.id){pm25Exit();return}const dt=Math.min(.05,(ms-(pm25.last||ms))/1000);pm25.last=ms;
 const {w,h}=pm25Dims(a),p=a.positions[a.me];if(!p){pm25Exit();return}
 const c=pm25Ctx,b=pm25Canvas.getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1);
 if(b.width&&b.height){
 const cw=Math.round(b.width*dpr),ch=Math.round(b.height*dpr);if(pm25Canvas.width!==cw||pm25Canvas.height!==ch){pm25Canvas.width=cw;pm25Canvas.height=ch}
 for(const id of a.ids){const pos=a.positions[id];if(!pos)continue;let v=pm25.visual.get(id);if(!v){v={x:pos.x,y:pos.y,back:false};pm25.visual.set(id,v)}v.moving=Math.hypot(v.x-pos.x,v.y-pos.y)>.03;if(v.moving){v.back=pos.y<v.y;v.x+=(pos.x-v.x)*Math.min(1,dt*9);v.y+=(pos.y-v.y)*Math.min(1,dt*9)}}
 const me=pm25.visual.get(a.me),scale=Math.max(b.width/Math.min(w*48+96,430),b.height/Math.min(h*48+96,650)),vw=b.width/scale,vh=b.height/scale,ox=me.x*48+24-vw/2,oy=me.y*48+24-vh/2;pm25.cam={x:ox,y:oy,w:vw,h:vh};c.setTransform(cw/vw,0,0,ch/vh,-ox*cw/vw,-oy*ch/vh);c.imageSmoothingEnabled=false;
 const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h))};
 const poly=(pts,col)=>{c.fillStyle=col;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()};
 const label=(s,x,y,col='#fff4d4')=>{c.font='bold 11px system-ui';c.textAlign='center';c.lineWidth=3;c.strokeStyle='#30312e';c.strokeText(s,x,y);c.fillStyle=col;c.fillText(s,x,y)};
 rect(ox,oy,vw,vh,'#343b42');
 for(let y=-1;y<=h;y++)for(let x=-1;x<=w;x++){const px=x*48,py=y*48,k=(x*7919+y*31337+1000000)>>>0;if(x<0||y<0||x>=w||y>=h){rect(px,py,48,48,'#424b50');rect(px+2,py+3,44,12,'#65716e');rect(px+4,py+19,40,24,'#505b5c');rect(px+5,py+42,36,4,'#2f363b');continue}rect(px,py,48,48,['#9d8969','#a18c6b','#a79170'][k%3]);for(let j=0;j<10;j++){const n=(k*31+j*379)>>>0;rect(px+n%45,py+(n>>>7)%45,2+n%4,2,j%3===0?'#bca784':'#8c795f')}if((x===0||x===w-1)&&y%3===1){rect(px+21,py+9,6,23,'#7c5436');rect(px+18,py+3,12,9,'#f9b650');rect(px+21,py,6,9,'#fff0aa')}if(y%5===3&&x%5===0){rect(px+9,py+7,4,15,'#596e69');rect(px+15,py+11,4,13,'#648b77')}}
 // Wooden mine entrance and rail track, separate from the clickable floor.
 for(let j=0;j<6;j++){rect(4+j*7,-13,4,25,'#6e5039')}rect(2,-11,44,3,'#d0b28a');rect(2,8,44,3,'#d0b28a');label('矿洞入口',24,-17);
 for(const n of a.nodes){const x=n.x*48+24,y=n.y*48+32,old=pm25.lastNodes.get(n.id);if(old!==undefined&&old>n.hp)pm25.fx.push({x,y,t:.55});pm25.lastNodes.set(n.id,n.hp);if(!n.hp){rect(x-9,y-2,18,3,'#7b705d');rect(x+4,y-5,4,3,'#c7b282');continue}rect(x-18,y-3,36,7,'#776751');poly([[x-20,y],[x-17,y-13],[x-8,y-23],[x+8,y-22],[x+18,y-12],[x+20,y]],'#3d4b4b');poly([[x-16,y-3],[x-12,y-14],[x-6,y-20],[x+7,y-18],[x+15,y-10],[x+16,y-3]],'#83908a');poly([[x-12,y-14],[x-6,y-20],[x+7,y-18],[x+1,y-11]],'#aeb8ab');const col=['#edb676','#85d6c6','#bfd1e1'][n.id%3];for(const [dx,dy] of [[-6,-11],[7,-7]]){poly([[x+dx-4,y+dy],[x+dx,y+dy-9],[x+dx+4,y+dy-4],[x+dx+3,y+dy+2]],col);rect(x+dx-1,y+dy-5,2,3,'#fff0d0')}rect(x-12,y+5,24,3,'#514c3b');rect(x-12,y+5,24*n.hp/n.max,3,'#d9d592')}
 for(const id of [...a.ids].sort((i,j)=>(pm25.visual.get(i)?.y||0)-(pm25.visual.get(j)?.y||0))){const v=pm25.visual.get(id);if(!v)continue;const x=v.x*48+24,y=v.y*48+35;rect(x-12,y-2,24,4,'#514a3b');const k='p0'+((v.back?3:0)+(v.moving?1+Math.floor(ms/120)%2:0)),sp=atlas[k]||atlas.p00;if(sp&&art.naturalWidth)c.drawImage(art,...sp,Math.round(x-22),Math.round(y-47),44,47);label(a.names[id]||'队友',x,y-51,id===a.me?'#fff1c5':'#d0f5c4')}
 for(const f of pm25.fx){f.t-=dt;for(let j=0;j<7;j++){const k=(1-f.t/.55)*23;rect(f.x+Math.cos(j*2)*k,f.y-12+Math.sin(j*2)*k,3,3,'#ffe4a0')}}pm25.fx=pm25.fx.filter(f=>f.t>0);
 }
 const status=pm25Layer.querySelector('#pm25Status');status.textContent=a.done?'活动已结束':mp.connected?'共享矿石 · '+a.ids.length+' 人':'连接恢复中';
 const members=a.ids.map(id=>'<span>'+mpEsc(a.names[id])+' · '+(id===a.me?'你':mp.remotes.has(id)?'在线':'重连中')+' · '+a.score[id]+' 分</span>').join('');const m=pm25Layer.querySelector('#pm25Members');if(m.innerHTML!==members)m.innerHTML=members;pm25Layer.querySelector('#pm25Log').textContent=a.log||'点击地面移动，点击矿石自动走近开采';
 pm25MapDraw26(a);if(!a.done)pm25Step();pm25.raf=requestAnimationFrame(pm25Frame)
}
pm25Canvas.addEventListener('pointerup',e=>{if(mp.open)return;const a=pm25Data();if(!a||a.done)return;const b=pm25Canvas.getBoundingClientRect(),v=pm25.cam,x=Math.floor((v.x+(e.clientX-b.left)/b.width*v.w)/48),y=Math.floor((v.y+(e.clientY-b.top)/b.height*v.h)/48),{w,h}=pm25Dims(a);if(x<0||x>=w||y<0||y>=h)return;pm25Target(x,y,a.nodes.find(n=>n.hp&&n.x===x&&n.y===y))});
pm25Layer.addEventListener('click',e=>{const op=e.target.closest('[data-pm25]')?.dataset.pm25,a=pm25Data();if(op==='back'){pm25Exit();return}if(op==='chat'){mpOpenDialog();return}if(op==='end'){if(a?.done)mpRequest('partyClose').then(pm25Exit);else if(confirm('结束全队组队采矿？'))mpRequest('mineLeave').then(pm25Exit);return}if(op==='pick'&&a&&!a.done){const p=a.positions[a.me],n=a.nodes.filter(n=>n.hp).sort((i,j)=>Math.abs(i.x-p.x)+Math.abs(i.y-p.y)-Math.abs(j.x-p.x)-Math.abs(j.y-p.y))[0];if(n)pm25Target(n.x,n.y,n)}});

// v26: dedicated map/status regions, never paint navigational HUD under another HUD.
const awMap26=document.createElement('canvas');awMap26.id='awMap26';awMap26.width=100;awMap26.height=80;awMap26.setAttribute('aria-label','矿洞小地图');
awLayer.querySelector('.awHead').insertBefore(awMap26,awLayer.querySelector('.awHead button'));
function awMap26Draw(m,r,k){const c=awMap26.getContext('2d');c.fillStyle='#263a40';c.fillRect(0,0,100,80);for(let i=0;i<m.tiles.length;i++)if(r.seen[i]&&m.tiles[i]){c.fillStyle='#a7bc91';c.fillRect(i%25*4,Math.floor(i/25)*4,4,4)}c.fillStyle='#ffe07b';c.fillRect(k%25*4,Math.floor(k/25)*4,4,4)}
const w17Map26=document.createElement('div');w17Map26.className='w17Map26';w17Map26.append(w17El('w17Mini'),w17El('w17Radar'));w17Root.insertBefore(w17Map26,w17Root.querySelector('.w17Stage'));
const pm25Map26=document.createElement('canvas');pm25Map26.id='pm25Map26';pm25Map26.width=96;pm25Map26.height=84;pm25Map26.setAttribute('aria-label','组队矿洞小地图');pm25Layer.querySelector('.pm25Hud').insertBefore(pm25Map26,pm25Layer.querySelector('.pm25Hud button'));
function pm25MapDraw26(a){const c=pm25Map26.getContext('2d'),{w,h}=pm25Dims(a),sx=96/w,sy=84/h;c.fillStyle='#927c60';c.fillRect(0,0,96,84);for(const n of a.nodes){if(!n.hp)continue;c.fillStyle='#526861';c.fillRect(n.x*sx+1,n.y*sy+1,Math.max(2,sx-2),Math.max(2,sy-2))}for(const id of a.ids){const p=a.positions[id];if(!p)continue;c.fillStyle=id===a.me?'#ffec80':'#b4f0ae';c.fillRect(p.x*sx+1,p.y*sy+1,Math.max(3,sx-2),Math.max(3,sy-2))}}
