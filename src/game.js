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
const saveKey=account.key, defaults={name:'小满',sound:false};
let farmDaily=()=>0;
let prefs={...defaults},saved=true;
const testBackupKey=saveKey+'.testBackup',testGold=100000000,testMoneyOffset=fields.slice(0,fields.findIndex(([k])=>k==='money')).reduce((n,f)=>n+f[1],0);
let testMode=false;try{testMode=!!localStorage.getItem(testBackupKey)}catch{}
const testBalance=()=>{}; // Production economy never grants test gold.
const goldLabel=()=>testMode?'∞ 测试':coins(S.money);
function snapshot(){return JSON.stringify({town:[...memory],...prefs,season:'s23',cloudAux:account.snapshotAux()})}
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
try{const s=localStorage.getItem(saveKey);if(s)restore(s)}catch{saved=false}
function save(){testBalance();try{const s=snapshot();localStorage.setItem(saveKey,s);account.saveCloud(s);saved=true}catch{saved=false}}
account.onAux=()=>save();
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
let drawInterior=()=>false,advanceCar=()=>false,paintStreet=()=>{},paintMultiplayer=()=>{},paintCompanions=()=>{},paintGrowthHUD=()=>{};
let menu='',param=0,choice=0,fishStart=0,fishTarget=0,speech='',currentQuest=0;
let paintShortcut=()=>{};
function hud(){
  paintShortcut();
  $('#portrait').innerHTML=icon('p00',46);
  $('#who').innerHTML=prefs.name;
  $('#energy i').style.width=S.energy/C.maximum()*100+'%';
  $('#energy b').textContent=S.energy+' / '+C.maximum();
  $('#purse').innerHTML=icon('gold',24)+'<span>'+goldLabel()+'</span>';
  $('#calendar').innerHTML=icon(C.weather(S.day)?'rain':'sun',30)+'<span>第 '+S.day+' 天</span><b>'+clock()+'</b>';
  $('#options').innerHTML=button('sound',icon('music',24),'panel'+(prefs.sound?'':' off'),false,prefs.sound?'关闭音乐':'开启音乐')+button('settings',icon('gear',26),'panel',false,'设置和存档');
  let claim=quests.findIndex((x,i)=>C.done(i)&&!(S.quests>>i&1));
  currentQuest=claim>=0?claim:quests.findIndex((x,i)=>!C.done(i));
  $('#quest').innerHTML=button('guide',icon('book',0)+'<span><b>'+(claim>=0?'领取奖励':currentQuest<0?'小镇委托':'新手任务')+'</b>'+(quests[currentQuest]||'查看今日订单')+'</span>','panel'+(claim>=0?' notice':''),false,'任务');
  $('#tools').innerHTML=[['enterHome','home00','回家'],['inventoryLife','bag','背包'],['work','work','经营'],['travel','scroll','地图'],['questsLife','book','任务'],['rest','moon','休息'],['lifeDirectory','market','全部功能']].map(([cmd,img,name])=>button(cmd,icon(img,0)+'<span>'+name+'</span>','tool'+(cmd==='lifeDirectory'?' dockMain':'')+(cmd==='questsLife'&&claim>=0?' notice':''),false,name)).join('');
  $('#rest').innerHTML=button('rest',icon('moon',0)+'休息','panel',false,'结束今天');
  labels();updateCompass(true);paintGrowthHUD();
}
// World coordinates and simple waypoints along the main street.
const hero={x:720,y:274,id:0},npcs=[{x:595,y:266,id:1},{x:862,y:263,id:2},{x:678,y:212,id:3},{x:1085,y:274,id:4},{x:268,y:267,id:5}];
let cam=720,cx=0,cy=0,vw,vh,sx,sy,route=[],time=0,last=0,keys=new Set(),tags=[],bursts=[];
// @DISTRICTS@
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
let townZoom=1;try{const z=localStorage.getItem('qingchuan.mapZoom');if(z!==null&&/^[012]$/.test(z))townZoom=Number(z)}catch{}
function resize(){
  let ratio=innerWidth/innerHeight;
  vh=clamp(820/ratio,378,482);vw=Math.min(1560,Math.round(vh*ratio));
  if(ratio<.75){vh=355;vw=Math.round(vh*ratio)}
  if(ratio>2.25)vh=Math.max(330,Math.round(855/ratio)),vw=Math.min(1560,Math.round(vh*ratio));
  const factor=[1,1.18,1.38][townZoom];vh=Math.max(1,Math.min(Math.round(vh*factor),map.naturalHeight||490,Math.floor(1560/ratio)));vw=Math.max(1,Math.round(vh*ratio));canvas.width=vw;canvas.height=vh;sx=innerWidth/vw;sy=innerHeight/vh;
  const mapH=map.naturalHeight||490;cy=vh>mapH?Math.round((mapH-vh)/2):Math.max(0,Math.round((450-vh)*.63));ctx.imageSmoothingEnabled=false;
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
  const mh=map.naturalHeight||490,srcY=Math.max(0,cy),dstY=Math.max(0,-cy),visible=Math.max(0,Math.min(mh-srcY,vh-dstY));
  // Outside the original painted world use quiet sky/foliage margins, never reflected buildings.
  if(dstY){ctx.fillStyle='#86c8d6';ctx.fillRect(0,0,vw,dstY);const blend=ctx.createLinearGradient(0,Math.max(0,dstY-18),0,dstY);blend.addColorStop(0,'#86c8d6');blend.addColorStop(1,'#a9d5d5');ctx.fillStyle=blend;ctx.fillRect(0,Math.max(0,dstY-18),vw,Math.min(18,dstY))}
  if(visible>0)ctx.drawImage(map,cx-WEST,srcY,vw,visible,0,dstY,vw,visible);
  const tail=vh-dstY-visible;if(tail>0){const start=dstY+visible,blend=ctx.createLinearGradient(0,start,0,vh);blend.addColorStop(0,'#426d3b');blend.addColorStop(1,'#285139');ctx.fillStyle=blend;ctx.fillRect(0,start,vw,tail)}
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
  paintStreet();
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
  for(let p of [...npcs,...locals(),...(document.body.classList.contains('driving')?[]:[hero])].sort((a,b)=>a.y-b.y)){
    stand(p.x,p.y,p.id,p.move,p.back);
    if(p===hero)for(let j=0;j<7;j++){
      let x=p.x-6+j,y=p.y-58+j+Math.sin(time*4)*2;
      px(x,y,13-j*2,1,'#633318');if(j>0&&j<6)px(x+1,y,11-j*2,1,j===1?'#fff8a2':'#ffb01c');
    }
  }
  paintCompanions();paintMultiplayer();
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
let mountSpeed=()=>1;
function update(dt){
  if(menu)return;
  moveLocals();
  let dx=+(keys.has('d')||keys.has('arrowright'))-+(keys.has('a')||keys.has('arrowleft'));
  let dy=+(keys.has('s')||keys.has('arrowdown'))-+(keys.has('w')||keys.has('arrowup'));
  hero.move=false;
  if(dx||dy){
    resetView();route=[];
    let x=clamp(hero.x+dx*dt*154*mountSpeed(),WEST+23,EAST-23),y=hero.y+dy*dt*110*mountSpeed();
    if(hero.y<ceiling(x)||hero.y>floorLimit(x))x=hero.x;
    hero.x=x;hero.y=clamp(y,ceiling(x),floorLimit(x));hero.move=true;hero.back=dy<0;
  }else if(route.length){
    let [x,y]=route[0],a=x-hero.x,b=y-hero.y,h=Math.hypot(a,b),m=dt*149*mountSpeed();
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
let frameFaultAt=0,frameFaultCount=0;
function frame(ms){
  const dt=Math.max(0,Math.min(.06,ms/1000-last||0));time=ms/1000;last=time;
  try{
    if(!document.body.classList.contains('inPixelFarm')&&!document.body.classList.contains('inWorld17')&&!drawInterior(dt)){if(!advanceCar(dt))update(dt);render()}
    if(menu==='reel'&&$('#needle'))$('#needle').style.left=needle()+'%';
    if(menu==='stage')playSong(ms);
  }catch(e){
    frameFaultCount++;if(ms-frameFaultAt>3000||frameFaultCount===1){frameFaultAt=ms;console.error('Game frame failed',e);toast('画面异常，游戏继续运行；可尝试返回小镇')}
  }finally{requestAnimationFrame(frame)}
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
// Pointer-up tap is authoritative; native click remains a keyboard/legacy fallback.
let lastMapTap=0;
function mapTap(e){
 if(menu||!$('#veil').hidden)return;
 const b=canvas.getBoundingClientRect();if(!b.width||!b.height)return;
 const x=(e.clientX-b.left)*vw/b.width+cx,y=(e.clientY-b.top)*vh/b.height+cy,cmd=at(x,y);
 if(cmd)dispatch(cmd);else walk(x,y)
}
canvas.onpointerdown=e=>{
 if(e.isPrimary===false||e.button!==0||menu||!$('#veil').hidden)return;
 try{canvas.setPointerCapture(e.pointerId)}catch{}
 suppressClick=false;pan={id:e.pointerId,start:e.clientX,startY:e.clientY,left:cx}
};
canvas.onpointermove=e=>{
 if(!pan||pan.id!==e.pointerId||menu)return;
 const delta=e.clientX-pan.start,dy=e.clientY-pan.startY;
 if(Math.hypot(delta,dy)<10&&!suppressClick)return;
 suppressClick=true;
 if(Math.abs(delta)>Math.abs(dy)||detached){detached=true;cam=clamp(pan.left-delta/sx,WEST,EAST-vw)+vw/2;$('#recenter').hidden=false}
};
canvas.onpointerup=e=>{
 if(!pan||pan.id!==e.pointerId)return;
 const tap=!suppressClick;pan=null;lastMapTap=performance.now();if(tap)mapTap(e)
};
canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(pan?.id===e.pointerId){pan=null;suppressClick=false;lastMapTap=performance.now()}};
canvas.onclick=e=>{if(performance.now()-lastMapTap<650||suppressClick){suppressClick=false;return}mapTap(e)};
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
Promise.all([art.decode(),map.decode()]).then(()=>requestAnimationFrame(frame)).catch(e=>{console.error('Original pixel assets failed',e);toast('地图资源加载失败，请刷新页面（存档保留）')});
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
      html=hint(stat()+(C.weather(S.day)?'　·　雨天自动浇水':'　·　每天浇水，睡醒后生长')+' · 今日收菜 '+farmDaily()+'/3（现实日期）');
      html+='<h3>选择种子</h3>'+grid(crops.map((n,k)=>btn('seed:'+k,icon(icons[k+3],34)+n+' × '+a[k]+'<small>'+ (k+1)+' 天成熟</small>','cell'+(k===choice?' selected':''))));
      html+='<h3>点击地块播种、浇水或收获</h3>'+grid([0,3,1,4,2,5].map(k=>{
        let v=S.plots[k],j=v%10-1,wet=S.water[k]||C.weather(S.day),f=v>=10;
        let info=!v?'播种'+crops[choice]:!f?'收获 × 4':(wet?'已浇水':'浇水')+' · 还需 '+Math.floor(v/10)+' 天';
        return btn('field:'+k,icon(v?'crop'+j+(f?(v<20?1:0):2):'seed',35)+(v?crops[j]:'空地')+'<small>'+info+'</small>','cell'+(v&&!f?' good':''),!!(wet&&f)||!!(v&&!f&&farmDaily()>=3));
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
      title='游戏设置 · v10.0.0';mark='gear';
      html=strip('<input id="nickname" aria-label="昵称" maxlength="5" value="'+prefs.name+'">',btn('rename','改名'),btn('sound',prefs.sound?'音乐开':'音乐关'));
      html+=hint('正式服已关闭无限金币测试。旧测试存档将在启动时恢复。');
      html+='<h3>存档</h3>'+hint(saved?'进度自动保存在当前浏览器。更换设备或移动文件前请先导出存档。':'浏览器未能保存进度，请导出存档。')+strip(btn('export','导出存档','good'),btn('accountLogout','退出账号'));
      html+='<h3>晴川小镇 · 操作说明</h3>'+hint('左右拖动可浏览全境，点地面行走，点建筑和人物互动。按 M 打开地图，空格定位角色。室内点击闪光的家具，或从房间切换位置。开车时长按左右箭头行驶，按 P 停车。可用 WASD 或方向键移动，数字 1–7 打开工具，Esc 关闭。时间随行动推进，晚上 23:00 后请休息。')+strip(btn('travel','地图直达'),btn('hall','打工赚钱'),btn('fullscreen','切换全屏'));break;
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
  $('#heading').innerHTML=(back?button(back,'‹','close',false,'返回'):icon(mark,28))+'<span class="screenTitle">'+title+'</span><small>'+icon('gold',22)+goldLabel()+'</small>'+button('close','×','close',false,'关闭');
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
  if(cmd==='accountLogout')return account.logout();if(['import','loadNow','newgame','reset'].includes(cmd))return toast('新赛季禁止导入旧存档或重置账号');const [op,st,jt]=cmd.split(':'),i=Number(st||0),j=Number(jt||0);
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
  else if(e.target===$('#veil')&&menu!=='stage')dispatch('close');
});
$('#load').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;
  e.target.value='';
  if(file.size>100000)return toast('文件过大，请选择游戏存档');
  loading=await file.text();page('confirmLoad');
};
if(S.crime)page('custody');


// Interactive interiors and daily life expansion. The original WASM save is retained.
(function(){
const oldPage=page,oldDispatch=dispatch,oldRestore=restore,oldAction=action;
const fresh=()=>({pet:null,lastDay:S.day,jail:0,jailTask:0,arrest:0,dirty:Array(36).fill(0),butler:false,wages:0,goods:Array(28).fill(0),health:100,incidentDay:-1,incidentOpen:false,chats:Array(8).fill(0),journey:Array(4).fill(0),hotelUntil:0,hotelType:0,hotelOwned:false,hotelStock:0,hotelIncome:0,hotelStaff:false,hunger:85,fun:75,hygiene:85,bank:0,deadMask:0,crimeTarget:0,choices:Array(8).fill(0),rentDates:Array(7).fill(S.day),car:0,fuel:0,carCondition:0,carX:510,carY:275,carFacing:'right',driveCount:0,mileage:0,deliveryDay:0,tv:1,freelanceDay:0,fabric:[0,0,0,0],outfit:false,decor:Array(4).fill(0),npcSpent:[0,0,0,0,0,0]});
const clampLife=(n,max)=>Number.isInteger(n)?Math.max(0,Math.min(max,n)):0;
function normalize(v){
 const x=fresh();if(!v||typeof v!=='object')return x;
 x.lastDay=Math.min(S.day,Math.max(1,clampLife(v.lastDay,1000000000)));
 x.jail=S.crime?clampLife(v.jail,S.crime===2?5:1):0; x.jailTask=S.crime?clampLife(v.jailTask,2):0; x.arrest=S.crime?clampLife(v.arrest,4):0; x.dirty=x.dirty.map((_,i)=>clampLife(v.dirty?.[i],100));x.butler=!!v.butler;x.wages=clampLife(v.wages,1000000000);x.goods=x.goods.map((_,i)=>clampLife(v.goods?.[i],999));x.health=v.health===undefined?100:clampLife(v.health,100);x.incidentDay=Number.isInteger(v.incidentDay)?Math.max(-1,Math.min(5,v.incidentDay)):-1;x.incidentOpen=!!v.incidentOpen&&!!S.crime;x.chats=x.chats.map((_,i)=>clampLife(v.chats?.[i],1000000));
 x.journey=x.journey.map((_,i)=>clampLife(v.journey?.[i],[5,5,5,5][i]));x.hotelUntil=clampLife(v.hotelUntil,1000000000);x.hotelType=clampLife(v.hotelType,2);x.hotelOwned=!!v.hotelOwned;x.hotelStock=clampLife(v.hotelStock,30);x.hotelIncome=clampLife(v.hotelIncome,1000000000);x.hotelStaff=!!v.hotelStaff;x.hunger=v.hunger===undefined?85:clampLife(v.hunger,100);x.fun=v.fun===undefined?75:clampLife(v.fun,100);x.hygiene=v.hygiene===undefined?85:clampLife(v.hygiene,100);x.bank=clampLife(v.bank,1000000000);x.deadMask=clampLife(v.deadMask,7);x.crimeTarget=S.crime?clampLife(v.crimeTarget,3):0;x.choices=x.choices.map((_,i)=>clampLife(v.choices?.[i],2));
 x.rentDates=x.rentDates.map((_,i)=>v.rentDates?.[i]===undefined?S.day:Math.max(1,Math.min(S.day,clampLife(v.rentDates[i],1000000000))));
 x.car=clampLife(v.car,4);x.fuel=x.car?clampLife(v.fuel,100):0;x.carCondition=x.car?clampLife(v.carCondition,100):0;x.carX=Number.isInteger(v.carX)?Math.max(-1100,Math.min(2650,v.carX)):510;x.carY=Number.isFinite(v.carY)?clamp(Math.round(v.carY),Math.min(275,ceiling(x.carX)+18),Math.max(275,floorLimit(x.carX)-8)):275;x.carFacing=['up','down','left','right'].includes(v.carFacing)?v.carFacing:'right';x.driveCount=clampLife(v.driveCount,1000000);x.mileage=clampLife(v.mileage,1000000000);x.deliveryDay=clampLife(v.deliveryDay,S.day);x.outfit=!!v.outfit;x.decor=x.decor.map((_,i)=>clampLife(v.decor?.[i],5));
 x.adventure=v.adventure;
 x.economy=v.economy;
 x.farmPlus=v.farmPlus;x.townPlus=v.townPlus;x.pixelFarm=v.pixelFarm;x.townProgress=v.townProgress;
 x.family=familyNormalize(v.family);
 x.story=storyNormalize(v.story);x.quest15=v.quest15;x.world17=v.world17;
 x.tv=v.tv===undefined?1:clampLife(v.tv,3);
 x.freelanceDay=clampLife(v.freelanceDay,S.day);
 x.fabric=x.fabric.map((_,i)=>clampLife(v.fabric?.[i],3));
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
let residenceView=S.residence,previewHome=false;
const scene=(kind,detail='')=>'<i hidden data-setting="'+kind+'" data-detail="'+detail+'"></i>';
// @PIXELS@
// @INDOORS@
const homeNames=['晴川老宅',...houses];const domesticIds=[0,1,2,3,4,19,20,21,22];const dirtyIndex=i=>residenceView*9+domesticIds.indexOf(i);const dirtyLevel=i=>life().dirty[dirtyIndex(i)]||0;const dirtyWord=n=>n>=75?'非常脏':n>=45?'脏乱':n>=20?'有灰尘':'干净';
const nav=(list,selected=-1)=>'<div class="life-nav">'+list.map(i=>btn('room:'+i,rooms[i][0],i===selected?'good roomSelected':'')).join('')+'</div>';
function add(html,prepend=true){$('#body').insertAdjacentHTML(prepend?'afterbegin':'beforeend',html)}
function custom(title,html,roomIndex=null){menu='life';param=0;keys.clear();route=[];$('#modal').classList.remove('wide','hubModal');$('#heading').innerHTML=(S.crime?icon('badge',28):button('lifeDirectory',icon('market',23),'close',false,'全部功能'))+'<span class="screenTitle">'+title+'</span><small>'+icon('gold',22)+goldLabel()+'</small>'+button('close','×','close',false,'关闭');$('#body').innerHTML=html;$('#veil').hidden=false;$('#body').scrollTop=0;setWorld(roomIndex);if(inside&&/家庭|备孕|宝宝|产检|剧情|对话/.test(title))showSheet()}
function room(i,entering=false){
 if(!rooms[i])return;
 const [name,kind]=rooms[i];
 if(domesticIds.includes(i)){
  if(!entering&&!inside?.domestic)previewHome=false;
  if(!previewHome)residenceView=S.residence;
  return custom(homeNames[residenceView]+' · '+name,scene(kind),i)
 }
 if(i===6)return custom(name,scene(kind)+strip(btn('dine','到餐厅点菜','good'),btn('room:5','大厅')),i);
 if(i===9)return custom(name,scene(kind)+strip(btn('service','参加巡逻','good'),btn('police','返回警局')),i);
 if([14,15,16].includes(i)){
  let a=[...S.lots].indexOf([1,3,4][i-14]);return a<0?page('build'):page('store',a)
 }
 return page(kind);
}
const dishes=[['番茄汤',65,22],['招牌套餐',135,55],['海湾晚餐',230,80]];
function dining(){custom('河畔餐厅',scene('dine','餐厅餐桌')+dishes.map((d,i)=>row('bread',d[0],d[1]+' 金币 · 恢复 '+d[2]+' 体力',btn('meal:'+i,'入座用餐','good'))).join('')+nav([5,6]))}
function petPage(kind){tickLife();let p=life().pet,html='';
 if(kind==='adopt')html=scene(kind,'宠物商店')+(p?hint('已有一只宠物。'):strip(btn('adoptPet:0','领养猫 · 300','good'),btn('adoptPet:1','领养狗 · 450','good')));
 else if(kind==='vet')html=scene(kind,'宠物医院')+hint(p?(p.sick?'宠物生病，需要诊疗。游戏诊断：'+(['身体不适','营养不足','卫生问题','环境不适'][p.ill]||'身体不适'):'宠物当前没有疾病。'):'请先领养宠物。')+strip(btn('healPet','治疗 · 160','good',!p||!p.sick));
 else html=scene('pets','宠物房')+(p?row('heart',p.type+(p.sick?' · 生病':' · 健康'),'饱食 '+p.food+'/100 · 健康 '+p.health+'/100 · 心情 '+p.mood+'/100 · 清洁 '+p.clean+'/100',btn('feedPet','喂食','good')+btn('playPet','陪玩')+btn('washPet','清洁')):hint('还没有宠物，去宠物商店领养。'));
 custom(kind==='vet'?'宠物医院':kind==='adopt'?'宠物商店':'我的宠物',html+strip(btn('pets','宠物房'),btn('adopt','宠物商店'),btn('vet','宠物医院'),btn('advPet','战斗宠物','good')));
}
function custody(){
 let l=life(),total=S.crime===2?5:1;
 if(l.arrest===4){custom('警察到达 · 逮捕',scene('arrest','警察与被捕人物')+dialog('警察已介入虚构冲突事件，角色被带往警局。')+strip(btn('policeHearing','前往警局','good')));menu='custody';return}
 if(l.arrest===3){custom('晴川法院 · 审理',scene('court','法院审判席、法官和旁听区')+dialog('法官作出游戏判决：'+(S.crime===2?'服刑五个游戏日，罚款上限2400金币。':'拘留一个游戏日，罚款上限350金币。'))+strip(btn('enterJail','接受判决 · 押送监狱','good')));menu='custody';return}
 if(l.arrest===1){
   custom('晴川警局 · 案件处理',scene('arrest','警察、办案桌和监区入口')+dialog(S.crime===2?'虚构剧情：'+(l.crimeTarget?people[l.crimeTarget-1]:'顾平')+'已死亡。警方记录案件，移交法院审理。':'虚构剧情：失窃事件已处理，拘留一天。')+hint('判决罚款 '+Math.min(S.money,S.crime===2?2400:350)+' 金币。')+strip(btn('courtHearing','移交法院 · 出庭','good')));menu='custody';return;
 }
 const done=l.jail>=total,task=['用餐','监区劳动','夜间休息'][l.jailTask];if(l.incidentOpen){custom('监区冲突',scene('jail','监区犯人与狱警')+dialog('一名犯人推搡并打了你。健康下降12点。')+strip(btn('jailSafe','请求狱警帮助','good')));menu='custody';return}
 custom('晴川监狱 · 第 '+Math.min(total,l.jail+1)+' 天',scene('jail','监室、铁栏、床铺及值班警官')+hint('刑期 '+l.jail+' / '+total+' 天 · '+(done?'刑期已满':task+'（'+(l.jailTask+1)+'/3）')+' · 模拟日期 第 '+(S.day+l.jail)+' 天 · 健康 '+l.health+'/100')+strip(btn(done?'serve':'jailTask:'+l.jailTask,done?'办理释放':task,'good'))+strip(btn('export','导出存档')));menu='custody';
}
function enterHome(){residenceView=S.residence;previewHome=false;go(homeX());return room(0)}
function enterHouse(i){if(i<0||i>=houses.length)return;residenceView=i+1;previewHome=S.residence!==i+1;go(lotsX[i]);return room(0,true)}
function enterSite(x,which){go(x);return page(which)}
const newSites=[['宠物商店',-400,128,'adopt'],['宠物医院',1502,135,'vet'],['河畔餐厅',1128,138,'dine'],['晴川监狱',2600,90,'prison'],['晴川法院',1850,128,'court'],['综合百货',395,128,'goods'],['白帆酒店',-1010,85,'hotel'],['社区诊所',-95,128,'clinic'],['晴川银行',803,138,'bank'],['晴川车行',-696,144,'dealer'],['加油维修站',2330,128,'garage']];
const originalLabels=labels;labels=function(){originalLabels();for(const [n,x,y,cmd] of newSites)label(n,'site:'+cmd,x,y)};
// Streetfronts share roof tiles, timbers and flower boxes with the house atlas.
// Each shop gets its own scale, sign, and street-level fittings.
const facades={
 adopt:['villa0',116,111,'heart'],vet:['home10',104,111,'vet'],
 dine:['biz1',117,115,'bread'],prison:['biz0',149,148,'bars'],
 court:['hall',103,122,'badge'],goods:['shop',105,110,'bag'],
 hotel:['villa2',148,148,'key'],clinic:['villa1',111,119,'vet'],
 bank:['biz0',89,105,'gold'],dealer:['home20',107,108,'car'],garage:['barn',97,104,'pump']
};
function drawShops(){
 for(const [,x,,id] of newSites){
  if(x<cx-92||x>cx+vw+92)continue;
  const [sprite,w,h,sign]=facades[id],[u,v,sw,sh]=atlas[sprite];
  const left=Math.floor(x-w/2),foot=id==='bank'?228:224;
  shade(x,foot-7,w*.43,6,'#5b351740');
  ctx.drawImage(art,u,v,sw,sh,left-cx,foot-h-cy,w,h);
  const badge=(x,y,icon)=>{
   px(x-11,y-11,22,23,'#61302e');px(x-10,y-10,20,20,'#cd713a');px(x-9,y-9,18,17,'#fff1b7');
   if(icon==='vet'){px(x-7,y-3,14,5,'#df3934');px(x-3,y-8,6,14,'#df3934')}
   else{const [u,v,w,h]=atlas[icon];ctx.drawImage(art,u,v,w,h,x-cx-8,y-cy-9,16,16)}
  };
  if(sign==='bars'){
   for(let j=0;j<3;j++)for(let a=0;a<6;a++){
    const p=x-43+a*17;px(p,foot-96+j*24,10,15,'#403948');
    for(let i=0;i<3;i++)px(p+1+i*3,foot-96+j*24,1,15,'#9b978b')
   }
  }else if(sign==='car'){
   px(x-38,foot-40,76,31,'#562d31');px(x-36,foot-38,72,27,'#373449');
   for(let n=0;n<4;n++)px(x-36,foot-38+n*3,72,2,'#819997');
   paintCar(ctx,x-cx,foot-cy-9,4,1,0,.75)
  }else if(sign==='pump'){
   for(let n of [-35,33]){
    px(x+n-7,foot-32,15,28,'#613637');px(x+n-5,foot-30,11,24,'#f35436');
    px(x+n-4,foot-28,9,9,'#fff6cd');px(x+n-3,foot-26,7,4,'#64969d');px(x+n-8,foot-7,17,4,'#613637')
   }
  }else if(id==='goods'){
   px(x-16,foot-72,33,17,'#ffcf65');
   for(let j=0;j<3;j++){let [a,d,w,h]=atlas[['bag','gift','bread'][j]];ctx.drawImage(art,a,d,w,h,x-16+j*11-cx,foot-70-cy,11,13)}
  }else badge(x,foot-({adopt:72,vet:71,clinic:85,hotel:86,court:78,dine:72,bank:56}[id]),sign)
 }
}
paintStreet=drawShops;
const originalAt=at;at=function(x,y){if(y>94&&y<224){let v=newSites.find(a=>Math.abs(x-a[1])<facades[a[3]][1]*.42&&y>225-facades[a[3]][2]*.79);if(v)return 'site:'+v[3]}return originalAt(x,y)};
const catalog=[['清洁用品',35,'打扫额外降低脏乱'],['宠物粮',30,'优先用于喂食'],['宠物清洁包',45,'用于宠物清洁'],['家具装饰',180,'增加住宅摆设与娱乐'],['衣服',120,'换装后恢复卫生与娱乐'],['书籍',60,'阅读恢复娱乐25'],['钓鱼竿',100,'持有可扩大垂钓判定'],['虚构近战武器',250,'展示收藏，不参与真实武器操作'],['虚构枪械',650,'展示收藏，不参与真实武器操作'],['医疗包',100,'恢复游戏人物健康'],['三明治',45,'饱食+35、体力+15'],['果汁',25,'饱食+15、体力+10'],['洗漱套装',40,'卫生+45'],['咖啡',35,'体力+25'],['宠物玩具',65,'宠物心情+45'],['营养膏',80,'宠物饱食+25、健康+15，不替代诊疗'],['肥料',50,'指定作物提前一天成熟'],['洒水壶',90,'一次浇灌所有需要浇水的作物'],['鱼饵',20,'本次垂钓判定范围扩大'],['礼品盒',110,'指定居民好感+12'],['电影票',60,'娱乐+50'],['工具箱',130,'车辆状况+30'],['便携油桶',95,'车辆油量+25'],['床上用品',150,'在家使用时恢复体力和娱乐'],['便当',80,'饱食+55、体力+25'],['消毒剂',55,'当前住宅宠物房脏乱-40，宠物清洁+25'],['盆栽',95,'装饰当前住宅，娱乐+10'],['应急维修包',220,'车辆状况+60']];
function goodsPage(){custom('晴川综合百货',scene('goods','百货店展示柜')+catalog.map((d,i)=>row('bag',d[0],d[2]+' · '+d[1]+' 金币 · 持有 '+life().goods[i],btn('goodsBuy:'+i,'购买','good'))).join('')+strip(btn('inventoryLife','我的物品'),btn('exitInterior','离开')))}
function inventoryPage(){custom('生活物品背包',catalog.map((d,i)=>row('bag',d[0]+' × '+life().goods[i],d[2],i===9?btn('useMed','使用','good',!life().goods[i]):btn('goodsSell:'+i,'出售','',!life().goods[i]))).join('')+strip(btn('site:goods','前往百货'),btn('bag','原有背包')))}
function butlerPage(){let l=life();custom('家政管家 · 阿宁',scene('home','管家与客厅')+dialog(l.butler?'阿宁每天清洁当前住宅并照顾宠物。':'每天90金币，自动清扫、喂养宠物，余额不足自动停止。')+row('gold','累计工资 '+coins(l.wages),'当前余额 '+coins(S.money))+strip(btn(l.butler?'butlerFire':'butlerHire',l.butler?'解聘管家':'聘用管家 · 90/日','good'),btn('npcChat:6','和管家聊天'),btn('enterHome','回家')))}
function courtVisit(){custom('晴川法院',scene('court','法庭审判席')+hint('法庭处理虚构案件，平时可以参观。')+strip(btn('exitInterior','离开')))}
const chatNames=['林夏','许知晴','苏禾','周警官','顾平','路人','阿宁','法官'];
const chatLines=[['最近花店生意很好。','我喜欢镇上的清晨。','有空来店里看看。'],['我正在画海湾的风景。','生活总有新的灵感。','下次一起散步吧。'],['菜园最近长势不错。','天气会影响收成。','记得给作物浇水。'],['小镇安全需要大家。','有线索可以来警局。','遇到冲突先寻求帮助。'],['海湾的生意还不错。','今天晚霞很漂亮。','欢迎来看看我的摊位。'],['今天街上真热闹。','我准备去餐馆吃饭。','祝你经营顺利。'],['我会照顾好房间。','卫生需要每天维护。','宠物也需要陪伴。'],['案件按照游戏规则审理。','每个人都要承担选择的后果。','祝你生活愉快。']];
function npcChat(i){if(!chatNames[i]||(i===4&&S.grave))return;let n=life().chats[i];custom(chatNames[i]+' · 聊天',scene(i===7?'court':i===3?'police':'home','NPC对话场景')+dialog(chatLines[i][n%3])+hint('累计聊天 '+n+' 次')+strip(btn('chatNext:'+i,'继续聊天','good'),btn('exitInterior','结束聊天')))}
function prisonVisit(){custom('晴川监狱 · 探访区',scene('jail','监狱探访区')+hint('这里可以探访，只有触发违法剧情并接受判决才会进入服刑状态。')+strip(btn('police','前往警局'),btn('exitInterior','离开')))}

page=function(which,i=0){
 if(S.crime&&which!=='custody')return custody();
 if(which==='custody')return custody();
 if(which==='room')return room(i);if(which==='prison')return prisonVisit();if(which==='court')return courtVisit();if(which==='goods')return goodsPage();
 if(which==='dine')return dining();
 if(['pets','adopt','vet'].includes(which))return petPage(which);
 oldPage(which,i);
 if(which==='fish'||which==='reel')add(scene('fish','河边垂钓'));
 if(which==='home')add(strip(btn('enterHome','进入客厅','good')));
 if(which==='house'){residenceView=i+1;add(scene('home','房屋内景')+strip(btn('enterHouse:'+i,'进入这栋房子','good')))}
 if(which==='police')add(scene('police','警局办公室')+nav([7,8,9]));
 if(which==='case'||which==='inspect')add(scene('case','案件调查室'));
 if(which==='store'&&S.lots[i]){let k=['office','dine','karaoke','rental'][S.lots[i]-1];add(scene(k,'产业内部')+nav([[14],[5,6],[15],[16]][S.lots[i]-1]))}
 const more={work:[5,14,15,16],heart:[4,18]};
 if(more[which])add(nav(more[which]),false);
 if(['market','hall','mill','ranch'].includes(which)){let k={market:10,hall:11,mill:12,ranch:13}[which];add(scene(rooms[k][1],'营业场所'))}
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
 if(op==='homeManage'){previewHome=false;residenceView=S.residence;return page('home')}
 if(op==='enterHouse')return enterHouse(i);
 if(op==='house'&&S.residence===i+1)return enterHouse(i);
 if(op==='goto'&&i===homeX())return enterHome();
 if(op==='exitInterior'){previewHome=false;residenceView=S.residence;return closeMenu()}
 if(op==='viewOnly')return toast('当前是参观模式，请先购买并入住');
 if(op==='site'){const site=newSites.find(v=>v[3]===st);if(site)return enterSite(site[1],st);return}
 if(op==='police')return enterSite(1730,'police');
 if(op==='traveler')return enterSite(2090,'traveler');
 if(op==='move'){let before=S.residence;oldDispatch(cmd);if(S.residence!==before)return enterHome();return}
 if(op==='sleep'){const before=S.day;oldDispatch(cmd);if(!S.crime&&S.day>before){residenceView=S.residence;previewHome=false;return room(1)}return}
 if(op==='room')return room(i);
 if(['dine','pets','adopt','vet'].includes(op))return page(op);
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
 custom('白帆酒店 · 前台',scene('hotel','酒店大堂与前台')+(active?hint('已入住 '+hotelNames[l.hotelType]+'，有效至第'+l.hotelUntil+'天。')+strip(btn('hotelRoom','进入客房','good'),btn('hotelCheckout','退房')):hotelNames.map((n,i)=>row('home00',n,hotelPrices[i]+' 金币 / 晚',btn('hotelBook:'+i,'办理入住','good'))).join(''))+ '<h3>酒店经营</h3>'+ (l.hotelOwned?row('gold','酒店累计净收入 '+coins(l.hotelIncome),'客房物资 '+l.hotelStock+'/30 · '+(l.hotelStaff?'已雇用员工':'自行管理')+' · 休息不产生营业收入')+strip(btn('hotelSupply','采购3份 · 150'),btn('hotelStaff',l.hotelStaff?'解聘员工':'雇员 · 60/日'),btn('hotelWork','接待客人 · 收入120')):strip(btn('hotelBuy','购买酒店 · 4500','good')))+strip(btn('site:dine','酒店餐饮'),btn('questsLife','经营委托')));
 }
 function hotelRoom(){let l=life();if(l.hotelUntil<=S.day)return hotelPage();custom('白帆酒店 · '+hotelNames[l.hotelType],scene('hotelroom','酒店独立客房')+strip(btn('hotelSleep','住宿过夜','good'),btn('hotelWash','洗澡'),btn('hotelLobby','回大堂'),btn('site:dine','用餐')))}
 function dailyLife(){let l=life();custom('生活状态',row('heart','健康 '+l.health+'/100','饱食 '+l.hunger+'/100 · 卫生 '+l.hygiene+'/100 · 娱乐 '+l.fun+'/100')+hint('每日消耗生活状态，长期缺乏食物或清洁会损失健康。')+strip(btn('site:dine','吃饭'),btn('enterHome','回家'),btn('site:clinic','看病'),btn('lifeLeisure','散步娱乐'),btn('site:hotel','酒店'),btn('site:bank','银行'),btn('inventoryLife','物品背包'),btn('questsLife','任务')))}
 function clinic(){custom('社区诊所',scene('clinic','诊所诊疗室')+hint('健康 '+life().health+'/100')+strip(btn('clinicTreat','诊疗 · 180','good',life().health===100),btn('exitInterior','离开')))}
 function bankPage(){let l=life();custom('晴川银行',scene('bank','银行柜台与保险库')+row('gold','银行存款 '+coins(l.bank),'随身金币 '+coins(S.money))+strip(btn('bankIn:100','存100'),btn('bankIn:1000','存1000'),btn('bankOut:100','取100'),btn('bankOut:1000','取1000'))+hint('本地游戏账户，无真实资金交易。'))}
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
 function dialoguePage(i,answer=-1){if(!chatNames[i]||isDead(i)||(i===4&&S.grave))return;let l=life();let face=i<3?'p'+(i+1)+'0':i===3?'p60':i===4?'p80':'p50';custom(chatNames[i]+' · 对话',scene(i===7?'court':i===3?'police':'home','对话地点')+row(face,chatNames[i],'累计对话 '+l.chats[i]+' 次')+dialog(answer<0?'你好！今天想聊些什么？':answers[i][answer])+strip(...topics.map((t,j)=>btn('chatChoice:'+i+':'+j,t,'good')))+strip(btn('close','结束对话'),i===0?btn('questsLife','美食节委托'):''))}
 function crimeChoice(i){if(i<0||i>2||isDead(i)||S.spouse===i+1)return toast('该人物当前不可进入此剧情');custom('虚构冲突剧情 · '+people[i],scene('home','非血腥剧情场景')+dialog('这是不可逆的虚构剧情选择：角色死亡后不再出现在小镇，警方会介入，法庭判刑。')+strip(btn('close','离开','good'),btn('storyDeath:'+i,'确认致死剧情')))}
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
 {name:'普通 · 二手代步车',price:2800,speed:1.7,burn:1.25,wear:1.3,color:'#9baba0'},
 {name:'中级 · 家用轿车',price:6800,speed:2.6,burn:1,wear:1,color:'#7198b1'},
 {name:'高级 · 越野SUV',price:12800,speed:4,burn:1.4,wear:.7,color:'#788c68'},
 {name:'特级 · 星陨跑车',price:26000,speed:5.5,burn:1.6,wear:1.1,color:'#ba6e58'}
 ];
 const driveStops=[['我的家',()=>homeX()],['酒店',()=>-1010],['草原月牙湖',()=>-590],['镇公所',()=>720],['百货商店',()=>395],['餐厅',()=>1128],['宠物医院',()=>1502],['警局',()=>1730],['白帆湾',()=>2185],['加油维修站',()=>2330],['车行',()=>-696]];
 const v86Page=page,v86Dispatch=dispatch,v86Render=render;
 const carInfo=()=>carModels[life().car-1];
 const carQuote=(m,from,to,vertical=0)=>{const d=Math.max(100,Math.abs(to-from)+Math.abs(vertical));return {distance:d,minutes:Math.max(5,Math.ceil(d/(75*m.speed))),fuel:Math.max(1,Math.ceil(d*m.burn/170)),wear:Math.max(1,Math.ceil(d*m.wear/700))}};
 const carScene=kind=>scene(kind);
 function dealer(){let l=life();custom('晴川车行',carScene('dealer',carInfo())+(l.car?strip(btn('startDrive','上车 · 自由驾驶','good'),btn('myCar','车辆详情')):'')+hint('购买一辆车后可跨区驾驶、接运输委托。每辆车初始油量80、车况100。现有车辆需先出售。')+carModels.map((m,i)=>row('gold',m.name,coins(m.price)+' 金币 · 速度 '+m.speed+' · '+(i===3?'星陨晶×3 + 核心×2 · ':'')+(m.burn<=1?'节油':m.burn>=1.4?'耗油较高':'普通油耗'),btn('buyCar:'+(i+1),l.car===i+1?'已拥有':l.car?'先出售旧车':S.money<m.price?'金币不足':'购买','good',!!l.car||S.money<m.price))).join('')+strip(btn('myCar','我的车辆'),btn('site:garage','加油维修')))}
 function garage(){let l=life(),m=carInfo();custom('加油维修站',carScene('garage',m)+(m?row('gold',m.name,'油量 '+l.fuel+'/100 · 车况 '+l.carCondition+'/100')+strip(btn('refuel:25','加油'+Math.min(25,100-l.fuel)+' · '+3*Math.min(25,100-l.fuel),'good',l.fuel===100),btn('refuel:100','加满 · '+((100-l.fuel)*3), '',l.fuel===100),btn('repairCar','维修 · '+((100-l.carCondition)*4),'good',l.carCondition===100)):hint('你还没有车辆。'))+strip(btn('myCar','我的车辆'),btn('site:dealer','车行')))}
 function carPage(){let l=life(),m=carInfo();if(!m)return enterSite(-696,'dealer');custom('我的车辆 · '+m.name,scene('drive')+strip(btn('startDrive','上车 · 自由驾驶','good'),btn('site:garage','加油维修'))+row('gold','油量 '+l.fuel+'/100','车况 '+l.carCondition+'/100 · 累计出行 '+l.driveCount+' 次 · 行驶 '+l.mileage+' 游戏距离单位')+hint('按住上下左右键开车，松开减速。也可以选目的地自动驾驶。步行取车需 '+Math.ceil(Math.hypot(hero.x-l.carX,hero.y-l.carY)/120)+' 分钟。')+driveStops.map(([n,x],i)=>{let q=carQuote(m,l.carX,x(),l.carY-275);return row(null,n,q.minutes+' 分钟 · 油耗 '+q.fuel+' · 车况 -'+q.wear,btn('driveConfirm:'+i,'前往','good'))}).join('')+strip(btn('carDelivery','运输委托'),btn('site:garage','加油维修'),btn('sellCarConfirm','出售车辆')))}
 function driveConfirm(i){let m=carInfo(),l=life(),d=driveStops[i];if(!m||!d)return;let q=carQuote(m,l.carX,d[1](),l.carY-275),walk=Math.ceil(Math.hypot(hero.x-l.carX,hero.y-l.carY)/120);custom('驾驶前往 '+d[0],carScene('drive',m)+hint('取车步行 '+walk+' 分钟 · 驾驶 '+q.minutes+' 分钟 · 油量 -'+q.fuel+' · 车况 -'+q.wear)+strip(btn('driveGo:'+i,'确认出发','good'),btn('myCar','返回')))}
 function arrive(i){if(driveStops[i])startDrive(i)}
 function deliveryCar(){let l=life();custom('运输委托 · 城镇配送',carScene('drive',carInfo())+hint('每天一次：将2份番茄从菜园送往酒店。奖励320金币，消耗车辆油量、车况和游戏时间。')+strip(btn('carDeliveryRun','接受并配送','good',!l.car||l.deliveryDay===S.day||S.items[3]<2),btn('farm','准备番茄'),btn('myCar','返回')))}
 const itemTargets={0:'enterHome',1:'pets',2:'pets',9:'inventoryLife',16:'farm',17:'farm',18:'fish'};
 const usable=new Set([3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27]);
 let shopFilter=0;
 const shopGroups=[['全部',null],['食物',[10,11,13,24]],['生活',[0,3,4,5,9,12,20,23,26]],['宠物',[1,2,14,15,25]],['农业',[6,16,17,18]],['社交收藏',[7,8,19]],['汽车',[21,22,27]]];
 const goodsIcon=i=>[10,11,13,24].includes(i)?'bread':[1,2,14,15,25].includes(i)?'heart':[6,18].includes(i)?'fish':[16,17].includes(i)?'farm':i===19?'gift':[21,22,27].includes(i)?'work':'bag';
 function shopTabs(){return '<div class="shopTabs">'+shopGroups.map(([name],i)=>button('shopFilter:'+i,name,'shopChip'+(shopFilter===i?' selected':''))).join('')+'</div>'}
 function itemsShop(){let l=life(),chosen=shopGroups[shopFilter]?.[1];custom('综合百货 · 生活道具',scene('goods','商品货架')+'<div class="shopLead"><b>生活用品商店</b><small>金币 '+coins(S.money)+' · '+catalog.length+'种商品</small></div>'+shopTabs()+catalog.map((d,i)=>chosen&&!chosen.includes(i)?'':row(goodsIcon(i),d[0],d[2]+' · 持有 '+l.goods[i],btn('goodsBuy:'+i,d[1]+' 金币购买','good',S.money<d[1]||l.goods[i]>=999))).join('')+strip(btn('inventoryLife','我的道具'),btn('close','离开')))}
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
 if(op==='buyCar'){let m=carModels[i-1];if(!m||l.car)return dealer();const a=advState();if(i===4&&(a.mat[6]<3||a.mat[7]<2)){toast('特级车需要星陨晶×3、遗迹核心×2');return dealer()}if(spend(m.price,30)){if(i===4){a.mat[6]-=3;a.mat[7]-=2}l.car=i;l.fuel=80;l.carCondition=100;l.carX=-696;l.carY=275;l.carFacing='right';save();hud();toast('购买成功：'+m.name)}return dealer()}
 if(op==='sellCarConfirm'){let m=carInfo();if(!m)return dealer();return custom('出售车辆',hint(m.name+' · 回收价 '+Math.floor(m.price*.6*l.carCondition/100)+' 金币')+strip(btn('sellCar','确认出售','good'),btn('myCar','取消')))}
 if(op==='sellCar'){let m=carInfo();if(m&&spend(0,30)){set('money',S.money+Math.floor(m.price*.6*l.carCondition/100));l.car=0;l.fuel=0;l.carCondition=0;save();hud()}return dealer()}
 if(op==='refuel'){if(!l.car||![25,100].includes(i))return garage();let n=Math.min(i,100-l.fuel);if(n&&spend(n*3,10)){l.fuel+=n;save();hud()}return garage()}
 if(op==='repairCar'){if(!l.car)return garage();let n=100-l.carCondition;if(n&&spend(n*4,30)){l.carCondition=100;save();hud()}return garage()}
 if(op==='driveConfirm')return driveConfirm(i);
 if(op==='driveGo')return arrive(i);
 if(op==='carDelivery')return deliveryCar();
 if(op==='carDeliveryRun'){let m=carInfo();if(!m||l.deliveryDay===S.day||S.items[3]<2)return deliveryCar();let q=carQuote(m,550,-1010);if(l.fuel<q.fuel||l.carCondition<q.wear+10)return toast('油量或车况不足');if(spend(0,q.minutes+45+Math.ceil(Math.abs(l.carX-550)/120),8)){S.items[3]-=2;l.fuel-=q.fuel;l.carCondition-=q.wear;l.carX=-1010;l.carY=275;l.carFacing='left';l.deliveryDay=S.day;l.driveCount=Math.min(1000000,l.driveCount+1);l.mileage=Math.min(1000000000,l.mileage+q.distance);set('money',S.money+320);set('earnings',S.earnings+320);go(-1010);save();hud();toast('配送完成 +320 金币');return deliveryCar()}return}
 if(op==='shopFilter'){shopFilter=Math.max(0,Math.min(shopGroups.length-1,i));return itemsShop()}
 if(op==='inventoryLife')return itemsBag();
 if(op==='itemUse')return itemUse(i,j);
 if(op==='goodsBuy'||op==='goodsSell'){let d=catalog[i];if(!d)return;if(op==='goodsBuy'&&l.goods[i]<999&&spend(d[1],5)){l.goods[i]++;save();hud();toast('购买 '+d[0]);return itemsShop()}if(op==='goodsSell'&&l.goods[i]&&spend(0,5)){l.goods[i]--;set('money',S.money+Math.floor(d[1]/2));save();hud();return itemsBag()}return}
 if(op==='cast'){if(S.casts>=5)return toast('今日垂钓次数已用完');return v86Dispatch(cmd)}
 if(op==='catch'&&menu==='reel'){let pos=needle(),extra=(l.goods[6]?8:0)+(l.goods[18]?15:0),hit=pos>=Math.max(0,fishTarget-extra/2)&&pos<=Math.min(100,fishTarget+25+extra/2);if(action(18,+hit,0,hit?'河鱼 × 2':'鱼溜走了')){if(l.goods[18])l.goods[18]--;save();return page('fish')}return}
 return v86Dispatch(cmd)
 };
 // @DRIVING@
 // @COMBAT@
 // @ADVENTURE@
 // @LOADOUT@
 // @FRONTIER@
 // @ADVENTURE_WORLD@
 // @GEAR_UI@

 // v9.4 family and playable adult descendants. Family is serialized with the existing life save.
 function familyNormalize(v){
  const x={parent:clean(v?.parent||prefs.name),active:0,pregnancy:null,children:[],lastPlan:0,petTeam:511};
  const integer=(n,max)=>Number.isSafeInteger(n)?Math.max(0,Math.min(max,n)):0;
  x.lastPlan=integer(v?.lastPlan,S.day);x.petTeam=v?.petTeam===undefined?511:integer(v.petTeam,511);
  if(v?.pregnancy&&S.spouse&&Number.isSafeInteger(v.pregnancy.due)&&v.pregnancy.due>0&&v.pregnancy.due<=S.day+7)x.pregnancy={due:v.pregnancy.due,partner:integer(v.pregnancy.partner,3)};
  if(Array.isArray(v?.children))x.children=v.children.slice(0,4).filter(c=>c&&typeof c==='object').map((c,i)=>({name:clean(c.name||('小宝'+(i+1))),born:Math.max(1,integer(c.born,S.day)),sex:c.sex==='女'?'女':'男',bond:integer(c.bond,100),careDay:integer(c.careDay,S.day),adventure:c.adventure}));
  const n=integer(v?.active,x.children.length);if(n&&S.day-x.children[n-1].born>=30)x.active=n;
  return x;
 }
 function familyState(){const l=life();return l.family||(l.family=familyNormalize(null))}
 function familyActive(){const f=familyState();return f.active?f.children[f.active-1]:null}
 function familyStage(c){const d=Math.max(0,S.day-c.born);return d>=30?'成年':d>=15?'少年':d>=7?'儿童':'婴幼儿'}
 function familyBusy(){const a=advState();return !!(a.run||a.arena)}
 function familyPage(){
  const f=familyState(),c=familyActive();let h=scene('home','家庭客厅')+row('p00','当前角色：'+prefs.name,c?'成年子女 · 独立战斗存档':'原始主角 · 家庭管理',btn('familySwitch:0','切回主角','good',!c||familyBusy()));
  h+=hint('全家共用地图、房产、金币和经营资产；成年子女可切换为可操作角色，使用原有地图、矿洞、制造、装备及分区战斗。角色各自保存战斗等级、装备和副本记录。');
  if(!c){
   h+=row('heart',S.spouse?'伴侣：'+people[S.spouse-1]:'尚未结婚',S.spouse?'成年伴侣共同决定是否组建家庭':'先通过居民社交提升好感并完成婚礼',S.spouse?btn('familyPlan','共同备孕','good',!!f.pregnancy||f.children.length>=4||f.lastPlan===S.day||S.hearts[S.spouse-1]<90):btn('heart','居民社交','good'));
   if(f.pregnancy)h+=row('heart','孕期 · '+Math.max(0,f.pregnancy.due-S.day)+'天后可生产','可前往诊所产检，完成7个游戏日孕期',btn('familyCheck','产检')+btn('familyBirth','迎接宝宝','good',S.day<f.pregnancy.due));
  }
  h+=hint('子女最多4位；出生7日进入儿童期，15日少年期，30日成年。婴幼儿和未成年角色不参与战斗。');
  for(let i=0;i<f.children.length;i++){const k=f.children[i],adult=familyStage(k)==='成年',lv=advLv(k.adventure||{xp:0});h+=row('p00',k.name+' · '+k.sex+' · '+familyStage(k),'出生第'+k.born+'天 · 亲密度 '+k.bond+(adult?' · 战斗 Lv.'+lv:''),btn('familyCare:'+(i+1),'陪伴照顾','',!!c||k.careDay===S.day)+btn('familySwitch:'+(i+1),f.active===i+1?'操控中':adult?'切换角色':'成长中','good',!adult||f.active===i+1||familyBusy()));}
  if(!f.children.length)h+=hint('暂时没有宝宝。');
  custom('恋爱与家庭 · 子女养成',h+strip(btn('lifeDirectory','全部功能'),btn('enterHome','回家'),btn('adv','矿洞'),btn('advArena','战斗区'),btn('advPet','宠物上阵')));
 }
 function familyCommand(cmd){
  const [op,arg]=cmd.split(':');if(!op.startsWith('family'))return false;
  const f=familyState(),c=familyActive(),i=Number(arg||0),k=f.children[i-1];
  if(op==='family'){familyPage();return true}
  if(op==='familySwitch'){
   if(!Number.isInteger(i)||i<0||i>f.children.length||i===f.active||familyBusy()||i&&familyStage(k)!=='成年'){toast('角色未成年或当前战斗尚未结束');return true}
   if(f.active&&c)c.name=clean(prefs.name);else f.parent=clean(prefs.name);
   if(aw)awExit();f.active=i;prefs.name=i?k.name:f.parent;save();hud();familyPage();toast('已切换至 '+prefs.name);return true
  }
  if(c){toast('家庭生育及照顾操作请由原主角完成');return true}
  if(op==='familyPlan'){
   if(!S.spouse||S.hearts[S.spouse-1]<90||f.pregnancy||f.children.length>=4||f.lastPlan===S.day)return true;
   custom('共同备孕',scene('rest','夜晚卧室')+dialog('你与伴侣都已成年，彼此同意尝试组建家庭。亲密时刻以夜晚淡出表示。')+hint('确认后消耗30分钟和5体力，可能开启7天孕期。')+strip(btn('familyConfirm','双方同意 · 开始备孕','good'),btn('family','暂不考虑')));return true
  }
  if(op==='familyConfirm'){
   if(!S.spouse||S.hearts[S.spouse-1]<90||f.pregnancy||f.children.length>=4||f.lastPlan===S.day)return true;
   if(!spend(0,30,5))return true;f.lastPlan=S.day;
   if(Math.random()<0.55){f.pregnancy={due:S.day+7,partner:S.spouse};toast('家庭迎来好消息，孕期开始')}else toast('今天没有怀孕，可以明天再尝试');
  }else if(op==='familyCheck'){
   if(!f.pregnancy)return true;if(!spend(50,20))return true;toast('产检完成，预计第'+f.pregnancy.due+'天生产');
  }else if(op==='familyBirth'){
   if(!f.pregnancy||S.day<f.pregnancy.due||f.children.length>=4)return true;
   custom('宝宝出生 · 取名',scene('clinic','诊所产房')+dialog('新的家庭成员即将到来！')+'<input id="babyName" maxlength="5" aria-label="宝宝姓名" placeholder="给宝宝取名">'+strip(btn('familyName','确认出生','good'),btn('family','返回')));return true
  }else if(op==='familyName'){
   if(!f.pregnancy||S.day<f.pregnancy.due||f.children.length>=4||!$('#babyName'))return true;
   const name=clean($('#babyName').value||'小宝'+(f.children.length+1));if(!spend(0,20))return true;
   f.children.push({name,born:S.day,sex:Math.random()<.5?'男':'女',bond:50,careDay:0});f.pregnancy=null;toast(name+' 出生啦！');
  }else if(op==='familyCare'){
   if(!k||k.careDay===S.day)return true;if(!spend(15,20,3))return true;k.bond=Math.min(100,k.bond+10);k.careDay=S.day;toast('陪伴完成，亲密度增加');
  }else return true;
  save();hud();familyPage();return true
 }

 // @STORY_DATA@
 // @STORY_ENGINE@
 // V8.7: a single reliable touch-friendly directory and visible release identifier.


 // v10.1: shared household economy, wall-clock daily quotas and warehouse.
 const econKey=saveKey+'.quota';
 const dayReal=()=>Math.floor((Date.now()+8*3600000)/86400000);
 const limits={harvest:3,sell:3,shift:3,job:2,delivery:1,fish:5,herd:5,service:1,rent:3,hotel:2,goods:3,freelance:1,quest:3,story:3,crime:1,truck:2};
 const quotaNames={harvest:'收菜',sell:'杂货出售',shift:'经营营业',job:'打工',delivery:'配送',fish:'钓鱼',herd:'牧场',service:'巡逻',rent:'收租',hotel:'酒店营业',goods:'道具出售',freelance:'自由职业',quest:'委托',story:'剧情结算',crime:'冲突收益',truck:'餐饮车营业'};
 function econ(){let e=life().economy;if(!e||typeof e!=='object')e=life().economy={};if(!e.buy||typeof e.buy!=='object')e.buy={};if(!Array.isArray(e.box))e.box=[1,0,0,0];e.box=[Math.max(1,ai(e.box[0],99)),...e.box.slice(1,4).map(n=>ai(n,99))];while(e.box.length<4)e.box.push(0);e.debt=ai(e.debt,1000000000);e.repairs=ai(e.repairs,1000000000);return e}
 function quota(){let d={day:dayReal(),counts:{}};try{const v=JSON.parse(localStorage.getItem(econKey)||'null');if(v&&Number.isInteger(v.day)&&v.day>=d.day&&v.counts&&typeof v.counts==='object')d=v}catch{}return d}
 farmDaily=()=>ai(quota().counts.harvest,999);
 function quotaOK(k){if(!k)return true;const d=quota();if(ai(d.counts[k],999)>=limits[k]){toast('今日'+quotaNames[k]+'次数已用完，现实时间次日 00:00（UTC+8）重置');return false}return true}
 function quotaUse(k){if(!k)return;const d=quota();d.counts[k]=ai(d.counts[k],999)+1;try{localStorage.setItem(econKey,JSON.stringify(d))}catch{}}
 const oldQuotaAction=action;
 action=function(op,i=0,j=0,msg=''){const k=({2:'sell',6:'harvest',9:'shift',16:'job',17:'delivery',18:'fish',24:'herd',31:'service',32:'crime'})[op];if(!quotaOK(k))return false;if(op===2)j=Math.min(j,20);const ok=oldQuotaAction(op,i,j,msg);if(ok)quotaUse(k);return ok};
 const boxNames=['普通仓库箱子','高级仓库箱子','顶级仓库箱子','特级仓库箱子'],boxSlots=[40,100,250,600],boxPrices=[250,1000,4500,18000],gearCells=[6,3,4,6,3,4,3];
 function warehouseCap(){return econ().box.reduce((n,q,i)=>n+q*boxSlots[i],0)}
 function warehouseRoster(){advState();return [life().adventure,...familyState().children.map(c=>c.adventure)].filter(Boolean)}
 function warehouseLoad(){return warehouseRoster().reduce((n,a)=>n+(Array.isArray(a.gear)?a.gear.reduce((m,r,s)=>m+(Array.isArray(r)?r.reduce((v,q)=>v+ai(q,1000000000)*(gearCells[s]||1),0):0),0):0),0)}
 function warehouseRoom(s,n=1){return s>=7||warehouseLoad()+n*gearCells[s]<=warehouseCap()}
 function marketPrice(s,t){const e=econ(),key=s+':'+t,v=e.buy[key],age=Math.max(0,dayReal()-(v?.day||0)),d=Math.max(0,ai(v?.n,100)-age*3);return Math.round(acost(s,t)*(1+Math.min(2,d*.2)))}
 function marketBuy(s,t){const e=econ(),key=s+':'+t,v=e.buy[key],age=Math.max(0,dayReal()-(v?.day||0));e.buy[key]={day:dayReal(),n:Math.min(100,Math.max(0,ai(v?.n,100)-age*3)+1)}}
 function repairPay(){const e=econ(),paid=Math.min(S.money,e.debt);if(paid){set('money',S.money-paid);e.debt-=paid;e.repairs=Math.min(1000000000,e.repairs+paid)}return !e.debt}
 function repairReady(){if(repairPay()){return true}asave();toast('装备维修欠款 '+econ().debt+' 金币，结清后可继续战斗');return false}
 function battleRepair(a){const e=econ(),cost=[0,2,3].reduce((n,s)=>n+(a.eq[s]||0)*({0:2,2:3,3:4})[s],0);if(!cost)return;e.debt=Math.min(1000000000,e.debt+cost);repairPay();toast('枪械 / 头盔 / 胸甲维修 '+cost+' 金币'+(e.debt?' · 尚欠 '+e.debt:''))}
 function warehousePage(){const a=advState(),e=econ(),used=warehouseLoad(),cap=warehouseCap(),d=quota();let h=hint('装备占格：枪械6、刀具3、头盔4、胸甲6、胸挂3、背包4、矿镐3。全家共用仓库；旧装备超容不删除，扩容前新掉落进入待入库。')+row('bag','装备仓库 '+used+' / '+cap,'维修欠款 '+e.debt+' · 累计维修 '+e.repairs,btn('warehouseRepair','结清维修','good',!e.debt))+'<div style="display:grid;grid-template-columns:repeat(10,1fr);gap:3px">'+Array.from({length:Math.min(100,cap)},(_,i)=>'<i style="aspect-ratio:1;border:1px solid #849b96;border-radius:3px;background:'+(i<used?'#5b927d':'#263b40')+'"></i>').join('')+'</div><h3>仓库箱子</h3>'+boxNames.map((n,i)=>row('bag',n+' × '+e.box[i],boxSlots[i]+' 格 · '+boxPrices[i]+' 金币',btn('warehouseBox:'+i,'购买','good',S.money<boxPrices[i]||e.box[i]>=99))).join('')+'<h3>全家装备</h3>'+warehouseRoster().map((v,j)=>'<h4>角色 '+(j+1)+'</h4>'+(v.gear||[]).flatMap((r,s)=>r.map((n,t)=>n?row('bag',aname(s,t+1)+' × '+n,'占 '+n*gearCells[s]+' 格'):'' )).join('')+'<h4>矿物 / 弹药 / 药品</h4>'+amats.map((n,i)=>v.mat?.[i]?row('gold',n+' × '+v.mat[i],aval[i]?'单价 '+aval[i]:'制造材料'):'' ).join('')+ag.map((n,i)=>row('bag',n+'弹药 '+(v.ammo?.[i]||0)+' / 药品 '+(v.med?.[i]||0),'堆叠库存')).join('')).join('')+'<h3>待入库掉落（当前角色）</h3>'+a.overflow.map((n,j)=>n?row('bag',aname(Math.floor(j/4),j%4+1)+' × '+n,'扩容后领取',btn('warehouseClaim:'+j,'领取','good',!warehouseRoom(Math.floor(j/4)))):'' ).join('')+'<h3>生活库存</h3>'+items.map((n,i)=>S.items[i]?row(icons[i],n+' × '+S.items[i]):'').join('')+catalog.map((v,i)=>life().goods[i]?row('bag',v[0]+' × '+life().goods[i]):'').join('')+'<h3>每日经济额度</h3>'+Object.keys(limits).map(k=>row('gold',quotaNames[k],ai(d.counts[k],999)+' / '+limits[k])).join('')+hint('装备商店价格根据本机近期购买热度调整，最高基础价 3 倍；不是全服实时行情。')+strip(btn('advLootMarket','战利品回收','good'),btn('advGear','战备'),btn('lifeDirectory','功能目录'));custom('全家仓库 · 经济中心',h)}
 function warehouseCommand(cmd){const [op,st]=cmd.split(':'),i=Number(st),e=econ();if(op==='warehouse')warehousePage();else if(op==='warehouseBox'){if(Number.isInteger(i)&&i>=0&&i<4&&e.box[i]<99&&spend(boxPrices[i],0)){e.box[i]++;asave()}warehousePage()}else if(op==='warehouseRepair'){repairPay();asave();warehousePage()}else if(op==='warehouseClaim'){const a=advState(),s=Math.floor(i/4),t=i%4+1;if(Number.isInteger(i)&&i>=0&&i<28&&a.overflow[i]&&warehouseRoom(s)){a.overflow[i]--;agrant(a,s,t);asave()}warehousePage()}else return false;return true}


 // v10.3 life expansion
 const ftNames=['普通菜地','高级菜地','超级菜地'],ftPrice=[450,1600];
 const ftNew=[['土豆',12,2,18,'🥔'],['玉米',15,2,21,'🌽'],['胡萝卜',10,1,15,'🥕'],['南瓜',22,3,36,'🎃'],['辣椒',18,2,26,'🌶️'],['蓝莓',25,3,45,'🫐'],['葡萄',28,3,48,'🍇'],['西瓜',35,3,60,'🍉'],['香菇',16,2,24,'🍄'],['生菜',8,1,12,'🥬'],['茄子',14,2,20,'🍆'],['香草',20,2,34,'🌿']];
 const ftCrops=[...crops.map((n,i)=>[n,C.buyPrice(i),i+1,C.sellPrice(i+3),['🍅','🥬','🍓'][i]]),...ftNew];
 const ftChecked=new WeakSet();
 function ftAdvance(f){
 if(f.lastGrowthDay===S.day)return f;f.lastGrowthDay=S.day;
 for(const q of f.plots){if(!q||!Number.isInteger(q.checked))continue;
  let d=q.checked;while(d<S.day&&d<q.ready){if(q.watered!==d&&!C.weather(d))q.ready++;d++}q.checked=S.day
 }return f
}
function ftState(){let f=life().farmPlus;if(!f||typeof f!=='object')f=life().farmPlus={};if(ftChecked.has(f))return ftAdvance(f);f.lv=alist(f.lv,48,2);f.open=clamp(Number.isInteger(f.open)?f.open:6,6,48);f.sel=ai(f.sel,47);f.seed=alist(f.seed,12,9999);f.stock=alist(f.stock,12,99999);f.plots=Array.from({length:48},(_,i)=>{const q=f.plots?.[i];if(!q||!Number.isInteger(q.c)||!ftCrops[q.c]||!Number.isInteger(q.ready)||q.ready<=0)return null;const out={c:q.c,ready:q.ready};if(Number.isInteger(q.checked)&&q.checked>=0&&q.checked<=S.day){out.checked=q.checked;out.watered=Number.isInteger(q.watered)?q.watered:-1}return out});f.lastGrowthDay=-1;ftChecked.add(f);return ftAdvance(f)}
function ftWet(q){return !!q&&(q.watered===S.day||!!C.weather(S.day))}
 const ftSeed=(f,i)=>i<3?S.items[i]:f.seed[i-3],ftStock=(f,i)=>i<3?S.items[i+3]:f.stock[i-3];
 function farmManagement(){const f=ftState(),k=f.sel,t=f.lv[k],left=Math.max(0,3-farmDaily());let h='<div class="farmHero"><div><small>晴川生态农场</small><h2>我的菜园</h2>第 '+S.day+' 天 · '+(C.weather(S.day)?'雨天':'晴天')+'</div><div><b>'+left+'/3</b><small>今日剩余收获</small></div></div><p>已开放 '+f.open+'/48块 · 高级 '+f.lv.filter(x=>x===1).length+' · 超级 '+f.lv.filter(x=>x===2).length+'</p><div class="farmPlots">';
 for(let i=0;i<48;i++){let q=f.plots[i],v=i<6?S.plots[i]:0,c=q?q.c:v?v%10-1:-1,ready=q?S.day>=q.ready:v>0&&v<10;h+=button('farmPick:'+i,'<span class="farmSoil tier'+f.lv[i]+'">'+(i>=f.open?'🔒':c<0?'🌱':ftCrops[c][4])+'</span><b>'+ftNames[f.lv[i]]+' '+(i+1)+'</b><small>'+(i>=f.open?'未开放':c<0?'空地':ready?'成熟可采摘':q?'还需 '+(q.ready-S.day)+' 天':'生长中')+'</small>','farmPlot'+(i===k?' selected':''))}
 h+='</div><h3>'+ftNames[t]+' '+(k+1)+'号地</h3>';if(k>=f.open)h+=btn('farmExpand','开垦下一块 · '+(600+(f.open-6)*250)+' 金','good',f.open===48);else{let q=f.plots[k],v=k<6?S.plots[k]:0;h+=hint('普通/高级/超级产量为4/6/8份；全部菜地共用现实每日3次收获额度。新作物每天浇水或遇雨才生长；金色标记代表成熟，蓝色标记需要浇水。')+strip(btn('farmUpgrade',t===2?'已满级':'升级 '+ftPrice[t]+' 金','good',t===2||!!q||!!v),q?btn(S.day>=q.ready?'farmHarvest':'farmWater',S.day>=q.ready?'采摘':'浇水','good',S.day>=q.ready?!left:ftWet(q)):v?btn('farmLegacy',v<10?'采摘':'浇水','good',v<10?!left:!!S.water[k]||!!C.weather(S.day)):'');if(!q&&!v)h+='<div class="farmSeeds">'+ftCrops.map((c,i)=>'<div><span>'+c[4]+'</span><b>'+c[0]+'</b><small>种子 '+ftSeed(f,i)+' · '+c[2]+'天</small>'+strip(btn('farmBuy:'+i,'买种 '+c[1]+'金'),btn('farmPlant:'+i,'种植','good',!ftSeed(f,i)))+'</div>').join('')+'</div>'}
 h+='<h3>农场库存</h3>'+ftCrops.map((c,i)=>ftStock(f,i)?row('seed',c[0]+' × '+ftStock(f,i),'单价 '+(i<3?C.sellPrice(i+3):c[3])+' 金币',i<3?btn('sell','杂货铺出售'):btn('farmSell:'+i,'出售最多20件','good')):'').join('')+strip(btn('foodTrucks','餐饮车'),btn('lifeDirectory','返回目录'));custom('晴川农场 · 独立菜园',h)}

 // v10.6 original pixel-world farm and unified item grids.
 const pxCropColors=[['#b73132','#f46c4d'],['#447e37','#9bc65d'],['#b82e50','#ff7a88'],['#a57543','#e5b56e'],['#c39729','#ffe26a'],['#da692b','#ffb35c'],['#c86d25','#ffb94c'],['#a33438','#f36a54'],['#445597','#91b2e4'],['#725096','#bd85cf'],['#438b45','#a9cc5b'],['#9b6e58','#e7c6aa'],['#498b45','#a6d36b'],['#5c3d86','#a57ac1'],['#4f8f58','#a9d998']];
 const pxCropArt=(i,seed=false)=>{let [d,l]=pxCropColors[i]||pxCropColors[0];if(seed)return '<svg viewBox="0 0 32 32"><path d="M8 5H24L22 10 27 15V27H5V15L10 10Z" fill="#aa713d" stroke="#65472f" stroke-width="2"/><rect x="8" y="15" width="16" height="8" fill="#f1d59a"/><rect x="12" y="17" width="8" height="4" fill="'+l+'"/></svg>';let body=i===1||i===12||i===14?'<path d="M5 18L3 9 10 10 11 3 16 10 23 4 24 12 29 13 25 25 17 29 7 25Z" fill="'+d+'" stroke="#315833" stroke-width="2"/><path d="M7 12L15 22 17 10 23 17 17 26" fill="none" stroke="'+l+'" stroke-width="3"/>':i===4||i===5||i===7||i===13?'<path d="M11 9Q23 3 25 14L20 26 13 30 7 24 8 15Z" fill="'+d+'" stroke="#65513a" stroke-width="2"/><path d="M13 12L13 23M18 11L18 20" stroke="'+l+'" stroke-width="3"/><path d="M13 9L8 3 16 6 24 2 21 10" fill="#5e9d43"/>':i===8||i===9?'<g fill="'+d+'" stroke="#4b4768"><circle cx="10" cy="13" r="6"/><circle cx="21" cy="13" r="6"/><circle cx="15" cy="22" r="7"/></g><path d="M9 9L12 7M20 9L23 8M13 19L16 18" stroke="'+l+'" stroke-width="2"/><path d="M14 6L20 1 24 5" fill="#538a41"/>':'<path d="M7 12Q16 5 25 12L29 21 24 28H9L3 21Z" fill="'+d+'" stroke="#694a36" stroke-width="2"/><path d="M8 17L13 11 19 12 12 19" fill="'+l+'"/><path d="M12 11L8 6 15 8 20 3 24 7 19 12" fill="#49813e"/>';return '<svg viewBox="0 0 32 32">'+body+'</svg>'};
 const pfProducts=['果酱','果汁','腌菜','干果'];
 const pfChecked=new WeakSet();
 function pfState(){let v=life().pixelFarm;if(!v||typeof v!=='object')v=life().pixelFarm={};if(pfChecked.has(v))return v;v.seed=ai(v.seed,14);v.tool=ai(v.tool,4);v.machine=Array.from({length:24},(_,i)=>{const q=v.machine?.[i];return q&&typeof q==='object'?{owned:!!q.owned,c:ai(q.c,14),ready:ai(q.ready,1000000000),kind:ai(q.kind,3)}:{owned:false,c:0,ready:0,kind:i%4}});v.products=alist(v.products,4,99999);if(!v.chest||typeof v.chest!=='object'||Array.isArray(v.chest))v.chest={};for(const k of Object.keys(v.chest)){if(!/^(l|s|c|m|g|p):[0-9]+$/.test(k)||!Number.isInteger(v.chest[k])||v.chest[k]<=0||v.chest[k]>99999)delete v.chest[k]}pfChecked.add(v);return v}
 const pfLayer=document.createElement('section');pfLayer.id='pixelFarm';pfLayer.hidden=true;document.body.append(pfLayer);
 pfLayer.innerHTML='<canvas id="pfCanvas" aria-label="晴川河湾农场地图"></canvas><header id="pfHud"></header><div id="pfMapNote">点击地块或设施，人物会走过去</div><div id="pfPrompt" hidden></div><footer id="pfToolbar"></footer>';
 const pfCanvas=pfLayer.querySelector('canvas'),pfCtx=pfCanvas.getContext('2d');let pfFrame=0,pfLast=0,pfCam={x:0,y:0,w:1,h:1},pfHero={x:490,y:445},pfTarget=null,pfPending=null,pfPath=[],pfSelected=-1,pfPane='',pfMachine=0,pfFacing=1,pfWalk=0;
 const pfSize={w:1248,h:880};
 const pfPlots=Array.from({length:48},(_,i)=>({x:330+(i%8)*67,y:310+Math.floor(i/8)*65,w:58,h:55}));
 const pfMachines=Array.from({length:24},(_,i)=>({x:890+(i%6)*48,y:216+Math.floor(i/6)*48,w:39,h:40}));
 const pfSites=[{x:290,y:190,w:158,h:112,cmd:'pfHouse',name:'农舍'},{x:630,y:130,w:145,h:140,cmd:'pfGreenhouse',name:'温室'},{x:178,y:410,w:58,h:52,cmd:'pfChest',name:'储物箱'},{x:195,y:525,w:55,h:52,cmd:'pfMarket',name:'出货箱'},{x:872,y:502,w:178,h:105,cmd:'pfWorkshop',name:'加工工坊'},{x:875,y:655,w:166,h:90,cmd:'pfTrucks',name:'餐饮车区'},{x:470,y:795,w:170,h:56,cmd:'pfExit',name:'返回小镇'}];
 function pfRect(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
 function pfEllipse(g,x,y,rx,ry,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill()}
 function pfPoly(g,pts,c){g.fillStyle=c;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()}
 function pfLabel(g,t,x,y,c='#fff1bf'){g.font='bold 11px sans-serif';g.textAlign='center';g.lineWidth=3;g.strokeStyle='#304735';g.strokeText(t,x,y);g.fillStyle=c;g.fillText(t,x,y)}
 function pfTree(g,x,y,k){pfEllipse(g,x,y,26,9,'#244b3790');pfRect(g,x-5,y-50,10,51,'#755331');pfRect(g,x-5,y-47,3,47,'#a07c47');if(k%2){for(let j=0;j<3;j++)pfPoly(g,[[x,y-93+j*22],[x-28-j*3,y-45+j*17],[x+28+j*3,y-45+j*17]],['#234f39','#326f45','#45844a'][j]);}else{pfEllipse(g,x,y-61,33,29,'#295e3a');pfEllipse(g,x-12,y-70,23,21,'#438b47');pfEllipse(g,x+14,y-66,22,20,'#397b42');pfEllipse(g,x-5,y-80,14,10,'#63a54c')}}
 function pfHouseArt(g,x,y,w,h,green=false){pfEllipse(g,x+w/2,y+h+2,w*.53,12,'#284b3780');pfRect(g,x,y+40,w,h-40,green?'#84aaa2':'#ba8b58');pfRect(g,x+4,y+44,w-8,h-48,green?'#59898b':'#d2ae75');if(green){pfPoly(g,[[x-4,y+42],[x+w/2,y],[x+w+4,y+42]],'#9bc4be');for(let j=0;j<5;j++){pfRect(g,x+8+j*(w-16)/5,y+45,3,h-47,'#d7e0c7');pfRect(g,x+4,y+66+j*14,w-8,2,'#3e777a')}}else{for(let j=0;j<5;j++)pfRect(g,x+4,y+45+j*12,w-8,2,'#9f744b');pfPoly(g,[[x-12,y+46],[x+w/2,y-7],[x+w+12,y+46]],'#714c3d');for(let j=0;j<5;j++){const z=j*8;pfRect(g,x+w/2-10-z*1.5,y+z,w/5+z*3,3,'#98694e')}pfRect(g,x+w*.15,y+58,30,26,'#694d39');pfRect(g,x+w*.15+3,y+61,24,20,'#8cc3d1');pfRect(g,x+w*.15+14,y+61,3,20,'#e8d29d')}pfRect(g,x+w/2-13,y+h-43,26,43,'#654c35');pfRect(g,x+w/2-9,y+h-39,18,39,'#98794e');pfRect(g,x+w/2+5,y+h-19,3,3,'#f1cf78');pfRect(g,x+w/2-22,y+h,44,6,'#887b64')}
 function pfCropDraw(g,i,x,y,ready){const [d,l]=pxCropColors[i]||pxCropColors[0];pfRect(g,x-2,y-12,4,12,'#356d36');pfPoly(g,[[x,y-5],[x-10,y-13],[x-3,y-15],[x,y-8]],'#569c45');pfPoly(g,[[x,y-8],[x+10,y-15],[x+5,y-18]],'#7eb54a');if(ready){pfEllipse(g,x,y-16,i===6||i===10?9:6,i===4||i===5?9:6,d);pfRect(g,x-3,y-19,4,3,l)}}
 function pfFit(){const b=pfCanvas.getBoundingClientRect();if(!b.width||!b.height)return;const d=Math.min(2,devicePixelRatio||1),w=Math.round(b.width*d),h=Math.round(b.height*d);if(pfCanvas.width!==w||pfCanvas.height!==h){pfCanvas.width=w;pfCanvas.height=h}const scale=Math.max(.56,Math.min(1.45,b.width/760),b.height/pfSize.h,b.width/pfSize.w);pfCam.w=b.width/scale;pfCam.h=b.height/scale;pfCam.x=clamp(pfHero.x-pfCam.w/2,0,Math.max(0,pfSize.w-pfCam.w));pfCam.y=clamp(pfHero.y-pfCam.h/2,0,Math.max(0,pfSize.h-pfCam.h));pfCtx.setTransform(w/pfCam.w,0,0,h/pfCam.h,-pfCam.x*w/pfCam.w,-pfCam.y*h/pfCam.h);pfCtx.imageSmoothingEnabled=false}
 function pfDraw(ms){if(pfLayer.hidden)return;const dt=Math.min(.05,(ms-pfLast)/1000||0);pfLast=ms;if(pfTarget){const dx=pfTarget.x-pfHero.x,dy=pfTarget.y-pfHero.y,d=Math.hypot(dx,dy);if(d<5){pfTarget=pfPath.shift()||null;if(!pfTarget){const cmd=pfPending;pfPending=null;if(cmd)pfArrive(cmd)}}else{const step=Math.min(d,190*dt);pfHero.x+=dx/d*step;pfHero.y+=dy/d*step;if(Math.abs(dx)>2)pfFacing=dx>0?1:-1;pfWalk+=dt*11}}if(pfLayer.hidden)return;pfFit();const g=pfCtx,f=ftState(),v=pfState();pfRect(g,0,0,1248,880,'#82a64d');
 for(let y=Math.max(0,Math.floor(pfCam.y/16)*16);y<Math.min(880,pfCam.y+pfCam.h+16);y+=16)for(let x=Math.max(0,Math.floor(pfCam.x/16)*16);x<Math.min(1248,pfCam.x+pfCam.w+16);x+=16){const n=(x*37+y*83+x*y*13)%97;if(n<18)pfRect(g,x+3,y+7,5,2,'#6a943f');else if(n>83){pfRect(g,x+8,y+3,3,5,'#a4bc63');if(n>94)pfRect(g,x+9,y+2,3,2,'#f3d38c')}}
 // River and moving water, footbridge, farm paths.
 pfPoly(g,[[0,0],[148,0],[105,130],[143,240],[100,385],[132,517],[83,670],[142,880],[0,880]],'#4f7b52');pfPoly(g,[[0,0],[125,0],[83,130],[121,240],[77,385],[109,517],[61,670],[119,880],[0,880]],'#388caa');
 for(let j=0;j<58;j++){const y=(j*31+ms*.025)%880,x=8+(j*37)%49;pfRect(g,x,y,12+j%12,2,'#70bdd0');if(j%4===0)pfRect(g,x+4,y+4,8,1,'#b2d6cd')}
 pfRect(g,52,399,122,51,'#655334');for(let j=0;j<12;j++)pfRect(g,55+j*10,403,8,42,'#ba9a60');pfRect(g,49,398,128,5,'#e2c48b');pfRect(g,49,446,128,5,'#e2c48b');
 pfRect(g,247,273,595,29,'#c7b77b');pfRect(g,264,273,35,516,'#c7b77b');pfRect(g,297,720,575,37,'#c7b77b');pfRect(g,861,175,25,583,'#c7b77b');pfRect(g,497,755,45,102,'#c7b77b');
 for(let j=0;j<38;j++){let x=170+(j*163)%1060,y=j%2?85+(j*19)%45:824+(j*11)%40;pfTree(g,x,y,j)}
 for(let j=0;j<11;j++)pfTree(g,1180+(j%2)*38,120+j*62,j);
 pfHouseArt(g,290,180,158,112);pfLabel(g,'农舍',369,305);pfHouseArt(g,630,130,145,140,true);pfLabel(g,'温室',702,281);
 // Fence and real planted tiles.
 for(let i=0;i<pfPlots.length;i++){const a=pfPlots[i],q=f.plots[i],legacy=i<6?S.plots[i]:0,c=q?q.c:legacy?legacy%10-1:-1,ready=q?S.day>=q.ready:legacy>0&&legacy<10,open=i<f.open,t=f.lv[i];pfRect(g,a.x-3,a.y-3,a.w+6,a.h+6,open?['#a27d45','#5f8f50','#d5b34e'][t]:'#698c43');pfRect(g,a.x,a.y,a.w,a.h,open?(ftWet(q)||legacy&&S.water[i]?'#684b38':['#97633e','#795842','#614d38'][t]):'#77974b');for(let j=0;j<4;j++){pfRect(g,a.x+2,a.y+3+j*13,a.w-4,3,open?'#b88752':'#88a757');pfRect(g,a.x+2,a.y+8+j*13,a.w-4,2,open?'#73523b':'#638a44')}if(open&&c>=0){for(let k=0;k<4;k++)pfCropDraw(g,c,a.x+15+(k%2)*27,a.y+25+Math.floor(k/2)*23,ready);if(ready){pfRect(g,a.x+a.w-9,a.y+2,5,5,'#f5df7b')}else if(q&&!ftWet(q)){pfRect(g,a.x+a.w-9,a.y+2,4,6,'#80cce4')}}if(!open){pfRect(g,a.x+24,a.y+22,12,11,'#53633f');pfRect(g,a.x+27,a.y+18,6,8,'#9aab66')}if(i===pfSelected){g.strokeStyle='#ffec8e';g.lineWidth=3;g.strokeRect(a.x-2,a.y-2,a.w+4,a.h+4)}pfLabel(g,''+(i+1),a.x+a.w/2,a.y+a.h-3)}
 // Workshop floor, twenty-four individually operable processing machines.
 pfRect(g,883,206,300,203,'#7e7354');for(let j=0;j<25;j++)pfRect(g,885+j*12,208,2,198,'#b7a77a');for(let i=0;i<24;i++){const a=pfMachines[i],m=v.machine[i];if(!m.owned){pfRect(g,a.x,a.y,a.w,a.h,'#716d52');g.strokeStyle='#9f9670';g.strokeRect(a.x+2,a.y+2,a.w-4,a.h-4);pfLabel(g,'+',a.x+19,a.y+26);continue}pfEllipse(g,a.x+20,a.y+37,17,5,'#403d2e');pfRect(g,a.x+5,a.y+8,30,27,m.kind===1?'#7b9b98':'#9e713f');pfEllipse(g,a.x+20,a.y+8,15,7,'#d0b27a');pfRect(g,a.x+4,a.y+15,32,3,'#4e5549');pfRect(g,a.x+4,a.y+28,32,3,'#4e5549');if(m.ready){pfRect(g,a.x+16,a.y+3,8,6,S.day>=m.ready?'#f9df7e':'#8ac1b3')}}pfLabel(g,'加工区 · 点击机器',1033,425);
 pfHouseArt(g,872,492,178,105);pfLabel(g,'加工工坊',961,609);pfRect(g,875,655,166,90,'#b9a777');for(let j=0;j<3;j++){let x=884+j*51;pfRect(g,x,670,42,35,['#b76b55','#6c9b76','#b8a15d'][j]);pfRect(g,x+5,676,30,15,'#dbe4c4');pfEllipse(g,x+9,705,6,6,'#354640');pfEllipse(g,x+33,705,6,6,'#354640')}pfLabel(g,'餐饮车区',958,731);
 for(const [x,y,col,n] of [[178,410,'#b98543','储物箱'],[195,525,'#946b42','出货箱']]){pfRect(g,x,y+12,52,34,'#644d33');pfRect(g,x+2,y+4,48,33,col);pfRect(g,x+2,y+4,48,8,'#d7ad67');pfRect(g,x+4,y+17,44,3,'#65543b');pfRect(g,x+22,y+16,9,9,'#e8d18b');pfLabel(g,n,x+26,y+60)}
 pfRect(g,470,797,170,36,'#8b7650');pfLabel(g,'返回小镇',555,820);
 cpDrawDecor(g);
 // Character sprite follows destination; a pet follows behind.
 if(pfTarget){g.strokeStyle='#f9e7a3';g.lineWidth=2;g.beginPath();g.arc(pfTarget.x,pfTarget.y,7,0,Math.PI*2);g.stroke()}
 const px=pfHero.x,py=pfHero.y,bob=pfTarget?Math.sin(pfWalk)*2:0;pfEllipse(g,px,py,14,5,'#25452f80');if(art.naturalWidth&&atlas.p00){g.save();g.translate(px,py+bob);g.scale(pfFacing,1);g.drawImage(art,...atlas['p0'+(pfTarget?1+Math.floor(pfWalk)%2:0)],-19,-42,38,42);g.restore()}else{pfRect(g,px-8,py-23,16,20,'#558c9f');pfEllipse(g,px,py-30,10,10,'#e5bd91')}if(life().pet&&petMask(advState())&256){town14CanvasAnimal(g,life().pet.type==='狗'?8:9,px-25*pfFacing,py+9,30)}if(typeof mpDrawScene==='function')mpDrawScene(g,'farm',40);pfLabel(g,prefs.name,px,py-48);if(cpState().title!=='河湾新人')pfLabel(g,cpState().title,px,py-61,'#ffe39c');
 if(C.weather(S.day)){g.strokeStyle='#c4dce177';g.lineWidth=1;for(let i=0;i<75;i++){let x=(i*97+ms*.09)%1248,y=(i*163+ms*.17)%880;g.beginPath();g.moveTo(x,y);g.lineTo(x-4,y+10);g.stroke()}}
 pfFrame=requestAnimationFrame(pfDraw)
 }
 function pfUI(){const f=ftState(),v=pfState(),k=f.sel;pfLayer.querySelector('#pfHud').innerHTML='<div><b>河湾农场</b><small>第 '+S.day+' 天 · '+Math.floor(S.minute/60)+':'+String(S.minute%60).padStart(2,'0')+' · '+(C.weather(S.day)?'雨天':'晴天')+'</small></div><div><b>'+coins(S.money)+' 金</b><small>体力 '+S.energy+'/'+C.maximum()+' · 收获 '+Math.max(0,3-farmDaily())+'/3</small></div>'+button('pfExit','×','pfClose');
 const tools=['智能耕作','播种','浇水','采摘','升级'];pfLayer.querySelector('#pfToolbar').innerHTML='<div class="pfTools">'+tools.map((n,i)=>button('pfTool:'+i,'<span>'+[icon('farm',24),pxCropArt(v.seed,true),icon('seed',24),pxCropArt(v.seed),icon('build',24)][i]+'</span><small>'+n+'</small>','pfTool'+(v.tool===i?' active':''))).join('')+button('pfSeed','<span>'+pxCropArt(v.seed,true)+'</span><small>'+ftCrops[v.seed][0]+' '+ftSeed(f,v.seed)+'</small>','pfTool')+button('pfChest','<span>'+icon('bag',24)+'</span><small>箱子</small>','pfTool')+button('pfBag','<span>'+icon('bag',24)+'</span><small>背包</small>','pfTool')+'</div><div class="pfFoot">'+button('pfManage','农场管理','pfSmall')+button('pfWorkshop','加工','pfSmall')+button('pfMap','地图','pfSmall')+button('cpHub','共建','pfSmall')+button('p16Rooms','好友','pfSmall')+'<span>'+f.open+'/48 地块</span></div>'}
 function pfHide(){if(pfLayer.hidden)return;pfLayer.hidden=true;cancelAnimationFrame(pfFrame);pfFrame=0;pfTarget=pfPending=null;pfPath=[];pfPane='';document.body.classList.remove('inPixelFarm')}
 function farmView(){if(S.crime)return;if(aw)awExit();if(!pfLayer.hidden){pfUI();pfRefreshPane();return}closeMenu();pfLayer.hidden=false;document.body.classList.add('inPixelFarm');pfPane='';pfLayer.querySelector('#pfPrompt').hidden=true;pfUI();pfLast=performance.now();cancelAnimationFrame(pfFrame);pfFrame=requestAnimationFrame(pfDraw)}
 function pfMove(x,y,cmd=null){x=clamp(x,160,1225);y=clamp(y,105,852);const size=16,w=78,h=55,at=(x,y)=>Math.round(clamp(y,105,852)/size)*w+Math.round(clamp(x,160,1225)/size),point=k=>({x:k%w*size,y:Math.floor(k/w)*size}),blocks=[...pfSites.slice(0,6).map(q=>({x:q.x+4,y:q.y+18,w:q.w-8,h:q.h-20})),...pfMachines.filter((_,i)=>pfState().machine[i].owned).map(q=>({x:q.x+6,y:q.y+7,w:q.w-12,h:q.h-12}))],free=k=>{const p=point(k);return p.x>=160&&p.x<=1225&&p.y>=105&&p.y<=852&&!blocks.some(b=>p.x>=b.x&&p.x<=b.x+b.w&&p.y>=b.y&&p.y<=b.y+b.h)};let start=at(pfHero.x,pfHero.y),end=at(x,y);const closest=k=>{if(free(k))return k;const a=point(k);let best=-1,dist=Infinity;for(let r=-5;r<=5;r++)for(let c=-5;c<=5;c++){let n=k+r*w+c;if(n>=0&&n<w*h&&free(n)){const b=point(n),d=Math.hypot(a.x-b.x,a.y-b.y);if(d<dist){best=n;dist=d}}}return best};start=closest(start);end=closest(end);if(start<0||end<0)return;const prev=new Int32Array(w*h);prev.fill(-2);prev[start]=-1;const queue=[start];for(let j=0;j<queue.length&&prev[end]===-2;j++){const k=queue[j];for(const n of [k-1,k+1,k-w,k+w])if(n>=0&&n<prev.length&&prev[n]===-2&&free(n)&&Math.abs(point(n).x-point(k).x)<=size){prev[n]=k;queue.push(n)}}if(prev[end]===-2)return toast('这里暂时无法到达');let path=[];for(let k=end;k!==-1;k=prev[k])path.push(point(k));path.reverse();if(path.length>1&&Math.hypot(path[0].x-pfHero.x,path[0].y-pfHero.y)<20)path.shift();pfPath=path;pfTarget=pfPath.shift()||point(end);pfPending=cmd}
 pfCanvas.addEventListener('click',e=>{if(pfLayer.hidden)return;const b=pfCanvas.getBoundingClientRect(),x=pfCam.x+(e.clientX-b.left)/b.width*pfCam.w,y=pfCam.y+(e.clientY-b.top)/b.height*pfCam.h;const hit=(a)=>x>=a.x-3&&x<=a.x+a.w+3&&y>=a.y-3&&y<=a.y+a.h+3;let i=pfPlots.findIndex(hit);if(i>=0){pfSelected=i;const a=pfPlots[i];pfMove(a.x+a.w/2,a.y+a.h+5,'plot:'+i);return}i=pfMachines.findIndex(hit);if(i>=0){const a=pfMachines[i];pfMove(a.x+a.w/2,a.y+a.h+5,'machine:'+i);return}const site=pfSites.find(hit);if(site){pfMove(site.x+site.w/2,site.y+site.h+7,site.cmd);return}pfPane='';pfRefreshPane();pfMove(x,y)});
 function pfArrive(cmd){const [op,raw]=cmd.split(':'),i=Number(raw),f=ftState(),v=pfState();if(op==='plot'){
 f.sel=i;const q=f.plots[i],legacy=i<6?S.plots[i]:0,ready=q?S.day>=q.ready:legacy>0&&legacy<10;
 if(i>=f.open){pfPane='plot';pfRefreshPane();return}
 pfPane='';pfRefreshPane();
 if(v.tool===4&&!q&&!legacy)return lifePlusCommand('farmUpgrade');
 if(ready&&(v.tool===0||v.tool===3)){if(!quotaOK('harvest'))return toast('今日收获次数已用完');return lifePlusCommand(q?'farmHarvest':'farmLegacy')}
 if(q&&(v.tool===0||v.tool===2)){if(ready)return toast('作物已成熟，请采摘');if(ftWet(q))return toast('今天已浇水');return lifePlusCommand('farmWater')}
 if(legacy>=10&&(v.tool===0||v.tool===2))return lifePlusCommand('farmLegacy');
 if(!q&&!legacy&&(v.tool===0||v.tool===1)){if(!ftSeed(f,v.seed)){pfPane='seed';pfRefreshPane();return toast('种子不足')}return lifePlusCommand('farmPlant:'+v.seed)}
 return toast(ready?'切换采摘工具':'当前工具不适用')
 }if(op==='machine'){pfMachine=i;const m=v.machine[i];if(m.owned&&m.ready&&S.day>=m.ready)return pfCommand('pfMachineCollect');if(m.owned&&!m.ready&&ftStock(f,v.seed))return pfCommand('pfMachineStart');pfPane='machine';pfRefreshPane();return}pfCommand(cmd)}
 function pfRefreshPane(){const el=pfLayer.querySelector('#pfPrompt'),f=ftState(),v=pfState();if(!pfPane){el.hidden=true;return}let h='';if(pfPane==='seed'){h='<h3>种子袋</h3><div class="pxSlots">'+ftCrops.map((c,i)=>button('pfChoose:'+i,pxCropArt(i,true)+'<small>'+ftSeed(f,i)+'</small>','pxSlot'+(v.seed===i?' sel':''))).join('')+'</div><p>'+ftCrops[v.seed][0]+' · '+ftCrops[v.seed][2]+'天成熟</p>'+button('farmBuy:'+v.seed,'购买种子 '+ftCrops[v.seed][1]+' 金','pfSmall')}
 else if(pfPane==='plot'){let k=f.sel,q=f.plots[k],legacy=k<6?S.plots[k]:0,ready=q?S.day>=q.ready:legacy>0&&legacy<10;h='<h3>'+ftNames[f.lv[k]]+' '+(k+1)+'号地</h3>';if(k>=f.open)h+='<p>下一块开垦 '+(600+(f.open-6)*250)+' 金</p>'+button('farmExpand','开垦下一块','pfSmall');else if(q||legacy)h+='<p>'+(q?ftCrops[q.c][0]:crops[legacy%10-1])+' · '+(ready?'成熟可采摘':q?'至少 '+(q.ready-S.day)+' 天 · '+(ftWet(q)?'已浇水':'需要浇水'):'等待浇水及成长')+'</p>'+button(q?(ready?'farmHarvest':'farmWater'):'farmLegacy',ready?'采摘':'浇水','pfSmall',!!q&&!ready&&ftWet(q));else h+=button('farmPlant:'+v.seed,'种植 '+ftCrops[v.seed][0],'pfSmall',!ftSeed(f,v.seed))+button('pfSeed','切换种子','pfSmall')+button('farmUpgrade',f.lv[k]===2?'已满级':'升级 '+ftPrice[f.lv[k]]+' 金','pfSmall',f.lv[k]===2)}
 else if(pfPane==='machine'){const m=v.machine[pfMachine];h='<h3>'+pfProducts[m.kind]+'加工机 '+(pfMachine+1)+'</h3>';if(!m.owned)h+=button('pfMachineBuy','安装 · '+(350+m.kind*150)+' 金','pfSmall');else if(m.ready)h+='<p>'+(S.day>=m.ready?'加工完成':'剩余 '+(m.ready-S.day)+' 天')+'</p>'+button('pfMachineCollect','领取产品','pfSmall',S.day<m.ready);else h+='<p>消耗1份 '+ftCrops[v.seed][0]+'，两游戏日加工完成。</p>'+button('pfMachineStart','投入原料 · 库存 '+ftStock(f,v.seed),'pfSmall',!ftStock(f,v.seed))+button('pfSeed','更换原料','pfSmall')}
 else if(pfPane==='map'){h='<h3>农场地图</h3><div class="pfMini">'+button('pfGo:0','农舍','pfSmall')+button('pfGo:1','温室','pfSmall')+button('pfGo:2','储物箱','pfSmall')+button('pfGo:3','出货箱','pfSmall')+button('pfGo:4','加工区','pfSmall')+button('pfGo:5','餐饮车','pfSmall')+button('pfGo:6','小镇出口','pfSmall')+'</div>'}
 el.hidden=false;el.innerHTML='<div class="pfPromptTop">'+button('pfDismiss','×','pfClose')+'</div>'+h}
 function pfCommand(cmd){const [op,raw]=cmd.split(':'),i=Number(raw),v=pfState(),f=ftState();if(!op.startsWith('pf'))return false;if(op==='pfExit'){pfHide();closeMenu();return true}if(op==='pfTool'&&Number.isInteger(i)&&i>=0&&i<5){v.tool=i;pfPane=''}else if(op==='pfSeed')pfPane='seed';else if(op==='pfChoose'&&Number.isInteger(i)&&ftCrops[i]){v.seed=i;v.tool=1;pfPane=''}else if(op==='pfDismiss')pfPane='';else if(op==='pfMap')pfPane='map';else if(op==='pfGo'&&Number.isInteger(i)&&pfSites[i]){const a=pfSites[i];pfPane='';pfMove(a.x+a.w/2,a.y+a.h+8,a.cmd)}else if(op==='pfGreenhouse'){pfHide();cpGreen();return true}else if(op==='pfManage'){pfHide();farmManagement();return true}else if(op==='pfHouse'){pfHide();page('home');return true}else if(op==='pfChest'){pfHide();pixelInventory('chest');return true}else if(op==='pfBag'){pfHide();pixelInventory('bag');return true}else if(op==='pfMarket'){pfHide();pixelInventory('sell');return true}else if(op==='pfTrucks'){pfHide();foodTruckPage();return true}else if(op==='pfWorkshop'){pfMachine=v.machine.findIndex(m=>m.owned&&m.ready&&S.day>=m.ready);if(pfMachine<0)pfMachine=v.machine.findIndex(m=>!m.owned);if(pfMachine<0)pfMachine=0;pfPane='machine'}else if(op.startsWith('pfMachine')){const m=v.machine[pfMachine];if(op==='pfMachineBuy'&&!m.owned&&spend(350+m.kind*150,0))m.owned=true;else if(op==='pfMachineStart'&&m.owned&&!m.ready&&ftStock(f,v.seed)>0&&spend(5,10,0)){if(v.seed<3)S.items[v.seed+3]--;else f.stock[v.seed-3]--;m.c=v.seed;m.ready=S.day+2}else if(op==='pfMachineCollect'&&m.owned&&m.ready&&S.day>=m.ready&&v.products[m.kind]<99999){v.products[m.kind]++;m.ready=0;toast('已领取 '+pfProducts[m.kind])}pfPane=op==='pfMachineStart'||op==='pfMachineCollect'?'':'machine'}save();hud();pfUI();pfRefreshPane();return true}
 // Inventory tiles are backed by the existing item arrays; the physical chest owns
 // only transferred stacks, never copies or duplicates of the same balance.
 const piEsc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 let piMode='bag',piTab=0,piSelect='',piSide='bag',piPage=0;
 function piItem(key){const [kind,raw]=key.split(':'),i=Number(raw),f=ftState(),v=pfState(),a=advState();if(!Number.isInteger(i)||i<0)return null;if(kind==='l'&&i<items.length)return {key,name:items[i],pic:i<3?pxCropArt(i,true):i<6?pxCropArt(i-3):icon(icons[i],30),arr:S.items,i,value:C.sellPrice(i),tab:0};if(kind==='s'&&i<12)return {key,name:ftNew[i][0]+'种子',pic:pxCropArt(i+3,true),arr:f.seed,i,value:0,tab:0};if(kind==='c'&&i<12)return {key,name:ftNew[i][0],pic:pxCropArt(i+3),arr:f.stock,i,value:ftNew[i][3],tab:0};if(kind==='m'&&i<amats.length)return {key,name:amats[i],pic:mineLootIcon(i),arr:a.mat,i,value:aval[i],tab:1};if(kind==='g'&&i<catalog.length)return {key,name:catalog[i][0],pic:icon('bag',28),arr:life().goods,i,value:0,tab:2};if(kind==='p'&&i<4)return {key,name:pfProducts[i],pic:'<svg viewBox="0 0 32 32"><rect x="7" y="6" width="18" height="23" rx="4" fill="'+['#b65a70','#e7b65b','#77a76a','#b78a55'][i]+'" stroke="#6c513c" stroke-width="2"/><rect x="7" y="3" width="18" height="6" fill="#d8ba7d"/><rect x="10" y="15" width="12" height="7" fill="#f0d9a2"/></svg>',arr:v.products,i,value:[78,85,65,92][i],tab:0};return null}
 function piList(){return [['l',items.length],['s',12],['c',12],['m',amats.length],['g',catalog.length],['p',4]].flatMap(([k,n])=>Array.from({length:n},(_,i)=>piItem(k+':'+i))).filter(Boolean)}
 function piSlots(list,side,min=36){return '<div class="pxSlots">'+list.map(q=>button('piPick:'+side+':'+q.key,q.pic+'<small>'+q.n+'</small>','pxSlot'+(piSelect===q.key&&piSide===side?' sel':''),false,piEsc(q.name))).join('')+Array.from({length:Math.max(0,min-list.length)},()=>'<span class="pxSlot empty"></span>').join('')+'</div>'}
 function pixelInventory(mode=piMode){piMode=mode;const v=pfState(),a=advState(),all=piList(),tab=piTab,bag=all.filter(q=>q.arr[q.i]>0&&(tab===3||tab===q.tab)).map(q=>({...q,n:q.arr[q.i]})),chest=all.filter(q=>v.chest[q.key]>0&&(tab===3||tab===q.tab)).map(q=>({...q,n:v.chest[q.key]})),q=piItem(piSelect),n=q?(piSide==='chest'?v.chest[q.key]||0:q.arr[q.i]):0,cap=Math.min(600,36+Math.max(0,warehouseCap()-40)),used=Object.keys(v.chest).length;
 const view=arr=>arr.slice(piPage*60,piPage*60+60);let h='<div class="pxInventory"><div class="pxInvTop"><b>'+(mode==='chest'?'河湾储物箱':mode==='sell'?'农场出货箱':mode==='warehouse'?'全家仓库':'我的背包')+'</b><span>'+coins(S.money)+' 金币</span></div><div class="pxTabs">'+['农产','矿物','生活','全部'].map((n,i)=>button('piTab:'+i,n,'pxTab'+(tab===i?' active':''))).join('')+'</div>';
 if(mode==='chest'||mode==='warehouse')h+='<div class="pxInvLabel">储物箱 · 点击整组取出 · '+used+'/'+cap+' 种堆叠物品</div>'+piSlots(view(chest),'chest');
 h+='<div class="pxInvLabel">随身物品 · '+bag.length+' 种'+(mode==='chest'||mode==='warehouse'?' · 点击整组存入':'')+'</div>'+piSlots(view(bag),'bag')+'<div class="pxNav">'+button('piPrev','上一页','pxSmall',piPage===0)+'<span>第 '+(piPage+1)+' 页</span>'+button('piNext','下一页','pxSmall',Math.max(bag.length,chest.length)<=(piPage+1)*60)+'</div>';
 if(q&&n>0){h+='<div class="pxDetail"><div>'+q.pic+'</div><section><b>'+piEsc(q.name)+' × '+n+'</b><small>'+(q.value?q.value+' 金币/件':'用途物品')+(q.key.startsWith('m:')?' · '+lootCells(q.i)+'格/件':'')+'</small></section></div><div class="pxActions">';if(mode==='chest'||mode==='warehouse')h+=button('piMove:1',piSide==='chest'?'取出1件':'存入1件','pxSmall')+button('piMove:all',piSide==='chest'?'全部取出':'全部存入','pxSmall');if(piSide==='bag'&&mode==='sell'&&q.value>0&&!q.key.startsWith('m:'))h+=button('piSell:1','出售1件','pxSmall')+button('piSell:20','出售最多20件','pxSmall');if(piSide==='bag'&&q.key.startsWith('l:')&&q.i>=3&&q.i<=6)h+=button('piEat','食用','pxSmall');h+='</div>'}else h+='<div class="pxDetail"><section>点击任意物品格，查看名称、价值及可用操作。</section></div>';
 if(mode==='warehouse'){h+='<div class="pxInvLabel">装备仓库 '+warehouseLoad()+'/'+warehouseCap()+' 格 · 装备仍按原规则叠加生效</div><div class="pxSlots">'+a.gear.flatMap((r,i)=>r.map((n,t)=>n?'<span class="pxSlot" title="'+piEsc(aname(i,t+1))+'">'+gearArt(i,t+1)+'<small>'+n+'</small></span>':'')).join('')+'</div><div class="pxActions">'+boxNames.map((n,i)=>button('warehouseBox:'+i,n+' '+boxPrices[i]+'金','pxSmall')).join('')+button('warehouseRepair','维修欠款 '+econ().debt,'pxSmall')+button('piLegacyWarehouse','全家明细及待领取','pxSmall')+'</div>'}
 h+='<div class="pxActions">'+button('farm','返回农场','pxSmall')+button('piOpen:chest','储物箱','pxSmall')+button('piOpen:sell','出货箱','pxSmall')+button('advLootMarket','矿区回收','pxSmall')+button('advGear','装备','pxSmall')+'</div></div>';custom('物品与储藏',h)}
 function piCommand(cmd){const [op,x,y,z]=cmd.split(':');if(!op.startsWith('pi'))return false;const v=pfState();if(op==='piOpen'){piTab=0;piPage=0;piSelect='';pixelInventory(['bag','chest','sell','warehouse'].includes(x)?x:'bag');return true}if(op==='piLegacyWarehouse'){oldWarehouseView();return true}if(op==='piTab'){piTab=clamp(Number(x)||0,0,3);piPage=0;piSelect=''}else if(op==='piPrev')piPage=Math.max(0,piPage-1);else if(op==='piNext')piPage++;else if(op==='piPick'){piSide=x==='chest'?'chest':'bag';piSelect=y+':'+z;if(piMode==='chest'||piMode==='warehouse')return piCommand('piMove:all')}else{const q=piItem(piSelect);if(q){if(op==='piMove'&&(piMode==='chest'||piMode==='warehouse')){const fromChest=piSide==='chest',n=fromChest?v.chest[q.key]||0:q.arr[q.i],count=Math.min(n,x==='all'?n:1,fromChest?Math.max(0,99999-q.arr[q.i]):Math.max(0,99999-(v.chest[q.key]||0))),cap=Math.min(600,36+Math.max(0,warehouseCap()-40));if(count>0&&(fromChest||v.chest[q.key]||Object.keys(v.chest).length<cap)){if(fromChest){q.arr[q.i]+=count;v.chest[q.key]-=count;if(!v.chest[q.key])delete v.chest[q.key]}else{q.arr[q.i]-=count;v.chest[q.key]=(v.chest[q.key]||0)+count}toast((fromChest?'取出 ':'存入 ')+q.name+' ×'+count)}}else if(op==='piSell'&&piMode==='sell'&&piSide==='bag'&&q.value>0&&!q.key.startsWith('m:')){let n=Math.min(q.arr[q.i],x==='20'?20:1);if(n>0&&quotaOK('sell')){if(q.key.startsWith('l:'))action(2,q.i,n);else if(S.money+n*q.value<=1000000000){q.arr[q.i]-=n;set('money',S.money+n*q.value);set('earnings',Math.min(1000000000,S.earnings+n*q.value));quotaUse('sell')}}}else if(op==='piEat'&&piSide==='bag'&&q.key.startsWith('l:')&&q.i>=3&&q.i<=6)action(3,q.i)}}save();hud();pixelInventory();return true}
 const oldWarehouseView=warehousePage;warehousePage=function(){piTab=3;piPage=0;piSelect='';pixelInventory('warehouse')};
 document.addEventListener('keydown',e=>{if(pfLayer.hidden)return;if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();pfHide();closeMenu();return}if(/^[1-5]$/.test(e.key)&&$('#veil').hidden){e.preventDefault();e.stopImmediatePropagation();pfCommand('pfTool:'+(Number(e.key)-1));return}if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','a','s','d','W','A','S','D'].includes(e.key)){e.preventDefault();e.stopImmediatePropagation();const k=e.key.toLowerCase(),dx=Number(k==='d'||k==='arrowright')-Number(k==='a'||k==='arrowleft'),dy=Number(k==='s'||k==='arrowdown')-Number(k==='w'||k==='arrowup');pfMove(pfHero.x+dx*64,pfHero.y+dy*64)}},true);


 // v10.7: linked progression, museum, community projects, greenhouse and visible decor.
 const cpProjects=[
 ['河湾早餐节','餐车老板','给早班居民准备新鲜早餐。',[['l:3',4],['c:0',4]],'晨光伙伴'],
 ['温室试验站','农艺师','为育苗室提供三种作物。',[['c:1',4],['c:2',4],['l:4',4]],'绿指园丁'],
 ['湖畔果饮摊','餐车老板','让湖边游客喝到自制果饮。',[['p:1',2],['c:7',4]],'果饮达人'],
 ['矿工修缮队','工坊师傅','修缮矿区的照明和工具。',[['m:8',3],['m:9',2],['m:18',1]],'矿区伙伴'],
 ['星光音乐夜','KTV经理','准备演出茶歇和收藏展品。',[['p:0',2],['p:3',2],['l:5',4]],'星光嘉宾'],
 ['河桥加固','镇公所','交付采矿物资，为河湾维护桥梁。',[['m:8',5],['m:9',3],['m:1',3]],'河湾建造师'],
 ['居民礼物市集','居民协会','让居民交换礼物与手工制品。',[['l:7',2],['p:2',2],['c:11',4]],'温暖邻居'],
 ['森林野餐','苏禾','准备四种野餐食材。',[['c:3',4],['c:8',4],['c:9',4],['p:0',1]],'森林旅人'],
 ['矿物研究展','矿区研究员','研究难得的矿区样本。',[['m:10',1],['m:3',3],['m:9',4]],'矿物学徒'],
 ['冬日食物储备','镇公所','准备耐储存的加工食品。',[['p:0',3],['p:1',3],['p:2',3],['p:3',3]],'四季厨师'],
 ['彩虹花园','林夏','用不同色彩的作物装点小镇。',[['c:5',4],['c:6',4],['c:10',4],['l:5',4]],'花园设计师'],
 ['河湾纪念馆','馆长','为小镇收藏难得的金矿和手工食品。',[['m:10',2],['p:3',3],['p:0',3]],'晴川共建者']
 ];
 const cpDecor=[['花木拱门',5,180],['花坛长椅',12,250],['风车花圃',20,400],['锦鲤水池',32,600],['星灯亭',48,900],['纪念喷泉',70,1500]];
 const cpChecked=new WeakSet();
 function cpState(){let v=life().townProgress;if(!v||typeof v!=='object'||Array.isArray(v))v=life().townProgress={};if(cpChecked.has(v))return v;v.donated=alist(v.donated,amats.length,1);v.done=alist(v.done,cpProjects.length,1);v.decor=alist(v.decor,cpDecor.length,1);v.show=alist(v.show,cpDecor.length,1).map((n,i)=>n&&v.decor[i]?1:0);v.glass=Array.from({length:12},(_,i)=>{const q=v.glass?.[i];return q&&Number.isInteger(q.c)&&q.c>=0&&q.c<ftCrops.length&&Number.isInteger(q.ready)&&q.ready>0?{c:q.c,ready:q.ready}:null});v.glassLevel=ai(v.glassLevel,2);v.glassOpen=!!v.glassOpen;v.title=typeof v.title==='string'&&['河湾新人',...cpProjects.map(x=>x[4])].includes(v.title)?v.title:'河湾新人';cpChecked.add(v);return v}
 const cpPoints=v=>v.donated.reduce((n,q,i)=>n+q*(1+(lootRarity(i)>=3?2:lootRarity(i)>=2?1:0)),0)+v.done.reduce((n,q)=>n+q*5,0);
 const cpRank=n=>n>=70?'小镇传奇':n>=48?'河湾名人':n>=20?'荣誉居民':n>=5?'热心伙伴':'初来乍到';
 let cpMuseumTab=0,cpMuseumPage=0,cpSelected=-1,cpGlassPlot=0;
 function cpHero(v,title){const pts=cpPoints(v),next=cpDecor.find(d=>d[1]>pts);return '<div class="cpHero"><small>晴川小镇 · '+title+'</small><h2>'+cpRank(pts)+'</h2><b>'+pts+' 共建声望</b><span>'+v.donated.filter(Boolean).length+'/'+amats.length+' 收藏 · '+v.done.filter(Boolean).length+'/'+cpProjects.length+' 订单</span><div class="cpBar"><i style="width:'+Math.min(100,pts/(next?next[1]:70)*100)+'%"></i></div><small>'+(next?'下一装饰解锁：'+next[0]+' · '+next[1]+'声望':'已解锁全部装饰')+'</small></div>'}
 function cpNav(){return '<div class="cpNav">'+button('cpHub','共建手账','pxSmall')+button('cpMuseum','博物馆','pxSmall')+button('cpOrders','居民订单','pxSmall')+button('cpDecor','农场装饰','pxSmall')+button('farm','返回农场','pxSmall')+'</div>'}
 function cpHub(){const v=cpState();custom('河湾共建 · 成长手账',cpHero(v,'你的成长路线')+'<div class="cpPaths">'+[['cpMuseum','bag','收藏探险','珍稀矿物首次捐献，点亮图鉴'],['cpOrders','book','经营与居民','交付订单，获得专属称号'],['cpGreen','farm','温室育种','12个独立地块，共享每日收获额度'],['cpDecor','home00','自由装饰','解锁装饰，亲眼看到农场变化']].map(([cmd,ic,n,d])=>button(cmd,icon(ic,35)+'<b>'+n+'</b><small>'+d+'</small>','cpPath')).join('')+'</div><p class="cpNote">共建声望不能兑换金币；收藏与订单会消耗真实物资，每项只完成一次。所有路线共同解锁装饰。</p>'+cpNav())}
 function cpMuseum(){const v=cpState(),a=advState(),all=amats.map((name,i)=>({name,i})).filter(q=>cpMuseumTab===0||cpMuseumTab===1&&!v.donated[q.i]&&a.mat[q.i]>0||cpMuseumTab===2&&v.donated[q.i]||cpMuseumTab===3&&!v.donated[q.i]);cpMuseumPage=Math.min(cpMuseumPage,Math.max(0,Math.ceil(all.length/48)-1));const list=all.slice(cpMuseumPage*48,cpMuseumPage*48+48),i=cpSelected;
 let h=cpHero(v,'矿物博物馆')+'<div class="pxInventory"><div class="pxTabs">'+['全部','可捐献','已收藏','未收藏'].map((n,j)=>button('cpMuseumTab:'+j,n,'pxTab'+(cpMuseumTab===j?' active':''))).join('')+'</div><div class="pxSlots">'+list.map(q=>button('cpMuseumPick:'+q.i,mineLootIcon(q.i)+'<small>'+(v.donated[q.i]?'✓':a.mat[q.i]||'')+'</small>','pxSlot'+(v.donated[q.i]?' cpCollected':' cpUnknown')+(i===q.i?' sel':''),false,q.name)).join('')+'</div><div class="pxNav">'+button('cpMuseumPrev','上一页','pxSmall',cpMuseumPage===0)+'<span>'+(cpMuseumPage+1)+' / '+Math.max(1,Math.ceil(all.length/48))+'</span>'+button('cpMuseumNext','下一页','pxSmall',(cpMuseumPage+1)*48>=all.length)+'</div>';
 if(i>=0&&i<amats.length)h+='<div class="pxDetail"><div>'+mineLootIcon(i)+'</div><section><b>'+amats[i]+'</b><small>'+lootNames[lootRarity(i)]+' · '+(aval[i]?aval[i]+' 金/件':'制造材料')+' · 当前库存 '+a.mat[i]+'</small><small>'+(v.donated[i]?'永久收藏已登记':'首次捐献获得 '+(1+(lootRarity(i)>=3?2:lootRarity(i)>=2?1:0))+' 声望')+'</small></section></div>'+button('cpDonate:'+i,v.donated[i]?'已收藏':'捐献1件','pxSmall',!!v.donated[i]||!a.mat[i]||!!a.run||!!a.arena);
 custom('矿物博物馆 · 永久收藏',h+'</div>'+cpNav())}
 function cpRequirements(d){return d[3].map(([key,n])=>({q:piItem(key),n}))}
 function cpOrders(){const v=cpState();custom('居民共建订单',cpHero(v,'社区委托')+'<div class="cpOrders">'+cpProjects.map((d,i)=>{const req=cpRequirements(d),ok=req.every(({q,n})=>q&&q.arr[q.i]>=n);return '<article class="cpOrder"><div class="cpOrderHead"><b>'+d[0]+'</b><small>'+d[1]+'</small></div><p>'+d[2]+'</p><div class="cpMaterials">'+req.map(({q,n})=>'<div class="'+(q&&q.arr[q.i]>=n?' enough':'')+'">'+(q?q.pic:'')+'<span>'+(q?q.name:'物资')+'<small>'+(q?q.arr[q.i]:0)+'/'+n+'</small></span></div>').join('')+'</div><div class="cpOrderFoot"><small>称号：'+d[4]+' · 声望 +5</small>'+button('cpComplete:'+i,v.done[i]?'已完成':'提交订单','pxSmall',!!v.done[i]||!ok||!!advState().run||!!advState().arena)+'</div>'+(v.done[i]?button('cpTitle:'+i,v.title===d[4]?'称号使用中':'佩戴称号','pxSmall',v.title===d[4]):'')+'</article>'}).join('')+'</div>'+cpNav())}
 function cpDecorArt(i){const colors=['#769e53','#c57874','#bf9762','#539dac','#c7a75f','#7e9b9e'];return '<svg viewBox="0 0 64 48"><ellipse cx="32" cy="43" rx="27" ry="4" fill="#597a47"/><rect x="8" y="30" width="48" height="10" fill="'+colors[i]+'" stroke="#745b3d" stroke-width="2"/>'+ (i===0||i===4?'<path d="M15 34V17Q32 -2 49 17V34" stroke="'+colors[i]+'" stroke-width="7" fill="none"/><circle cx="16" cy="12" r="5" fill="#f1d889"/><circle cx="48" cy="12" r="5" fill="#f1d889"/>':i===1?'<rect x="12" y="15" width="40" height="16" fill="#b58a5a"/><path d="M14 26V40M50 26V40" stroke="#755d42" stroke-width="4"/><circle cx="8" cy="28" r="6" fill="#df8a80"/><circle cx="56" cy="28" r="6" fill="#e8bb76"/>':i===2?'<rect x="25" y="11" width="14" height="28" fill="#c7a775"/><path d="M32 20L11 4M32 20L53 4M32 20L51 35M32 20L13 35" stroke="#f1d4a1" stroke-width="6"/>':'<ellipse cx="32" cy="31" rx="24" ry="10" fill="#539dac"/><ellipse cx="32" cy="29" rx="17" ry="5" fill="#9dd4cf"/><path d="M32 28V8M32 14Q20 10 19 23M32 14Q44 10 45 23" stroke="#d5eee2" stroke-width="3" fill="none"/>')+'</svg>'}
 function cpDecorPage(){const v=cpState(),pts=cpPoints(v);custom('河湾农场 · 装饰工坊',cpHero(v,'设计你的家园')+'<div class="cpDecorGrid">'+cpDecor.map((d,i)=>'<article>'+cpDecorArt(i)+'<b>'+d[0]+'</b><small>'+(v.decor[i]?'已拥有':pts<d[1]?'需要 '+d[1]+' 声望':d[2]+' 金币')+'</small>'+button(v.decor[i]?'cpToggle:'+i:'cpBuy:'+i,v.decor[i]?v.show[i]?'收起':'布置到农场':'制作装饰','pxSmall',!v.decor[i]&&(pts<d[1]||S.money<d[2]))+'</article>').join('')+'</div><p class="cpNote">装饰会真实出现在农场固定景观位置。制作消耗金币，不产生被动收入。</p>'+cpNav())}
 function cpDrawDecor(g){const v=cpState();for(let i=0;i<6;i++)if(v.show[i]){const [x,y]=[[203,325],[224,620],[823,153],[699,764],[358,764],[1106,625]][i],c=['#73964e','#c78a78','#c19c66','#548eac','#d6b16c','#839a9a'][i];pfEllipse(g,x,y+15,29,8,'#43623f');pfRect(g,x-23,y,46,14,c);if(i===0||i===4){pfRect(g,x-19,y-36,7,38,'#80603c');pfRect(g,x+12,y-36,7,38,'#80603c');pfRect(g,x-23,y-40,46,8,c);for(let j=0;j<5;j++)pfEllipse(g,x-19+j*9,y-36,6,5,i===0?'#a1bf70':'#f5d586')}else if(i===1){pfRect(g,x-17,y-17,34,14,'#b98b59');pfRect(g,x-17,y-3,34,6,'#d9ad70');pfEllipse(g,x-22,y-7,8,8,'#e7938f');pfEllipse(g,x+22,y-7,8,8,'#eab97c')}else if(i===2){pfRect(g,x-8,y-31,16,36,'#c5a16d');for(let j=0;j<4;j++){let a=j*Math.PI/2+time*.55;g.strokeStyle='#f2d2a1';g.lineWidth=5;g.beginPath();g.moveTo(x,y-24);g.lineTo(x+Math.cos(a)*22,y-24+Math.sin(a)*22);g.stroke()}}else{pfEllipse(g,x,y+5,25,12,c);pfEllipse(g,x,y+2,18,8,'#8fcdca');if(i===5){pfRect(g,x-3,y-22,6,25,'#c4d6cd');pfEllipse(g,x,y-20,12,5,'#d6e6dc')}else pfEllipse(g,x+8,y,5,3,'#edb66d')}pfLabel(g,cpDecor[i][0],x,y+24)}}
 function cpGreen(){const v=cpState(),f=ftState(),k=cpGlassPlot,q=v.glass[k],seed=pfState().seed;let h='<div class="cpGlassHero"><small>河湾温室 · 独立空间</small><h2>四季育种房</h2><span>12块独立地 · 今日剩余收获 '+Math.max(0,3-farmDaily())+'/3</span></div>';if(!v.glassOpen){custom('四季温室',h+'<p>修建温室需要1800金币，可全年种植，独立于室外地块。</p>'+button('cpGlassBuild','修建温室 · 1800金','pxSmall',S.money<1800)+cpNav());return}
 h+='<div class="cpGlassGrid">'+v.glass.map((r,i)=>button('cpGlassPick:'+i,(r?pxCropArt(r.c):'<span class="cpSprout">＋</span>')+'<small>'+(r?S.day>=r.ready?'成熟':r.ready-S.day+'天':'空地')+'</small>','cpGlassPlot'+(i===k?' sel':''))).join('')+'</div><h3>第 '+(k+1)+' 号地 · '+ftNames[v.glassLevel]+'</h3>';
 if(q)h+='<p>'+ftCrops[q.c][0]+' · '+(S.day>=q.ready?'已成熟':'还需 '+(q.ready-S.day)+' 天')+'</p>'+button('cpGlassHarvest','采摘 '+(4+v.glassLevel*2)+'份','pxSmall',S.day<q.ready||farmDaily()>=3);else h+='<div class="pxSlots">'+ftCrops.map((c,i)=>button('cpGlassSeed:'+i,pxCropArt(i,true)+'<small>'+ftSeed(f,i)+'</small>','pxSlot'+(seed===i?' sel':''))).join('')+'</div><p>'+ftCrops[seed][0]+' · '+Math.max(1,ftCrops[seed][2]-1)+'天成熟</p>'+button('cpGlassBuySeed','购买种子 '+ftCrops[seed][1]+'金','pxSmall')+button('cpGlassPlant','播种','pxSmall',!ftSeed(f,seed));
 h+='<p>升级整个温室可提高单次产量，不增加每日收获次数。</p>'+button('cpGlassUpgrade',v.glassLevel===2?'已满级':'温室升级 '+[1200,3200][v.glassLevel]+'金','pxSmall',v.glassLevel===2||v.glass.some(Boolean));custom('四季温室 · 种植',h+cpNav())}
 function cpCommand(cmd){const [op,x]=cmd.split(':'),i=Number(x);if(!op.startsWith('cp'))return false;const v=cpState(),a=advState(),f=ftState();if(S.crime)return true;
 if(op==='cpHub')return cpHub(),true;
 if(op.startsWith('cpMuseum')||op==='cpDonate'){if(op==='cpMuseumTab'){cpMuseumTab=clamp(i||0,0,3);cpMuseumPage=0;cpSelected=-1}else if(op==='cpMuseumPrev')cpMuseumPage=Math.max(0,cpMuseumPage-1);else if(op==='cpMuseumNext')cpMuseumPage++;else if(op==='cpMuseumPick'&&Number.isInteger(i)&&i>=0&&i<amats.length)cpSelected=i;else if(op==='cpDonate'&&Number.isInteger(i)&&i>=0&&i<amats.length&&!v.donated[i]&&a.mat[i]>0&&!a.run&&!a.arena){a.mat[i]--;v.donated[i]=1;toast('永久收藏 '+amats[i]+' · 声望提升')}save();hud();cpMuseum();return true}
 if(op==='cpOrders'||op==='cpComplete'||op==='cpTitle'){if(op==='cpComplete'&&Number.isInteger(i)&&cpProjects[i]&&!v.done[i]&&!a.run&&!a.arena){const req=cpRequirements(cpProjects[i]);if(req.every(({q,n})=>q&&q.arr[q.i]>=n)){req.forEach(({q,n})=>q.arr[q.i]-=n);v.done[i]=1;v.title=cpProjects[i][4];toast('共建完成 · '+v.title+' · 声望 +5')}}else if(op==='cpTitle'&&Number.isInteger(i)&&v.done[i]&&cpProjects[i])v.title=cpProjects[i][4];save();hud();cpOrders();return true}
 if(op==='cpDecor'||op==='cpBuy'||op==='cpToggle'){if(Number.isInteger(i)&&cpDecor[i]){if(op==='cpBuy'&&!v.decor[i]&&cpPoints(v)>=cpDecor[i][1]&&spend(cpDecor[i][2],0)){v.decor[i]=v.show[i]=1}else if(op==='cpToggle'&&v.decor[i])v.show[i]=v.show[i]?0:1}save();hud();cpDecorPage();return true}
 if(op==='cpGreen'||op.startsWith('cpGlass')){let k=cpGlassPlot,q=v.glass[k],seed=pfState().seed;if(op==='cpGlassBuild'&&!v.glassOpen&&spend(1800,0))v.glassOpen=true;else if(v.glassOpen){if(op==='cpGlassPick'&&Number.isInteger(i)&&i>=0&&i<12)cpGlassPlot=i;else if(op==='cpGlassSeed'&&Number.isInteger(i)&&ftCrops[i])pfState().seed=i;else if(op==='cpGlassBuySeed'){if(seed<3)action(1,seed,1);else if(f.seed[seed-3]<9999&&spend(ftCrops[seed][1],0))f.seed[seed-3]++}else if(op==='cpGlassPlant'&&!q&&ftSeed(f,seed)>0&&spend(0,15,3)){if(seed<3)S.items[seed]--;else f.seed[seed-3]--;v.glass[k]={c:seed,ready:S.day+Math.max(1,ftCrops[seed][2]-1)};set('planted',S.planted+1)}else if(op==='cpGlassHarvest'&&q&&S.day>=q.ready&&quotaOK('harvest')&&spend(0,15,3)){let n=4+v.glassLevel*2;if(q.c<3)S.items[q.c+3]+=n;else f.stock[q.c-3]+=n;v.glass[k]=null;set('harvests',S.harvests+1);quotaUse('harvest');toast('温室采摘 '+ftCrops[q.c][0]+' ×'+n)}else if(op==='cpGlassUpgrade'&&v.glassLevel<2&&!v.glass.some(Boolean)&&spend([1200,3200][v.glassLevel],0))v.glassLevel++}save();hud();cpGreen();return true}
 return true}

 const truckModels=[['早餐餐车',800,'#d9a363',[['番茄鸡蛋卷',0,32,18],['烤土豆饼',3,42,22],['玉米早餐杯',4,46,24]]],['烧烤餐车',1800,'#bf6d58',[['烤玉米',4,58,30],['烤茄子',13,65,34],['香菇串',11,58,31]]],['果汁餐车',2200,'#6d9c73',[['草莓奶昔',2,62,31],['蓝莓冰饮',8,90,40],['葡萄果汁',9,96,42],['西瓜冰沙',10,110,45]]],['汉堡餐车',3200,'#7197b1',[['生菜汉堡',12,72,37],['番茄三明治',0,55,30],['南瓜浓汤',6,88,41]]],['甜品冰淇淋车',4200,'#b38eb3',[['草莓圣代',2,85,40],['蓝莓蛋挞',8,120,48],['葡萄冰淇淋',9,115,46]]],['豪华移动餐厅',7800,'#b5a26c',[['时蔬拼盘',1,120,55],['香草烩菜',14,155,65],['西瓜果盘',10,150,65],['金牌南瓜餐',6,160,70]]]];
 const ktvThemes=[['经典包厢',0,'#a45999','#5c86c0'],['海洋星空',800,'#4badd5','#675ab9'],['赛博霓虹',1600,'#f250ae','#52e5d4'],['金色皇庭',2800,'#eab954','#a87947'],['星河至尊',4800,'#a181ed','#81daf1']];
 const ktvTracks=['晴川晨光','海湾晚风','星夜列车','霓虹街道','雨后花园','银河漫步','小镇舞曲','月牙湖夜曲'];
 function tpState(){let v=life().townPlus;if(!v||typeof v!=='object')v=life().townPlus={};v.trucks=alist(v.trucks,6,1);v.truck=ai(v.truck,5);v.themes=alist(v.themes,5,1);v.themes[0]=1;v.theme=ai(v.theme,4);if(!v.themes[v.theme])v.theme=0;v.track=ai(v.track,7);v.room=ai(v.room,3);return v}
 function truckArt(i){let c=truckModels[i][2];return '<svg viewBox="0 0 180 90" class="truckArt"><ellipse cx="90" cy="79" rx="78" ry="7" fill="#13292933"/><rect x="7" y="16" width="111" height="53" rx="8" fill="'+c+'"/><path d="M118 29H148L170 50V69H118Z" fill="'+c+'"/><path d="M126 34H146L159 49H126Z" fill="#c6e8ed"/><rect x="22" y="23" width="78" height="29" rx="3" fill="#273c3d"/><path d="M18 19H104L98 29H24Z" fill="#f5ddbc"/><rect x="18" y="52" width="88" height="5" fill="#f5ddbc"/><circle cx="35" cy="69" r="13" fill="#253135"/><circle cx="35" cy="69" r="5" fill="#b9c7c5"/><circle cx="142" cy="69" r="13" fill="#253135"/><circle cx="142" cy="69" r="5" fill="#b9c7c5"/></svg>'}
 function foodTruckPage(){const v=tpState(),i=v.truck,m=truckModels[i],f=ftState();let h='<div class="townBizHero"><small>晴川移动商业街</small><h2>餐饮车经营中心</h2>今日营业 '+ai(quota().counts.truck,999)+'/2 · 全部餐车共享</div><div class="truckGrid">'+truckModels.map((t,j)=>button('truckSelect:'+j,truckArt(j)+'<b>'+t[0]+'</b><small>'+(v.trucks[j]?'已拥有':t[1]+'金币')+'</small>','truckTile'+(i===j?' selected':''))).join('')+'</div><h3>'+m[0]+'</h3>'+(!v.trucks[i]?btn('truckBuy','购买餐车 · '+m[1]+' 金','good'):hint('每单消耗1份作物、10金币和20分钟。可自己吃或营业售出。')+m[3].map((r,j)=>row('bread',r[0],'原料 '+ftCrops[r[1]][0]+' ×1 · 库存 '+ftStock(f,r[1])+' · 售价 '+r[2]+' 金 · 体力 +'+r[3],strip(btn('truckCook:'+j,'自用','good',!ftStock(f,r[1])),btn('truckSell:'+j,'营业','good',!ftStock(f,r[1])||ai(quota().counts.truck,999)>=2)))).join(''));custom('移动餐饮车 · 经营',h+strip(btn('farm','去菜园'),btn('lifeDirectory','返回目录')))}
 function ktvPage(){const v=tpState(),i=[...S.lots].indexOf(3),t=ktvThemes[v.theme];custom('星光 KTV · 娱乐中心','<div class="ktvHero" style="--neon:'+t[2]+';--neon2:'+t[3]+'"><small>STARLIGHT KTV</small><h2>'+t[0]+'</h2><div class="ktvStage"><i></i><i></i><span>♫</span><i></i><i></i></div><b>'+['迷你包厢','朋友聚会','豪华大包','VIP舞台'][v.room]+'</b><small>已选 · '+ktvTracks[v.track]+'</small></div><h3>选择包厢</h3>'+strip(...['迷你包厢','朋友聚会','豪华大包','VIP舞台'].map((n,j)=>btn('ktvRoom:'+j,n,v.room===j?'good':'')))+'<h3>装修与灯光主题</h3>'+ktvThemes.map((t,j)=>row('music',t[0],v.themes[j]?'已解锁':t[1]+' 金币',btn('ktvTheme:'+j,v.themes[j]?'使用':'购买',v.theme===j?'good':''))).join('')+'<h3>原创短旋律点歌台</h3>'+ktvTracks.map((n,j)=>row('music',n,v.track===j?'已选中':'旋律 '+(j+1),btn('ktvTrack:'+j,'点歌',v.track===j?'good':''))).join('')+strip(btn('ktvListen','试听旋律'),btn('ktvVisit','进入包厢场景','good'),btn('ktvRelax','娱乐消费 40金'),i>=0?btn('sing:'+i,'经营演出','good',S.worked[i]===S.day||ai(quota().counts.shift,999)>=3):btn('build','建造自己的KTV'))+strip(btn('lifeDirectory','返回目录')))}
 function lifePlusCommand(cmd){const [op,x]=cmd.split(':'),i=Number(x);if(!/^(farm|foodTrucks|truck|ktv)/.test(op)||S.crime)return false;
 if(op.startsWith('farm')){const f=ftState(),k=f.sel,q=f.plots[k],v=k<6?S.plots[k]:0,t=f.lv[k];
 if(op==='farmPick'&&Number.isInteger(i)&&i>=0&&i<48)f.sel=i;
 else if(op==='farmExpand'&&f.open<48&&spend(600+(f.open-6)*250,0))f.open++;
 else if(op==='farmUpgrade'&&k<f.open&&t<2&&!q&&!v&&spend(ftPrice[t],0))f.lv[k]++;
 else if(op==='farmBuy'&&Number.isInteger(i)&&ftCrops[i]){if(i<3)action(1,i,1);else if(f.seed[i-3]<9999&&spend(ftCrops[i][1],0))f.seed[i-3]++}
 else if(op==='farmPlant'&&Number.isInteger(i)&&ftCrops[i]&&k<f.open&&!q&&!v&&ftSeed(f,i)>0&&spend(0,15,3)){if(i<3)S.items[i]--;else f.seed[i-3]--;f.plots[k]={c:i,ready:S.day+ftCrops[i][2],checked:S.day,watered:-1};set('planted',S.planted+1)}
 else if(op==='farmWater'&&q&&S.day<q.ready&&!ftWet(q)&&spend(0,5,1)){q.watered=S.day;toast('已浇水 · '+ftCrops[q.c][0])}
 else if(op==='farmLegacy'&&v&&k<f.open&&!q){if(v<10){if(action(6,k))S.items[v+2]+=t*2}else action(5,k)}
 else if(op==='farmHarvest'&&q&&k<f.open&&S.day>=q.ready&&quotaOK('harvest')&&spend(0,15,3)){let n=4+t*2;if(q.c<3)S.items[q.c+3]+=n;else f.stock[q.c-3]+=n;f.plots[k]=null;set('harvests',S.harvests+1);quotaUse('harvest');toast('采摘 '+ftCrops[q.c][0]+' ×'+n)}
 else if(op==='farmSell'&&Number.isInteger(i)&&i>=3&&ftCrops[i]&&ftStock(f,i)>0&&quotaOK('sell')){let n=Math.min(20,ftStock(f,i)),gold=n*ftCrops[i][3];if(S.money+gold<=1000000000){f.stock[i-3]-=n;set('money',S.money+gold);set('earnings',Math.min(1000000000,S.earnings+gold));quotaUse('sell')}}
 save();hud();farmView();return true}
 if(op==='foodTrucks'||op.startsWith('truck')){const v=tpState(),m=truckModels[v.truck],f=ftState();if(op==='truckSelect'&&Number.isInteger(i)&&truckModels[i])v.truck=i;else if(op==='truckBuy'&&!v.trucks[v.truck]&&spend(m[1],0))v.trucks[v.truck]=1;else if((op==='truckCook'||op==='truckSell')&&v.trucks[v.truck]&&Number.isInteger(i)&&m[3][i]){const r=m[3][i],c=r[1],selling=op==='truckSell';if(ftStock(f,c)>0&&(!selling||quotaOK('truck'))&&spend(10,20,0)){if(c<3)S.items[c+3]--;else f.stock[c-3]--;if(selling){set('money',Math.min(1000000000,S.money+r[2]));set('earnings',Math.min(1000000000,S.earnings+r[2]));quotaUse('truck');toast('营业 '+r[0]+' · 收入 '+r[2]+' 金')}else{set('energy',Math.min(C.maximum(),S.energy+r[3]));life().hunger=Math.min(100,life().hunger+r[3]);toast('已享用 '+r[0])}}}save();hud();foodTruckPage();return true}
 if(op.startsWith('ktv')){const v=tpState();if(op==='ktvRoom'&&Number.isInteger(i)&&i>=0&&i<4)v.room=i;else if(op==='ktvTheme'&&Number.isInteger(i)&&ktvThemes[i]){if(v.themes[i]||spend(ktvThemes[i][1],0)){v.themes[i]=1;v.theme=i}}else if(op==='ktvTrack'&&Number.isInteger(i)&&ktvTracks[i])v.track=i;else if(op==='ktvListen'){try{if(!audio&&window.AudioContext)audio=new AudioContext();audio?.resume().catch(()=>{});const root=60+v.track;for(let j=0;j<5;j++)setTimeout(()=>tone(root+[0,4,7,12,7][j],.22,.06),j*260)}catch{}}else if(op==='ktvRelax'&&spend(40,30)){life().fun=Math.min(100,life().fun+25);toast('娱乐 +25')}else if(op==='ktvVisit'){save();custom('星光 KTV · '+ktvThemes[v.theme][0],scene('karaoke','包厢环境')+strip(btn('ktv','点歌与主题','good'),btn('exitInterior','离开')));return true}save();hud();ktvPage();return true}
 return false}
 const farmOldPage=page;page=function(which,i=0){if(!S.crime&&which==='farm')return farmView();if(!S.crime&&which==='bag'){piTab=3;piPage=0;piSelect='';return pixelInventory('bag')}farmOldPage(which,i);if(!S.crime&&which==='store'&&S.lots[i]===3){add(strip(btn('ktv','进入KTV娱乐中心','good')),true);if(inside)showSheet()}};

 const directoryGroups=[
 ['共建与收藏','book',[['cpHub','book','河湾共建手账','多路线声望与装饰成长'],['cpMuseum','bag','矿物博物馆','112种永久收藏'],['cpOrders','heart','居民共建订单','12个跨玩法订单与称号'],['cpGreen','farm','四季温室','12块独立种植地'],['cpDecor','home00','农场装饰工坊','六种可见景观']]],
 ['矿洞战备','bag',[['adv','gold','矿洞探险','和平区 · 自动刷怪'],['advTalent','badge','天赋成长','1 级起选 · 满级 11 次'],['advBuild','book','技能搭配','四槽自动释放'],['advBooks','market','技能书商城','购书与学习'],['advShop','market','装备商店','武器、防具、弹药与回血药'],['advLootMarket','gold','战利品回收','矿区实物估值、按件出售'],['warehouse','bag','全家仓库','箱子扩容、全部物资、维修与额度'],['advGear','bag','战备仓库','装备叠加、矿物出售'],['advForge','work','制造炉','四档装备制造'],['advArena','badge','战斗区 PK','真人遭遇与本地 AI'],['advMount','heart','坐骑驿站','七日灵丹'],['advPet','heart','宠物全员上阵','已拥有的战宠和生活宠物']]],
 ['家庭生活','home00',[['family','heart','恋爱与家庭','备孕、宝宝、成年子女切换'],['enterHome','home00','回家','进入客厅与房间'],['homeManage','key','房屋管理','装修与家庭'],['estate','villa0','房产交易','买房、搬家、出租'],['butler','p50','家政管家','雇佣与卫生'],['pets','heart','我的宠物','喂食、陪伴、健康'],['site:adopt','shop','宠物商店','领养猫狗'],['site:vet','heart','宠物医院','诊断与治疗'],['dailyLife','p00','人物状态','饱食、卫生、健康']]],
 ['商店消费','market',[['site:goods','market','综合百货','购买生活道具'],['inventoryLife','bag','道具背包','使用或出售'],['market','seed','杂货铺','种子与食物'],['sell','gold','出售物品','回收商品'],['site:dine','bread','河畔餐厅','点餐与用餐'],['site:hotel','villa1','白帆酒店','住宿与经营'],['site:clinic','heart','社区诊所','人物治疗'],['site:bank','gold','晴川银行','存款与取款']]],
 ['商业经营','work',[['work','work','产业管理','公司、餐馆、KTV'],['build','build','建筑开发','购买地块建设'],['hall','hall','镇公所','工作和委托'],['farm','farm','我的菜园','48块地、自由行走、15种作物'],['foodTrucks','bread','移动餐饮车','六款车辆、菜单和营业'],['ktv','music','星光KTV','包厢、装修主题、点歌'],['ranch','barn','牧场','照顾羊群'],['mill','mill','风车磨坊','加工与工作'],['site:hotel','villa1','经营酒店','库存、员工、营业'],['questsLife','book','经营委托','多阶段任务']]],
 ['交通探索','scroll',[['site:dealer','gold','汽车销售','四款汽车'],['myCar','key','我的车辆','驾驶、油量、车况'],['site:garage','work','加油维修','车辆维护'],['carDelivery','bag','运输委托','驾驶配送赚金币'],['fish','fish','钓鱼','抛竿和收竿'],['lake','sail','月牙湖','野餐和休闲'],['travel','scroll','世界地图','浏览各个区域']]],
 ['社交剧情','heart',[['storyResidents','heart','全体居民深度对话','专属话题、记忆与信任'],['heart','heart','居民社交','对话、礼物、关系'],['questsLife','book','故事手账','五条主线、证据与多结局'],['guide','scroll','新手任务','游戏进度'],['book','book','手账','订单和成就'],['police','badge','晴川警局','案件调查'],['site:court','hall','晴川法院','法庭参观'],['site:prison','station','晴川监狱','监区探访'],['traveler','p80','旅商剧情','小镇故事']]],
 ['设置存档','gear',[['summary','gold','资产统计','查看经营记录'],['settings','gear','设置与存档','导入、导出、设置'],['sound','music','音乐开关','切换背景音乐'],['rest','moon','结束今天','推进游戏日期']]]
 ];
 let directoryIndex=0;
 function lifeDirectory(index=directoryIndex){
 directoryIndex=Math.max(0,Math.min(directoryGroups.length-1,Number(index)||0));
 const [name,_,links]=directoryGroups[directoryIndex],l=life();
 const tabsHtml='<div class="hubTabs">'+directoryGroups.map(([n,img],i)=>button('hubTab:'+i,icon(img,22)+'<span>'+n+'</span>','hubTab'+(directoryIndex===i?' selected':''),false,n)).join('')+'</div>';
 const cards=links.map(([cmd,img,label,desc])=>button(cmd,'<span class="hubIcon">'+icon(img,32)+'</span><span class="hubText"><strong>'+label+'</strong><small>'+desc+'</small></span><span class="hubArrow">›</span>','hubCard',false,label)).join('');
 custom('晴川小镇 · 全部功能','<div class="hubIntro"><div><strong>今天想做什么？</strong><small>第 '+S.day+' 天 · '+clock()+'</small></div><span class="hubVersion">v10.8.0</span></div><div class="hubVitals">'+[['健康',l.health],['饱食',l.hunger],['卫生',l.hygiene],['娱乐',l.fun]].map(([n,v])=>'<div><small>'+n+'</small><b>'+v+'</b><span><i style="width:'+v+'%"></i></span></div>').join('')+'</div>'+tabsHtml+'<h3 class="hubSection">'+name+'</h3><div class="lifeDirectoryGrid">'+cards+'</div>');
 $('#modal').classList.add('hubModal');
 }
 function beginGoldTest(){
  if(testMode)return true;
  try{localStorage.setItem(testBackupKey,snapshot());testMode=true;save();hud();toast('无限金币测试已开启');return true}catch{toast('无法备份存档，未开启测试');return false}
 }
 function endGoldTest(){
  if(!testMode)return;
  const trial=snapshot();try{const backup=localStorage.getItem(testBackupKey);if(!backup)throw Error('backup missing');restore(backup);localStorage.removeItem(testBackupKey);testMode=false;save();hud();go(homeX());toast('已恢复原始存档')}catch{restore(trial);testMode=true;save();toast('恢复失败，测试存档已保留')}
 }
 const directoryDispatch=dispatch;
 dispatch=function(cmd){
 if(motor)return;
 if(zoneSession)return zoneCommand(cmd);
 if(cmd.startsWith('team')&&arenaTeamCommand(cmd))return;
 if(!arLayer.hidden){if(cmd==='close')return arenaTeamCommand('teamQuit');return;}
 if(cmd==='testOn'||cmd==='testOff'){toast('正式服已关闭金币测试');return page('settings')}
 if(!S.crime&&/^field:[0-9]+$/.test(cmd)){const i=Number(cmd.split(':')[1]);if(i>=0&&i<6){ftState().sel=i;return lifePlusCommand('farm')}}
 if(!S.crime&&cmd.startsWith('pf')&&pfCommand(cmd))return;
 if(!S.crime&&cmd.startsWith('pi')&&piCommand(cmd))return;
 if(!pfLayer.hidden&&!cmd.startsWith('farm'))pfHide();
 if(!S.crime&&cmd.startsWith('cp')&&cpCommand(cmd))return;
 if(lifePlusCommand(cmd))return;
 if(warehouseCommand(cmd))return;
 if(testMode&&['export','import','loadNow','newgame'].includes(cmd)){toast('请先退出测试模式，再操作正式存档');return}
 testBalance();
 if(cmd.startsWith('in:'))return activate(cmd.slice(3));
 pop.hidden=true;
 if(!S.crime&&cmd==='startDrive')return startDrive();
 if(!S.crime&&cmd==='close'&&inside&&inside.sheet)return hideSheet();
 if(S.crime)return directoryDispatch(cmd);
  const ecOp=cmd.split(':')[0],ecK=({storyClaim:'story',questStep:'quest',collectRent:'rent',rentCollect:'rent',rent:'rent',rentRun:'rent',hotelWork:'hotel',goodsSell:'goods',carDeliveryRun:'delivery',freelance:'freelance'})[ecOp];
 if(!quotaOK(ecK))return;const ecBefore=S.money;
 if(storyCommand(cmd)){if(S.money>ecBefore)quotaUse(ecK);return;}
  if(familyCommand(cmd))return;
  if(familyActive()&&/^(date|propose|breakfast)(:|$)/.test(cmd))return toast('此关系属于原主角，请先切回主角');
  if(advCommand(cmd))return;
 if(cmd==='lifeDirectory')return lifeDirectory();
 if(cmd.startsWith('hubTab:'))return lifeDirectory(Number(cmd.split(':')[1]));
 $('#modal').classList.remove('hubModal');
 const ecResult=directoryDispatch(cmd);if(S.money>ecBefore)quotaUse(ecK);return ecResult
 };


const quick=document.createElement('div');quick.id='lifeQuick';
quick.innerHTML=button('adv',icon('gold',20)+'<span>矿洞</span>','panel',false,'矿洞探险')+button('myCar','<canvas class="carGlyph" width="70" height="44"></canvas><span>开车</span>','panel',false,'开车');
document.body.append(quick);
paintShortcut();
// @MULTIPLAYER@
// @TOWN13@
// @TOWN14@
// @QUEST15@
// @P16@
// @WORLD17@
zoneRecover();
if(testMode){try{const backup=localStorage.getItem(testBackupKey);if(backup)restore(backup);localStorage.removeItem(testBackupKey)}catch{}testMode=false}
tickLife();save();labels();if(S.crime)custody();
})();
