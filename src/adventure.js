
// v9.1: mine, equipment, forge, deterministic local arena and mounts.
const ag=['普通','中级','高级','特级'],aslots=['枪械','刀具','头盔','胸甲','胸挂','背包','矿镐','子弹','回血药'];
const anames=[['训练枪','巡林枪','晶核枪','星陨枪'],['铁刀','合金刀','晶刃','星陨刃'],['布面头盔','铁纹头盔','晶盾头盔','星陨头盔'],['轻型胸甲','合金胸甲','晶盾胸甲','星陨胸甲'],['布制胸挂','战术胸挂','强化胸挂','星陨胸挂'],['小型背包','旅行背包','探险背包','星陨背包'],['铁矿镐','合金矿镐','晶石矿镐','星陨矿镐']];
const amats=['碎石','铁矿','铜矿','晶石','金条','金砖','星陨晶','遗迹核心'],aval=[3,12,22,75,160,450,0,0],aprice=[180,680,2100,4500],afactor=[2,1,1,1.6,.7,1,1.1],aammo=[36,90,220,400],amed=[35,85,180,320];
const astats=[[0,28,52,88,145],[0,17,31,52,83],[0,3,7,13,22],[0,5,11,20,34],[0,4,8,14,22],[0,16,26,42,68],[0,1,2,3,4]],aheals=[25,45,70,100];
const adepth=[['浅层矿道',45,12,95,23],['铜晶洞窟',90,23,180,43],['深渊晶窟',155,39,310,75],['星陨遗迹',240,62,490,115]],amounts=[['栗色小马',500,1.3],['疾风鹿',1600,1.65],['星辉灵兽',4000,2.05]];
const ai=(v,max=99999)=>Number.isFinite(v)?Math.max(0,Math.min(max,Math.floor(v))):0,alist=(v,n,max)=>Array.from({length:n},(_,i)=>ai(v?.[i],max)),az=n=>Array(n).fill(0),achecked=new WeakSet();
function aenemy(d,s){const q=adepth[d];return s===2?[[ '岩甲巨兽','铜晶守卫','深渊魔像','星陨领主'][d],q[3],q[4]]:[[['矿穴蝙蝠','岩石史莱姆'],['洞穴狼','铜甲虫'],['晶石傀儡','暗影兽'],['遗迹哨兵','星蚀兽']][d][s],q[1]+s*15,q[2]+s*3]}
function advState(){
 const l=life();if(l.adventure&&achecked.has(l.adventure))return l.adventure;
 const v=l.adventure,a={owned:[0,1,0,0,0,1,1],eq:[0,1,0,0,0,1,1],ammo:[12,0,0,0],med:[2,0,0,0],mat:az(8),clears:az(4),run:null,arena:null,wins:0,losses:0,mount:0,mountUntil:0,riding:false};
 if(v&&typeof v==='object'){
 a.owned=alist(v.owned,7,15);for(const i of [1,5,6])a.owned[i]|=1;
 a.eq=alist(v.eq,7,4).map((n,i)=>n&&(a.owned[i]&(1<<(n-1)))?n:0);for(const i of [1,5,6])if(!a.eq[i])a.eq[i]=1;
 for(const k of ['ammo','med','mat','clears'])a[k]=alist(v[k],k==='mat'?8:4,99999);
 a.wins=ai(v.wins);a.losses=ai(v.losses);a.mount=ai(v.mount,3);a.mountUntil=ai(v.mountUntil,1000000000);a.riding=!!v.riding&&!!a.mount&&a.mountUntil>S.day;
 if(v.run&&Number.isInteger(v.run.d)&&v.run.d>=0&&v.run.d<4&&ai(v.run.hp,100)>0){const r=v.run,s=ai(r.s,2);a.run={d:r.d,s,hp:ai(r.hp,100),enemy:ai(r.enemy,aenemy(r.d,s)[1]),mined:!!r.mined,loot:alist(r.loot,8,999),round:ai(r.round),log:'已恢复探险进度'};}
 if(v.arena&&Number.isInteger(v.arena.t)&&v.arena.t>=0&&v.arena.t<4&&ai(v.arena.hp,100)>0&&ai(v.arena.enemy,100)>0){const r=v.arena;a.arena={t:r.t,hp:ai(r.hp,100),enemy:ai(r.enemy,100),power:ai(r.power,999),foe:ai(r.foe,999),round:ai(r.round),log:'已恢复竞技进度'}}
 }l.adventure=a;achecked.add(a);return a
}
const asave=()=>{save();hud()},aown=(a,s,t)=>!!(a.owned[s]&(1<<(t-1))),acost=(s,t)=>s===7?aammo[t-1]:s===8?amed[t-1]:Math.round(aprice[t-1]*afactor[s]),aname=(s,t)=>s===7?ag[t-1]+'弹药 ×20':s===8?ag[t-1]+'回血药':anames[s][t-1];
const astat=(a,s)=>astats[s][a.eq[s]],acap=a=>astat(a,4)+astat(a,5),aarmor=a=>astat(a,2)+astat(a,3),apower=a=>astat(a,0)+astat(a,1)+aarmor(a)*2+a.eq[4]*7+a.eq[5]*5,aload=r=>r.loot.reduce((x,y)=>x+y,0);
const atier=t=>'<span class="advTier q'+t+'">'+ag[t-1]+'</span>',atabs=k=>'<div class="advTabs">'+[['adv','矿洞'],['advShop','装备商'],['advGear','战备'],['advForge','制造炉'],['advArena','竞技场'],['advMount','坐骑']].map(([c,n])=>btn(c,n,c===k?'good':'')).join('')+'</div>';
const acats=(op,k)=>'<div class="advTabs">'+aslots.map((n,i)=>btn(op+':'+i,n,i===k?'good':'')).join('')+'</div>';
function ascene(d,boss=false,arena=false){
 const color=['#426b60','#65516e','#435684','#664373'][d];let gem='';for(let i=0;i<15;i++){let x=(i*61+11)%330,y=60+(i*19)%58;gem+='<path d="M'+x+' '+y+'l5 -11 6 8 -4 7z" fill="'+(i%3?'#81b6bf':'#e4b165')+'" opacity=".65"/>'}
 return '<svg class="advScene" viewBox="0 0 330 135" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges"><rect width="330" height="135" fill="#292f3a"/><path d="M0 0H330V75L294 49 260 59 219 29 175 47 127 23 87 52 44 34 0 73Z" fill="'+color+'"/><path d="M0 112L54 91 111 107 172 94 239 110 295 91 330 111V135H0Z" fill="#796651"/>'+gem+'<g transform="translate(73 103)"><rect x="-15" y="4" width="30" height="4" fill="#342c38"/><rect x="-11" y="-25" width="22" height="23" fill="#507459"/><rect x="-13" y="-39" width="26" height="17" fill="#dcb58c"/><rect x="-15" y="-44" width="30" height="10" fill="#bd9859"/><rect x="-7" y="-31" width="4" height="5" fill="#34333f"/><rect x="5" y="-31" width="4" height="5" fill="#34333f"/><rect x="-10" y="-2" width="8" height="9" fill="#404452"/><rect x="3" y="-2" width="8" height="9" fill="#404452"/><rect x="10" y="-17" width="26" height="6" fill="#aeb8b3"/></g><g transform="translate(246 94) scale('+(boss?1.45:1)+')"><rect x="-25" y="12" width="50" height="5" fill="#302b36"/><rect x="-21" y="-23" width="42" height="35" fill="'+(arena?'#647aa3':boss?'#c78549':'#78b98a')+'"/><rect x="-15" y="-31" width="30" height="8" fill="#65796a"/><rect x="-26" y="-14" width="8" height="23" fill="#48434c"/><rect x="18" y="-14" width="8" height="23" fill="#48434c"/><rect x="-12" y="-16" width="6" height="5" fill="#ffe4a5"/><rect x="6" y="-16" width="6" height="5" fill="#ffe4a5"/><rect x="-10" y="0" width="20" height="4" fill="#4d3944"/></g></svg>'
}
const abar=(n,m,enemy=false)=>'<div class="advBar '+(enemy?'enemy':'')+'"><i style="width:'+Math.round(100*Math.max(0,Math.min(1,n/m)))+'%"></i></div>';
const avitals=(hp,n,max,name)=>'<div class="advVitals"><div>我方 '+hp+'/100'+abar(hp,100)+'</div><div>'+name+' '+n+'/'+max+abar(n,max,true)+'</div></div>';
function advPage(){
 const a=advState();if(a.run)return abattle();
 custom('矿洞探险营地',atabs('adv')+ascene(0)+hint('四个难度，每个副本两只小怪、一只BOSS。击败怪物可挖矿；安全撤离才会入库。阵亡或战斗中撤退丢失本次战利品。')+row('bag','战备评分 '+apower(a),'背包容量 '+acap(a)+' · 通关 '+a.clears.reduce((x,y)=>x+y,0)+' 次',btn('advGear','检查装备'))+adepth.map((q,i)=>row('gold',q[0]+' '+atier(i+1),'入场 '+(15+i*20)+'金币 · BOSS '+q[3]+'血 / '+q[4]+'攻'+(i>=2?' · 稀有掉落':''),btn('advEnter:'+i,'进入','good',!!a.arena||S.money<15+i*20||S.energy<5))).join(''))
}
function ashop(k=0){
 const a=advState();k=ai(k,8);let h=atabs('advShop')+acats('advShop',k);
 for(let t=1;t<=4;t++){const stat=k===7?'匹配同品质枪械':k===8?'恢复 '+aheals[t-1]+' 生命':(['攻击','攻击','防御','防御','额外容量','容量','采矿加成'][k]+' '+astats[k][t]);
 h+=row('bag',aname(k,t)+' '+atier(t),stat+' · '+(t===4?'仅制造炉':acost(k,t)+'金币'),t===4?btn('advForge:'+k,'制造'):k<7&&aown(a,k,t)?btn('advGear','已拥有'):btn('advBuy:'+k+':'+t,'购买','good',S.money<acost(k,t)))}
 custom('矿区装备商店',h+hint('普通、中级、高级可购买；特级只能使用稀有矿物制造。'))
}
function agear(){
 const a=advState();let h=atabs('advGear')+row('bag','战备评分 '+apower(a),'防御 '+aarmor(a)+' · 容量 '+acap(a),btn('advShop','装备商店'));
 for(let s=0;s<7;s++){h+='<h3 class="advHeading">'+aslots[s]+' · '+(a.eq[s]?aname(s,a.eq[s]):'未装备')+'</h3><div class="advTabs">';for(let t=1;t<=4;t++)if(aown(a,s,t))h+=btn('advEquip:'+s+':'+t,ag[t-1]+(a.eq[s]===t?' ✓':''),a.eq[s]===t?'good':'',!!a.run||!!a.arena);h+='</div>'}
 h+='<h3>弹药与药品</h3>'+ag.map((n,i)=>row(null,n,'弹药 '+a.ammo[i]+' 发 · 药品 '+a.med[i]+' 瓶','')).join('')+'<h3>矿物与战利品</h3>'+amats.map((n,i)=>row('gold',n+' ×'+a.mat[i],aval[i]?'单价 '+aval[i]+'金币':'稀有制造材料 · 不出售',aval[i]?btn('advSell:'+i,'全部出售','',!a.mat[i]):'')).join('');
 custom('战备仓库',h)
}
function arecipe(s,t){const q=[[0,4,2,0,0,0,0,0],[0,8,5,2,0,0,0,0],[0,12,9,6,1,0,0,0],[0,12,12,10,0,1,2,1]][t-1];return {mat:q.map((n,i)=>s>=7?(i>=6?Math.min(n,1):Math.ceil(n/3)):n),gold:Math.ceil(acost(s,t)*.4)}}
const ahas=(a,r)=>S.money>=r.gold&&r.mat.every((n,i)=>a.mat[i]>=n);
function aforge(k=0){
 const a=advState();k=ai(k,8);let h=atabs('advForge')+'<div class="advFurnace">▥ 熔岩制造炉 · 矿物熔炼</div>'+acats('advForge',k);
 for(let t=1;t<=4;t++){const r=arecipe(k,t);h+=row('bag',aname(k,t)+' '+atier(t),r.gold+'金币 · '+r.mat.map((n,i)=>n?amats[i]+' '+a.mat[i]+'/'+n:'').filter(Boolean).join(' · '),btn('advCraft:'+k+':'+t,k<7&&aown(a,k,t)?'已拥有':'制造','good',!ahas(a,r)||(k<7&&aown(a,k,t))))}
 custom('装备制造炉',h+hint('特级配方必须使用星陨晶与遗迹核心，深层矿洞与BOSS掉落。'))
}
function agrant(a,s,t){if(s===7)a.ammo[t-1]=Math.min(99999,a.ammo[t-1]+20);else if(s===8)a.med[t-1]=Math.min(99999,a.med[t-1]+1);else{a.owned[s]|=1<<(t-1);if(!a.run&&!a.arena&&t>a.eq[s])a.eq[s]=t}}
function abattle(){
 const a=advState(),r=a.run;if(!r)return advPage();const [n,max,atk]=aenemy(r.d,r.s);
 let h=atabs('adv')+'<div class="advStatus">'+adepth[r.d][0]+' · '+(r.s+1)+'/3 · '+(r.s===2?'BOSS':'小怪')+' · 敌方攻击 '+atk+'</div>'+ascene(r.d,r.s===2)+avitals(r.hp,r.enemy,max,n)+'<div class="advLog">'+r.log+'</div>';
 if(r.enemy)h+='<div class="advCombat">'+btn('advHit:0','开枪 · '+(a.eq[0]?a.ammo[a.eq[0]-1]+'发':'无枪'),'good',!a.eq[0]||!a.ammo[a.eq[0]-1])+btn('advHit:1','刀具 · '+astat(a,1),'good')+btn('advHit:2','防御')+'</div><div class="advTabs">'+ag.map((n,i)=>btn('advHeal:'+i,n+'药 '+a.med[i],'',!a.med[i]||r.hp===100)).join('')+'</div>';
 else h+=strip(btn('advMine',r.mined?'已采矿':'挖矿','good',r.mined),r.s<2?btn('advNext','进入下一层','good'):btn('advExtract','通关撤离','good'));
 h+=row('bag','战利品 '+aload(r)+'/'+acap(a),r.loot.map((n,i)=>n?amats[i]+'×'+n:'').filter(Boolean).join(' · ')||'暂无',btn(r.enemy?'advRetreat':'advExtract',r.enemy?'放弃战利品撤退':'安全撤离'));
 custom('矿洞战斗 · 回合 '+r.round,h)
}
function aloot(a,r,i,n){const take=Math.min(n,Math.max(0,acap(a)-aload(r)));r.loot[i]+=take}
function adrop(a,r){const d=r.d;const q=r.s===2?[[6,d>=2?1+(d===3?1:0):0],[7,d>=2?1:0],[5,d>=1?1:0],[4,1+d],[3,2+d]]:[[3,d>=1?1:0],[4,Math.random()<.35+d*.1?1:0],[1,2+d],[2,1+d]];for(const [i,n] of q)if(n)aloot(a,r,i,n)}
function ahit(k,med=-1){
 const a=advState(),r=a.run;if(!r||!r.enemy)return;const [n,max,atk]=aenemy(r.d,r.s);let hit=0,guard=0,log='';
 if(med>=0){if(!a.med[med]||r.hp===100)return;a.med[med]--;r.hp=Math.min(100,r.hp+aheals[med]);log='使用药品。'}
 else if(k===0){const t=a.eq[0];if(!t||!a.ammo[t-1])return toast('缺少同品质弹药');a.ammo[t-1]--;hit=astat(a,0);log='枪械攻击 '+hit+' 点。'}
 else if(k===1){hit=astat(a,1);log='刀具攻击 '+hit+' 点。'}else{guard=Math.ceil(atk*.55);log='防御姿态。'}
 r.round++;r.enemy=Math.max(0,r.enemy-hit);
 if(!r.enemy){adrop(a,r);r.log=log+n+' 已击败。';asave();return abattle()}
 const ret=Math.max(2,atk-aarmor(a)-guard);r.hp=Math.max(0,r.hp-ret);r.log=log+n+' 反击 '+ret+' 点。';
 if(!r.hp){a.run=null;asave();toast('阵亡，本次战利品遗失');return advPage()}asave();abattle()
}
function aextract(abandon=false){const a=advState(),r=a.run;if(!r||(!abandon&&r.enemy))return;if(!abandon){r.loot.forEach((n,i)=>a.mat[i]=Math.min(99999,a.mat[i]+n));if(r.s===2)a.clears[r.d]++;toast('安全撤离，战利品入库')}else toast('撤退，战利品遗失');a.run=null;asave();advPage()}
const afoes=[45,125,250,450];
function aarpage(){
 const a=advState(),r=a.arena;if(a.run)return toast('请先撤离矿洞');
 if(!r)return custom('竞技场 · 本地模拟PVP',atabs('advArena')+hint('回合制装备对战：战备评分更高的一方必胜；同分先手胜利。当前为AI陪练，未连接真人。')+row('badge','我的战备评分 '+apower(a),a.wins+'胜 / '+a.losses+'负','')+afoes.map((n,i)=>row('p00',ag[i]+'陪练','评分 '+n,btn('advDuel:'+i,'挑战','good'))).join(''));
 custom('竞技场 · 回合 '+(r.round+1),atabs('advArena')+ascene(r.t,false,true)+avitals(r.hp,r.enemy,100,'对手')+hint('我方评分 '+r.power+' · 对手 '+r.foe)+'<div class="advLog">'+r.log+'</div>'+strip(btn('advDuelTurn','攻击 · 下一回合','good'),btn('advDuelQuit','认输')))
}
function aduel(){const a=advState(),r=a.arena;if(!r)return;const hit=r.power>=r.foe?Math.max(20,Math.min(55,20+Math.floor((r.power-r.foe)/9))):15,ret=r.foe>r.power?Math.max(20,Math.min(55,20+Math.floor((r.foe-r.power)/9))):r.foe===r.power?20:15;r.round++;r.enemy=Math.max(0,r.enemy-hit);if(r.enemy)r.hp=Math.max(0,r.hp-ret);r.log='我方造成 '+hit+' 点 · 对手反击 '+(r.enemy?ret:0)+' 点';if(!r.enemy||!r.hp){if(!r.enemy){a.wins++;toast('竞技胜利')}else{a.losses++;toast('竞技失败')}a.arena=null}asave();aarpage()}
function amountPage(){
 const a=advState(),on=a.mount&&a.mountUntil>S.day;custom('坐骑驿站',atabs('advMount')+'<div class="advFurnace">♞ '+(a.mount?amounts[a.mount-1][0]:'尚未拥有坐骑')+' · '+(on?'剩余 '+(a.mountUntil-S.day)+'天':'休眠 / 待唤醒')+'</div>'+strip(btn('advPill','灵丹 · 40金币 / 7天','good',!a.mount||S.money<40),btn('advRide',a.riding&&on?'下坐骑':'骑乘','good',!on))+amounts.map(([n,p,s],i)=>row('gold',n,'移速 '+Math.round(s*100)+'% · '+p+'金币'+(i===2?' · 星陨晶×2 + 核心×1':''),btn('advMountBuy:'+(i+1),a.mount===i+1?'已拥有':'购买','good',a.mount===i+1||S.money<p||(i===2&&(a.mat[6]<2||a.mat[7]<1))))).join('')+hint('灵丹可延长有效期，每颗7个游戏日。到期自动休眠，步行速度恢复，不自动扣款。'))
}
function advCommand(cmd){
 const [op,x,y]=cmd.split(':'),i=Number(x||0),t=Number(y||0);if(!op.startsWith('adv'))return false;const a=advState();if(!Number.isInteger(i)||!Number.isInteger(t))return true;
 switch(op){
 case 'adv':advPage();break;case 'advShop':ashop(i);break;case 'advGear':agear();break;case 'advForge':aforge(i);break;case 'advArena':aarpage();break;case 'advMount':amountPage();break;
 case 'advBuy':if(i>=0&&i<=8&&t>=1&&t<=3&&!(i<7&&aown(a,i,t))&&spend(acost(i,t),5)){agrant(a,i,t);asave();toast('购买成功')}ashop(i);break;
 case 'advCraft':if(i>=0&&i<=8&&t>=1&&t<=4&&!(i<7&&aown(a,i,t))){const r=arecipe(i,t);if(ahas(a,r)&&spend(r.gold,15)){r.mat.forEach((n,j)=>a.mat[j]-=n);agrant(a,i,t);asave();toast('制造成功')}else toast('金币或材料不足')}aforge(i);break;
 case 'advEquip':if(!a.run&&!a.arena&&i>=0&&i<7&&t>=1&&t<=4&&aown(a,i,t)){a.eq[i]=t;asave()}agear();break;
 case 'advSell':if(i>=0&&i<6&&a.mat[i]&&spend(0,5)){const n=a.mat[i]*aval[i];a.mat[i]=0;set('money',S.money+n);set('earnings',S.earnings+n);asave();toast('出售收入 '+n+'金币')}agear();break;
 case 'advEnter':if(!a.run&&!a.arena&&i>=0&&i<4&&spend(15+i*20,15,5)){a.run={d:i,s:0,hp:100,enemy:aenemy(i,0)[1],mined:false,loot:az(8),round:0,log:'前方发现怪物！'};asave();abattle()}break;
 case 'advHit':if(i>=0&&i<=2)ahit(i);break;case 'advHeal':if(i>=0&&i<=3)ahit(-1,i);break;
 case 'advMine':{const r=a.run;if(r&&!r.enemy&&!r.mined&&spend(0,10,2)){r.mined=true;const d=r.d,t=a.eq[6];if(d>=2&&Math.random()<.22+t*.06)aloot(a,r,6,1);aloot(a,r,3,d+t-1);aloot(a,r,2,2+t);aloot(a,r,1,2+t);aloot(a,r,0,2);r.log='采矿完成 · '+aload(r)+'/'+acap(a);asave();abattle()}}break;
 case 'advNext':if(a.run&&!a.run.enemy&&a.run.s<2){const r=a.run;r.s++;r.enemy=aenemy(r.d,r.s)[1];r.mined=false;r.log=r.s===2?'BOSS 出现！':'新的怪物出现。';asave();abattle()}break;
 case 'advExtract':aextract();break;case 'advRetreat':aextract(true);break;
 case 'advDuel':if(!a.run&&!a.arena&&i>=0&&i<4){a.arena={t:i,hp:100,enemy:100,power:apower(a),foe:afoes[i],round:0,log:'竞技开始'};asave();aarpage()}break;
 case 'advDuelTurn':aduel();break;case 'advDuelQuit':if(a.arena){a.losses++;a.arena=null;asave()}aarpage();break;
 case 'advMountBuy':if(i>=1&&i<=3&&a.mount!==i&&(i!==3||a.mat[6]>=2&&a.mat[7]>=1)&&spend(amounts[i-1][1],10)){if(i===3){a.mat[6]-=2;a.mat[7]--}a.mount=i;a.mountUntil=0;a.riding=false;asave()}amountPage();break;
 case 'advPill':if(a.mount&&spend(40,0)){a.mountUntil=Math.max(S.day,a.mountUntil)+7;asave();toast('灵丹生效，延长7天')}amountPage();break;
 case 'advRide':if(a.mount&&a.mountUntil>S.day){a.riding=!a.riding;asave();if(a.riding){closeMenu();break}}amountPage();break;
 }return true
}
mountSpeed=()=>{const a=advState();return a.riding&&a.mount&&a.mountUntil>S.day?amounts[a.mount-1][2]:1};
const astand=stand;stand=function(x,y,id,moving,back){if(id!==0||mountSpeed()===1)return astand(x,y,id,moving,back);const a=advState(),c=['#a86f48','#bd9361','#697fa7'][a.mount-1],step=moving?Math.floor(time*10)%2:0;shade(x,y-1,23,5,'#54351d55');px(x-20,y-23,36,17,'#493c42');px(x-18,y-22,32,14,c);px(x+7,y-31,12,18,'#493c42');px(x+9,y-29,9,16,c);px(x+16,y-27,9,8,c);px(x+11,y-36,4,8,'#493c42');px(x+16,y-25,2,2,'#362c38');px(x-23,y-23,6,13,'#493c42');for(const k of [-14,8]){px(x+k,y-8,5,8+step,'#493c42');px(x+k+5,y-8,4,8-step,c)}draw('p0'+(back?3:0),x-3,y-19)};
