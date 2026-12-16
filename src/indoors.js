// One full-bleed canvas behind the normal HUD. Business forms are sheets opened
// at the counter; a room change never depends on the size of a hidden dialog.
let inside=null;
const roomLayer=$('#roomLayer'),surface=$('#roomCanvas'),rg=surface.getContext('2d'),pop=$('#roomPop');
const services={dine:'点餐',kitchen:'后厨',market:'买卖',goods:'购物',hotel:'前台',hotelroom:'客房',police:'办案',patrol:'巡逻',case:'调查',mill:'磨面',ranch:'羊群',office:'办公',rental:'租务',karaoke:'点歌',vet:'诊疗',adopt:'领养',pets:'照料',court:'交谈',jail:'探访',dealer:'购车',garage:'维修',drive:'车辆',clinic:'看病',bank:'存取',hall:'工作',home:'查看',fish:'钓鱼'};
const baseClose=closeMenu;
function resetIndoor(){
 inside=null;roomLayer.hidden=true;pop.hidden=true;
 document.body.classList.remove('inRoom','inService','lockedRoom');
}
closeMenu=function(){if(!S.crime)resetIndoor();baseClose()};
function showSheet(){
 if(!inside)return;
 pop.hidden=true;inside.sheet=true;inside.dest=null;keys.clear();
 document.body.classList.add('inService');$('#veil').hidden=false
}
function hideSheet(){
 if(!inside||S.crime)return;
 if(inside.kind==='fish'||menu==='reel'||inside.kind==='drive')return closeMenu();
 inside.sheet=false;document.body.classList.remove('inService');$('#veil').hidden=true
}
function setWorld(index=null){
 const node=$('#body [data-setting]');
 if(!node){resetIndoor();return}
 const {setting:kind,detail}=node.dataset;node.remove();
 const domestic=domesticIds.includes(index),old=inside,same=old?.kind===kind&&old.index===index;
 const title=$('#heading .screenTitle')?.textContent||'晴川镇';
 const force=!!S.crime||(['fish','drive'].includes(kind)||kind==='pets'&&!domestic)||/聊天|对话|管家|剧情|房屋内景|参观/.test(detail)||menu==='store'||menu==='inspect';
 inside={kind,index,domestic,title,sheet:false,x:same?old.x:120,y:same?old.y:305,dest:null,back:document.createElement('canvas'),front:document.createElement('canvas')};
 document.body.classList.add('inRoom');document.body.classList.toggle('lockedRoom',!!S.crime);
 roomLayer.hidden=false;pop.hidden=true;
 layoutRoom();roomDock();
 if(force||(same&&old.sheet))showSheet();else hideSheet()
}
function roomDock(){
 let r=inside;if(!r)return;
 let d=r.domestic,sceneName=d?rooms[r.index][0]:r.title;
 $('#roomTitle').innerHTML=button(d?'in:rooms':'in:service',icon(d?'home00':'scroll',26)+'<span>'+sceneName+'</span>'+(d?' <b>⌄</b>':''),'panel',false,d?'切换房间':sceneName);
 let list=d?[
  ['exitInterior','key','出门'],['in:rooms','home00','房间'],['in:furniture','build','家具'],
  previewHome?['homeManage','villa0','房产']:['in:tidy','farm','打扫'],['inventoryLife','bag','背包'],['myCar','patrol','开车'],['lifeDirectory','market','更多']
 ]:[['exitInterior','key','出门'],['enterHome','home00','回家'],['inventoryLife','bag','背包'],['travel','scroll','地图'],['myCar','patrol','开车'],['lifeDirectory','market','更多'],['in:service','work',services[r.kind]||'互动']];
 list.push(['p16Rooms','heart','好友']);$('#roomNav').innerHTML=list.map(([cmd,n,a])=>button(cmd,icon(n,0)+'<span>'+a+'</span>','tool'+(cmd==='in:service'||cmd==='in:rooms'?' dockMain':''),false,a)).join('')
}
function layoutRoom(){
 if(!inside)return;
 const r=inside,scale=Math.min(innerWidth/240,innerHeight/(innerWidth>innerHeight?378:408));
 surface.width=Math.round(innerWidth/scale);surface.height=Math.round(innerHeight/scale);
 r.x0=Math.floor((surface.width-240)/2);r.y0=Math.floor((surface.height-412)/2);
 r.x=clamp(r.x,20-r.x0,220+r.x0);r.dest=null;
 for(let a of [r.back,r.front]){a.width=surface.width;a.height=surface.height}
 r.spots=[];r.steam=[];r.screen=null;paintRoom(r);
 rg.imageSmoothingEnabled=false;
 $('#roomTargets').innerHTML=r.spots.map((a,j)=>{
  const pct=(x,y)=>100*x/y+'%';
  return '<button class="target" data-spot="'+j+'" aria-label="'+a.name+'" style="left:'+pct(a.x+r.x0,surface.width)+';top:'+pct(a.y+r.y0,surface.height)+';width:'+pct(a.w,surface.width)+';height:'+pct(a.h,surface.height)+'"></button>'
 }).join('');
 drawInterior(0)
}
window.addEventListener('resize',layoutRoom);
Promise.all([map.decode(),art.decode()]).then(layoutRoom).catch(()=>{});
const shortMotion=window.matchMedia('(prefers-reduced-motion:reduce)');
drawInterior=function(dt){
 const r=inside;if(!r)return false;
 const t=shortMotion.matches?0:time;
 let dx=+(keys.has('arrowright')||keys.has('d'))-+(keys.has('arrowleft')||keys.has('a')),dy=+(keys.has('arrowdown')||keys.has('s'))-+(keys.has('arrowup')||keys.has('w'));
 let moving=false,done=null,up=false;
 if(!r.sheet&&!S.crime){
  if(dx||dy){r.dest=null;r.x=clamp(r.x+dx*119*dt,21-r.x0,219+r.x0);r.y=clamp(r.y+dy*105*dt,261,338);moving=true;up=dy<0}
  else if(r.dest){
   const {tx,ty}=r.dest,a=tx-r.x,b=ty-r.y,d=Math.hypot(a,b),m=dt*241;
   if(d<=m||shortMotion.matches){done=r.dest.cmd;r.x=tx;r.y=ty;r.dest=null}
   else{r.x+=m*a/d;r.y+=m*b/d;up=b<0;moving=true}
  }
 }
 rg.drawImage(r.back,0,0);rg.save();rg.translate(r.x0,r.y0);
 const px=(x,y,w,h,c)=>{rg.fillStyle=c;rg.fillRect(Math.round(x),Math.round(y),w,h)};
 for(const [x,y] of r.steam)for(let j=0;j<3;j++){let v=(t*9+j*6)%18;px(x+2*Math.sin(v*.35),y-v,2,4,'#fffdf295')}
 if(r.screen){let [x,y]=r.screen;px(x,y+Math.floor(t*13%26),54,1,'#fff7ee5c');px(x+Math.floor(t*12%44),y+23,9,1,'#f44042')}
 for(let i=0;i<26;i++){const a=142+Math.sin(i*21+t*.32)*80,y=98+((i*39+t*6)%180);px(a,y,1,1,'#fffcc9ba')}
 if(r.dest)for(let i=-4;i<5;i++)px(r.dest.tx+i,r.dest.ty+Math.abs(i)*.5,1,1,'#fffbe0');
 const f=moving?1+Math.floor(t*10)%2:0, [u,v,w,h]=atlas['p0'+(f+(up?3:0))];
 px(r.x-12,r.y-2,24,5,'#72312252');px(r.x-8,r.y-1,16,4,'#78312163');
 if(art.naturalWidth)rg.drawImage(art,u,v,w,h,Math.round(r.x-20),Math.round(r.y-h-(moving?f:Math.sin(t*2)*.6)),40,44);
 if(typeof mpDrawScene==='function'&&!r.domestic)mpDrawScene(rg,'room:'+r.kind,40);rg.restore();rg.drawImage(r.front,0,0);
 // Small glints take the place of permanent text tags.
 if(!r.sheet&&!S.crime)r.spots.forEach((a,i)=>{
  if(a.cmd==='exitInterior'||a.x<0||a.x>240||(i>2&&!r.domestic))return;
  let x=r.x0+a.x+a.w*.5,y=r.y0+a.y-5+Math.sin(t*2+i)*1.7;
  let size=Math.sin(t*2+i*2)>0?4:3;
  for(let j=-size;j<=size;j++){let q=Math.abs(j)===0?3:Math.abs(j)<2?2:1;px(x-q,y+j,q*2+1,1,'#884224b0');px(x-q+1,y+j,q*2-1,1,Math.abs(j)<2?'#fffeca':'#ffce44')}
 });
 if(done){try{activate(done)}catch(error){console.error('Room interaction failed',error);toast('互动失败，请重试')}}return true
};
function visit(j){
 let r=inside,a=r?.spots[j];if(!a||S.crime||r.sheet)return;
 pop.hidden=true;r.dest=a
}
surface.onclick=e=>{
 let r=inside;if(!r||r.sheet||S.crime)return;
 pop.hidden=true;
 r.dest={tx:clamp(e.clientX*surface.width/innerWidth-r.x0,20-r.x0,220+r.x0),ty:clamp(e.clientY*surface.height/innerHeight-r.y0,261,338)}
};
$('#roomTargets').onclick=e=>{const b=e.target.closest('[data-spot]');if(b)visit(+b.dataset.spot)};
const oldKeys=window.onkeydown;
window.onkeydown=e=>{
 if(motor)return steeringKey(e);
 if(!inside||S.crime)return oldKeys(e);
 if(e.key==='Escape'){e.preventDefault();if(!pop.hidden)pop.hidden=true;else if(inside.sheet)hideSheet();else dispatch('exitInterior');return}
 if(inside.sheet)return oldKeys(e);
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 const k=e.key.toLowerCase();
 if(['w','a','s','d','arrowleft','arrowright','arrowup','arrowdown'].includes(k)){e.preventDefault();pop.hidden=true;keys.add(k)}
 if(!e.repeat&&k==='e'){let d=Infinity,best=0;inside.spots.forEach((a,i)=>{let n=Math.hypot(a.tx-inside.x,a.ty-inside.y);if(n<d){d=n;best=i}});visit(best)}
 if(!e.repeat&&k==='m')dispatch('travel')
};
function popup(title,detail,choices){
 if(!inside)return;inside.dest=null;keys.clear();
 pop.innerHTML='<div class="popHead"><strong>'+title+'</strong>'+button('in:cancel','×','popClose',false,'收起')+'</div>'+(detail?'<p>'+detail+'</p>':'')+'<div class="popChoices">'+choices.map(([cmd,label,off])=>button(cmd,label,'popOption',off)).join('')+'</div>';
 pop.hidden=false;pop.scrollTop=0
}
const activities={
 relax:['靠在沙发上歇一会儿',20,0,0,{energy:12,fun:8}],
 tea:['泡了一壶花茶',15,0,0,{energy:6,fun:6}],
 books:['读完一章小说',25,0,0,{fun:18}],
 shower:['泡了个热水澡',30,0,0,{hygiene:55,energy:8}],
 hands:['洗手洗脸',5,0,0,{hygiene:12}],
 wash:['洗净了换下的衣物',25,0,3,{hygiene:35}],
 garden:['给花浇了水',15,0,2,{fun:15}],
 mirror:['梳洗一番',10,0,0,{hygiene:15}],
 snack:['切好了水果',10,15,0,{hunger:15}],
 game:['找齐了四对图案',25,0,0,{fun:24}],
 freelance:['交付了排版订单',75,0,18,{money:260}],
 soup:['煮好番茄汤',25,0,3,{hunger:32,energy:18},3],
 salad:['拌好蔬菜沙拉',15,0,2,{hunger:28,energy:13},4],
 fishmeal:['做好香煎鱼',30,0,3,{hunger:48,energy:28},9],
 nap:['小睡了半小时',30,0,0,{energy:20}],
 watch1:['看完了晴川天气',10,0,0,{fun:5}],
 watch2:['看完了海湾旅行记',30,0,0,{fun:23}],
 watch3:['看完了牧场趣事',20,0,0,{fun:16}]
};
function doActivity(id){
 const a=activities[id],l=life(),r=inside;
 if(!r?.domestic||!a||previewHome||residenceView!==S.residence||S.crime)return;
 const [label,minutes,gold,stamina,gain,item]=a;
 if(id==='freelance'&&l.freelanceDay>=S.day)return toast('今天的订单已交付');
 if(item!=null&&!S.items[item])return toast('缺少'+items[item]);
 if(!spend(gold,minutes,stamina))return;
 if(item!=null)S.items[item]--;
 if(id==='freelance')l.freelanceDay=S.day;
 if(id.startsWith('watch'))l.tv=Number(id.at(-1));
 let result=[];
 for(const [stat,n] of Object.entries(gain)){
  const before=S[stat]??l[stat],after=Math.min(stat==='energy'?C.maximum():stat==='money'?1000000000:100,before+n);
  if(stat==='money'){set('money',after);set('earnings',Math.min(1000000000,S.earnings+after-before))}
  else if(stat==='energy')set(stat,after);else l[stat]=after;
  if(after>before)result.push(({fun:'娱乐',hygiene:'卫生',hunger:'饱食',energy:'体力',money:'金币'})[stat]+' +'+(after-before))
 }
 pop.hidden=true;save();hud();layoutRoom();tone(77);
 toast(label+' · '+(result.join('，')||minutes+' 分钟')+(id==='watch1'?' · 明天'+(C.weather(S.day+1)?'有雨':'晴朗'):''))
}
function activate(cmd){
 const r=inside,l=life();if(!r||S.crime)return;
 const i=r.index;
 pop.hidden=true;
 if(cmd==='cancel')return;
 if(cmd==='service')return showSheet();
 if(cmd==='rooms')return popup(previewHome?'参观 · '+homeNames[residenceView]:homeNames[residenceView],'',domesticIds.map(n=>['room:'+n,rooms[n][0],n===i]));
 if(cmd==='exitInterior'||cmd.startsWith('room:')||cmd==='hotelRoom'||cmd==='hotelLobby')return dispatch(cmd);
 if(!r.domestic)return showSheet();
 if(previewHome||residenceView!==S.residence)return toast('参观中，入住后可以使用家具');
 if(cmd==='tidy')return popup(rooms[i][0]+' · '+dirtyWord(dirtyLevel(i)),'脏乱 '+dirtyLevel(i)+'/100　清扫需 30 分钟、5 体力',[['cleanRoom:'+i,'打扫',!dirtyLevel(i)],['butler','家政管家'],['homeManage','管理住宅']]);
 if(cmd==='furniture'){
  const list=r.spots.map((a,j)=>({a,j})).filter(({a},i,all)=>!a.cmd.startsWith('room:')&&a.cmd!=='exitInterior'&&all.findIndex(v=>v.a.cmd===a.cmd)===i);
  return popup(rooms[i][0]+'里的家具','点家具就能使用。',list.map(({a,j})=>['in:spot'+j,a.name]).concat([['in:color','换布艺'],['site:goods','买装饰']]))
 }
 if(cmd.startsWith('spot'))return visit(+cmd.slice(4));
 if(cmd==='color')return popup('更换布艺','窗帘、沙发和床品会一起换色。',['松叶绿','樱桃红','海湾蓝','蜂蜜黄'].map((n,j)=>['in:fabric'+j,n,j===l.fabric[residenceView]]));
 if(cmd.startsWith('fabric')){l.fabric[residenceView]=clampLife(+cmd.slice(6),3);save();return layoutRoom()}
 if(cmd==='pairs'){
  if(S.minute+25>1380)return toast(errors[3]);
  const cards=['fish','bread','gift','seed','fish','bread','gift','seed'];
  for(let j=cards.length-1;j>0;j--){let u=Math.floor(Math.random()*(j+1));[cards[j],cards[u]]=[cards[u],cards[j]]}
  r.game={cards,shown:[],found:new Set(),turns:0};return pairBoard()
 }
 if(cmd.startsWith('flip'))return turnCard(+cmd.slice(4));
 if(cmd==='off'){l.tv=0;save();return layoutRoom()}
 if(cmd==='music'){
  if(!audio&&window.AudioContext)audio=new AudioContext();
  audio?.resume().catch(()=>{});prefs.sound=!prefs.sound;save();hud();tone(74);return toast(prefs.sound?'唱片开始播放':'唱片已停下')
 }
 const choice=(id,text)=>['in:do-'+id,text];
 if(cmd.startsWith('do-'))return doActivity(cmd.slice(3));
 const options={
  tv:['电视 · '+['待机','晴川天气','海湾旅行记','牧场趣事'][l.tv],'娱乐 '+l.fun+'/100　选台后收看',[choice('watch1','天气 10分'),choice('watch2','旅行 30分'),choice('watch3','牧场 20分'),['in:off','关机',!l.tv]]],
  pc:['电脑','排版订单每天一单，75 分钟、18 体力。',[['in:do-freelance',l.freelanceDay===S.day?'已交单':'接单 +260',l.freelanceDay===S.day],['in:pairs','翻牌 25分'],['site:goods','逛百货']]],
  sofa:['沙发','休息 20 分钟，恢复 12 体力、8 娱乐。',[choice('relax','坐一会儿'),['room:1','去卧室']]],
  tea:['茶几','花茶 15 分钟，体力和娱乐各恢复 6 点。',[choice('tea','泡花茶'),['bag','找点吃的']]],
  books:['书架','阅读 25 分钟，娱乐 +18。',[choice('books','读小说'),['book','翻手账']]],
  bath:['浴缸','卫生 '+l.hygiene+'/100　泡澡 30 分钟，卫生 +55。',[choice('shower','泡澡'),['room:21','去洗衣房']]],
  sink:['洗手台','5 分钟，卫生 +12。',[choice('hands','洗手洗脸')]],
  bed:['床铺','小睡恢复 20 体力，过夜会进入下一天。',[choice('nap','小睡 30分'),['rest','睡到明天']]],
  fridge:['冰箱','番茄 ×'+S.items[3]+'　卷心菜 ×'+S.items[4]+'　河鱼 ×'+S.items[9],[['in:stove','去做饭'],choice('snack','水果 15金币'),['bag','取食物']]],
  stove:['炉灶','每道菜用一份食材，做好后直接食用。',[['in:do-soup','番茄汤 25分',!S.items[3]],['in:do-salad','沙拉 15分',!S.items[4]],['in:do-fishmeal','煎鱼 30分',!S.items[9]],['farm','去采摘']]],
  radio:['唱片机','晴川小夜曲',[['in:music',prefs.sound?'暂停':'播放']]],
  wash:['洗衣机','25 分钟、3 体力，卫生 +35。',[choice('wash','洗衣服')]],
  garden:['花架','15 分钟、2 体力，娱乐 +15。',[choice('garden','浇水')]],
  mirror:['梳妆台','10 分钟，卫生 +15。',[choice('mirror','梳洗')]],
  wardrobe:['衣柜','换上新衣服，或重新搭配房间的布艺。',[['in:color','换布艺'],[l.goods[4]?'itemUse:4':'site:goods',l.goods[4]?'换衣服':'买衣服']]]
 };
 if(options[cmd])return popup(...options[cmd]);
 return dispatch(cmd)
}

function pairBoard(){
 const game=inside.game;
 popup('晴川翻翻看','找出四对相同的图案　·　已翻 '+game.turns+' 轮',game.cards.map((n,i)=>{
  const open=game.found.has(i)||game.shown.includes(i);
  return ['in:flip'+i,open?icon(n,30):'？',open]
 }));
 pop.querySelector('.popChoices').classList.add('pairs')
}
function turnCard(i){
 const r=inside,game=r.game;
 if(!game?.cards[i]||game.found.has(i)||game.shown.includes(i)||game.shown.length>=2)return;
 game.shown.push(i);
 if(game.shown.length===2){
  game.turns++;
  const [a,b]=game.shown;
  if(game.cards[a]===game.cards[b]){
   game.found.add(a);game.found.add(b);game.shown=[];tone(79);
   if(game.found.size===8){r.game=null;pop.hidden=true;return doActivity('game')}
  }else setTimeout(()=>{
   if(inside===r&&r.game===game&&!pop.hidden&&pop.querySelector('.pairs')){game.shown=[];pairBoard()}
  },680)
 }
 pairBoard()
}
