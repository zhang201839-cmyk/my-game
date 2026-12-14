'use strict';
const $=s=>document.querySelector(s), canvas=$('#world'),ctx=canvas.getContext('2d');
const map=new Image(),art=new Image();
map.src=scenery;art.src=sprites;
document.documentElement.style.setProperty('--sprites','url('+sprites+')');
const C=new WebAssembly.Instance(new WebAssembly.Module(Uint8Array.from(atob(wasm),c=>c.charCodeAt(0)))).exports;
C.start();
const memory=new Int32Array(C.memory.buffer,C.state(),C.size()), S={};
let offset=0;
for(const [k,n] of fields){
  const at=offset;offset+=n;
  if(n===1)Object.defineProperty(S,k,{get:()=>memory[at]});
  else S[k]=memory.subarray(at,at+n);
}
if(offset!==memory.length)throw Error('存档结构不一致');
const saveKey='qingchuan.8', defaults={name:'小满',sound:false};
let prefs={...defaults},saved=true;
function snapshot(){return JSON.stringify({town:[...memory],...prefs})}
function restore(s){
  let {town,name,sound}=JSON.parse(s);
  if(Array.isArray(town)&&town[0]===7&&town.length===71){
    town=[...town,...Array(memory.length-71).fill(0)];
    town[0]=8;town[fields.slice(0,fields.findIndex(([k])=>k==='trust')).reduce((n,f)=>n+f[1],0)]=50;
  }
  if(!Array.isArray(town)||town.length!==memory.length||town[0]!==8||town.some(x=>!Number.isInteger(x)||x<0||x>1000000000))throw Error();
  const old=memory.slice();memory.set(town);
  if(S.residence>3||(S.residence&&!S.property[S.residence-1])||S.property.some(x=>x>1)||S.trust>100||
    S.flock>31||S.crime>2||S.clues>7||S.openCase>1||S.solved>1||S.energy>C.maximum()||
    S.lots.some((v,i)=>!!v!==!!S.level[i])||!S.day||S.minute<480||S.minute>1380||S.home>2||S.roof>3||S.spouse>3||S.lots.some(n=>n>4)||S.level.some(n=>n>3)||S.plots.some(n=>n>33||n%10>3||n>0&&!(n%10))){
    memory.set(old);throw Error();
  }
  prefs={name:clean(name),sound:!!sound};
}
function clean(s){return String(s||'').replace(/[^\u4e00-\u9fa5a-zA-Z0-9]/g,'').slice(0,5)||'小满'}
try{const s=localStorage.getItem(saveKey)||localStorage.getItem('qingchuan.7');if(s)restore(s)}catch{saved=false}
function save(){try{localStorage.setItem(saveKey,snapshot());saved=true}catch{saved=false}}
const tools=[['bag','背包'],['build','建造'],['work','经营'],['market','商店'],['farm','菜园'],['heart','社交'],['book','手账']];
const crops=['番茄','卷心菜','草莓'], items=[...crops.map(x=>x+'种子'),...crops,'黄油面包','花束','钻戒','河鱼'];
const icons=['seed','seed','seed','crop02','crop12','crop22','bread','gift','ring','fish'];
const people=['林夏','许知晴','苏禾'], jobs=['花店店主 · 25 岁','插画师 · 27 岁','农艺师 · 26 岁'];
const biz=['设计公司','河畔饭馆','星光 KTV','花园住宅'],locations=['西街一号','西街二号','桥东一号','桥东二号'];
const plots=[108,300,1190,1390];
const quests=['收获第一块菜地','播下新的种子','卖出一件物品','与一位居民聊天','建造一座新建筑','亲自经营一次','扩建自己的家','与心上人结婚'];
const qlink=['farm','farm','sell','heart','build','work','home','heart'];
const coins=n=>n.toLocaleString('en-US'),clock=()=>[Math.floor(S.minute/60),S.minute%60].map(x=>('0'+x).slice(-2)).join(':');
function icon(n,s=32){
  const [x,y,w,h]=atlas[n]||atlas.book,u=s?s+'px':'var(--s)';
  return '<i aria-hidden="true" class="icon" style="width:'+u+';height:calc('+u+' * '+h/w+');background-size:calc('+u+' * '+1024/w+') auto;background-position:calc('+u+' * '+(-x/w)+') calc('+u+' * '+(-y/w)+')"></i>';
}
function button(cmd,label,style='action',dis=false,title=''){
  return '<button class="'+style+'" data-do="'+cmd+'" '+(dis?'disabled':'')+(title?' aria-label="'+title+'" title="'+title+'"':'')+'>'+label+'</button>';
}
const btn=(cmd,label,style='',disabled=false)=>button(cmd,label,'action '+style,disabled);
let toastTimer;
function toast(msg){let t=$('#toast');t.textContent=msg;t.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.hidden=true,2300)}
let audio,beat=0;
function tone(n,d=.18,v=.04){
  if((!prefs.sound&&menu!=='stage')||!audio)return;
  let o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;
  o.type='sine';o.frequency.value=440*2**((n-69)/12);g.gain.setValueAtTime(.0001,t);
  g.gain.exponentialRampToValueAtTime(v,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+d);
  o.connect(g);g.connect(audio.destination);o.start();o.stop(t+d);
}
setInterval(()=>{
  if(document.hidden||!prefs.sound||!audio||menu==='stage')return;
  let n=[76,79,81,0,79,76,74,72,74,76,79,0,74,0,72,0,69,72,76,79,81,0,84,81,79,76,74,72,74,0,0,0][beat%32];
  if(n)tone(n,.74,.023);
  if(beat%4===0)tone([48,52,53,55,45,53,48,55][beat/4%8],1.6,.036);
  beat++;
},370);
let menu='',param=0,choice=0,fishStart=0,fishTarget=0,speech='',currentQuest=0;
function hud(){
  $('#portrait').innerHTML=icon('p00',46);
  $('#who').innerHTML=prefs.name;
  $('#energy i').style.width=S.energy/C.maximum()*100+'%';
  $('#energy b').textContent=S.energy+' / '+C.maximum();
  $('#purse').innerHTML=icon('gold',24)+'<span>'+coins(S.money)+'</span>';
  $('#calendar').innerHTML=icon(C.weather(S.day)?'rain':'sun',30)+'<span>第 '+S.day+' 天</span><b>'+clock()+'</b>';
  $('#options').innerHTML=button('sound',icon('music',24),'panel'+(prefs.sound?'':' off'),false,prefs.sound?'关闭音乐':'开启音乐')+button('settings',icon('gear',26),'panel',false,'设置和存档');
  let claim=quests.findIndex((x,i)=>C.done(i)&&!(S.quests>>i&1));
  currentQuest=claim>=0?claim:quests.findIndex((x,i)=>!C.done(i));
  $('#quest').innerHTML=button('guide',icon('book',0)+'<span><b>'+(claim>=0?'领取奖励':currentQuest<0?'小镇委托':'新手任务')+'</b>'+(quests[currentQuest]||'查看今日订单')+'</span>','panel'+(claim>=0?' notice':''),false,'任务');
  $('#tools').innerHTML=[['enterHome','home00','回家'],['inventoryLife','bag','背包'],['work','work','经营'],['travel','scroll','地图'],['questsLife','book','任务'],['rest','moon','休息'],['lifeDirectory','market','全部功能']].map(([cmd,img,name])=>button(cmd,icon(img,0)+'<span>'+name+'</span>','tool'+(cmd==='lifeDirectory'?' dockMain':'')+(cmd==='questsLife'&&claim>=0?' notice':''),false,name)).join('');
  $('#rest').innerHTML=button('rest',icon('moon',0)+'休息','panel',false,'结束今天');
  labels();updateCompass(true);
}
// World coordinates and simple waypoints along the main street.
const hero={x:720,y:274,id:0},npcs=[{x:595,y:266,id:1},{x:862,y:263,id:2},{x:678,y:212,id:3},{x:1085,y:274,id:4},{x:268,y:267,id:5}];
let cam=720,cx=0,cy=0,vw,vh,sx,sy,route=[],time=0,last=0,keys=new Set(),tags=[],bursts=[];
// @DISTRICTS@
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function resize(){
  let ratio=innerWidth/innerHeight;
  vh=clamp(820/ratio,378,482);vw=Math.min(1560,Math.round(vh*ratio));
  if(ratio<.75){vh=486;vw=Math.max(198,Math.round(vh*ratio))}
  if(ratio>2.25)vh=Math.max(330,Math.round(855/ratio)),vw=Math.min(1560,Math.round(vh*ratio));
  canvas.width=vw;canvas.height=vh;sx=innerWidth/vw;sy=innerHeight/vh;
  cy=Math.max(0,Math.round((450-vh)*.63));ctx.imageSmoothingEnabled=false;
}
function label(n,cmd,x,y,cls=''){
  let el=document.createElement('button');el.textContent=n;el.dataset.do=cmd;el.className=cls;
  $('#labels').append(el);tags.push({el,x,y});
}
function labels(){
  tags=[];$('#labels').replaceChildren();
  label(S.residence?'老宅':'我的家','home',510,116);label('镇公所','hall',720,92);label('杂货铺','market',903,111);
  label('菜园','farm',522,301);label('垂钓','fish',1037,322);
  plots.forEach((x,i)=>label(S.lots[i]?biz[S.lots[i]-1]:'＋ 可建造',S.lots[i]?'store:'+i:'lot:'+i,x,S.lots[i]?116:172));
  districtLabels();
  if(!S.chatted[0])label('!','person:0',()=>npcs[0].x,()=>npcs[0].y-45,'bubble');
}
function placeLabels(){
  for(let t of tags){
    let x=(typeof t.x==='function'?t.x():t.x)-cx,y=(typeof t.y==='function'?t.y():t.y)-cy;
    let hide=x<8||x>vw-8||y*sy<38;
    if(!t.el.classList.contains('clueTag')&&y*sy<(innerHeight<460?104:innerWidth<835?120:170)){
      if(x*sx<Math.min(innerWidth*.21,170)||x*sx>innerWidth-115)hide=true;
    }
    if(t.el.hidden!==hide)t.el.hidden=hide;
    if(hide)continue;
    let left=Math.round(x*sx),top=Math.round(y*sy);
    if(t.left!==left||t.top!==top){
      t.el.style.transform='translate('+left+'px,'+top+'px) translate(-50%,-100%)';
      t.left=left;t.top=top;
    }
  }
}
function draw(n,x,y){
  let [u,v,w,h]=atlas[n];
  if(x+w/2<cx||x-w/2>cx+vw)return;
  ctx.drawImage(art,u,v,w,h,Math.round(x-cx-w/2),Math.round(y-cy-h),w,h);
}
function px(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.floor(x-cx),Math.floor(y-cy),w,h)}
function shade(x,y,w,h,c){ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(Math.round(x-cx),Math.round(y-cy),w,h,0,0,7);ctx.fill()}
function building(i){return S.lots[i]?(S.lots[i]===4?'home'+i+(S.level[i]-1):'biz'+(S.lots[i]-1)):'plot'}
function stand(x,y,id,moving,back){
  shade(x,y-1,14,4,'#54351d55');
  let f=moving?Math.floor(time*9)%2+1:0;
  draw('p'+id+((back?3:0)+f),x,y-(moving?f:Math.round(Math.sin(time*2+id)*.68)));
}
function flash(x,y){
  for(let i=0;i<26;i++)bursts.push([x,y,Math.random()*110-55,-Math.random()*85,time,i%2?'#fff196':'#ff9464']);
}
function night(){
  const dusk=clamp((S.minute-990)/180,0,1);
  if(C.weather(S.day))px(cx,cy,vw,vh,'#19375338');
  if(!dusk)return;
  px(cx,cy,vw,vh,'rgba(248,95,18,'+Math.sin(dusk*Math.PI)*.25+')');
  px(cx,cy,vw,vh,'rgba(23,23,76,'+dusk*.64+')');
  for(const [x,y] of [...districtLamps,[635,194],[806,199],[990,214],[1135,217],[662,281],[219,209],[1290,275],[510,196],[903,193],[720,150],...plots.flatMap((x,i)=>S.lots[i]?[[x,197]]:[])]){
    if(x<cx-40||x>cx+vw+40)continue;
    let g=ctx.createRadialGradient(x-cx,y-cy,0,x-cx,y-cy,38);
    g.addColorStop(0,'rgba(255,223,105,'+.86*dusk+')');g.addColorStop(1,'rgba(255,147,36,0)');
    px(x-38,y-38,76,76,g);
  }
}
function render(){
  cx=clamp(Math.round(cam-vw/2),WEST,EAST-vw);
  ctx.drawImage(map,cx-WEST,cy,vw,vh,0,0,vw,vh);
  renderDistricts();
  for(let i=0;i<98;i++){
    const y=126+(i*83+time*7)%350,x=1059+31*Math.cos(y/55+1)+10*Math.sin(y/24)-Math.max(0,y-270)*.94+Math.sin(i*21)*(12+(y-120)*.13);
    if(y>234&&y<302)continue;
    if(Math.sin(i*10+time*2.1)>.4){
      px(x,y,6,1,'#bbfffd');if(i%3==0)px(x+2,y-2,1,5,'#fffefa');
    }
  }
  for(let i=0;i<5;i++){
    let a=(time*.39+i*.2)%1;shade(537+a*14+Math.sin(a*9)*3,117-a*38,3+a*5,3+a*4,'rgba(255,249,219,'+(.82-a*.8)+')');
  }
  draw('hall',720,195);draw('home'+S.roof+S.home,510,231);draw('shop',903,231);
  towerClock();
  plots.forEach((x,i)=>draw(building(i),x,231));
  for(let n=0;n<6;n++){
    let v=S.plots[n],wet=S.water[n]||C.weather(S.day);
    for(let k=0;k<4;k++){
      let x=458+(Math.floor(n/3)*4+k)*19,y=324+n%3*16;
      if(wet)shade(x,y-3,9,6,'#7036239e');
      if(v)draw('crop'+(v%10-1)+(v<10?2:v<20?1:0),x,y);
    }
  }
  if(route.length){
    let p=route.at(-1);shade(p[0],p[1],10,4,'#fff6c5');shade(p[0],p[1],7,2,'#ffa531');
  }
  for(let p of [...npcs,...locals(),hero].sort((a,b)=>a.y-b.y)){
    stand(p.x,p.y,p.id,p.move,p.back);
    if(p===hero)for(let j=0;j<7;j++){
      let x=p.x-6+j,y=p.y-58+j+Math.sin(time*4)*2;
      px(x,y,13-j*2,1,'#633318');if(j>0&&j<6)px(x+1,y,11-j*2,1,j===1?'#fff8a2':'#ffb01c');
    }
  }
  for(let i=0;i<11;i++){
    let x=Math.floor(cx/147)*147+i*147+Math.sin(time*.8+i)*24,y=292+42*Math.sin(i*35+time*.38)+Math.cos(time*3+i)*6;
    let w=1+Math.floor(Math.abs(Math.cos(time*9+i))*3);
    px(x-w,y-2,w,3,'#fffad2');px(x+1,y-2,w,3,'#fffad2');px(x,y,1,2,'#b65a22');
  }
  for(let i=0;i<7;i++){
    let x=WEST+((i*15+time*14+2250)%3800),y=32+Math.sin(i*68)*12+Math.cos(time+i)*3,k=Math.sin(time*5+i)>0?1:-1;
    px(x,y,3,1,'#466070');px(x-2,y+k,2,1,'#466070');px(x+3,y+k,2,1,'#466070');
  }
  night();
  let rain=C.weather(S.day);
  for(let i=0;i<(rain?780:128);i++){
    let y=(i*167+time*(rain?220:12+i%11))%490,x=(i*719+Math.sin(i+time)*7+(rain?-1:1)*y*.43+3800)%3800+WEST;
    if(x<cx||x>cx+vw)continue;
    if(rain){px(x,y,1,4,'#e2faff88');px(x-1,y+4,1,3,'#e2faff88')}
    else{px(x,y,3,2,'#ffd5c9');px(x+2,y-1,2,1,'#ff96a1')}
  }
  bursts=bursts.filter(b=>time-b[4]<.9);
  for(let [x,y,a,b,t,c] of bursts){let z=time-t;px(x+a*z,y+b*z+80*z*z,3,3,c)}
  placeLabels();updateCompass();
}
// Keep the main street continuous through narrow sections of the river bank.
function floorLimit(x){
  if(x<-778&&x>-966)return 293;
  if(x>-774&&x<-419)return Math.abs(x+589)<23?342:301;
  if(x>=1560)return [1575,1829,2072,2312,2623].some(p=>Math.abs(x-p)<35)?287:341;
  if(x>975&&x<1150)return 283;
  if(x>864&&x<=975)return Math.min(368,Math.round(285+(975-x)*.8));
  if(x>432&&x<625)return 305;
  if([259,390,826,1182,1446].some(t=>Math.abs(t-x)<43))return 289;
  return 369;
}
function ceiling(x){
  if(x>975&&x<1150)return 255;
  if(x<-317&&x>-736)return 177;
  if(Math.abs(x-720)<=63)return 191;
  return 235;
}
function walk(x,y){
  resetView();route=[];
  x=clamp(x,WEST+23,EAST-23);y=clamp(y,ceiling(x),floorLimit(x));
  if(Math.abs(x-hero.x)>16&&(hero.y<240||hero.y>282||x>975||hero.x>975||Math.abs(x-hero.x)>75)){
    if(Math.abs(hero.y-268)>1)route.push([hero.x,268]);
    route.push([x,268]);
  }
  route.push([x,y]);
}
function update(dt){
  if(menu)return;
  moveLocals();
  let dx=+(keys.has('d')||keys.has('arrowright'))-+(keys.has('a')||keys.has('arrowleft'));
  let dy=+(keys.has('s')||keys.has('arrowdown'))-+(keys.has('w')||keys.has('arrowup'));
  hero.move=false;
  if(dx||dy){
    resetView();route=[];
    let x=clamp(hero.x+dx*dt*154,WEST+23,EAST-23),y=hero.y+dy*dt*110;
    if(hero.y<ceiling(x)||hero.y>floorLimit(x))x=hero.x;
    hero.x=x;hero.y=clamp(y,ceiling(x),floorLimit(x));hero.move=true;hero.back=dy<0;
  }else if(route.length){
    let [x,y]=route[0],a=x-hero.x,b=y-hero.y,h=Math.hypot(a,b),m=dt*149;
    if(h<=m){hero.x=x;hero.y=y;route.shift();}
    else{hero.x+=a*m/h;hero.y+=b*m/h;hero.back=b<-.2;hero.move=true}
  }
  if(!hero.move)hero.back=false;
  if(!detached){
    cam+=(hero.x-cam)*Math.min(1,dt*5.5);
    if(Math.abs(hero.x-cam)<.1)cam=hero.x;
  }
  for(let p of npcs){
    if(!p.base)p.base=p.x;
    let a=time*.35+p.id*4;p.move=Math.abs(Math.cos(a))>.58;
    if(p.id===S.spouse){
      p.x=homeX()+37+Math.sin(a)*28;p.y=254;p.move=Math.abs(Math.cos(a))>.55;
    }else if(p.id<=3){
      p.x=p.base+Math.sin(a)*34;p.y=[0,266,263,212][p.id];
    }else p.x=p.base+Math.sin(a)*24;
  }
}
function frame(ms){
  time=ms/1000;update(Math.min(.06,time-last));last=time;render();
  if(menu==='reel'&&$('#needle'))$('#needle').style.left=needle()+'%';
  if(menu==='stage')playSong(ms);
  requestAnimationFrame(frame);
}
function at(x,y){
  const dest=hitDistrict(x,y);if(dest)return dest;
  for(let p of npcs)if(Math.abs(x-p.x)<20&&y>p.y-43&&y<p.y+6)return p.id<4?'person:'+(p.id-1):p.id===4?'fish':'hall';
  if(y>290&&y<382&&x>435&&x<633)return 'farm';
  if(x>953&&x<1140&&y>295)return 'fish';
  if(y<226&&y>92){
    if(Math.abs(x-510)<75)return 'home';
    if(Math.abs(x-903)<75)return 'market';
    if(Math.abs(x-720)<76&&y<187)return 'hall';
    let i=plots.findIndex(v=>Math.abs(x-v)<76);
    if(i>=0)return (S.lots[i]?'store:':'lot:')+i;
  }
  return '';
}
// Drag to browse the whole map without moving the player.
let pan=null,detached=false,suppressClick=false;
function resetView(){
  if(detached){detached=false;$('#recenter').hidden=true}
}
canvas.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  canvas.setPointerCapture(e.pointerId);suppressClick=false;
  pan={id:e.pointerId,start:e.clientX,left:cx};
};
canvas.onpointermove=e=>{
  if(!pan||pan.id!==e.pointerId||menu)return;
  const delta=e.clientX-pan.start;
  if(Math.abs(delta)<7&&!suppressClick)return;
  suppressClick=detached=true;
  cam=clamp(pan.left-delta/sx, WEST, EAST-vw)+vw/2;
  $('#recenter').hidden=false;
};
canvas.onpointerup=canvas.onpointercancel=e=>{if(e.pointerId===pan?.id)pan=null};
canvas.onclick=e=>{
  if(suppressClick){suppressClick=false;return}
  let x=e.clientX/sx+cx,y=e.clientY/sy+cy,cmd=at(x,y);
  if(cmd)dispatch(cmd);else walk(x,y);
};
window.onresize=resize;
window.onblur=()=>keys.clear();
window.onkeyup=e=>keys.delete(e.key.toLowerCase());
window.onkeydown=e=>{
  if(e.key==='Escape')return closeMenu();
  if(e.target.tagName==='INPUT'||e.metaKey||e.ctrlKey||e.altKey)return;
  let k=e.key.toLowerCase();
  if(menu==='stage'&&['a','s','d'].includes(k)){
    e.preventDefault();if(!e.repeat)strike('asd'.indexOf(k));return;
  }
  if(menu){if(menu==='reel'&&k===' '&&!e.repeat){e.preventDefault();dispatch('catch')}return}
  if(k==='m')return dispatch('travel');
  if(k===' ') {e.preventDefault();return dispatch('center')}
  if(/^[1-7]$/.test(k))dispatch(tools[+k-1][0]);
  if(k==='e'){
    const local=locals().find(p=>Math.hypot(hero.x-p.x,hero.y-p.y)<44);if(local)return dispatch(local.cmd);
    const near=npcs.find(p=>Math.hypot(hero.x-p.x,hero.y-p.y)<38);
    if(near)return dispatch(near.id<4?'person:'+(near.id-1):near.id===4?'fish':'hall');
    dispatch(at(hero.x,hero.y-63)||at(hero.x,hero.y+35)||'hall');
  }
  if(k.startsWith('arrow')||'wasd'.includes(k))keys.add(k);
};
resize();hud();if(S.residence){cam=hero.x=homeX()}
Promise.all([art.decode(),map.decode()]).then(()=>requestAnimationFrame(frame));
const errors=['','金币不足，可以去镇公所打工','体力不足，吃点面包或早点休息吧','太晚了，休息后再来吧','现在还不能这样做','体力已经满了','种子用完了，去商店补货吧','今天已经做过啦','需要至少一份蔬果','背包里没有这件礼物','好感度达到 30 才能约会','需要好感 90、扩建老宅或入住新房，并准备钻戒','今日次数已用完','背包里没有足够的蔬果','请先处理警局的案件'];
function closeMenu(){
  if(S.crime)return page('custody');
  menu='';speech='';keys.clear();$('#veil').hidden=true;$('#body').replaceChildren();
}
function action(op,i=0,j=0,msg=''){
  let old=S.money,e=C.act(op,i,j);
  if(e){toast(errors[e]);return false}
  save();hud();
  tone(79);setTimeout(()=>tone(84),100);
  let cash=S.money-old;
  if(cash||msg)toast([msg,cash?(cash>0?'+':'−')+coins(Math.abs(cash))+' 金币':''].filter(Boolean).join('  '));
  return true;
}
function go(x,y=268){
  closeMenu();resetView();route=[];hero.x=x;hero.y=y;cam=x;
  flash(x,y-12);
}
function row(img,name,desc='',buttons='',size=38){
  return `<div class="row">${img?icon(img,size):''}<div class="desc"><b>${name}</b><small>${desc}</small></div>${buttons}</div>`;
}
const strip=(...a)=>'<div class="strip">'+a.join('')+'</div>';
const tabs=(...a)=>'<div class="tabs">'+a.map(([cmd,txt])=>btn(cmd,txt,menu===cmd?'good':'')).join('')+'</div>';
const grid=a=>'<div class="grid">'+a.join('')+'</div>';
const hint=a=>'<p>'+a+'</p>';
const dialog=t=>'<div class="speech">'+t+'</div>';
const stat=()=>`体力 ${S.energy}/${C.maximum()}　·　${clock()}`;
const daily=(v,cmd,lab)=>btn(cmd,v===S.day?'今日已完成':lab,'good',v===S.day);
function needle(){return (1-Math.cos((performance.now()-fishStart)/450))*50}
function loveStage(i){let h=S.hearts[i];return S.spouse===i+1?'已婚':h>=90?'心意相通':h>=60?'亲密':h>=30?'好友':'相识'}
const intro=[
 ['今天刚开了第一朵月季。来，闻闻看，像不像刚切开的荔枝？','别告诉别人，我开花店，却更盼着草莓成熟。','我想在你窗下种一排绣球。等到明年，我们还一起看花吗？'],
 ['我总在桥边画画。上次画了一条河鱼，连猫都被骗过了。','听说你会钓鱼？下次能带一条漂亮的河鱼来给我当模特吗？','这幅画先别翻开，我还没画完你笑起来的样子。'],
 ['我是苏禾，在镇上试种新品种。你也有块菜园吧？','还是喜欢番茄，摘下来在袖口蹭两下就能吃。','等丰收时，我们一起在院子里做一大锅番茄酱吧。']
];
const dates=['你们一起骑车去山坡摘野花。林夏把一朵雏菊别在了你的草帽上。','你们在桥上看落日。知晴递来一张速写，画里是你们牵着手的背影。','你们沿着田埂散步，苏禾带了亲手做的饭团，还记得你喜欢的口味。'];
function delivery(){
  const j=(S.day-1)%3;
  return row(icons[j+3],'今日订单 · '+crops[j]+' × 3','持有 '+S.items[j+3]+' 份 · 报酬 '+(300+j*60)+' 金币',daily(S.order,'deliver','交货'));
}
function page(which,idx=0){
  let same=menu===which&&param===idx,scroll=same?$('#body').scrollTop:0;
  if(!same){speech='';$('#body').scrollTop=0;}
  if(which==='stage'||which==='reel')$('#toast').hidden=true;
  menu=which;param=idx;keys.clear();route=[];
  let title='',html='',mark='book',i=idx,back='',a=S.items;
  switch(which){
    case 'bag':
      title='我的背包';mark='bag';
      html=hint(stat()+'　·　面包 +35 体力，蔬果 +15')+tabs(['bag','物品'],['sell','出售'],['market','购买']);
      html+=items.map((n,k)=>!a[k]?'':row(icons[k],n+' × '+a[k],k<3?'菜园播种 · '+(k+1)+' 天成熟':k===8?'求婚需要的信物':k===7?'赠送可增加 14 好感':k===9?'可出售或送人':'可食用或送人',k<3?btn('choose:'+k,'播种'):k<7?btn('eat:'+k,'吃一个'):btn('heart','社交'))).join('')||hint('背包空空如也，去商店看看吧。');
      break;
    case 'market':case 'sell':
      title='晴川杂货铺';mark='market';
      html=tabs(['market','购买'],['sell','出售'],['bag','背包']);
      if(which==='market'){
        html+=hint('每包种子种一块地，收获 4 份蔬果。')+[0,1,2,6,7,8].map(k=>row(icons[k],items[k],'单价 '+C.buyPrice(k)+' · 已有 '+a[k],btn('buy:'+k+':1','买 1','good')+(k<7?btn('buy:'+k+':5','× 5'):''))).join('');
      }else{
        html+=dialog('今日高价收购 '+crops[S.day%3]+'，每份多赚 12 金币。');
        html+=items.map((n,k)=>!a[k]?'':row(icons[k],n+' × '+a[k],'单价 '+C.sellPrice(k)+' 金币',btn('sellOne:'+k+':1','卖 1')+(a[k]>1?btn('sellOne:'+k+':'+a[k],'全卖','good'):''))).join('')||hint('暂时没有可出售的物品。');
      }
      break;
    case 'farm':
      title='我的菜园';mark='farm';
      html=hint(stat()+(C.weather(S.day)?'　·　雨天自动浇水':'　·　每天浇水，睡醒后生长'));
      html+='<h3>选择种子</h3>'+grid(crops.map((n,k)=>btn('seed:'+k,icon(icons[k+3],34)+n+' × '+a[k]+'<small>'+ (k+1)+' 天成熟</small>','cell'+(k===choice?' selected':''))));
      html+='<h3>点击地块播种、浇水或收获</h3>'+grid([0,3,1,4,2,5].map(k=>{
        let v=S.plots[k],j=v%10-1,wet=S.water[k]||C.weather(S.day),f=v>=10;
        let info=!v?'播种'+crops[choice]:!f?'收获 × 4':(wet?'已浇水':'浇水')+' · 还需 '+Math.floor(v/10)+' 天';
        return btn('field:'+k,icon(v?'crop'+j+(f?(v<20?1:0):2):'seed',35)+(v?crops[j]:'空地')+'<small>'+info+'</small>','cell'+(v&&!f?' good':''),!!(wet&&f));
      }));
      html+=strip(btn('market','买种子'),btn('sell','卖菜'),btn('goto:549:293','前往菜园'));
      break;
    case 'build':
      title='选址建造';mark='build';
      html=hint('四块地可自由选址，每块地建一座建筑。建成后可升级，选址无法撤销。');
      html+=locations.map((n,k)=>row(building(k),n,S.lots[k]?biz[S.lots[k]-1]+' · 等级 '+S.level[k]:'空地 · 可建造',btn('goto:'+plots[k],'查看')+btn((S.lots[k]?'store:':'lot:')+k,S.lots[k]?'管理':'建造','good'),62)).join('');
      html+=strip(btn('estate','购买现房','good'),btn('home','改造自宅'),btn('work','经营概览'));break;
    case 'lot':
      if(S.lots[i])return page('store',i);
      title=locations[i];mark='build';back='build';
      html=hint('建造消耗 12 体力和 90 分钟。住宅收租，其余建筑可亲自经营。');
      html+=biz.map((n,j)=>row(j===3?'home00':'biz'+j,n,['承接设计项目 · 390 / 次','用自种蔬果加菜 · 330 起','周末客流旺 · 470 起','出租给新居民 · 135 / 天'][j],btn('plan:'+i+':'+j,C.buildPrice(j)+' 金币','good'),76)).join('');break;
    case 'plan':
      title='确认施工';mark='build';back='lot:'+i;
      html=row(plan===3?'home00':'biz'+plan,biz[plan],locations[i]+' · '+C.buildPrice(plan)+' 金币','',112)+hint('建成后不能更换建筑。'+stat())+strip(btn('construct:'+i+':'+plan,'确认建造','good'),btn(back,'重新选择'));break;
    case 'stage':
      title='星光 KTV · 星夜演出';mark='music';back='store:'+i;
      html='<div class="strip" style="justify-content:space-between"><b id="score">命中 0 / 16</b><span id="combo">准备好了吗？</span></div>';
      html+='<div id="lane"><div id="hitline"></div>'+melody.map(([key],k)=>'<i data-key="'+key+'" id="note'+k+'"></i>').join('')+'</div>';
      html+='<div id="pads">'+['A','S','D'].map((n,k)=>btn('tap:'+k,n)).join('')+'</div>';
      html+=hint('音符到达金线时，点对应按钮或按 A、S、D。每次命中多赚 25 金币。退出演出不结算。');
      break;
    case 'encore':
      title='演出结束';mark='music';
      html=dialog(hits>=13?'台下的客人齐声喊着“再来一首！”':hits>=7?'客人跟着你打起了节拍。':'有些紧张？明天再试一次吧。')+row('gold','命中 '+hits+' / 16','营业收入 '+C.income(i)+' · 演出奖励 '+hits*25)+strip(btn('store:'+i,'返回包厢','good'));break;
    case 'work':
      title='经营概览';mark='work';
      html=hint(stat()+'　·　每家店每天可亲自经营一次。');
      html+=locations.map((n,k)=>!S.lots[k]?'':row(building(k),biz[S.lots[k]-1]+' · '+S.level[k]+' 级',n+' · '+(S.lots[k]===4?'每周主动收租 '+C.income(k)*7:S.worked[k]===S.day?'今天已营业':'可经营 +'+C.income(k)),btn('store:'+k,'管理'),62)).join('')||dialog('还没有自己的生意。先去选一块地，或者来镇公所接零工吧。');
      html+=strip(btn('build','新建产业','good'),btn('hall','打工 / 接单'),btn('summary','账本'));break;
    case 'store':{
      let t=S.lots[i]-1,l=S.level[i],pay=C.income(i),rental=t===3;
      if(t<0)return page('lot',i);
      title=biz[t];mark='work';back='work';
      html=row(building(i),locations[i]+' · '+l+' 级',(rental?'每周主动收租 '+pay*7+' 金币':'实际营业收入 '+pay+' 金币；休息无收入'),'',96);
      if(!rental){
        html+=hint(stat()+'　·　亲自经营另赚 '+pay+' 金币，消耗 14 体力和 90 分钟。');
        html+=dialog(['镇上的商家想请你设计一套新招牌。','雨天外卖单增加，基础收入 +90。使用一份蔬果做招牌菜，另赚 180 金币。','每周第 5、6 天有乐队驻场，基础收入 +150。'][t]);
        html+=strip(daily(S.worked[i],'shift:'+i,['设计招牌','开门营业','安排包厢'][t]));
        if(S.worked[i]!==S.day){
          html+=row(['work','crop02','music'][t],['承接品牌全案','烹饪招牌菜','登台演出'][t],['共 27 体力、3 小时 · 额外 +310','优先使用番茄，其次卷心菜、草莓','节奏挑战 · 最多额外赚 400'][t],btn(t===2?'sing:'+i:'shift:'+i+':1',['签约','烹饪','开唱'][t]));
        }
      }
      html+=hint('升一级后，收益增加初始值的 50%。')+strip(btn('upgrade:'+i,l<3?'升级 · '+(C.buildPrice(t)*l/2)+' 金币':'已满级','',l>=3),btn('goto:'+plots[i],'前往店址'));
      break;
    }
    case 'hall':
      title='镇公所';mark='work';
      html=hint(stat()+'　·　今日剩余 '+(3-S.jobs)+' 次零工')+delivery()+row('bag','集市搬货','12 体力 · 90 分钟',btn('job:0','挣 210'))+row('work','整理档案','24 体力 · 3 小时',btn('job:1','挣 480','good'))+strip(btn('book','查看任务'),btn('build','选地建房'),btn('police','警局'),btn('fish','去钓鱼'));break;
    case 'home':
      title=prefs.name+'的家';mark='home'+S.roof+S.home;
      html=row(mark,['林间小屋','温馨双人屋','花园别墅'][S.home],'体力上限 '+C.maximum()+(S.spouse?' · 与'+people[S.spouse-1]+'同住':' · 独居'),'',112);
      html+=hint('扩建一次或入住购买的房屋即可迎接伴侣。每次扩建增加 15 点体力上限。')+strip(btn('expand',S.home===2?'已满级':'扩建 · '+(1200+S.home*1600)+' 金币','good',S.home===2),btn('enterHome','回家'),btn('rest','睡觉'));
      html+='<h3>免费改造屋顶</h3>'+strip(...['枫红','松绿','海蓝','藤紫'].map((n,k)=>btn('paint:'+k,n,S.roof===k?'good':'')));
      if(S.spouse)html+=row('p'+S.spouse+'0',people[S.spouse-1],'“早饭做好了，来吃饭吧！”',btn('breakfast',S.bonus?'已用餐':'用早餐','good',!!S.bonus),48);
      html+=strip(btn('estate','房产交易'),btn('build','建出租房'),btn('settings','改名 / 存档'));break;
    case 'heart':
      title='小镇居民';mark='heart';
      html=hint('聊天、送礼和约会都可增进感情。好感达到 90 后，可向一位心仪的居民求婚。');
      html+=people.map((n,k)=>row('p'+(k+1)+'0',n+' · '+loveStage(k),jobs[k]+'<br>好感 '+S.hearts[k]+' / 100',btn('person:'+k,'互动','good'),58)).join('');
      html+=strip(btn('market','购买礼物'),btn('home','我的家'),btn('traveler','海湾旅商'));break;
    case 'person':{
      let h=S.hearts[i],married=S.spouse===i+1;
      title=people[i];mark='heart';back='heart';
      html=row('p'+(i+1)+'0',jobs[i],loveStage(i)+' · 好感 '+h+'/100<br>最喜欢'+items[C.favorite(i)],'',68);
      html+=dialog(speech||(married?'回来啦！今天的小镇有什么新鲜事吗？':intro[i][Math.min(2,Math.floor(h/30))]));
      html+=strip(daily(S.chatted[i],'talk:'+i,'聊天 +6'),btn('gift:'+i,S.gifted[i]===S.day?'今天已送礼':'送礼','',S.gifted[i]===S.day));
      if(!S.spouse||married)html+=row('heart','约会 · +16 好感','需好感 30 · 160 金币',daily(S.dated[i],'date:'+i,'邀请'));
      if(!S.spouse)html+=row('ring','向'+people[i]+'求婚',(h>=90?'✓':'○')+' 好感90　'+(S.home||S.residence?'✓':'○')+' 双人住所　'+(S.items[8]?'✓':'○')+' 钻戒',btn('propose:'+i,'求婚'));
      if(married)html+=strip(btn('home','一起回家'));
      break;
    }
    case 'gift':
      title='送给'+people[i];mark='gift';back='person:'+i;
      html=hint('每天可以给每人送一件礼物。')+[3,4,5,6,7,9].map(k=>row(icons[k],items[k]+' × '+a[k],k===C.favorite(i)?'最爱 · +18 好感':k===7?'+14 好感':'+8 好感',btn('give:'+i+':'+k,'送出','good',!a[k]))).join('')+strip(btn('market','购买礼物'));break;
    case 'wedding':
      title='我们结婚啦';mark='ring';
      html=row('p00',prefs.name+' ♥ '+people[i],'晴川小镇 · 第 '+S.day+' 天',icon('p'+(i+1)+'0',63),63)+dialog('“我愿意。从今天起，清晨一起去菜园，晚上就沿着河堤散步吧。”')+hint('伴侣已搬进你家。早餐恢复体力和饱食度，不发金币或可出售物品。')+strip(btn('home','回到新家','good'));break;
    case 'fish':case 'reel':
      title='晴川河畔';mark='fish';
      html=hint(stat()+'　·　今日剩余 '+(5-S.casts)+' 次垂钓')+dialog('看准时机，在指针进入绿色区域时收竿，成功钓得两条河鱼。每次消耗 4 体力、20 分钟。');
      html+=which==='fish'?strip(btn('cast','开始垂钓','good',S.casts>=5),btn('sell','卖鱼'),btn('goto:1008:270','前往木桥')):`<div class="fishbar"><i style="left:${fishTarget}%"></i><b id="needle"></b></div>`+strip(btn('catch','收竿！ · 空格','good'));
      break;
    case 'book':
      title='小镇手账';
      html=tabs(['book','任务'],['summary','账本'],['travel','地图'])+delivery()+quests.map((n,k)=>{
        let got=S.quests>>k&1;
        return row(C.done(k)?'gold':'book',n,got?'奖励已领取':'奖励 '+C.reward(k)+' 金币',got?'✓':C.done(k)?btn('claim:'+k,'领取','good'):btn(qlink[k],'前往'),29);
      }).join('');break;
    case 'travel':
      title='晴川全境';mark='scroll';html=townAtlas();break;
    case 'summary':
      title='生活账本';html=tabs(['book','任务'],['summary','账本'],['travel','地图']);
      html+=dialog('第 '+S.day+' 天 · '+(C.weather(S.day)?'小雨':'晴朗')+' · '+stat());
      html+=row('gold','累计收入 '+coins(S.earnings),'睡觉不产生收入')+row('work','拥有 '+S.builds+' 处产业','亲自经营 '+S.shifts+' 次 · 出售 '+S.sold+' 件物品')+row('farm','收获 '+S.harvests+' 块菜地','播种 '+S.planted+' 次 · 聊天 '+S.visits+' 次')+strip(btn('hall','镇公所'),btn('rest','结束今天'));break;
    case 'rest':{
      title='结束今天？';mark='moon';
      const dry=S.plots.filter((v,k)=>v>=10&&!S.water[k]&&!C.weather(S.day)).length;
      html=row('moon','第 '+S.day+' 天 · '+clock(),'睡到明早 08:00，恢复全部体力。')+hint('明日天气 · '+(C.weather(S.day+1)?'小雨，自动浇水':'晴朗')+'。休息只推进日期、恢复体力，不发金币。管家与酒店员工仍需支付工资。');
      if(dry)html+=dialog('有 '+dry+' 块地还没浇水，今晚不会生长。');
      html+=strip(btn('sleep','睡到明天','good'),btn(dry?'farm':'close',dry?'去浇水':'再逛一会儿'));break;
    }
    case 'morning':
      title='第 '+S.day+' 天 · 早安';mark=C.weather(S.day)?'rain':'sun';
      html=dialog((C.weather(S.day)?'今早下起了小雨，菜园已经浇好水了。':'阳光照进窗户，新的一天开始了。')+'有 '+S.plots.filter(v=>v&&v<10).length+' 块菜地可以收获。')+row('gold','休息收入 0 金币','营业、任务、主动收租才有收入')+delivery()+strip(btn('close','开始新的一天','good'),btn('farm','去菜园'));break;
    case 'settings':
      title='游戏设置';mark='gear';
      html=strip('<input id="nickname" aria-label="昵称" maxlength="5" value="'+prefs.name+'">',btn('rename','改名'),btn('sound',prefs.sound?'音乐开':'音乐关'));
      html+='<h3>存档</h3>'+hint(saved?'进度自动保存在当前浏览器。更换设备或移动文件前请先导出存档。':'浏览器未能保存进度，请导出存档。')+strip(btn('export','导出存档','good'),btn('import','导入存档'),btn('reset','重新开始'));
      html+='<h3>晴川小镇 · 操作说明</h3>'+hint('左右拖动可浏览全境，点地面行走，点建筑和人物互动。按 M 打开地图，空格定位角色。可用 WASD 或方向键移动，数字 1–7 打开工具，Esc 关闭。时间随行动推进，晚上 23:00 后请休息。')+strip(btn('travel','地图直达'),btn('hall','打工赚钱'),btn('fullscreen','切换全屏'));break;
    case 'reset':case 'confirmLoad':
      title='替换存档？';mark='gear';back='settings';
      html=dialog('此操作会覆盖当前进度，建议先导出存档。')+strip(btn('export','导出存档'),btn(which==='reset'?'newgame':'loadNow',which==='reset'?'确认重开':'确认导入','good'));break;
    default:{
      const extra=districtMenu(which,i);
      if(!extra)return closeMenu();
      ({title,mark,html,back=''}=extra);
    }
  }
  $('#modal').classList.toggle('wide',which==='travel');
  $('#heading').innerHTML=(back?button(back,'‹','close',false,'返回'):icon(mark,28))+'<span class="screenTitle">'+title+'</span><small>'+icon('gold',22)+coins(S.money)+'</small>'+button('close','×','close',false,'关闭');
  $('#body').innerHTML=html;
  $('#veil').hidden=false;$('#body').scrollTop=scroll;
  if(which==='travel')paintAtlas();
}
// A 16-note performance. Notes move by elapsed time, independent of frame rate.
const melody=[[0,72],[1,76],[2,79],[1,76],[0,74],[1,77],[2,81],[2,79],[1,76],[0,72],[1,74],[2,79],[2,81],[1,76],[0,74],[0,72]];
let songStart=0,hits=0,combo=0,judged=new Set();
function strike(key){
  if(menu!=='stage')return;
  const now=performance.now()-songStart,k=Math.round(now/560);
  if(!melody[k]||judged.has(k))return;
  if(melody[k][0]===key&&Math.abs(now-560*k)<=185){
    judged.add(k);hits++;combo++;
    $('#note'+k).hidden=true;
    $('#score').textContent='命中 '+hits+' / 16';
    $('#combo').textContent=combo+' 连击！';
    tone(melody[k][1]+12,.2);
  }else{
    combo=0;$('#combo').textContent='跟上节拍';
  }
}
function playSong(ms){
  let elapsed=ms-songStart;
  melody.forEach(([key,n],k)=>{
    let t=elapsed-k*560,el=$('#note'+k);
    if(!el.dataset.played&&t>=0){tone(n,.5,.076);el.dataset.played='1'}
    if(judged.has(k))return;
    if(t>185){
      el.hidden=true;judged.add(k);combo=0;$('#combo').textContent='错过了';
    }else el.style.top=(82+t/15)+'%';
  });
  if(elapsed>9060){
    let k=param;
    if(action(9,k,hits,'演出结束'))page('encore',k);else page('store',k);
  }
}
let plan=0,loading='';
function dispatch(cmd){
  const [op,st,jt]=cmd.split(':'),i=Number(st||0),j=Number(jt||0);
  try{if(!audio&&window.AudioContext)audio=new AudioContext();if(audio&&audio.state==='suspended')audio.resume().catch(()=>{});}catch{}
  if(op!=='tap')tone(68,.08,.025);
  const refresh=()=>page(menu,param);
  switch(op){
    case 'center':resetView();cam=hero.x;return;
    case 'close':return closeMenu();
    case 'sound':prefs.sound=!prefs.sound;save();hud();tone(76);if(menu)refresh();return;
    case 'guide':return currentQuest<0?page('hall'):page(C.done(currentQuest)?'book':qlink[currentQuest]);
    case 'goto':return go(i,j||268);
    case 'claim':if(action(19,i))refresh();return;
    case 'eat':if(action(3,i,0,'恢复体力'))refresh();return;
    case 'buy':if(action(1,i,j,items[i]+' × '+j))refresh();return;
    case 'sellOne':if(action(2,i,j,'已出售'))refresh();return;
    case 'choose':case 'seed':choice=i;return page('farm');
    case 'field':{
      let v=S.plots[i],ok=v===0?action(4,i,choice,'已播种'+crops[choice]):v<10?action(6,i,0,crops[v-1]+' × 4'):action(5,i,0,'浇水完成');
      if(ok)refresh();return;
    }
    case 'plan':plan=j;return page('plan',i);
    case 'construct':
      if(action(7,i,j,biz[j]+'建成了！')){go(plots[i]);flash(plots[i],178)}
      return;
    case 'upgrade':if(action(8,i,0,'升级成功'))refresh();return;
    case 'sing':
      if(S.energy<14||S.minute>1290)return toast(errors[S.energy<14?2:3]);

      hits=0;combo=0;songStart=performance.now()+1600;judged.clear();page('stage',i);return;
    case 'tap':return strike(i);
    case 'shift':if(action(9,i,j,'营业完成'))refresh();return;
    case 'expand':if(action(10,0,0,'自宅扩建完成')){go(510);flash(510,167)}return;
    case 'paint':if(action(11,i,0,'屋顶已更换'))refresh();return;
    case 'talk':
      if(action(12,i,0,'好感 +6')){speech=intro[i][(S.day+Math.floor(S.hearts[i]/30))%3];refresh()}return;
    case 'give':
      if(action(13,i,j,'好感 +'+(C.favorite(i)===j?18:j===7?14:8))){
        page('person',i);speech=j===C.favorite(i)?'你怎么知道我最喜欢'+items[j]+'？这份心意我收下啦！':'谢谢你的礼物！我会好好珍惜的。';refresh()
      }return;
    case 'date':
      if(action(14,i,0,'好感 +16')){speech=dates[i];refresh()}return;
    case 'propose':
      if(action(15,i)){go(720);page('wedding',i);[72,76,79,84,88].forEach((n,k)=>setTimeout(()=>tone(n,.8),150*k))}
      return;
    case 'breakfast':if(action(20,0,0,'早餐完成'))refresh();return;
    case 'job':if(action(16,i,0,'工作完成'))refresh();return;
    case 'deliver':if(action(17,0,0,'交货成功'))refresh();return;
    case 'cast':
      if(S.energy<4||S.minute>1360)return toast(errors[S.energy<4?2:3]);
      fishTarget=12+Math.random()*51;fishStart=performance.now();return page('reel');
    case 'catch':{
      let pos=needle(),hit=pos>=fishTarget&&pos<=fishTarget+25;
      action(18,+hit,0,hit?'河鱼 × 2':'鱼溜走了，再试试吧');return page('fish')
    }
    case 'sleep':
      if(action(0)){go(homeX());page('morning')}return;
    case 'rename':prefs.name=clean($('#nickname').value);save();hud();refresh();toast('改名成功');return;
    case 'export':{
      let link=document.createElement('a');link.download='晴川小镇-第'+S.day+'天.json';
      link.href=URL.createObjectURL(new Blob([snapshot()],{type:'application/json'}));link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000);return
    }
    case 'import':$('#load').click();return;
    case 'loadNow':
      try{restore(loading)}catch{toast('存档无法读取，请选择本游戏导出的文件');return page('settings')}
      save();hud();go(homeX());toast('已导入存档');return;
    case 'newgame':
      C.start();prefs={...defaults};choice=0;save();hud();go(720);toast('欢迎来到晴川小镇');return;
    case 'fullscreen':
      if(document.fullscreenElement)document.exitFullscreen();
      else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>toast('当前环境不支持全屏'));
      else toast('此浏览器不支持全屏');return;
    default:if(!districtCommand(op,i,j))return page(op,i);
  }
}
document.addEventListener('click',e=>{
  const key=e.target.closest('button[data-do]');
  if(key&&!key.disabled){try{dispatch(key.dataset.do)}catch(error){console.error('Game interaction failed',key.dataset.do,error);toast('操作出错，请重新打开功能或导出存档。');}}
  else if(e.target===$('#veil')&&menu!=='stage')closeMenu();
});
$('#load').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;
  e.target.value='';
  if(file.size>20000)return toast('文件过大，请选择游戏存档');
  loading=await file.text();page('confirmLoad');
};
if(S.crime)page('custody');


// Interactive interiors and daily life expansion. The original WASM save is retained.
(function(){
const oldPage=page,oldDispatch=dispatch,oldRestore=restore,oldAction=action;
const fresh=()=>({pet:null,lastDay:S.day,jail:0,jailTask:0,arrest:0,dirty:Array(36).fill(0),butler:false,wages:0,goods:Array(28).fill(0),health:100,incidentDay:-1,incidentOpen:false,chats:Array(8).fill(0),journey:Array(4).fill(0),hotelUntil:0,hotelType:0,hotelOwned:false,hotelStock:0,hotelIncome:0,hotelStaff:false,hunger:85,fun:75,hygiene:85,bank:0,deadMask:0,crimeTarget:0,choices:Array(8).fill(0),rentDates:Array(7).fill(S.day),car:0,fuel:0,carCondition:0,carX:510,driveCount:0,mileage:0,deliveryDay:0,outfit:false,decor:Array(4).fill(0),npcSpent:[0,0,0,0,0,0]});
const clampLife=(n,max)=>Number.isInteger(n)?Math.max(0,Math.min(max,n)):0;
function normalize(v){
 const x=fresh();if(!v||typeof v!=='object')return x;
 x.lastDay=Math.min(S.day,Math.max(1,clampLife(v.lastDay,1000000000)));
 x.jail=S.crime?clampLife(v.jail,S.crime===2?5:1):0; x.jailTask=S.crime?clampLife(v.jailTask,2):0; x.arrest=S.crime?clampLife(v.arrest,4):0; x.dirty=x.dirty.map((_,i)=>clampLife(v.dirty?.[i],100));x.butler=!!v.butler;x.wages=clampLife(v.wages,1000000000);x.goods=x.goods.map((_,i)=>clampLife(v.goods?.[i],999));x.health=v.health===undefined?100:clampLife(v.health,100);x.incidentDay=Number.isInteger(v.incidentDay)?Math.max(-1,Math.min(5,v.incidentDay)):-1;x.incidentOpen=!!v.incidentOpen&&!!S.crime;x.chats=x.chats.map((_,i)=>clampLife(v.chats?.[i],1000000));
 x.journey=x.journey.map((_,i)=>clampLife(v.journey?.[i],[5,5,5,5][i]));x.hotelUntil=clampLife(v.hotelUntil,1000000000);x.hotelType=clampLife(v.hotelType,2);x.hotelOwned=!!v.hotelOwned;x.hotelStock=clampLife(v.hotelStock,30);x.hotelIncome=clampLife(v.hotelIncome,1000000000);x.hotelStaff=!!v.hotelStaff;x.hunger=v.hunger===undefined?85:clampLife(v.hunger,100);x.fun=v.fun===undefined?75:clampLife(v.fun,100);x.hygiene=v.hygiene===undefined?85:clampLife(v.hygiene,100);x.bank=clampLife(v.bank,1000000000);x.deadMask=clampLife(v.deadMask,7);x.crimeTarget=S.crime?clampLife(v.crimeTarget,3):0;x.choices=x.choices.map((_,i)=>clampLife(v.choices?.[i],2));
 x.rentDates=x.rentDates.map((_,i)=>v.rentDates?.[i]===undefined?S.day:Math.max(1,Math.min(S.day,clampLife(v.rentDates[i],1000000000))));
 x.car=clampLife(v.car,4);x.fuel=x.car?clampLife(v.fuel,100):0;x.carCondition=x.car?clampLife(v.carCondition,100):0;x.carX=Number.isInteger(v.carX)?Math.max(-1100,Math.min(2650,v.carX)):510;x.driveCount=clampLife(v.driveCount,1000000);x.mileage=clampLife(v.mileage,1000000000);x.deliveryDay=clampLife(v.deliveryDay,S.day);x.outfit=!!v.outfit;x.decor=x.decor.map((_,i)=>clampLife(v.decor?.[i],5));
 x.npcSpent=x.npcSpent.map((_,i)=>clampLife(v.npcSpent?.[i],100000000));
 if(v.pet&&['猫','狗'].includes(v.pet.type))x.pet={type:v.pet.type,food:clampLife(v.pet.food,100),health:clampLife(v.pet.health,100),mood:clampLife(v.pet.mood,100),sick:!!v.pet.sick,clean:v.pet.clean===undefined?90:clampLife(v.pet.clean,100),ill:clampLife(v.pet.ill,3)};
 return x;
}
try{let raw=localStorage.getItem(saveKey);prefs.life=normalize(raw?JSON.parse(raw).life:null)}catch{prefs.life=fresh()}
restore=function(s){oldRestore(s);prefs.life=normalize(JSON.parse(s).life)};
function life(){return prefs.life||(prefs.life=fresh())}
function tickLife(){
 let l=life(),days=Math.max(0,S.day-l.lastDay),p=l.pet;
 if(days){
 const paid=l.butler?Math.min(days,Math.floor(S.money/90)):0;
 if(paid){set('money',S.money-paid*90);l.wages=Math.min(1000000000,l.wages+paid*90)}
 if(paid<days&&l.butler)l.butler=false;
 const start=S.residence*9;
 for(let k=0;k<9;k++)l.dirty[start+k]=Math.min(100,Math.max(0,l.dirty[start+k]-paid*50)+(days-paid)*(k>=2&&k<=4?22:15));
 if(p){p.food=Math.max(0,Math.min(100,p.food+paid*20)-(days-paid)*30);p.mood=Math.max(0,Math.min(100,p.mood+paid*10)-(days-paid)*15);p.clean=Math.max(0,Math.min(100,(p.clean??90)+paid*25)-(days-paid)*18);
 if(p.food<30||p.clean<25||l.dirty[start+4]>=75){p.health=Math.max(0,p.health-20*Math.min(days,5));p.sick=true;p.ill=p.food<30?1:p.clean<25?2:3}}
 l.hunger=Math.max(0,l.hunger-22*days);l.fun=Math.max(0,l.fun-12*days);l.hygiene=Math.max(0,l.hygiene-18*days);
 if(!S.crime){l.health=Math.max(0,Math.min(100,l.health+(l.hunger<20||l.hygiene<20?-6:4)*Math.min(days,20)));
 if(l.hotelOwned&&l.hotelStaff){const paidDays=Math.min(days,Math.floor(S.money/60));set('money',S.money-paidDays*60);l.hotelIncome=Math.max(0,l.hotelIncome-paidDays*60);if(paidDays<days)l.hotelStaff=false}
 }
 }
 l.lastDay=S.day;
}
// Compatibility with the previously compiled core: cancel idle payouts before any save.
action=function(op,i=0,j=0,msg=''){
 if(op===0||op===20){
  const cash=S.money,earned=S.earnings,bread=S.items[6],energy=S.energy;
  const error=C.act(op,i,j);if(error){toast(errors[error]);return false}
  if(op===0){set('money',cash);set('earnings',earned);for(const k of ['lastIncome','lastRent','lastFamily','lastSales'])set(k,0)}
  else{S.items[6]=bread;set('energy',Math.min(C.maximum(),energy+20));life().hunger=Math.min(100,life().hunger+25)}
  tickLife();save();hud();return true;
 }
 let ok=oldAction(op,i,j,msg);
 if(ok){if(op===7&&j===3)life().rentDates[i]=S.day;if(op===21||op===23)life().rentDates[4+i]=S.day;if(op===22&&i>0)life().rentDates[3+i]=S.day;tickLife();save();hud()}return ok
};
const offsets=Object.fromEntries(fields.map(([k,n],i)=>[k,fields.slice(0,i).reduce((a,f)=>a+f[1],0)]));
function set(k,v){memory[offsets[k]]=v}
function spend(gold,minutes,stamina=0){
 if(S.crime){toast(errors[14]);return false}
 if(S.money<gold||S.energy<stamina||S.minute+minutes>1380){toast(errors[S.money<gold?1:S.energy<stamina?2:3]);return false}
 set('money',S.money-gold);set('minute',S.minute+minutes);set('energy',S.energy-stamina);return true
}
const rooms=[
 ['客厅','home','沙发','家中休息'],['卧室','rest','床铺','睡到明天'],['厨房','kitchen','炉灶','制作餐食'],['浴室','bath','浴缸','洗澡'],['宠物房','pets','宠物窝','照顾宠物'],
 ['餐厅大厅','dine','餐桌','点菜'],['餐厅厨房','kitchen','操作台','烹饪'],['警局接待厅','police','前台','办理案件'],['警局档案室','case','档案柜','调查案件'],['巡逻值班室','patrol','警车','参加巡逻'],
 ['杂货铺','market','货架','购买物品'],['镇公所','hall','办公桌','接受工作'],['磨坊','mill','磨盘','开始磨面'],['牧场谷仓','ranch','干草堆','照料羊群'],['公司办公室','office','电脑','办公'],['KTV包厢','karaoke','麦克风','演出'],['出租住宅','rental','租赁桌','房屋管理'],['宠物医院','vet','诊疗台','治疗'],['宠物商店','adopt','展示柜','领养'],['阳台','balcony','花盆','观景'],['书房','study','书柜','读书'],['洗衣房','laundry','洗衣机','洗衣'],['客房','guestroom','客床','休息']
];
let residenceView=S.residence,locationTitle='',previewHome=false; const styles=document.createElement('style');styles.textContent='.life-scene{position:relative;margin:8px 0 12px;border:2px solid #a58a68;border-radius:12px;overflow:hidden;background:#e8d3af;aspect-ratio:16/9;isolation:isolate}.life-scene svg{display:block;width:100%;height:100%;touch-action:manipulation}.life-hot{position:absolute!important;transform:translate(-50%,-50%);font-size:12px!important;padding:5px 8px!important;white-space:nowrap;max-width:45%;background:#fff8e6!important;color:#463728!important;box-shadow:0 2px 5px #0003}.life-hero{position:absolute;width:9%;height:26%;left:48%;top:76%;transform:translate(-50%,-100%);transition:left .35s,top .35s;pointer-events:none;background-image:var(--sprites);background-repeat:no-repeat}.life-player{position:absolute;left:48%;top:80%;transform:translate(-50%,-100%);transition:left .3s,top .3s;pointer-events:none;filter:drop-shadow(0 3px 1px #0004);font-size:clamp(21px,5vw,44px)}.life-bob{animation:lifeBob 1.6s ease-in-out infinite;transform-box:fill-box;transform-origin:center}@keyframes lifeBob{50%{transform:translateY(4px)}}.life-wave{animation:lifeWave 3s ease-in-out infinite;transform-box:fill-box;transform-origin:center}@keyframes lifeWave{50%{transform:translateX(10px)}}.life-note{font-size:12px;color:inherit;opacity:.8;margin:4px 0}.life-nav{display:flex;gap:5px;flex-wrap:wrap;margin:8px 0}.life-nav button{flex:1;min-width:80px}@media(prefers-reduced-motion:reduce){.life-scene *{animation:none!important;transition:none!important}}';document.head.append(styles);
const worldStyle=document.createElement('style');worldStyle.textContent=
'#veil.life-world{background:#3a514b;backdrop-filter:none;z-index:20}#veil.life-world #modal{width:100%;height:100%;max-height:100%;border-radius:0;border:0;padding:0;background:#f9ecd1;box-shadow:none;animation:none}#veil.life-world #heading{flex:none;padding:8px max(10px,env(safe-area-inset-left));background:#f7e4b9;min-height:44px}#veil.life-world #body{flex:1;min-height:0;padding:8px max(10px,env(safe-area-inset-left)) max(12px,env(safe-area-inset-bottom));touch-action:pan-y}#veil.life-world .life-scene{width:100%;max-width:1020px;max-height:58dvh;margin:0 auto 8px;aspect-ratio:16/9;min-height:150px}#veil.life-world .life-nav,#veil.life-world .strip{justify-content:center}#veil.life-world .life-player{width:clamp(25px,6vw,58px);font-size:0;z-index:2;display:flex;align-items:flex-end;justify-content:center}#veil.life-world .life-player .icon{flex:none;filter:drop-shadow(0 3px 2px #0006)}#veil.life-world .life-hot{z-index:3;min-height:30px;touch-action:manipulation}#lifeQuick{position:fixed;z-index:4;top:max(105px,calc(env(safe-area-inset-top) + 90px));left:8px;display:flex;flex-wrap:wrap;gap:4px;max-width:min(62vw,400px)}#lifeQuick button{font-size:12px;padding:5px 8px;min-height:28px;background:#fff2c8;color:#62442c;border:1px solid #ad804b;border-radius:8px;box-shadow:0 2px 3px #0004}#lifeQuick .version{font:10px system-ui;align-self:center;color:#fff9db;text-shadow:0 1px 2px #000;background:#564c3ab0;border-radius:4px;padding:3px 5px}@media(max-height:500px){#lifeQuick{top:68px;max-width:46vw}#veil.life-world #body{display:grid;grid-template-columns:minmax(0,1.45fr) minmax(0,1fr);align-content:start;align-items:start;gap:5px 12px}#veil.life-world .life-scene{grid-row:span 8;max-height:74dvh;align-self:start;position:sticky;top:0}#veil.life-world .life-note{display:none}#veil.life-world .life-nav{grid-column:2}#veil.life-world #body>h3{margin:4px 0}}';
document.head.append(worldStyle);


let activeRoom=null,roomPanelOpen=false,indoorObserver=null,indoorResizeToken=0;
function resetIndoor(){
 indoorObserver?.disconnect();indoorObserver=null;indoorResizeToken++;
 document.body.classList.remove('insideWorld','insideCustody','indoorFallback');
 $('#veil').classList.remove('life-world');
 $('#modal').setAttribute?.('aria-modal','true');
 activeRoom=null;
}
function fitIndoor(frame){
 if(!frame?.isConnected||!frame.querySelector)return false;
 const visual=frame.querySelector('.sceneVisual'),pic=visual?.querySelector('.life-scene');
 if(!visual||!pic||!visual.getBoundingClientRect)return false;
 const r=visual.getBoundingClientRect();
 if(r.width<24||r.height<24)return false;
 const w=Math.floor(Math.min(r.width,r.height*16/9)),h=Math.floor(w*9/16);
 if(w<24||h<16)return false;
 pic.style.setProperty('--fit-width',w+'px');pic.style.setProperty('--fit-height',h+'px');
 return true;
}
function showIndoorFallback(){
 indoorObserver?.disconnect();indoorObserver=null;indoorResizeToken++;
 document.body.classList.add('insideWorld','indoorFallback');
 $('#veil').classList.add('life-world');
 const frame=$('#body').querySelector('.indoorWorld');
 if(frame)frame.classList.remove('panelClosed');
}
function watchIndoor(frame){
 indoorObserver?.disconnect();indoorObserver=null;
 const token=++indoorResizeToken;
 const run=()=>{if(token!==indoorResizeToken||!frame.isConnected)return;fitIndoor(frame)};
 run();
 if(typeof ResizeObserver==='function'){indoorObserver=new ResizeObserver(run);const visual=frame.querySelector('.sceneVisual');if(visual)indoorObserver.observe(visual)}
 requestAnimationFrame(()=>{if(token!==indoorResizeToken||!frame.isConnected)return;if(!fitIndoor(frame))showIndoorFallback()});
}
function setWorld(roomIndex=null){
 const b=$('#body'),sceneNode=b.querySelector('.life-scene');
 if(!sceneNode){resetIndoor();return}
 if(!b.children)return; // lightweight test shim; real DOM always has children
 if(b.querySelector('.indoorWorld'))return;
 const original=b.innerHTML;
 const roomMode=roomIndex!==null,domestic=roomMode&&(roomIndex<=4||roomIndex>=19);
 try{
  resetIndoor();activeRoom=roomIndex;
  const frame=document.createElement('div');frame.className='indoorWorld'+(roomMode?' roomMode':'')+(roomMode&&!roomPanelOpen?' panelClosed':'');
  // Construct and attach the complete layout before moving a single scene or control.
  frame.innerHTML='<div class="indoorStage"><div class="sceneVisual"></div><div class="sceneControls"><div class="indoorPanelTitle"><strong>场景操作</strong>'+btn('indoorToggle','收起')+'</div></div></div><div class="indoorBar">'+(domestic&&!previewHome?'<span class="indoorStatus">卫生 · '+dirtyWord(dirtyLevel(roomIndex))+'</span>':'')+'<span class="indoorTip">'+(S.crime?'按当前剧情继续':'点击地面移动 · 点击设施互动')+'</span><div class="indoorToggle">'+btn('indoorToggle',roomMode&&!roomPanelOpen?'更多操作 ▴':'收起操作 ▾','good')+'</div>'+(S.crime?'':'<div class="indoorExit">'+btn('exitInterior','返回室外')+'</div>')+'</div>'+(roomMode?'<div class="indoorRail" aria-label="房间切换"></div>':'');
  const visual=frame.querySelector('.sceneVisual'),controls=frame.querySelector('.sceneControls'),rail=frame.querySelector('.indoorRail');
  if(!visual||!controls)throw Error('indoor layout creation failed');
  const nodes=Array.from(b.children);
  b.append(frame);
  for(const node of nodes){
   if(node.classList.contains('life-scene'))visual.append(node);
   else if(node.classList.contains('life-note'))controls.append(node);
   else if(rail&&node.classList.contains('life-nav'))rail.append(node);
   else controls.append(node);
  }
  if(!visual.querySelector('svg'))throw Error('indoor SVG missing');
  if(rail&&!rail.children.length)rail.remove();
  $('#veil').classList.add('life-world');
  document.body.classList.add('insideWorld');document.body.classList.toggle('insideCustody',!!S.crime);
  $('#modal').setAttribute?.('aria-modal',S.crime?'true':'false');
  watchIndoor(frame);
 }catch(error){
  console.error('Indoor layout recovered',error);
  b.innerHTML=original;showIndoorFallback();
 }
}
function toggleIndoor(){
 const frame=$('#body').querySelector('.indoorWorld');if(!frame)return;
 const closed=frame.classList.toggle('panelClosed');
 if(activeRoom!==null)roomPanelOpen=!closed;
 const control=frame.querySelector('.indoorToggle button');if(control){control.textContent=closed?'更多操作 ▴':'收起操作 ▾';control.setAttribute('aria-expanded',String(!closed))}
 requestAnimationFrame(()=>fitIndoor(frame));
}
const baseClose=closeMenu;closeMenu=function(){baseClose();if(!S.crime)resetIndoor()};
const homeNames=['晴川老宅',...houses];const domesticIds=[0,1,2,3,4,19,20,21,22];const dirtyIndex=i=>residenceView*9+domesticIds.indexOf(i);const dirtyLevel=i=>life().dirty[dirtyIndex(i)]||0;const dirtyWord=n=>n>=75?'非常脏':n>=45?'脏乱':n>=20?'有灰尘':'干净';
const rect=(x,y,w,h,c,rx=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+c+'"/>';
const ellipse=(x,y,rx,ry,c,cls='')=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'" class="'+cls+'"/>';
const line=(x,y,a,b,c,w=3)=>'<path d="M'+x+' '+y+' L'+a+' '+b+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" fill="none"/>';
function labelArt(x,y,t){return '<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="15" fill="#524137">'+t+'</text>'}
function windowArt(x,y){return rect(x,y,110,79,'#815a43',5)+rect(x+6,y+6,98,67,'#aed9df')+rect(x+8,y+42,94,29,'#9abb85')+line(x+55,y+7,x+55,y+72,'#e8ddbb',5)+line(x+7,y+38,x+103,y+38,'#e8ddbb',5)}
function table(x,y,c='#a87450'){return rect(x,y,120,48,c,9)+rect(x+12,y+45,9,24,'#76523b')+rect(x+99,y+45,9,24,'#76523b')+ellipse(x+60,y+24,24,15,'#f5ecd7')+ellipse(x+60,y+24,12,7,'#d99f63')}
function bed(x,y){return rect(x,y,133,92,'#a26e4e',8)+rect(x+6,y+8,120,75,'#faf0dd',6)+rect(x+10,y+38,112,45,'#719991',6)+rect(x+15,y+13,39,24,'#fff9e7',4)+rect(x+70,y+13,39,24,'#fff9e7',4)}
function shelves(x,y){let z=rect(x,y,112,120,'#8c654b',5);for(let r=0;r<3;r++){z+=rect(x+6,y+8+r*36,100,30,'#c6a57f');for(let j=0;j<6;j++)z+=rect(x+9+j*15,y+14+r*36,12,24,['#788f83','#c07963','#d8bd70'][j%3],2)}return z}
function plant(x,y){return rect(x-15,y,30,26,'#b67551',3)+ellipse(x,y-10,12,26,'#69896a')+ellipse(x-13,y-7,10,18,'#86a873')+ellipse(x+13,y-7,10,18,'#789d73')}
function animalArt(x,y,p){if(!p)return ellipse(x,y,40,15,'#ae8b70')+ellipse(x,y-4,34,13,'#f0d4aa');let col=p.type==='猫'?'#d5a16b':'#b98d69';return ellipse(x,y,30,18,col)+ellipse(x+20,y-18,20,18,col)+ellipse(x+7,y-32,7,10,col)+ellipse(x+31,y-32,7,10,col)+ellipse(x+15,y-19,2,3,'#3a3129')+ellipse(x+26,y-19,2,3,'#3a3129')+ellipse(x+22,y-12,4,3,'#584236')+line(x-26,y,x-42,y-20,col,9)}
function hot(x,y,cmd,t){return '<button type="button" class="life-hot" style="left:'+Math.max(10,Math.min(90,x))+'%;top:'+Math.max(12,Math.min(87,y))+'%" data-do="'+cmd+'">'+t+'</button>'}
function scene(kind,spots=[],detail=''){
 let z='',player=true; const homeKind=['home','rest','kitchen','bath','pets','balcony','study','laundry','guestroom'].includes(kind);
 if(kind==='fish'){
  player=false;z=rect(0,0,640,360,'#c4e0dd')+ellipse(95,55,38,38,'#fff0b0')+'<path d="M0 160L100 77 180 145 288 61 390 160 515 86 640 152V230H0Z" fill="#8dac83"/>'+rect(0,161,640,199,'#73aeb7')+rect(0,160,640,17,'#b3cb88');
  for(let i=0;i<12;i++)z+='<path class="life-wave" d="M'+(i%4*172+16)+' '+(185+Math.floor(i/4)*62)+'q24 -7 48 0t48 0" fill="none" stroke="#cce9e5" stroke-width="3" opacity=".7"/>';
  z+=rect(0,238,253,122,'#b98f64',3);for(let i=0;i<6;i++)z+=line(0,244+i*19,253,244+i*19,'#926f50',2);
  z+=ellipse(159,260,30,10,'#785c49')+rect(145,209,29,48,'#678d79',7)+ellipse(160,197,20,20,'#e6b88b')+ellipse(160,185,23,9,'#bb925e')+line(171,221,301,119,'#664b39',5)+line(301,119,401,263,'#e8f3ed',1)+ellipse(401,263,6,9,'#d95e4e','life-bob');
  for(let i=0;i<3;i++)z+=ellipse(330+i*100,307-i*14,14,5,'#58909c','life-wave');
 }else{
  let jail=kind==='jail';const palette=[['#e6d4b4','#c4aa86','#a38265'],['#dce8d6','#b4c7ab','#749878'],['#e8d9e1','#c8a9bc','#9b718f'],['#d7e4ee','#a7bfcf','#6f95a7']][homeKind?residenceView:0];z=rect(0,0,640,360,jail?'#a8a9a4':palette[0])+rect(0,0,640,20,jail?'#686d70':palette[2])+rect(0,210,640,150,jail?'#929895':palette[1]);
  for(let i=0;i<6;i++)z+=line(0,218+i*27,640,218+i*27,jail?'#858b89':'#b29a7a',1);
  for(let i=0;i<8;i++)z+=line(320+(i-4)*45,210,i*110-65,360,jail?'#858b89':'#b29a7a',1);
  z+=jail?rect(250,40,140,75,'#6f797d',3)+rect(259,49,122,57,'#c3d3d4'):windowArt(264,39);
  if(jail){z+=bed(35,150)+rect(460,150,100,75,'#777f80',4)+ellipse(510,158,33,13,'#d3d8d2');for(let i=0;i<7;i++)z+=rect(254+i*21,40,5,75,'#646b6e');z+=line(402,54,402,240,'#525b5c',6);for(let i=0;i<6;i++)z+=line(411+i*32,52,411+i*32,240,'#626b6d',5);z+=labelArt(496,43,'监区');}
  else if(['dine','kitchen'].includes(kind)){z+=table(65,146)+table(442,146)+table(255,235)+rect(27,41,160,60,'#a97c59',6)+rect(32,45,150,13,'#ebd8b9');if(kind==='kitchen')z+=rect(439,36,160,65,'#849b93',5)+ellipse(473,55,13,10,'#384746')+ellipse(518,55,13,10,'#384746')+ellipse(563,55,13,10,'#384746');else z+=shelves(475,24);}
  else if(kind==='court'){z+=rect(190,52,260,91,'#8b614a',5)+rect(206,48,228,14,'#bc9263')+labelArt(320,39,'晴川法院')+rect(48,154,150,55,'#a47953',5)+rect(443,154,150,55,'#a47953',5)+rect(232,232,176,42,'#866849',5);for(let j=0;j<3;j++){z+=rect(52+j*52,270,42,24,'#9d785a',3)+rect(430+j*52,270,42,24,'#9d785a',3)}}else if(kind==='hotel'){z+=rect(35,50,185,92,'#a78262',8)+rect(42,48,172,18,'#d5c19b')+labelArt(124,37,'前台')+rect(450,100,135,86,'#789b94',10)+table(260,220)+plant(420,178)+plant(220,160)+rect(520,25,66,70,'#c4a17a',3)+labelArt(550,65,'电梯')}else if(kind==='hotelroom'){z+=bed(45,105)+table(266,196)+rect(468,85,108,96,'#e3e2d6',8)+ellipse(521,126,36,23,'#a8ccd1')+plant(419,186)+labelArt(320,30,'海湾客房')}else if(kind==='clinic'){z+=bed(40,120)+rect(445,65,135,135,'#d4e2df',5)+rect(502,80,20,55,'#b75750')+rect(485,97,55,20,'#b75750')+table(260,180)}else if(kind==='bank'){z+=rect(40,55,560,70,'#9b8168',7)+rect(60,48,520,17,'#dec8a2')+rect(260,145,120,80,'#737d7e',6)+ellipse(320,185,25,25,'#c4c6b7')+labelArt(320,35,'晴川银行')}else if(kind==='goods'){z+=shelves(38,45)+shelves(490,45)+table(258,170)+labelArt(320,30,'百货与收藏品')}else if(['police','case','patrol','arrest','office','hall','rental'].includes(kind)){z+=shelves(36,43)+shelves(489,43)+table(258,165,'#96785c')+rect(285,124,60,38,'#50686d',4)+rect(312,160,7,12,'#50686d')+rect(38,196,134,45,'#6f9296',5)+rect(465,196,134,45,'#6f9296',5);if(['police','case','patrol','arrest'].includes(kind))z+=labelArt(320,25,'晴川警局');}
  else if(['pets','adopt','vet'].includes(kind)){z+=rect(36,56,150,82,'#9eb99a',8)+ellipse(110,111,55,22,'#e9c99b')+animalArt(110,96,life().pet)+animalArt(490,218,life().pet)+ellipse(215,225,23,10,'#789ba2')+ellipse(215,221,18,5,'#d5e7e1')+rect(442,56,150,82,'#b3c8bb',8)+shelves(262,104);if(kind==='vet')z+=rect(425,147,170,32,'#f1eadc',4)+rect(506,65,17,48,'#bc6256')+rect(490,81,49,16,'#bc6256');}
  else if(['market','mill','ranch','study','laundry'].includes(kind)){z+=shelves(36,42)+shelves(492,42)+table(257,179)+plant(217,144)+plant(421,144);if(kind==='mill')z+=ellipse(320,130,44,44,'#9c8c7e')+ellipse(320,130,14,14,'#615f58');if(kind==='laundry')z+=rect(445,173,70,65,'#e1e5dc',5)+ellipse(480,204,21,21,'#829d9c');}
  else if(kind==='karaoke'){z+=rect(185,42,270,100,'#453f5c',8)+rect(205,53,230,72,'#9b86b7')+rect(25,148,170,55,'#8d728f',9)+rect(445,148,170,55,'#8d728f',9)+table(260,220)+line(320,124,320,193,'#5c4f62',6)+ellipse(320,124,10,10,'#454053');}
  else if(kind==='bath'){z+=rect(47,93,194,92,'#f1efe2',18)+rect(59,104,170,70,'#a7d3d5',18)+rect(453,103,106,54,'#efe8d7',7)+ellipse(506,125,34,14,'#c4dce1')+rect(478,43,56,48,'#8fb5c1',6);}
  else if(['rest','guestroom'].includes(kind)){z+=bed(47,109)+bed(455,109)+shelves(265,116)+plant(222,182)}
  else {z+=rect(42,126,168,76,'#839f91',10)+rect(42,117,168,27,'#a2b7a2',10)+rect(52,147,148,39,'#b8c8ad',7)+table(262,212)+shelves(486,55)+plant(447,190);if(kind==='balcony')z+=plant(132,215)+plant(515,220)}
  z+=rect(277,326,86,34,'#8a7159',4)+line(284,332,356,332,'#e6c8a3',2);if(homeKind){z+=labelArt(320,27,homeNames[residenceView]);for(let k=0;k<life().decor[residenceView];k++)z+=plant(50+k*112,196)}
 const ri=domesticIds.find(i=>rooms[i][1]===kind);
 if(homeKind&&ri!==undefined&&!previewHome){let d=dirtyLevel(ri);for(let j=0;j<Math.floor(d/7);j++){let xx=50+(j*137)%540,yy=223+(j*31)%99;z+=ellipse(xx,yy,9+j%4,4,'#85715188');if(j%3===0)z+=rect(xx-5,yy-10,12,8,['#b4a78a','#d0c3a0','#9c8163'][j%3],1)}if(d>=60)z+=line(14,24,65,65,'#b5ad9b',2)+line(14,60,62,24,'#b5ad9b',2);}
 if(kind==='pets'&&life().pet?.sick)z+=labelArt(490,175,'不舒服 · 需要就诊');
 }
 return '<div class="life-scene" data-life-scene="'+kind+'"><svg viewBox="0 0 640 360" aria-label="'+detail+'" role="img">'+z+'</svg>'+(player?'<div class="life-player" aria-hidden="true">'+icon('p00',42)+'</div>':'')+(['police','case','patrol','arrest','jail'].includes(kind)?'<div style="position:absolute;left:74%;top:52%;pointer-events:none;z-index:2">'+icon('p60',42)+'</div>':'')+(kind==='court'?'<div style="position:absolute;left:46%;top:23%;pointer-events:none">'+icon('p50',42)+'</div>':'')+(kind==='jail'&&S.crime?'<div style="position:absolute;left:32%;top:55%;pointer-events:none">'+icon('p70',42)+'</div><div style="position:absolute;left:57%;top:54%;pointer-events:none">'+icon('p80',42)+'</div>':'')+(homeKind&&life().butler&&!previewHome?'<div style="position:absolute;left:15%;top:50%;pointer-events:none">'+icon('p50',42)+'</div>':'')+spots.map(a=>hot(...a)).join('')+'</div><div class="life-note">'+(player?'点击室内地面移动，点击设施互动。':'鱼漂随水波浮动，观察下方时机条收竿。')+'</div>';
}
const nav=(list,selected=-1)=>'<div class="life-nav">'+list.map(i=>btn('room:'+i,rooms[i][0],i===selected?'good roomSelected':'')).join('')+'</div>';
function add(html,prepend=true){let b=$('#body'),c=b.querySelector('.sceneControls');if(c?.insertAdjacentHTML&&!html.includes('class="life-scene"'))b=c;b.insertAdjacentHTML(prepend?'afterbegin':'beforeend',html)}
function custom(title,html,roomIndex=null){menu='life';param=0;keys.clear();route=[];$('#modal').classList.remove('wide','hubModal');$('#heading').innerHTML=(S.crime?icon('badge',28):button('lifeDirectory','菜单','close menuBack',false,'全部功能'))+'<span class="screenTitle">'+title+'</span><small>'+icon('gold',22)+coins(S.money)+'</small>'+button('close','×','close',false,'关闭');$('#body').innerHTML=html;$('#veil').hidden=false;$('#body').scrollTop=0;setWorld(roomIndex)}
let currentRoom=0;
function room(i){if(!rooms[i])return;currentRoom=i;const [name,kind,obj,act]=rooms[i];let cmd=kind;
 if(kind==='office'||kind==='karaoke'||kind==='rental'){const index=[...S.lots].findIndex(x=>x===({office:1,karaoke:3,rental:4}[kind]));cmd=index>=0?'store:'+index:'build'}
 if(kind==='patrol')cmd='police';
 if(kind==='home')cmd='roomUse:'+i;
 if(kind==='rest')cmd='rest';
 if(kind==='kitchen')cmd=i===2?'roomUse:'+i:'meal:0';
 if(['bath','balcony','study','laundry','guestroom'].includes(kind))cmd='roomUse:'+i;
 const domestic=i<=4||i>=19;
 if(domestic&&previewHome)cmd='viewOnly';
 const entry=domestic?homeNames[residenceView]+' · '+name:name;
 let hotspots=[[50,43,cmd,obj],[50,94,'exitInterior','出门']];
 if(i===0)hotspots.push([20,42,'room:1','卧室门'],[80,42,'room:2','厨房门']);
 if(i===1)hotspots.push([80,43,'room:0','客厅门']);
 if(i===4&&!previewHome)hotspots.push([77,63,'pets','照料宠物']);if(domestic&&!previewHome)hotspots.push([14,78,'cleanRoom:'+i,'打扫']);
 custom(entry,scene(kind,hotspots,entry)+hint(domestic&&previewHome?'样板房参观，购买并入住后才能使用设施。':act)+strip(btn(cmd,domestic&&previewHome?'参观':act,'good'),btn('exitInterior','返回室外'),domestic&&!previewHome?btn('homeManage','房屋管理'):'')+(domestic&&!previewHome?row('home00','卫生 '+dirtyWord(dirtyLevel(i)),'脏乱 '+dirtyLevel(i)+'/100',btn('cleanRoom:'+i,'打扫')+btn('butler','管家')):'')+nav(domestic?[0,1,2,3,4,19,20,21,22]:i>=7&&i<=9?[7,8,9]:[5,6,10,11,12,13,14,15,16,17,18],i),i);
}
const dishes=[['番茄汤',65,22],['招牌套餐',135,55],['海湾晚餐',230,80]];
function dining(){custom('河畔餐厅',scene('dine',[[20,50,'meal:0','番茄汤'],[80,50,'meal:1','招牌套餐'],[50,76,'meal:2','海湾晚餐']],'餐厅餐桌')+dishes.map((d,i)=>row('bread',d[0],d[1]+' 金币 · 恢复 '+d[2]+' 体力',btn('meal:'+i,'入座用餐','good'))).join('')+nav([5,6]))}
function petPage(kind){tickLife();let p=life().pet,html='';
 if(kind==='adopt')html=scene(kind,[[18,32,'adoptPet:0','领养猫'],[80,32,'adoptPet:1','领养狗']],'宠物商店')+(p?hint('已有一只宠物。'):strip(btn('adoptPet:0','领养猫 · 300','good'),btn('adoptPet:1','领养狗 · 450','good')));
 else if(kind==='vet')html=scene(kind,[[79,47,'healPet','诊疗台']],'宠物医院')+hint(p?(p.sick?'宠物生病，需要诊疗。游戏诊断：'+(['身体不适','营养不足','卫生问题','环境不适'][p.ill]||'身体不适'):'宠物当前没有疾病。'):'请先领养宠物。')+strip(btn('healPet','治疗 · 160','good',!p||!p.sick));
 else html=scene('pets',[[34,65,'feedPet','食盆'],[77,63,'playPet','陪伴']],'宠物房')+(p?row('heart',p.type+(p.sick?' · 生病':' · 健康'),'饱食 '+p.food+'/100 · 健康 '+p.health+'/100 · 心情 '+p.mood+'/100 · 清洁 '+p.clean+'/100',btn('feedPet','喂食','good')+btn('playPet','陪玩')+btn('washPet','清洁')):hint('还没有宠物，去宠物商店领养。'));
 custom(kind==='vet'?'宠物医院':kind==='adopt'?'宠物商店':'我的宠物',html+strip(btn('pets','宠物房'),btn('adopt','宠物商店'),btn('vet','宠物医院')));
}
function custody(){
 let l=life(),total=S.crime===2?5:1;
 if(l.arrest===4){custom('警察到达 · 逮捕',scene('arrest',[[77,62,'policeHearing','周警官']],'警察与被捕人物')+dialog('警察已介入虚构冲突事件，角色被带往警局。')+strip(btn('policeHearing','前往警局','good')));menu='custody';return}
 if(l.arrest===3){custom('晴川法院 · 审理',scene('court',[[50,38,'enterJail','法官宣判']],'法院审判席、法官和旁听区')+dialog('法官作出游戏判决：'+(S.crime===2?'服刑五个游戏日，罚款上限2400金币。':'拘留一个游戏日，罚款上限350金币。'))+strip(btn('enterJail','接受判决 · 押送监狱','good')));menu='custody';return}
 if(l.arrest===1){
   custom('晴川警局 · 案件处理',scene('arrest',[[77,62,'courtHearing','周警官'],[50,94,'courtHearing','前往法院']],'警察、办案桌和监区入口')+dialog(S.crime===2?'虚构剧情：'+(l.crimeTarget?people[l.crimeTarget-1]:'顾平')+'已死亡。警方记录案件，移交法院审理。':'虚构剧情：失窃事件已处理，拘留一天。')+hint('判决罚款 '+Math.min(S.money,S.crime===2?2400:350)+' 金币。')+strip(btn('courtHearing','移交法院 · 出庭','good')));menu='custody';return;
 }
 const done=l.jail>=total,task=['用餐','监区劳动','夜间休息'][l.jailTask];if(l.incidentOpen){custom('监区冲突',scene('jail',[[74,53,'jailSafe','呼叫狱警']],'监区犯人与狱警')+dialog('一名犯人推搡并打了你。健康下降12点。')+strip(btn('jailSafe','请求狱警帮助','good')));menu='custody';return}
 custom('晴川监狱 · 第 '+Math.min(total,l.jail+1)+' 天',scene('jail',[[19,53,'jailTask:2','床铺'],[80,52,'jailTask:0','用餐'],[80,72,'jailTask:1','劳动']],'监室、铁栏、床铺及值班警官')+hint('刑期 '+l.jail+' / '+total+' 天 · '+(done?'刑期已满':task+'（'+(l.jailTask+1)+'/3）')+' · 模拟日期 第 '+(S.day+l.jail)+' 天 · 健康 '+l.health+'/100')+strip(btn(done?'serve':'jailTask:'+l.jailTask,done?'办理释放':task,'good'))+strip(btn('export','导出存档')));menu='custody';
}
function enterHome(){residenceView=S.residence;previewHome=false;roomPanelOpen=false;go(homeX());return room(0)}
function enterHouse(i){if(i<0||i>=houses.length)return;residenceView=i+1;previewHome=S.residence!==i+1;roomPanelOpen=false;go(lotsX[i]);return room(0)}
function enterSite(x,which){go(x);return page(which)}
const newSites=[['宠物商店',-400,128,'adopt'],['宠物医院',1460,128,'vet'],['河畔餐厅',1140,110,'dine'],['晴川监狱',2600,122,'prison'],['晴川法院',1860,128,'court'],['综合百货',395,128,'goods'],['白帆酒店',-1010,128,'hotel'],['社区诊所',-95,128,'clinic'],['晴川银行',800,128,'bank'],['晴川车行',-720,128,'dealer'],['加油维修站',2330,128,'garage']];
const originalLabels=labels;labels=function(){originalLabels();for(const [n,x,y,cmd] of newSites)label(n,'site:'+cmd,x,y)};
const originalRender=render;render=function(){originalRender();for(const [n,x,y,cmd] of newSites){
 if(x<cx-90||x>cx+vw+90)continue;
 const colors={adopt:['#b87561','#f4d9aa'],vet:['#6e9796','#ebead5'],dine:['#aa7353','#f4dbac'],prison:['#687780','#b5bbb3'],court:['#86745d','#ded5c0'],goods:['#ad8565','#e8c9a0'],hotel:['#7d8d9d','#e8ddc9'],clinic:['#73988c','#e9f0de'],bank:['#8c7964','#e5d8b8'],dealer:['#567d8e','#e5e2cc'],garage:['#8a9a73','#e9d9b8']}[cmd];
 px(x-47,143,94,70,colors[1]);px(x-51,133,102,16,colors[0]);px(x-39,159,23,23,'#99c0c4');px(x+16,159,23,23,'#99c0c4');px(x-12,177,24,36,'#826e5d');px(x-50,212,100,5,'#b49f86');
 if(cmd==='vet'){px(x-4,139,8,19,'#bf5a52');px(x-9,145,18,7,'#bf5a52')}
 if(cmd==='prison')for(let j=0;j<3;j++){px(x-36+j*8,159,3,23,'#667079');px(x+18+j*8,159,3,23,'#667079')}
 }};
const originalAt=at;at=function(x,y){if(y>132&&y<215){let v=newSites.find(a=>Math.abs(x-a[1])<50);if(v)return 'site:'+v[3]}return originalAt(x,y)};
const catalog=[['清洁用品',35,'打扫额外降低脏乱'],['宠物粮',30,'优先用于喂食'],['宠物清洁包',45,'用于宠物清洁'],['家具装饰',180,'增加住宅摆设与娱乐'],['衣服',120,'换装后恢复卫生与娱乐'],['书籍',60,'阅读恢复娱乐25'],['钓鱼竿',100,'持有可扩大垂钓判定'],['虚构近战武器',250,'展示收藏，不参与真实武器操作'],['虚构枪械',650,'展示收藏，不参与真实武器操作'],['医疗包',100,'恢复游戏人物健康'],['三明治',45,'饱食+35、体力+15'],['果汁',25,'饱食+15、体力+10'],['洗漱套装',40,'卫生+45'],['咖啡',35,'体力+25'],['宠物玩具',65,'宠物心情+45'],['营养膏',80,'宠物饱食+25、健康+15，不替代诊疗'],['肥料',50,'指定作物提前一天成熟'],['洒水壶',90,'一次浇灌所有需要浇水的作物'],['鱼饵',20,'本次垂钓判定范围扩大'],['礼品盒',110,'指定居民好感+12'],['电影票',60,'娱乐+50'],['工具箱',130,'车辆状况+30'],['便携油桶',95,'车辆油量+25'],['床上用品',150,'在家使用时恢复体力和娱乐'],['便当',80,'饱食+55、体力+25'],['消毒剂',55,'当前住宅宠物房脏乱-40，宠物清洁+25'],['盆栽',95,'装饰当前住宅，娱乐+10'],['应急维修包',220,'车辆状况+60']];
function goodsPage(){custom('晴川综合百货',scene('goods',[[50,50,'inventoryLife','查看背包']],'百货店展示柜')+catalog.map((d,i)=>row('bag',d[0],d[2]+' · '+d[1]+' 金币 · 持有 '+life().goods[i],btn('goodsBuy:'+i,'购买','good'))).join('')+strip(btn('inventoryLife','我的物品'),btn('exitInterior','离开')))}
function inventoryPage(){custom('生活物品背包',catalog.map((d,i)=>row('bag',d[0]+' × '+life().goods[i],d[2],i===9?btn('useMed','使用','good',!life().goods[i]):btn('goodsSell:'+i,'出售','',!life().goods[i]))).join('')+strip(btn('site:goods','前往百货'),btn('bag','原有背包')))}
function butlerPage(){let l=life();custom('家政管家 · 阿宁',scene('home',[[14,60,l.butler?'butlerFire':'butlerHire',l.butler?'解聘':'聘用']],'管家与客厅')+dialog(l.butler?'阿宁每天清洁当前住宅并照顾宠物。':'每天90金币，自动清扫、喂养宠物，余额不足自动停止。')+row('gold','累计工资 '+coins(l.wages),'当前余额 '+coins(S.money))+strip(btn(l.butler?'butlerFire':'butlerHire',l.butler?'解聘管家':'聘用管家 · 90/日','good'),btn('npcChat:6','和管家聊天'),btn('enterHome','回家')))}
function courtVisit(){custom('晴川法院',scene('court',[[50,38,'npcChat:7','法官']],'法庭审判席')+hint('法庭处理虚构案件，平时可以参观。')+strip(btn('exitInterior','离开')))}
const chatNames=['林夏','许知晴','苏禾','周警官','顾平','路人','阿宁','法官'];
const chatLines=[['最近花店生意很好。','我喜欢镇上的清晨。','有空来店里看看。'],['我正在画海湾的风景。','生活总有新的灵感。','下次一起散步吧。'],['菜园最近长势不错。','天气会影响收成。','记得给作物浇水。'],['小镇安全需要大家。','有线索可以来警局。','遇到冲突先寻求帮助。'],['海湾的生意还不错。','今天晚霞很漂亮。','欢迎来看看我的摊位。'],['今天街上真热闹。','我准备去餐馆吃饭。','祝你经营顺利。'],['我会照顾好房间。','卫生需要每天维护。','宠物也需要陪伴。'],['案件按照游戏规则审理。','每个人都要承担选择的后果。','祝你生活愉快。']];
function npcChat(i){if(!chatNames[i]||(i===4&&S.grave))return;let n=life().chats[i];custom(chatNames[i]+' · 聊天',scene(i===7?'court':i===3?'police':'home',[[50,43,'chatNext:'+i,'继续聊天']],'NPC对话场景')+dialog(chatLines[i][n%3])+hint('累计聊天 '+n+' 次')+strip(btn('chatNext:'+i,'继续聊天','good'),btn('exitInterior','结束聊天')))}
function prisonVisit(){custom('晴川监狱 · 探访区',scene('jail',[[50,94,'exitInterior','离开']],'监狱探访区')+hint('这里可以探访，只有触发违法剧情并接受判决才会进入服刑状态。')+strip(btn('police','前往警局'),btn('exitInterior','离开')))}

page=function(which,i=0){
 if(S.crime&&which!=='custody')return custody();
 if(which==='custody')return custody();
 if(which==='room')return room(i);if(which==='prison')return prisonVisit();if(which==='court')return courtVisit();if(which==='goods')return goodsPage();
 if(which==='dine')return dining();
 if(['pets','adopt','vet'].includes(which))return petPage(which);
 oldPage(which,i);
 if(which==='fish'||which==='reel')add(scene('fish',which==='fish'?[[62,75,'cast','抛竿']]:[[62,75,'catch','收竿']],'河边垂钓'));
 if(which==='home')add(strip(btn('enterHome','进入我的家','good'))+scene('home',[[21,47,'enterHome','进入客厅']],'住宅内景'));
 if(which==='house'){residenceView=i+1;add(scene('home',[[50,46,'enterHouse:'+i,'进入室内']],'房屋内景')+strip(btn('enterHouse:'+i,'进入这栋房子','good')))}
 if(which==='police')add(scene('police',[[50,46,'case','案卷'],[18,62,'service','巡逻'],[79,62,'room:8','档案室']],'警局办公室')+nav([7,8,9]));
 if(which==='case'||which==='inspect')add(scene('case',[[18,40,which==='inspect'?'readClue:'+i:'case','档案柜']],'案件调查室'));
 if(which==='store'&&S.lots[i]){let k=['office','dine','karaoke','rental'][S.lots[i]-1];add(scene(k,[[50,46,S.lots[i]===2?'dine':'store:'+i,'进入营业区']],'产业内部')+nav([[14],[5,6],[15],[16]][S.lots[i]-1]))}
 const more={market:[10],hall:[11],mill:[12],ranch:[13],lake:[5],work:[5,14,15,16],estate:[0,19],heart:[4,18],book:[4,5,17,18],travel:[5,7,17,18]};
 if(more[which])add(nav(more[which]),false);
 if(['market','hall','mill','ranch'].includes(which)){let k={market:10,hall:11,mill:12,ranch:13}[which];add(scene(rooms[k][1],[[50,46,'room:'+k,'进入室内']],'营业场所'))}
 if(which==='bag')add(strip(btn('inventoryLife','生活物品背包'),btn('site:goods','综合百货')),false);if(which==='person'||which==='police'||which==='traveler'||which==='thief'){let k=which==='person'?i:which==='police'?3:which==='traveler'?4:5;if(k!==4||!S.grave)add(strip(btn('npcChat:'+k,'自由聊天')),false)}if(which==='traveler'&&!S.grave)add(strip(btn('conflict','冲突剧情（虚构）')),false);if(which==='travel')add(strip(btn('enterHome','回家'),btn('site:adopt','宠物商店'),btn('site:vet','宠物医院'),btn('site:dine','餐厅'),btn('police','警局'),btn('site:prison','监狱')),false);if(which==='person'||which==='traveler'||which==='thief'||which==='police'){let n=which==='person'?i:which==='police'?3:which==='traveler'?4:5; if(which!=='traveler'||!S.grave){let wealth=[780,1250,960,1800,540,90][n]+Math.max(0,S.day-1)*[46,62,53,75,38,4][n];add(row('gold','人物持有金币 '+coins(Math.max(0,wealth-life().npcSpent[n])),'居民个人模拟钱包 · 随游戏日期增长'),false)}}
 setWorld();
};
dispatch=function(cmd){
 let [op,st]=cmd.split(':'),i=Number(st||0),l=life(),p=l.pet;
 if(S.crime&&!['policeHearing','courtHearing','enterJail','jailTask','jailSafe','serve','export'].includes(op))return custody();
 if(op==='policeHearing'){if(S.crime&&l.arrest===4){l.arrest=1;hero.x=1730;cam=1730;save()}return custody()}
 if(op==='courtHearing'){if(S.crime&&l.arrest===1){l.arrest=3;hero.x=1860;cam=1860;save()}return custody()}
 if(op==='jailSafe'){if(S.crime&&l.incidentOpen){l.incidentOpen=false;l.health=Math.min(100,l.health+6);save()}return custody()}
 if(op==='enterJail'){if(!S.crime||l.arrest!==3)return custody();l.arrest=2;hero.x=2600;hero.y=268;cam=2600;save();return custody()}
 if(op==='jailTask'){if(!S.crime||![0,2].includes(l.arrest)||l.incidentOpen||l.jail>=(S.crime===2?5:1))return custody();if(i!==l.jailTask)return toast('请按今日作息顺序完成');if(i===1&&l.incidentDay!==l.jail){l.incidentDay=l.jail;l.incidentOpen=true;l.health=Math.max(0,l.health-12);save();return custody()}l.jailTask++;if(l.jailTask===3){l.jailTask=0;l.jail++}save();return custody()}
 if(op==='serve'){if(!S.crime||l.jail<(S.crime===2?5:1))return custody();l.jail=0;l.jailTask=0;l.arrest=0;l.incidentDay=-1;l.incidentOpen=false;l.crimeTarget=0;let result=oldDispatch(cmd);save();return result}
 if(op==='crime'){if(action(32,i)){l.crimeTarget=0;l.arrest=4;l.jail=0;l.jailTask=0;l.incidentDay=-1;l.incidentOpen=false;hero.x=2090;hero.y=268;cam=2090;save();return custody()}return}
 if(op==='butler')return butlerPage();
 if(op==='butlerHire'){if(!l.butler&&S.money>=90){l.butler=true;save();toast('已聘用管家，次日结算工资')}else if(!l.butler)toast('金币不足');return butlerPage()}
 if(op==='butlerFire'){l.butler=false;save();return butlerPage()}
 if(op==='cleanRoom'){if(previewHome||residenceView!==S.residence||!domesticIds.includes(i))return;if(!dirtyLevel(i))return toast('房间已经很干净');if(spend(0,30,5)){let bonus=l.goods[0]>0?35:0;if(bonus)l.goods[0]--;l.dirty[dirtyIndex(i)]=Math.max(0,dirtyLevel(i)-55-bonus);save();hud();return room(i)}return}
 if(op==='inventoryLife')return inventoryPage();
 if(op==='goodsBuy'){if(!catalog[i]||l.goods[i]>=999)return;if(spend(catalog[i][1],5)){l.goods[i]++;save();hud();toast('已购买 '+catalog[i][0]);goodsPage()}return}
 if(op==='goodsSell'){if(!catalog[i]||!l.goods[i])return;if(spend(0,5)){l.goods[i]--;set('money',S.money+Math.floor(catalog[i][1]/2));save();hud();return inventoryPage()}return}
 if(op==='useMed'){if(l.goods[9]&&l.health<100&&spend(0,5)){l.goods[9]--;l.health=Math.min(100,l.health+40);save();hud()}return inventoryPage()}
 if(op==='npcChat'||op==='chatNext'){if(!chatNames[i]||(i===4&&S.grave))return;if(op==='chatNext'&&spend(0,5)){l.chats[i]=Math.min(1000000,l.chats[i]+1);save();hud()}return npcChat(i)}
 if(op==='washPet'){if(!p)return petPage('adopt');if(spend(l.goods[2]?0:35,20)){if(l.goods[2])l.goods[2]--;p.clean=Math.min(100,p.clean+55);save();hud();return petPage('pets')}return}
 if(op==='enterHome'||op==='home')return enterHome();
 if(op==='homeManage')return page('home');
 if(op==='enterHouse')return enterHouse(i);
 if(op==='house'&&S.residence===i+1)return enterHouse(i);
 if(op==='goto'&&i===homeX())return enterHome();
 if(op==='exitInterior'){previewHome=false;return closeMenu()}
 if(op==='viewOnly')return toast('当前是参观模式，请先购买并入住');
 if(op==='site'){const site=newSites.find(v=>v[3]===st);if(site)return enterSite(site[1],st);return}
 if(op==='police')return enterSite(1730,'police');
 if(op==='traveler')return enterSite(2090,'traveler');
 if(op==='move'){let before=S.residence;oldDispatch(cmd);if(S.residence!==before)return enterHome();return}
 if(op==='sleep'){const before=S.day;oldDispatch(cmd);if(!S.crime&&S.day>before){residenceView=S.residence;previewHome=false;return room(1)}return}
 if(op==='room')return room(i);
 if(['dine','pets','adopt','vet'].includes(op))return page(op);
 if(op==='roomUse'){if(spend(0,20)){if(i===3||i===21)l.hygiene=Math.min(100,l.hygiene+45);if(i===0||i===19||i===20)l.fun=Math.min(100,l.fun+18);if(i===2)l.hunger=Math.min(100,l.hunger+12);set('energy',Math.min(C.maximum(),S.energy+8));save();hud();toast('活动完成 · 体力 +8');room(i)}return}
 if(op==='meal'){let d=dishes[i];if(d&&spend(d[1],30)){l.choices[0]=1;l.hunger=Math.min(100,l.hunger+Math.floor(d[2]*.8));l.fun=Math.min(100,l.fun+8);set('energy',Math.min(C.maximum(),S.energy+d[2]));save();hud();toast('用餐完成 · '+d[0]);dining()}return}
 if(op==='adoptPet'){if(p||![0,1].includes(i))return;if(spend(i?450:300,20)){l.pet={type:i?'狗':'猫',food:80,health:100,mood:80,sick:false,clean:90,ill:0};l.lastDay=S.day;save();hud();petPage('pets')}return}
 if(op==='feedPet'||op==='playPet'||op==='healPet'){if(!p)return petPage('adopt');if(op==='healPet'&&!p.sick)return petPage('vet');if(op==='feedPet'&&p.food===100)return toast('宠物已经吃饱了');if(op==='playPet'&&p.mood===100)return toast('宠物现在很开心');if(!spend(op==='feedPet'?(l.goods[1]?0:25):op==='healPet'?160:0,op==='healPet'?45:15))return;
  if(op==='feedPet'){if(l.goods[1])l.goods[1]--;p.food=Math.min(100,p.food+35)}if(op==='playPet')p.mood=Math.min(100,p.mood+25);if(op==='healPet'){p.sick=false;p.health=100;p.ill=0}save();hud();toast(op==='healPet'?'治疗完成':op==='feedPet'?'喂食完成':'陪玩完成');return petPage(op==='healPet'?'vet':'pets')}
 if((op==='talk'||op==='give')&&i>=0&&i<3){let before=S.hearts[i],result=oldDispatch(cmd);if(S.hearts[i]>before){l.npcSpent[i]=Math.max(0,l.npcSpent[i]-5);save()}return result}
 return oldDispatch(cmd)
};

 // V8.4: connected life, hospitality, authored dialogue and multi-stage quests.
 const priorPage=page,priorDispatch=dispatch,priorAt=at,priorRender=render;
 const isDead=i=>i>=0&&i<3&&!!(life().deadMask&(1<<i));
 const stages=[
 {name:'海湾美食节',reward:1250,steps:[
 ['向林夏打听美食节','与林夏交流后筹备节日。',()=>life().chats[0]>0,'npcChat:0'],
 ['筹集蔬菜与河鱼','提交番茄2份、河鱼2条。',()=>S.items[3]>=2&&S.items[9]>=2,'farm'],
 ['试吃菜单','在餐厅用餐，饱食度至少75。',()=>life().hunger>=75&&life().choices[0]===1,'site:dine'],
 ['筹备住宿','入住酒店或拥有酒店。',()=>life().hotelUntil>S.day||life().hotelOwned,'site:hotel']]},
 {name:'温暖的小家',reward:950,steps:[
 ['领养宠物','在宠物商店领养一只猫或狗。',()=>!!life().pet,'site:adopt'],
 ['准备生活物资','购买宠物粮和清洁包各一份。',()=>life().goods[1]>=1&&life().goods[2]>=1,'site:goods'],
 ['健康与整洁','宠物健康至少80且清洁至少70。',()=>!!life().pet&&life().pet.health>=80&&life().pet.clean>=70&&!life().pet.sick,'pets'],
 ['安排家政','聘请管家或将当前住宅每个房间打扫至20以下。',()=>life().butler||life().dirty.slice(S.residence*9,S.residence*9+9).every(n=>n<=20),'butler']]},
 {name:'酒店经营挑战',reward:2400,steps:[
 ['储备启动资金','钱包或银行合计达到4500。',()=>S.money+life().bank>=4500,'site:bank'],
 ['购置白帆酒店','成为酒店业主。',()=>life().hotelOwned,'site:hotel'],
 ['储备客房物资','酒店库存至少6份。',()=>life().hotelStock>=6,'site:hotel'],
 ['获得营业收入','酒店累计净收入至少600。',()=>life().hotelIncome>=600,'site:hotel']]},
 {name:'社区守护者',reward:1800,steps:[
 ['协助警局','完成一次社区巡逻。',()=>S.service>0,'police'],
 ['调查失窃','至少追回一次失物。',()=>S.recovered>0,'police'],
 ['解开雾夜来信','收集证据并结案。',()=>!!S.solved,'case'],
 ['重建社区信任','声望达到65。',()=>S.trust>=65,'police']]}
 ];
 function questsLife(){
  custom('小镇委托 · 多阶段任务',hint('四条委托线，每条有四个阶段，按顺序完成并领取奖励。任务进度随存档保留。')+stages.map((q,i)=>{let n=life().journey[i];return '<h3>'+q.name+' · '+Math.min(n,4)+'/4</h3>'+ (n===5?hint('已领取 '+q.reward+' 金币'):n===4?strip(btn('questStep:'+i,'领取 '+q.reward+' 金币','good')):hint(q.steps[n][0]+'：'+q.steps[n][1])+strip(btn(q.steps[n][3],'前往'),btn('questStep:'+i,'提交阶段','good',!q.steps[n][2]()))) }).join('')+strip(btn('book','原有手账'),btn('close','返回')));
 }
 function questStep(i){let q=stages[i],l=life();if(!q)return;let n=l.journey[i];if(n===5)return questsLife();if(n===4){if(!spend(0,0))return;set('money',S.money+q.reward);set('earnings',S.earnings+q.reward);l.journey[i]=5;toast('委托完成 +'+q.reward+' 金币')}else{if(!q.steps[n][2]())return toast('尚未满足条件');if(i===0&&n===1){S.items[3]-=2;S.items[9]-=2}if(i===1&&n===1){l.goods[1]--;l.goods[2]--}l.journey[i]++;toast('任务阶段完成')}save();hud();return questsLife()}
 const hotelPrices=[120,240,420],hotelNames=['标准间','海景房','套房'];
 function hotelPage(){
 let l=life(),active=l.hotelUntil>S.day;
 custom('白帆酒店 · 前台',scene('hotel',[[20,35,'hotelLobby','前台'],[85,25,active?'hotelRoom':'hotelLobby','客房入口']],'酒店大堂与前台')+(active?hint('已入住 '+hotelNames[l.hotelType]+'，有效至第'+l.hotelUntil+'天。')+strip(btn('hotelRoom','进入客房','good'),btn('hotelCheckout','退房')):hotelNames.map((n,i)=>row('home00',n,hotelPrices[i]+' 金币 / 晚',btn('hotelBook:'+i,'办理入住','good'))).join(''))+ '<h3>酒店经营</h3>'+ (l.hotelOwned?row('gold','酒店累计净收入 '+coins(l.hotelIncome),'客房物资 '+l.hotelStock+'/30 · '+(l.hotelStaff?'已雇用员工':'自行管理')+' · 休息不产生营业收入')+strip(btn('hotelSupply','采购3份 · 150'),btn('hotelStaff',l.hotelStaff?'解聘员工':'雇员 · 60/日'),btn('hotelWork','接待客人 · 收入120')):strip(btn('hotelBuy','购买酒店 · 4500','good')))+strip(btn('site:dine','酒店餐饮'),btn('questsLife','经营委托')));
 }
 function hotelRoom(){let l=life();if(l.hotelUntil<=S.day)return hotelPage();custom('白帆酒店 · '+hotelNames[l.hotelType],scene('hotelroom',[[18,48,'hotelSleep','床铺'],[82,41,'hotelWash','浴室'],[50,94,'hotelLobby','大堂']],'酒店独立客房')+strip(btn('hotelSleep','住宿过夜','good'),btn('hotelWash','洗澡'),btn('hotelLobby','回大堂'),btn('site:dine','用餐')))}
 function dailyLife(){let l=life();custom('生活状态',row('heart','健康 '+l.health+'/100','饱食 '+l.hunger+'/100 · 卫生 '+l.hygiene+'/100 · 娱乐 '+l.fun+'/100')+hint('每日消耗生活状态，长期缺乏食物或清洁会损失健康。')+strip(btn('site:dine','吃饭'),btn('enterHome','回家'),btn('site:clinic','看病'),btn('lifeLeisure','散步娱乐'),btn('site:hotel','酒店'),btn('site:bank','银行'),btn('inventoryLife','物品背包'),btn('questsLife','任务')))}
 function clinic(){custom('社区诊所',scene('clinic',[[50,50,'clinicTreat','医生']],'诊所诊疗室')+hint('健康 '+life().health+'/100')+strip(btn('clinicTreat','诊疗 · 180','good',life().health===100),btn('exitInterior','离开')))}
 function bankPage(){let l=life();custom('晴川银行',scene('bank',[[50,45,'bankLobby','银行柜台']],'银行柜台与保险库')+row('gold','银行存款 '+coins(l.bank),'随身金币 '+coins(S.money))+strip(btn('bankIn:100','存100'),btn('bankIn:1000','存1000'),btn('bankOut:100','取100'),btn('bankOut:1000','取1000'))+hint('本地游戏账户，无真实资金交易。'))}
 const topics=['生活近况','工作与经营','小镇传闻'];
 const answers=[
 ['花店今天有好多客人。','美食节需要菜园新鲜食材，你可以帮忙。','海湾最近开了一家酒店。'],
 ['我今天想在河边画画。','画展也需要酒店接待外地访客。','听说磨坊有旧档案。'],
 ['别忘了给蔬菜浇水。','经营餐厅可以用自己种的菜。','草原最近很热闹。'],
 ['希望大家平安。','社区巡逻可以增加声望。','雾夜来信还有线索待调查。'],
 ['我今天在海湾散步。','旅商每天都要算账。','酒店的海景房很受欢迎。'],
 ['我喜欢镇上的餐厅。','百货可以买生活用品。','宠物医院就在镇上。'],
 ['我正在照顾房间。','家政工资每天结算。','宠物需要干净的生活环境。'],
 ['法庭按虚构游戏规则判决。','案件记录不能轻易撤销。','请遵守小镇秩序。']
 ];
 function dialoguePage(i,answer=-1){if(!chatNames[i]||isDead(i)||(i===4&&S.grave))return;let l=life();let face=i<3?'p'+(i+1)+'0':i===3?'p60':i===4?'p80':'p50';custom(chatNames[i]+' · 对话',scene(i===7?'court':i===3?'police':'home',[],'对话地点')+row(face,chatNames[i],'累计对话 '+l.chats[i]+' 次')+dialog(answer<0?'你好！今天想聊些什么？':answers[i][answer])+strip(...topics.map((t,j)=>btn('chatChoice:'+i+':'+j,t,'good')))+strip(btn('close','结束对话'),i===0?btn('questsLife','美食节委托'):''))}
 function crimeChoice(i){if(i<0||i>2||isDead(i)||S.spouse===i+1)return toast('该人物当前不可进入此剧情');custom('虚构冲突剧情 · '+people[i],scene('home',[],'非血腥剧情场景')+dialog('这是不可逆的虚构剧情选择：角色死亡后不再出现在小镇，警方会介入，法庭判刑。')+strip(btn('close','离开','good'),btn('storyDeath:'+i,'确认致死剧情')))}
 function storyDeath(i){if(i<0||i>2||isDead(i)||S.spouse===i+1||S.crime)return;let l=life();l.deadMask|=1<<i;l.crimeTarget=i+1;l.arrest=4;l.jail=0;l.jailTask=0;l.incidentDay=-1;l.incidentOpen=false;set('crime',2);set('trust',Math.max(0,S.trust-60));save();hud();return custody()}
 // Hide deceased characters, and prevent their original interaction routes.
 at=function(x,y){let cmd=priorAt(x,y);return cmd.startsWith('person:')&&isDead(Number(cmd.split(':')[1]))?'':cmd};
 const previousStand=stand;stand=function(x,y,id,moving,back){if(id>=1&&id<=3&&isDead(id-1))return;return previousStand(x,y,id,moving,back)};
 const prevLabels=labels;labels=function(){prevLabels();for(let t of tags){let d=t.el.dataset.do;if(d?.startsWith('person:')&&isDead(Number(d.split(':')[1]))){t.el.remove()}}tags=tags.filter(t=>t.el.isConnected)};
 page=function(which,i=0){if(S.crime)return custody();if(which==='hotel')return hotelPage();if(which==='clinic')return clinic();if(which==='bank')return bankPage();if(which==='person'&&isDead(i))return toast('这位居民已经离世');priorPage(which,i);if((which==='store'&&S.lots[i]===4)||(which==='house'&&S.property[i]&&S.residence!==i+1)){let slot=which==='store'?i:4+i,left=Math.max(0,7-S.day+life().rentDates[slot]);add(row('gold','主动收租 · 每7天一次',left?'距离下次收租 '+left+' 天':'租金已到期 · 巡检耗时60分钟、8体力',btn('collectRent:'+slot,left?'未到期':'巡检并收租','good',!!left)),false)}if(which==='heart'){for(let b of $('#body').querySelectorAll('[data-do^="person:"]'))if(isDead(Number(b.dataset.do.split(':')[1]))){b.disabled=true;b.textContent='已离世'}}if(which==='person'&&!isDead(i)&&S.spouse!==i+1)add(strip(btn('storyConflict:'+i,'虚构冲突剧情')),false);if(which==='book')add(strip(btn('questsLife','多阶段委托','good')),false);if(which==='travel')add(strip(btn('site:hotel','酒店'),btn('site:clinic','诊所'),btn('site:bank','银行'),btn('questsLife','委托')),false)};
 dispatch=function(cmd){
 let [op,a,b]=cmd.split(':'),i=Number(a||0),j=Number(b||0),l=life();
 if(S.crime)return priorDispatch(cmd);
 if(['person','talk','give','gift','date','propose','npcChat','chatNext','chatChoice'].includes(op)&&isDead(i))return toast('这位居民已经离世');
 if(op==='collectRent'){
 if(!Number.isInteger(i)||i<0||i>=7)return;
 const eligible=i<4?S.lots[i]===4:!!S.property[i-4]&&S.residence!==i-3;
 if(!eligible)return toast('没有可出租的房屋');
 if(S.day-l.rentDates[i]<7)return toast('距离下次收租还有 '+(7-S.day+l.rentDates[i])+' 天');
 const amount=7*(i<4?C.income(i):C.houseRent(i-4));
 if(spend(0,60,8)){l.rentDates[i]=S.day;set('money',S.money+amount);set('earnings',S.earnings+amount);save();hud();toast('完成租务巡检并收租 +'+amount+' 金币');return page(i<4?'store':'house',i<4?i:i-4)}return;
 }
 if(op==='questsLife')return questsLife();
 if(op==='questStep')return questStep(i);
 if(op==='dailyLife')return dailyLife();
 if(op==='hotelLobby')return hotelPage();
 if(op==='hotelRoom')return hotelRoom();
 if(op==='hotelBook'){if(!hotelPrices[i]||l.hotelUntil>S.day)return hotelPage();if(spend(hotelPrices[i],15)){l.hotelType=i;l.hotelUntil=S.day+1;save();hud();return hotelRoom()}return}
 if(op==='hotelCheckout'){l.hotelUntil=0;save();return hotelPage()}
 if(op==='hotelWash'){if(l.hotelUntil>S.day&&spend(0,20)){l.hygiene=Math.min(100,l.hygiene+65);save();hud();return hotelRoom()}return}
 if(op==='hotelSleep'){if(l.hotelUntil<=S.day)return hotelPage();if(action(0)){l.hotelUntil=0;set('energy',C.maximum());l.fun=Math.min(100,l.fun+15);hero.x=-1010;cam=-1010;save();hud();return hotelPage()}return}
 if(op==='hotelBuy'){if(!l.hotelOwned&&spend(4500,30)){l.hotelOwned=true;l.hotelStock=3;save();hud()}return hotelPage()}
 if(op==='hotelSupply'){if(l.hotelOwned&&l.hotelStock<=27&&spend(150,15)){l.hotelStock+=3;l.hotelIncome=Math.max(0,l.hotelIncome-150);save();hud()}return hotelPage()}
 if(op==='hotelStaff'){if(l.hotelOwned){l.hotelStaff=!l.hotelStaff;save()}return hotelPage()}
 if(op==='hotelWork'){if(l.hotelOwned&&l.hotelStock>0&&spend(0,60,10)){l.hotelStock--;set('money',S.money+120);set('earnings',S.earnings+120);l.hotelIncome+=120;save();hud()}return hotelPage()}
 if(op==='clinicTreat'){if(l.health<100&&spend(180,45)){l.health=100;save();hud()}return clinic()}
 if(op==='bankLobby')return bankPage();
 if(op==='bankIn'||op==='bankOut'){if(![100,1000].includes(i))return;if(op==='bankIn'&&l.bank+i<=1000000000&&spend(i,5)){l.bank+=i;save();hud()}else if(op==='bankOut'&&l.bank>=i&&spend(0,5)){l.bank-=i;set('money',S.money+i);save();hud()}return bankPage()}
 if(op==='lifeLeisure'){if(spend(0,30)){l.fun=Math.min(100,l.fun+30);save();hud()}return dailyLife()}
 if(op==='npcChat'||op==='chatNext')return dialoguePage(i);
 if(op==='chatChoice'){if(!answers[i]||j<0||j>2||(i===4&&S.grave))return;if(spend(0,5)){l.chats[i]=Math.min(1000000,l.chats[i]+1);l.choices[i]=j;l.fun=Math.min(100,l.fun+3);save();hud();return dialoguePage(i,j)}return}
 if(op==='storyConflict')return crimeChoice(i);
 if(op==='storyDeath')return storyDeath(i);
 return priorDispatch(cmd)
 };


 // V8.6: functional items and vehicle ownership. No idle income is introduced.
 const carModels=[
 {name:'二手代步车',price:2800,speed:1.5,burn:1.25,wear:1.3,color:'#9baba0'},
 {name:'家用轿车',price:6800,speed:2,burn:1,wear:1,color:'#7198b1'},
 {name:'越野SUV',price:12800,speed:2.3,burn:1.4,wear:.7,color:'#788c68'},
 {name:'豪华跑车',price:26000,speed:3,burn:1.6,wear:1.1,color:'#ba6e58'}
 ];
 const driveStops=[['我的家',()=>homeX()],['酒店',()=>-1010],['草原月牙湖',()=>-590],['镇公所',()=>720],['百货商店',()=>395],['餐厅',()=>1140],['宠物医院',()=>1460],['警局',()=>1730],['白帆湾',()=>2185],['加油维修站',()=>2330],['车行',()=>-720]];
 const v86Page=page,v86Dispatch=dispatch,v86Render=render;
 const carInfo=()=>carModels[life().car-1];
 const carQuote=(m,from,to)=>{const d=Math.max(100,Math.abs(to-from));return {distance:d,minutes:Math.max(5,Math.ceil(d/(75*m.speed))),fuel:Math.max(1,Math.ceil(d*m.burn/170)),wear:Math.max(1,Math.ceil(d*m.wear/700))}};
 function carArt(x,y,color,scale=1){return '<g transform="translate('+x+' '+y+') scale('+scale+')">'+rect(-105,-42,210,48,color,12)+'<path d="M-72 -42L-42 -77H38L76 -42Z" fill="'+color+'" stroke="#594f48" stroke-width="3"/>'+rect(-39,-70,35,25,'#bdd8df',3)+rect(3,-70,34,25,'#bdd8df',3)+rect(-104,-30,20,12,'#f7e4a5',3)+rect(85,-30,18,12,'#b94e49',3)+ellipse(-65,7,20,20,'#363d42')+ellipse(65,7,20,20,'#363d42')+ellipse(-65,7,9,9,'#b1b8ba')+ellipse(65,7,9,9,'#b1b8ba')+'</g>'}
 function carScene(kind,m){let color=m?.color||'#7198b1',road=kind==='drive';
 let z=rect(0,0,640,360,road?'#b8d9e2':'#e6d4b4')+rect(0,200,640,160,road?'#697779':'#b5a58f');
 if(road){z+='<path d="M0 190L80 110 170 185 280 90 410 180 550 102 640 180V202H0Z" fill="#86aa86"/>';for(let n=0;n<6;n++)z+=rect(n*126-15,285,68,6,'#f4e3aa',2)}
 else{z+=windowArt(70,36)+windowArt(460,36)+rect(190,38,260,45,'#82715b',4)+labelArt(320,65,kind==='dealer'?'晴川汽车销售中心':'车辆维护中心')+rect(40,228,560,6,'#f1e8cf')}
 z+=carArt(320,248,color,1.3);return '<div class="life-scene"><svg viewBox="0 0 640 360" role="img" aria-label="汽车场景">'+z+'</svg></div>';
 }
 function dealer(){let l=life();custom('晴川车行',carScene('dealer',carInfo())+hint('购买一辆车后可跨区驾驶、接运输委托。每辆车初始油量80、车况100。现有车辆需先出售。')+carModels.map((m,i)=>row('gold',m.name,coins(m.price)+' 金币 · 速度 '+m.speed+' · '+(m.burn<=1?'节油':m.burn>=1.4?'耗油较高':'普通油耗'),btn('buyCar:'+(i+1),l.car===i+1?'已拥有':l.car?'先出售旧车':S.money<m.price?'金币不足':'购买','good',!!l.car||S.money<m.price))).join('')+strip(btn('myCar','我的车辆'),btn('site:garage','加油维修')))}
 function garage(){let l=life(),m=carInfo();custom('加油维修站',carScene('garage',m)+(m?row('gold',m.name,'油量 '+l.fuel+'/100 · 车况 '+l.carCondition+'/100')+strip(btn('refuel:25','加油25 · 75','good',l.fuel===100),btn('refuel:100','加满 · '+((100-l.fuel)*3), '',l.fuel===100),btn('repairCar','维修 · '+((100-l.carCondition)*4),'good',l.carCondition===100)):hint('你还没有车辆。'))+strip(btn('myCar','我的车辆'),btn('site:dealer','车行')))}
 function carPage(){let l=life(),m=carInfo();if(!m)return dealer();custom('我的车辆 · '+m.name,carScene('garage',m)+row('gold','油量 '+l.fuel+'/100','车况 '+l.carCondition+'/100 · 累计出行 '+l.driveCount+' 次 · 行驶 '+l.mileage+' 游戏距离单位')+hint('点击目的地查看预计时间、油耗与车况损耗。车辆在上次停车地点，步行取车需耗时。')+driveStops.map(([n,x],i)=>{let q=carQuote(m,l.carX,x());return row(null,n,q.minutes+' 分钟 · 油耗 '+q.fuel+' · 车况 -'+q.wear,btn('driveConfirm:'+i,'前往','good'))}).join('')+strip(btn('carDelivery','运输委托'),btn('site:garage','加油维修'),btn('sellCarConfirm','出售车辆')))}
 function driveConfirm(i){let m=carInfo(),l=life(),d=driveStops[i];if(!m||!d)return;let q=carQuote(m,l.carX,d[1]()),walk=Math.ceil(Math.abs(hero.x-l.carX)/120);custom('驾驶前往 '+d[0],carScene('drive',m)+hint('取车步行 '+walk+' 分钟 · 驾驶 '+q.minutes+' 分钟 · 油量 -'+q.fuel+' · 车况 -'+q.wear)+strip(btn('driveGo:'+i,'确认出发','good'),btn('myCar','返回')))}
 function arrive(i){let m=carInfo(),l=life(),d=driveStops[i];if(!m||!d)return;let dest=d[1](),q=carQuote(m,l.carX,dest),walk=Math.ceil(Math.abs(hero.x-l.carX)/120);if(l.fuel<q.fuel)return toast('油量不足，请先加油');if(l.carCondition<q.wear+10)return toast('车况过低，请先维修');if(!spend(0,q.minutes+walk))return;l.fuel-=q.fuel;l.carCondition-=q.wear;l.carX=dest;l.driveCount=Math.min(1000000,l.driveCount+1);l.mileage=Math.min(1000000000,l.mileage+q.distance);go(dest);save();hud();custom('已抵达 · '+d[0],carScene('drive',m)+hint('车辆已停放于目的地，油量 '+l.fuel+'，车况 '+l.carCondition+'。')+strip(btn('close','下车探索','good'),btn('myCar','继续驾驶')))}
 function deliveryCar(){let l=life();custom('运输委托 · 城镇配送',carScene('drive',carInfo())+hint('每天一次：将2份番茄从菜园送往酒店。奖励320金币，消耗车辆油量、车况和游戏时间。')+strip(btn('carDeliveryRun','接受并配送','good',!l.car||l.deliveryDay===S.day||S.items[3]<2),btn('farm','准备番茄'),btn('myCar','返回')))}
 const itemTargets={0:'enterHome',1:'pets',2:'pets',9:'inventoryLife',16:'farm',17:'farm',18:'fish'};
 const usable=new Set([3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27]);
 let shopFilter=0;
 const shopGroups=[['全部',null],['食物',[10,11,13,24]],['生活',[0,3,4,5,9,12,20,23,26]],['宠物',[1,2,14,15,25]],['农业',[6,16,17,18]],['社交收藏',[7,8,19]],['汽车',[21,22,27]]];
 const goodsIcon=i=>[10,11,13,24].includes(i)?'bread':[1,2,14,15,25].includes(i)?'heart':[6,18].includes(i)?'fish':[16,17].includes(i)?'farm':i===19?'gift':[21,22,27].includes(i)?'work':'bag';
 function shopTabs(){return '<div class="shopTabs">'+shopGroups.map(([name],i)=>button('shopFilter:'+i,name,'shopChip'+(shopFilter===i?' selected':''))).join('')+'</div>'}
 function itemsShop(){let l=life(),chosen=shopGroups[shopFilter]?.[1];custom('综合百货 · 生活道具',scene('goods',[],'商品货架')+'<div class="shopLead"><b>生活用品商店</b><small>金币 '+coins(S.money)+' · '+catalog.length+'种商品</small></div>'+shopTabs()+catalog.map((d,i)=>chosen&&!chosen.includes(i)?'':row(goodsIcon(i),d[0],d[2]+' · 持有 '+l.goods[i],btn('goodsBuy:'+i,d[1]+' 金币购买','good',S.money<d[1]||l.goods[i]>=999))).join('')+strip(btn('inventoryLife','我的道具'),btn('close','离开')))}
 function itemsBag(){let l=life();const owned=catalog.map((d,i)=>!l.goods[i]?'':row(goodsIcon(i),d[0]+' × '+l.goods[i],d[2],(usable.has(i)?btn('itemUse:'+i,'使用','good'):btn(itemTargets[i]||'dailyLife','前往使用','good'))+btn('goodsSell:'+i,'出售'))).join('');custom('道具背包','<div class="shopLead"><b>我的物品</b><small>'+l.goods.reduce((a,b)=>a+b,0)+'件道具</small></div>'+ (owned||hint('背包里暂时没有生活道具。可以去综合百货购买，也可查看原有农产品与种子。'))+strip(btn('site:goods','购买道具','good'),btn('bag','农产品与种子')) )}
 function itemUse(i,k=-1){let l=life(),p=l.pet;if(!catalog[i]||!l.goods[i])return toast('没有该道具');
 if(i===16&&k<0)return custom('选择施肥地块',Array.from(S.plots,(v,n)=>row('seed','地块 '+(n+1),v>=10?'生长中':'无需施肥',btn('itemUse:16:'+n,'施肥','good',v<10))).join(''));
 if(i===19&&k<0)return custom('选择礼物对象',people.map((n,j)=>row('gift',n,'好感 '+S.hearts[j]+'/100',btn('itemUse:19:'+j,'送礼','good',isDead(j)||S.gifted[j]===S.day))).join(''));
 if([14,15,25].includes(i)&&!p)return toast('请先领养宠物');
 if([21,22,27].includes(i)&&!l.car)return toast('请先购车');
 if(i===16&&(!Number.isInteger(k)||k<0||k>=6||S.plots[k]<10))return toast('选择正在生长的作物');
 if(i===17&&!Array.from(S.plots).some((v,j)=>v>=10&&!S.water[j]))return toast('没有需要浇水的作物');
 if(i===19&&(!Number.isInteger(k)||k<0||k>=3||isDead(k)||S.gifted[k]===S.day))return toast('该居民今日无法收礼');
 if([3,26].includes(i)&&l.decor[S.residence]>=5)return toast('住宅装饰已满');
 if(i===18||i===6){return page('fish')}
 if(i===9&&l.health===100)return toast('健康已满');
 if(!spend(0,10))return;const boost=(key,n)=>l[key]=Math.min(100,l[key]+n);const stamina=n=>set('energy',Math.min(C.maximum(),S.energy+n));
 switch(i){
 case 3:case 26:l.decor[S.residence]++;boost('fun',10);break;
 case 4:l.outfit=true;boost('hygiene',20);boost('fun',10);break;
 case 5:boost('fun',25);break;
 case 6:l.goods[i]--;l.goods[i]++;save();return page('fish');
 case 7:case 8:boost('fun',10);break; // nonfunctional fictional display collectibles
 case 9:boost('health',40);break;
 case 10:boost('hunger',35);stamina(15);break;
 case 11:boost('hunger',15);stamina(10);break;
 case 12:boost('hygiene',45);break;
 case 13:stamina(25);break;
 case 14:p.mood=Math.min(100,p.mood+45);break;
 case 15:p.food=Math.min(100,p.food+25);p.health=Math.min(100,p.health+15);break;
 case 16:S.plots[k]-=10;break;
 case 17:for(let n=0;n<6;n++)if(S.plots[n]>=10)S.water[n]=1;break;
 case 19:S.hearts[k]=Math.min(100,S.hearts[k]+12);S.gifted[k]=S.day;break;
 case 20:boost('fun',50);break;
 case 21:l.carCondition=Math.min(100,l.carCondition+30);break;
 case 22:l.fuel=Math.min(100,l.fuel+25);break;
 case 23:stamina(35);boost('fun',15);break;
 case 24:boost('hunger',55);stamina(25);break;
 case 25:l.dirty[S.residence*9+4]=Math.max(0,l.dirty[S.residence*9+4]-40);p.clean=Math.min(100,p.clean+25);break;
 case 27:l.carCondition=Math.min(100,l.carCondition+60);break;
 default:return
 }
 // Durable clothing, tools, fishing rods and display collectibles remain owned.
 if(![17].includes(i))l.goods[i]--;
 save();hud();toast('已使用 '+catalog[i][0]);return itemsBag()
 }
 page=function(which,i=0){if(S.crime)return v86Page(which,i);if(which==='dealer')return dealer();if(which==='garage')return garage();if(which==='goods')return itemsShop();v86Page(which,i);if(which==='travel')add(strip(btn('myCar','驾车出行'),btn('site:dealer','车行'),btn('site:garage','加油维修')),false);if(which==='fish')add(hint('装备钓鱼竿及鱼饵后可获得更宽松的垂钓判定；鱼饵每次消耗一份。'),false)};
 dispatch=function(cmd){const [op,a,b]=cmd.split(':'),i=Number(a||0),j=b===undefined?-1:Number(b),l=life();if(S.crime)return v86Dispatch(cmd);
 if(op==='myCar')return carPage();
 if(op==='buyCar'){let m=carModels[i-1];if(!m||l.car)return dealer();if(spend(m.price,30)){l.car=i;l.fuel=80;l.carCondition=100;l.carX=-720;save();hud();toast('购买成功：'+m.name)}return dealer()}
 if(op==='sellCarConfirm'){let m=carInfo();if(!m)return dealer();return custom('出售车辆',hint(m.name+' · 回收价 '+Math.floor(m.price*.6*l.carCondition/100)+' 金币')+strip(btn('sellCar','确认出售','good'),btn('myCar','取消')))}
 if(op==='sellCar'){let m=carInfo();if(m&&spend(0,30)){set('money',S.money+Math.floor(m.price*.6*l.carCondition/100));l.car=0;l.fuel=0;l.carCondition=0;save();hud()}return dealer()}
 if(op==='refuel'){if(!l.car||![25,100].includes(i))return garage();let n=Math.min(i,100-l.fuel);if(n&&spend(n*3,10)){l.fuel+=n;save();hud()}return garage()}
 if(op==='repairCar'){if(!l.car)return garage();let n=100-l.carCondition;if(n&&spend(n*4,30)){l.carCondition=100;save();hud()}return garage()}
 if(op==='driveConfirm')return driveConfirm(i);
 if(op==='driveGo')return arrive(i);
 if(op==='carDelivery')return deliveryCar();
 if(op==='carDeliveryRun'){let m=carInfo();if(!m||l.deliveryDay===S.day||S.items[3]<2)return deliveryCar();let q=carQuote(m,550,-1010);if(l.fuel<q.fuel||l.carCondition<q.wear+10)return toast('油量或车况不足');if(spend(0,q.minutes+45+Math.ceil(Math.abs(l.carX-550)/120),8)){S.items[3]-=2;l.fuel-=q.fuel;l.carCondition-=q.wear;l.carX=-1010;l.deliveryDay=S.day;l.driveCount=Math.min(1000000,l.driveCount+1);l.mileage=Math.min(1000000000,l.mileage+q.distance);set('money',S.money+320);set('earnings',S.earnings+320);go(-1010);save();hud();toast('配送完成 +320 金币');return deliveryCar()}return}
 if(op==='shopFilter'){shopFilter=Math.max(0,Math.min(shopGroups.length-1,i));return itemsShop()}
 if(op==='inventoryLife')return itemsBag();
 if(op==='itemUse')return itemUse(i,j);
 if(op==='goodsBuy'||op==='goodsSell'){let d=catalog[i];if(!d)return;if(op==='goodsBuy'&&l.goods[i]<999&&spend(d[1],5)){l.goods[i]++;save();hud();toast('购买 '+d[0]);return itemsShop()}if(op==='goodsSell'&&l.goods[i]&&spend(0,5)){l.goods[i]--;set('money',S.money+Math.floor(d[1]/2));save();hud();return itemsBag()}return}
 if(op==='cast'){if(S.casts>=5)return toast('今日垂钓次数已用完');return v86Dispatch(cmd)}
 if(op==='catch'&&menu==='reel'){let pos=needle(),extra=(l.goods[6]?8:0)+(l.goods[18]?15:0),hit=pos>=Math.max(0,fishTarget-extra/2)&&pos<=Math.min(100,fishTarget+25+extra/2);if(action(18,+hit,0,hit?'河鱼 × 2':'鱼溜走了')){if(l.goods[18])l.goods[18]--;save();return page('fish')}return}
 return v86Dispatch(cmd)
 };
 render=function(){v86Render();let l=life(),m=carInfo();if(!m||l.carX<cx-40||l.carX>cx+vw+40)return;let x=l.carX,y=282;px(x-32,y-17,64,20,m.color);px(x-20,y-29,38,14,m.color);px(x-17,y-26,14,10,'#bad8df');px(x+1,y-26,14,10,'#bad8df');shade(x-20,y+3,7,7,'#343a3b');shade(x+20,y+3,7,7,'#343a3b')};


 // V8.7: a single reliable touch-friendly directory and visible release identifier.

 const directoryGroups=[
 ['家庭生活','home00',[['enterHome','home00','回家','进入客厅与房间'],['homeManage','key','房屋管理','装修与家庭'],['estate','villa0','房产交易','买房、搬家、出租'],['butler','p50','家政管家','雇佣与卫生'],['pets','heart','我的宠物','喂食、陪伴、健康'],['site:adopt','shop','宠物商店','领养猫狗'],['site:vet','heart','宠物医院','诊断与治疗'],['dailyLife','p00','人物状态','饱食、卫生、健康']]],
 ['商店消费','market',[['site:goods','market','综合百货','购买生活道具'],['inventoryLife','bag','道具背包','使用或出售'],['market','seed','杂货铺','种子与食物'],['sell','gold','出售物品','回收商品'],['site:dine','bread','河畔餐厅','点餐与用餐'],['site:hotel','villa1','白帆酒店','住宿与经营'],['site:clinic','heart','社区诊所','人物治疗'],['site:bank','gold','晴川银行','存款与取款']]],
 ['商业经营','work',[['work','work','产业管理','公司、餐馆、KTV'],['build','build','建筑开发','购买地块建设'],['hall','hall','镇公所','工作和委托'],['farm','farm','我的菜园','种植和收获'],['ranch','barn','牧场','照顾羊群'],['mill','mill','风车磨坊','加工与工作'],['site:hotel','villa1','经营酒店','库存、员工、营业'],['questsLife','book','经营委托','多阶段任务']]],
 ['交通探索','scroll',[['site:dealer','gold','汽车销售','四款汽车'],['myCar','key','我的车辆','驾驶、油量、车况'],['site:garage','work','加油维修','车辆维护'],['carDelivery','bag','运输委托','驾驶配送赚金币'],['fish','fish','钓鱼','抛竿和收竿'],['lake','sail','月牙湖','野餐和休闲'],['travel','scroll','世界地图','浏览各个区域']]],
 ['社交剧情','heart',[['heart','heart','居民社交','对话、礼物、关系'],['questsLife','book','多阶段委托','任务与奖励'],['guide','scroll','新手任务','游戏进度'],['book','book','手账','订单和成就'],['police','badge','晴川警局','案件调查'],['site:court','hall','晴川法院','法庭参观'],['site:prison','station','晴川监狱','监区探访'],['traveler','p80','旅商剧情','小镇故事']]],
 ['设置存档','gear',[['summary','gold','资产统计','查看经营记录'],['settings','gear','设置与存档','导入、导出、设置'],['sound','music','音乐开关','切换背景音乐'],['rest','moon','结束今天','推进游戏日期']]]
 ];
 let directoryIndex=0;
 function lifeDirectory(index=directoryIndex){
 directoryIndex=Math.max(0,Math.min(directoryGroups.length-1,Number(index)||0));
 const [name,_,links]=directoryGroups[directoryIndex],l=life();
 const tabsHtml='<div class="hubTabs">'+directoryGroups.map(([n,img],i)=>button('hubTab:'+i,icon(img,22)+'<span>'+n+'</span>','hubTab'+(directoryIndex===i?' selected':''),false,n)).join('')+'</div>';
 const cards=links.map(([cmd,img,label,desc])=>button(cmd,'<span class="hubIcon">'+icon(img,32)+'</span><span class="hubText"><strong>'+label+'</strong><small>'+desc+'</small></span><span class="hubArrow">›</span>','hubCard',false,label)).join('');
 custom('晴川小镇 · 全部功能','<div class="hubIntro"><div><strong>今天想做什么？</strong><small>第 '+S.day+' 天 · '+clock()+'</small></div><span class="hubVersion">v8.9.1</span></div><div class="hubVitals">'+[['健康',l.health],['饱食',l.hunger],['卫生',l.hygiene],['娱乐',l.fun]].map(([n,v])=>'<div><small>'+n+'</small><b>'+v+'</b><span><i style="width:'+v+'%"></i></span></div>').join('')+'</div>'+tabsHtml+'<h3 class="hubSection">'+name+'</h3><div class="lifeDirectoryGrid">'+cards+'</div>');
 $('#modal').classList.add('hubModal');
 }
 const directoryDispatch=dispatch;
 dispatch=function(cmd){
 if(cmd==='indoorToggle')return toggleIndoor();
 if(S.crime)return directoryDispatch(cmd);
 if(cmd==='lifeDirectory')return lifeDirectory();
 if(cmd.startsWith('hubTab:'))return lifeDirectory(Number(cmd.split(':')[1]));
 $('#modal').classList.remove('hubModal');
 return directoryDispatch(cmd)
 };


function moveIndoorPlayer(p,x,y){
 p.style.left=Math.max(7,Math.min(93,x))+'%';
 p.style.top=Math.max(59,Math.min(95,y))+'%';
}
document.addEventListener('click',e=>{
 const v=e.target.closest('.life-scene');if(!v||e.target.closest('button'))return;
 const p=v.querySelector('.life-player');if(!p)return;
 const r=v.getBoundingClientRect();if(!r.width||!r.height)return;
 moveIndoorPlayer(p,(e.clientX-r.left)*100/r.width,(e.clientY-r.top)*100/r.height)
});
const outdoorKey=window.onkeydown;
window.onkeydown=e=>{
 if(document.body.classList.contains('insideWorld')&&!S.crime&&e.target?.tagName!=='INPUT'&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
  const moves={arrowleft:[-4,0],a:[-4,0],arrowright:[4,0],d:[4,0],arrowup:[0,-4],w:[0,-4],arrowdown:[0,4],s:[0,4]},delta=moves[e.key.toLowerCase()],p=$('#body').querySelector('.life-player');
  if(delta&&p?.style&&menu!=='stage'&&menu!=='reel'){e.preventDefault();moveIndoorPlayer(p,(parseFloat(p.style.left)||48)+delta[0],(parseFloat(p.style.top)||80)+delta[1]);return}
 }
 return outdoorKey?.(e)
};

const quick=document.createElement('div');quick.id='lifeQuick';quick.innerHTML='<span class="version">晴川小镇 · v8.9.1</span>';document.body.append(quick);
tickLife();save();labels();if(S.crime)custody();
})();
