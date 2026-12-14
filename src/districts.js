// World coordinates preserve the center of the original save.
const WEST=-1120,EAST=2680;
const houses=['薄荷花舍','樱庭洋房','海角庄园'], lotsX=[1964,2197,2440];
const theftSpots=[['木桥',991],['风车磨坊',-800],['海湾码头',2310]];
const theftSpot=()=>theftSpots[(S.day-1)%3];
const zones=['风车草原','晴川镇','白帆湾'];
const zone=()=>hero.x<0?0:hero.x<1560?1:2;
const homeX=()=>S.residence?lotsX[S.residence-1]:510;
const districtLamps=[[-815,185],[-221,197],[1730,195],[1964,194],[2197,186],[2440,181],[1644,206],[1878,206],[2111,206],[2354,206],...Array.from({length:6},(_,i)=>[1564+i*192,323])];
const cop={id:6,x:1690,y:265,cmd:'police'},thief={id:7,x:936,y:286,cmd:'thief'},guest={id:8,x:2090,y:270,cmd:'traveler'};
const sheep=[[-987,202],[-694,219],[-582,200],[-453,215],[-299,317]].map(([x,y])=>({x,y,base:x}));
const clueX=[-815,720,2140],clueTitle=['风车磨坊','镇公所钟楼','白帆湾码头'],clueDetail=[
 '磨坊的夜班登记写着，磨坊主和六名工人整晚都在修整风车。',
 '钟楼的自动相机拍下案发时刻。嫌疑人戴着一枚刻有 17 号的船锚徽章。',
 '港务所的名册显示，17 号徽章只发给了货船会计。船长的徽章是 71 号。'
];
const bitCount=v=>v.toString(2).split('1').length-1;
const locals=()=>[cop,...(S.grave?[]:[guest]),...(S.theftDay===S.day?[]:[thief])];
let lastDistrict=-1,atlasRegion=1,catchingUntil=0;
function updateCompass(force=false){
  let here=zone();
  if(here===lastDistrict&&!force)return;
  lastDistrict=here;
  $('#compass').innerHTML=button('goto:'+(here===2?720:-626),here===2?'‹ 镇中心':'‹ 草原','direction')+
    button('travel',icon('scroll',30)+'<span>'+zones[here]+'</span><small>地图</small>','zone',false,'世界地图 M')+
    button('goto:'+(here===0?720:2010),here===0?'镇中心 ›':'海湾 ›','direction');
  $('#desk').innerHTML=button('police',icon('badge',28)+'<span>'+(S.openCase?'查案 '+bitCount(S.clues)+'/3':'警局')+'</span>','panel',false,'警局与案件')+
    button('estate',icon('key',27)+'<span>买房</span>','panel',false,'房产交易');
}
function districtLabels(){
  label('风车磨坊','mill',-815,98);label('云朵牧场','ranch',-221,121);
  label('月牙湖','lake',-590,304);
  label('晴川警局','police',1730,100);
  lotsX.forEach((x,i)=>label((S.residence===i+1?'家 · ':S.property[i]?'出租 · ':'')+houses[i],'house:'+i,x,116-14*i));
  label('海湾旅商'+(S.grave?' · 纪念碑':''),'traveler',()=>guest.x,()=>guest.y-49);
  if(S.theftDay!==S.day)label('小偷','thief',()=>thief.x,()=>thief.y-46,'alertTag');
  if(S.openCase)clueX.forEach((x,i)=>{
    if(!(S.clues>>i&1))label('◆ 查线索','inspect:'+i,x,[211,181,331][i],'clueTag');
  });
}
function moveLocals(){
  let t=time;
  cop.move=true;thief.move=true;guest.move=false;
  cop.x=1690+Math.sin(t*.38)*128;
  if(catchingUntil<=time)thief.x=theftSpot()[1]+Math.sin(t*.66)*74;
  if(catchingUntil>time){
    cop.x=thief.x-25+Math.max(0,catchingUntil-time-1)*47;
    cop.y=276;
  }else cop.y=263;
  for(let i=0;i<sheep.length;i++)sheep[i].x=sheep[i].base+Math.sin(t*.68+2*i)*18;
}
function towerClock(){
  // The hands reflect the in-game time.
  if(cx>740||cx+vw<700)return;
  shade(720,115,10,10,'#fff2b8');
  for(let [t,l] of [[S.minute/60,9],[S.minute/720,6]]){
    let x=Math.sin(t*2*Math.PI),y=-Math.cos(t*2*Math.PI);
    for(let i=0;i<=l;i++)px(720+i*x,115+i*y,2,2,'#583139');
  }
}
function animal(i){
  return S.flock>>i&1?{x:-282+i*30,y:233+Math.abs(i-2)*4}:sheep[i];
}
function renderDistricts(){
  if(cx<0){
    draw('mill',-815,229);draw('barn',-221,227);
    const [x,y,w,h]=atlas.sail;
    ctx.save();ctx.translate(-815-cx,136-cy);ctx.rotate(time*(C.weather(S.day)?.83:.4));
    for(let i=0;i<4;i++){
      ctx.drawImage(art,x,y,w,h,-2,-72,w,h);ctx.rotate(Math.PI/2);
    }
    ctx.restore();shade(-815,136,8,8,'#693934');shade(-815,136,5,5,'#ffcf66');
    for(let i=0;i<5;i++){
      let p=animal(i);
      shade(p.x,p.y-1,18,4,'#47513265');
      draw('sheep'+Number(Math.cos(i*70+time*2)>.38),p.x,p.y);
    }
    for(let i=0;i<23;i++){
      const x=-590+Math.cos(15*i+time*.1)*119,y=370+26*Math.sin(i*2+time*.27);
      if(Math.sin(time*2.6+i)>.15)px(x,y,6,1,'#cdfff8');
    }
  }
  if(cx+vw>1560){
    draw('station',1730,230);
    lotsX.forEach((x,i)=>draw('villa'+i,x,231));
    shade(1653,245,36,4,'#63463277');draw('patrol',1653,246);
    px(1643,212,6,3,Math.sin(time*4)>0?'#ffae83':'#e95256');
    px(1651,212,6,3,Math.sin(time*4)<0?'#95f5ff':'#4585f2');
    if(S.grave)draw('stone',guest.x,guest.y);
    for(let i=0;i<108;i++){
      const x=1560+(i*59+time*5)%1120,y=371+(i*47)%110;
      if(Math.cos(time*2+i)>0)px(x,y,8,1,'#acfbff');
    }
  }
  if(catchingUntil>time){draw('p70',thief.x,thief.y);draw('badge',thief.x,thief.y-48)}
}
function hitDistrict(x,y){
  for(let p of locals())if(Math.abs(x-p.x)<21&&y>p.y-46&&y<p.y+5)return p.cmd;
  if(x<0){
    for(let i=0;i<sheep.length;i++){
      const a=animal(i);
      if(Math.abs(x-a.x)<23&&y>a.y-35&&y<a.y+7)return S.flock>>i&1?'ranch':'herd:'+i;
    }
    if(y>306&&x>-760&&x<-418)return 'lake';
    if(y>80&&y<229&&Math.abs(x+815)<75)return 'mill';
    if(y>77&&y<231&&Math.abs(x+221)<84)return 'ranch';
  }
  if(x>1560){
    if(x>1608&&x<1826&&y>60&&y<243)return 'police';
    if(y>60&&y<230){
      const i=lotsX.findIndex(u=>Math.abs(u-x)<92);
      if(i>=0)return 'house:'+i;
    }
    if(y>218&&y<278&&Math.abs(x-guest.x)<24)return 'traveler';
    if(y>351)return S.openCase&&!(S.clues&4)?'inspect:2':'fish';
  }
  return '';
}
const places=[
  [['mill','风车磨坊',-815],['sheep0','草原羊群',-578],['fish','月牙湖',-590,300],['barn','牧场',-221]],
  [['home00','老宅',510],['hall','镇公所',720],['shop','杂货铺',903],['farm','菜园',550,292],['fish','木桥',1050],...plots.map((x,i)=>['plot',locations[i],x])],
  [['station','警局',1730],['villa0',houses[0],1964],['villa1',houses[1],2197],['villa2',houses[2],2440],['p80','旅商',2090],['fish','码头',2140,328]]
];
function townAtlas(){
  let region=atlasRegion,spots=places[region];
  let h='<div class="tabs">'+zones.map((n,k)=>btn('region:'+k,n,region===k?'good':'')).join('')+'</div>'+
    '<div class="scenic"><canvas id="overview" height="390" width="'+(region===1?1560:1120)+'"></canvas></div>';
  h+=hint('点全景图上的位置直接前往。你在'+zones[zone()]+'，红色标记为当前位置。');
  h+='<div class="spots">'+spots.map(([img,n,x,y],k)=>{
    if(img==='plot'){const j=plots.indexOf(x);img=building(j);if(S.lots[j])n=biz[S.lots[j]-1]}
    if(img==='p80'&&S.grave){n='纪念碑';img='stone'}
    return btn('goto:'+x+':'+(y||268),icon(img,36)+n,'spot');
  }).join('')+'</div>';
  return h+strip(btn('enterHome','回家'),btn('estate','买房'),btn('police','警局'),btn('ranch','放牧'));
}
function paintAtlas(){
  const c=$('#overview'),g=c.getContext('2d'),start=[WEST,0,1560][atlasRegion];
  g.drawImage(map,WEST-start,0);
  const put=(n,x,y)=>{let [u,v,w,h]=atlas[n];g.drawImage(art,u,v,w,h,x-start-w/2,y-h,w,h)};
  put('hall',720,195);put('home'+S.roof+S.home,510,231);put('shop',903,231);
  plots.forEach((x,k)=>put(building(k),x,231));
  put('mill',-815,229);put('barn',-221,227);put('station',1730,230);
  lotsX.forEach((x,k)=>put('villa'+k,x,231));
  for(let k=0;k<5;k++){let a=animal(k);put('sheep0',a.x,a.y)}
  if(S.theftDay!==S.day)put('p70',theftSpot()[1],278);
  if(S.openCase)clueX.forEach((x,i)=>{if(!(S.clues>>i&1))put('badge',x,177)});
  if(zone()===atlasRegion){
    let x=hero.x-start,y=hero.y;
    g.strokeStyle='white';g.lineWidth=6;g.fillStyle='#ea4731';
    g.beginPath();g.arc(x,y,20,0,Math.PI*2);g.fill();g.stroke();
  }
  c.onclick=e=>go(clamp(start+Math.round(c.width*e.offsetX/c.clientWidth),WEST+24,EAST-24));
}
function districtMenu(which,i){
  let title='',mark='badge',html='',back='';
  switch(which){
    case 'estate':
      title='白帆湾房产行';mark='key';
      html=hint('现居 · '+(houses[S.residence-1]||'晴川老宅')+'。可以同时持有多套房，未入住的现房可出租；每7天须主动巡检并收租，不自动入账。');
      html+=houses.map((name,k)=>row('villa'+k,name,S.property[k]?(S.residence===k+1?'自住 · 体力上限 +'+(k+1)*10:'出租 · 每周 '+C.houseRent(k)*7+' 金币'):'售价 '+coins(C.housePrice(k))+' 金币',btn('house:'+k,S.property[k]?'管理':'看房','good'),74)).join('');
      html+=strip(btn('goto:2185','去海湾'),btn('home','改造老宅'),S.residence?btn('move:0','搬回老宅'):'');break;
    case 'house':{
      if(!houses[i])return;
      mark='key';title=houses[i];back='estate';
      let active=S.residence===i+1;
      html=row('villa'+i,title,(['一室 · 香草小院','两室 · 临海大露台','三层 · 双塔海景房'][i])+'<br>自住体力上限 +'+(i+1)*10+'<br>每周租金 '+C.houseRent(i)*7+' 金币','',108);
      html+=hint('入住后每天在此醒来，伴侣也会一起搬来。出租时每7天主动巡检并收租，睡觉不结算收入。');
      if(!S.property[i]){
        html+=dialog('购入后可出租，首次收租须等7天，随时可以搬入。签约用时 30 分钟，出售时可收回原价的 80%。');
        html+=strip(btn('deed:'+i,'确认买房 · '+coins(C.housePrice(i)),'good'),btn('goto:'+lotsX[i],'实地看房'));
      }else{
        html+=strip(btn('move:'+(active?0:i+1),active?'搬回老宅':'全家入住','good'),btn('goto:'+lotsX[i],'前往住所'),active?btn('rest','休息'):btn('resale:'+i,'出售'));
      }
      break;
    }
    case 'resale':
      title='确认出售';mark='key';back='house:'+i;
      html=dialog('确定卖掉'+houses[i]+'吗？成交可收回 '+coins(C.housePrice(i)*.8)+' 金币，次日起不再有这处租金。')+strip(btn(back,'保留'),btn('sellHome:'+i,'确认出售'));break;
    case 'mill':
      title='风车磨坊';mark='mill';
      html=row('mill','帮忙磨面粉','每天 1 次 · 10 体力 · 60 分钟<br>报酬 120 金币和 3 个面包','',88)+strip(daily(S.milling,'flour','开始工作'),btn('ranch','去牧场'));
      if(S.openCase)html+=strip(btn('inspect:0','查看夜班登记'));
      break;
    case 'ranch':{
      title='云朵牧场';mark='sheep0';
      let n=bitCount(S.flock);
      html=row('barn','小羊归圈　'+n+' / 5','每只消耗 2 体力、10 分钟。全部找回可得 360 金币和 4 点声望。','',94);
      html+=dialog(n===5?'全都回来了！报酬已经发到你的钱包，明天再来吧。':'点击草原上走散的小羊，它们会回到红色谷仓前。下面的羊铃可以带你到附近。');
      html+=strip(...sheep.map((a,k)=>btn('goto:'+Math.round(a.base),icon('sheep0',29)+(S.flock>>k&1?' ✓':' '+(k+1)),'',!!(S.flock>>k&1))));
      html+=strip(btn('goto:-590','去草原','good'),btn('goto:-221','去谷仓'));break;
    }
    case 'lake':
      title='月牙湖';mark='fish';
      html=dialog('草坡一直铺到水边。坐在木栈桥上，能听见风吹过麦田的沙沙声。')+
        hint(stat()+' · 每天可野餐一次，45 分钟恢复 30 体力。')+strip(daily(S.picnic,'picnic','野餐休息'),btn('fish','钓鱼'),btn('ranch','牧场'));break;
    case 'police':
      title='晴川警局';mark='badge';
      html=row('p60','巡警 · 周宁','声望 '+S.trust+' / 100　·　追回失物 '+S.recovered+' 次<br>处罚记录 '+S.penalties+' 次','',54);
      html+=row('p70','商街失窃案',S.theftDay===S.day?'失物已归还，明天再来巡逻吧。':'小偷在'+theftSpot()[0]+'附近，找到后点击小偷报警。',btn('goto:'+theftSpot()[1],'去现场','good',S.theftDay===S.day));
      html+=row('book','杀人案 · 雾夜来信',S.solved?'结案 · 真相已查明':S.openCase?'线索 '+bitCount(S.clues)+'/3':'协查奖励 1,200 金币',btn('case',S.solved?'回顾':'查看','good'));
      html+=row('badge','社区巡逻','9 体力 · 60 分钟 · 报酬 '+(160+S.trust),daily(S.service,'service','参加'));
      html+=strip(btn('goto:1730','前往警局'),btn('traveler',S.grave?'纪念碑':'拜访海湾旅商'));break;
    case 'thief':
      title='小偷出没';mark='p70';back='police';
      html=row('p70','丢失的邮包','杂货铺老板认出了失窃的蓝印邮包，巡警正在附近。','',62)+hint(stat()+' · 处理需 4 体力、30 分钟。')+
        strip(daily(S.theftDay,'report','报警 · 奖励 230'),btn('close','先离开'));break;
    case 'case':
      title='雾夜来信';back='police';mark='book';
      html=dialog(S.solved?'案件告破。货船会计承认杀害了邮差。警局已将调查结果告知家属。':'一年前，邮差在港口遇害。新发现的信件提到三个人。周警官请你走访各地，用记录确认嫌疑人。');
      if(!S.openCase&&!S.solved)html+=strip(btn('accept','接受协查','good'));
      else{
        html+=clueTitle.map((n,k)=>row(S.clues>>k&1?'book':'scroll',n,S.clues>>k&1?clueDetail[k]:'未调查',S.clues>>k&1?'✓':btn('goto:'+clueX[k],'前往'))).join('');
        if(S.clues===7&&!S.solved)html+=hint('你认为谁与案件有关？提交一次需要 15 分钟。')+strip(...['船长','货船会计','磨坊主'].map((n,k)=>btn('solve:'+k,n)));
        else if(!S.solved)html+=hint('抵达后点击金色「查线索」，收齐三条后回警局提交。');
      }
      break;
    case 'inspect':
      title=clueTitle[i];mark='book';back='case';
      html=dialog(S.clues>>i&1?clueDetail[i]:['磨坊桌上留着厚厚的夜班签到本。','钟楼档案室里存放着当晚的影像。','港务处刚整理好船员的登记名册。'][i]);
      html+=strip(S.clues>>i&1?btn('case','打开案卷','good'):btn('readClue:'+i,'调查 · 3 体力 / 20 分钟','good'));break;
    case 'traveler':
      title=S.grave?'海湾纪念碑':'海湾旅商';mark=S.grave?'stone':'p80';
      if(S.grave){
        html=row('stone','纪念顾平','他在第 '+S.grave+' 天离开了小镇。海湾的摊位再也没有开张。','',60)+strip(btn('goto:2090','前往纪念碑'));break;
      }
      html=row('p80','顾平 · 34 岁','每到清晨，他就会来海湾摆摊。','',60)+dialog('“这里的晚霞可漂亮了。要不要来个面包，坐在码头吹吹风？”')+strip(btn('buy:6:1','面包 · 65','good'),btn('goto:2090','前往摊位'),btn('conflict','冲突剧情'));break;
    case 'conflict':
      title='冲突剧情';back='traveler';
      html=dialog('顾平与你发生了争执。你可以随时离开。违法行为将扣除声望，警察会介入处理。')+strip(btn('close','离开','good'),btn('warn:1','偷窃'),btn('warn:2','杀人'));break;
    case 'warn':
      title='确认剧情选择';back='conflict';
      html=dialog(i===1?'偷走 120 金币会减少 15 点声望，被罚 350 金币，失去 1 天。':'顾平将永久死亡，声望降低 60 点，罚款 2,400 金币并服刑 5 天。这个选择会立即存档，无法撤销。')+
        hint('受罚期间没有经营和租金收入，作物暂停生长。罚款以钱包余额为限。')+strip(btn('close','放弃并离开','good'),btn('crime:'+i,i===1?'确认偷窃':'确认杀死顾平'));break;
    case 'custody':
      title='警局 · 案件处理';
      html=row('p60','周警官已介入',S.crime===2?'顾平已死亡。你因杀人被判服刑 5 天。':'你因偷窃被拘留 1 天。','',55)+dialog('罚款 '+Math.min(S.money,S.crime===2?2400:350)+' 金币。期间不结算任何收入。')+strip(btn('serve','接受处罚','good'));break;
    case 'released':
      title='重返小镇';
      html=dialog('现在是第 '+S.day+' 天。你已缴纳 '+S.lastFine+' 金币罚款，当前声望 '+S.trust+'。参加社区巡逻可以逐步恢复声望。')+strip(btn('close','返回街道'),btn('police','社区服务','good'));break;
    default:return;
  }
  return {title,mark,html,back};
}
function districtCommand(op,i,j){
  const show=(n,k=0)=>page(n,k);
  switch(op){
    case 'travel':atlasRegion=zone();show('travel');break;
    case 'region':atlasRegion=i;show('travel');break;
    case 'deed':if(action(21,i,0,'签约成功，现已出租'))show('house',i);break;
    case 'sellHome':if(action(23,i,0,'房屋已售出'))show('estate');break;
    case 'move':if(action(22,i,0,'搬家完成'))go(homeX());break;
    case 'herd':if(action(24,i)){flash(sheep[i].x,sheep[i].y);toast(S.flock===31?'羊群到齐！ +360 金币，声望 +4':'小羊回到了谷仓　'+bitCount(S.flock)+' / 5')}break;
    case 'picnic':if(action(25,0,0,'野餐结束，体力恢复'))closeMenu();break;
    case 'flour':if(action(26,0,0,'获得面包 × 3'))closeMenu();break;
    case 'report':if(action(27,0,0,'巡警追回了邮包！声望 +5')){go(Math.round(thief.x)-80);catchingUntil=time+2.5}break;
    case 'accept':if(action(28,0,0,'协查开始'))show('case');break;
    case 'readClue':if(action(29,i,0,'线索已记入案卷'))show('inspect',i);break;
    case 'solve':if(action(30,i,0,i===1?'案件告破！声望 +20':'与记录不符，请再核对线索'))show('case');break;
    case 'service':if(action(31,0,0,'巡逻结束，声望 +8'))show('police');break;
    case 'crime':if(action(32,i))show('custody');break;
    case 'serve':if(action(33)){go(1730);show('released')}break;
    default:return false;
  }
  return true;
}
