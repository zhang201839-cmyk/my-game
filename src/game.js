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
  const [x,y,w,h]=atlas[n],u=s?s+'px':'var(--s)';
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
  $('#portrait').innerHTML=icon('p00',70);
  $('#who').innerHTML=prefs.name+icon('seed',21);
  $('#energy i').style.width=S.energy/C.maximum()*100+'%';
  $('#energy b').textContent=S.energy+' / '+C.maximum();
  $('#purse').innerHTML=icon('gold',32)+coins(S.money);
  $('#calendar').innerHTML=icon(C.weather(S.day)?'rain':'sun',47)+'<span>第 '+S.day+' 天</span><b>'+clock()+'</b>';
  $('#options').innerHTML=button('sound',icon('music',24),'panel'+(prefs.sound?'':' off'),false,prefs.sound?'关闭音乐':'开启音乐')+button('settings',icon('gear',26),'panel',false,'设置和存档');
  let claim=quests.findIndex((x,i)=>C.done(i)&&!(S.quests>>i&1));
  currentQuest=claim>=0?claim:quests.findIndex((x,i)=>!C.done(i));
  $('#quest').innerHTML=button('guide',icon('book',0)+'<span><b>'+(claim>=0?'领取奖励':currentQuest<0?'小镇委托':'新手任务')+'</b>'+(quests[currentQuest]||'查看今日订单')+'</span>','panel'+(claim>=0?' notice':''),false,'任务');
  $('#tools').innerHTML=tools.map(([n,label],i)=>button(n,'<small>'+(i+1)+'</small>'+icon(n,0)+label,'tool'+(n==='book'&&claim>=0?' notice':''))).join('');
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
  if(menu==='reel')$('#needle').style.left=needle()+'%';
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
      html+=locations.map((n,k)=>!S.lots[k]?'':row(building(k),biz[S.lots[k]-1]+' · '+S.level[k]+' 级',n+' · '+(S.lots[k]===4?'每日租金 '+C.income(k):S.worked[k]===S.day?'今天已营业':'可经营 +'+C.income(k)),btn('store:'+k,'管理'),62)).join('')||dialog('还没有自己的生意。先去选一块地，或者来镇公所接零工吧。');
      html+=strip(btn('build','新建产业','good'),btn('hall','打工 / 接单'),btn('summary','账本'));break;
    case 'store':{
      let t=S.lots[i]-1,l=S.level[i],pay=C.income(i),rental=t===3;
      if(t<0)return page('lot',i);
      title=biz[t];mark='work';back='work';
      html=row(building(i),locations[i]+' · '+l+' 级',(rental?'每日租金 ':'每日托管收入 ')+(rental?pay:Math.floor(pay/3))+' 金币','',96);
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
      html+=hint('扩建一次或入住购买的房屋即可迎接伴侣。每次扩建增加 15 点体力上限。')+strip(btn('expand',S.home===2?'已满级':'扩建 · '+(1200+S.home*1600)+' 金币','good',S.home===2),btn('goto:'+homeX(),'回家'),btn('rest','睡觉'));
      html+='<h3>免费改造屋顶</h3>'+strip(...['枫红','松绿','海蓝','藤紫'].map((n,k)=>btn('paint:'+k,n,S.roof===k?'good':'')));
      if(S.spouse)html+=row('p'+S.spouse+'0',people[S.spouse-1],'“早饭做好了，记得带上面包！”',btn('breakfast',S.bonus?'已领取':'领取 × 2','good',!!S.bonus),48);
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
      html=row('p00',prefs.name+' ♥ '+people[i],'晴川小镇 · 第 '+S.day+' 天',icon('p'+(i+1)+'0',63),63)+dialog('“我愿意。从今天起，清晨一起去菜园，晚上就沿着河堤散步吧。”')+hint('伴侣已搬进你家。每天可在家领取两份面包，家庭每天增加 120 金币收入。')+strip(btn('home','回到新家','good'));break;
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
      html+=row('gold','累计收入 '+coins(S.earnings),'昨日夜间结算 '+S.lastIncome+' 金币')+row('work','拥有 '+S.builds+' 处产业','亲自经营 '+S.shifts+' 次 · 出售 '+S.sold+' 件物品')+row('farm','收获 '+S.harvests+' 块菜地','播种 '+S.planted+' 次 · 聊天 '+S.visits+' 次')+strip(btn('hall','镇公所'),btn('rest','结束今天'));break;
    case 'rest':{
      title='结束今天？';mark='moon';
      const dry=S.plots.filter((v,k)=>v>=10&&!S.water[k]&&!C.weather(S.day)).length;
      html=row('moon','第 '+S.day+' 天 · '+clock(),'睡到明早 08:00，恢复全部体力。')+hint('明日天气 · '+(C.weather(S.day+1)?'小雨，自动浇水':'晴朗')+'。店铺托管收入与租金将在夜间结算。');
      if(dry)html+=dialog('有 '+dry+' 块地还没浇水，今晚不会生长。');
      html+=strip(btn('sleep','睡到明天','good'),btn(dry?'farm':'close',dry?'去浇水':'再逛一会儿'));break;
    }
    case 'morning':
      title='第 '+S.day+' 天 · 早安';mark=C.weather(S.day)?'rain':'sun';
      html=dialog((C.weather(S.day)?'今早下起了小雨，菜园已经浇好水了。':'阳光照进窗户，新的一天开始了。')+'有 '+S.plots.filter(v=>v&&v<10).length+' 块菜地可以收获。')+row('gold','昨夜收入 '+S.lastIncome+' 金币','店铺 '+S.lastSales+' · 租金 '+S.lastRent+' · 家庭 '+S.lastFamily)+delivery()+strip(btn('close','开始新的一天','good'),btn('farm','去菜园'));break;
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
  $('#heading').innerHTML=(back?button(back,'‹','close',false,'返回'):icon(mark,32))+title+'<small>'+icon('gold',24)+coins(S.money)+'</small>'+button('close','×','close',false,'关闭');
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
  if(!audio&&window.AudioContext)audio=new AudioContext();
  if(audio&&audio.state==='suspended')audio.resume();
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
    case 'breakfast':if(action(20,0,0,'面包 × 2'))refresh();return;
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
  if(key)dispatch(key.dataset.do);
  else if(e.target===$('#veil')&&menu!=='stage')closeMenu();
});
$('#load').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;
  e.target.value='';
  if(file.size>20000)return toast('文件过大，请选择游戏存档');
  loading=await file.text();page('confirmLoad');
};
if(S.crime)page('custody');
