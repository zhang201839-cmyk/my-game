
// v9.1: mine, equipment, forge, deterministic local arena and mounts.

const levelReq=[0,0,10,20,30],depthReq=[0,8,16,24],xpAt=l=>50*l+10*l*l;
function advLv(a){let n=0;while(n<30&&a.xp>=xpAt(n+1))n++;return n}
const canTier=(a,t)=>t>0&&advLv(a)>=levelReq[t];
const battlePets=[['岩耳兔',1,320,8,3],['矿洞狸',1,450,10,2],['疾风狼',2,1400,23,9],['铜羽鹰',2,1850,27,7],['晶甲熊',3,4800,45,18],['霜火狐',3,5800,52,14],['星陨龙',4,14000,88,30],['幽冥麒麟',4,16500,96,34]];
const petRoster=a=>[life().adventure,...familyState().children.map(c=>c.adventure),a].reduce((m,v)=>m|(Number(v?.bpets)||0),0)&255;
const petMask=a=>(familyState().petTeam??511)&(petRoster(a)|(life().pet?256:0));
const petSquad=a=>{const m=petMask(a),p=battlePets.filter((_,i)=>m&(1<<i));if(m&256)p.push([life().pet.type,1,0,life().pet.type==='狗'?7:5,3]);return p};
const petAtk=a=>petSquad(a).reduce((n,p)=>n+p[3],0),petMagic=a=>petSquad(a).reduce((n,p)=>n+p[4],0);
const battlePet=a=>{const p=petSquad(a);return p.length?[p.length===1?p[0][0]:'宠物小队('+p.length+'只)',Math.max(...p.map(x=>x[1])),0,petAtk(a),petMagic(a)]:null};
function baseStats(l){return {hp:100+12*l,mp:30+4*l,atk:8+3*l,magic:12+4*l}}
function stats(a){const b=baseStats(advLv(a));return {...b,magic:b.magic+petMagic(a),armor:aarmor(a),attack:b.atk+Math.max(astat(a,0),astat(a,1))}}
const fightScore=a=>{const b=stats(a);return apower(a)+b.attack+b.magic+2*petAtk(a)+Math.floor(b.hp/5)+Math.floor(b.mp/3)};
const gearValue=eq=>eq.reduce((v,t,s)=>v+(t?acost(s,t):0),0);
function profile(a){const l=advLv(a),b=stats(a);return '<div class="advProfile"><strong>Lv.'+l+' · 矿洞 / PVP 共用等级</strong><small>'+(l===30?'满级':(a.xp-xpAt(l))+' / '+(xpAt(l+1)-xpAt(l))+' EXP')+'</small><div class="advXP"><i style="width:'+(l===30?100:Math.floor(100*(a.xp-xpAt(l))/(xpAt(l+1)-xpAt(l))))+'%"></i></div><div class="advAttr">'+[['生命',b.hp],['法力',b.mp],['攻击',b.attack],['法强',b.magic],['防御',b.armor],['战宠助攻',petAtk(a)]].map(([k,v])=>'<div><small>'+k+'</small><b>'+v+'</b></div>').join('')+'</div></div>'}
function petArt(i){const c=['#b69a78','#83a9c8','#b797cf','#edbd64'][battlePets[i][1]-1];return '<svg viewBox="0 0 60 60" class="advPetPic" shape-rendering="crispEdges"><path d="'+(i%2?'M12 23L8 3 25 15 M47 23L51 3 35 15':'M12 23L13 1 23 1 26 23 M35 23L37 1 46 1 47 23')+'" fill="'+c+'"/><rect x="9" y="18" width="42" height="29" rx="3" fill="'+c+'"/><rect x="17" y="46" width="26" height="10" fill="'+c+'"/><rect x="18" y="27" width="6" height="6" fill="#303844"/><rect x="36" y="27" width="6" height="6" fill="#303844"/><rect x="27" y="36" width="6" height="4" fill="#694c55"/></svg>'}
function petBattlePage(){const a=advState(),f=familyState(),mask=petMask(a),ownedMask=petRoster(a),busy=!!(a.run||a.arena);let h=atabs('advPet')+profile(a)+hint('全家共享宠物。已拥有的宠物不受角色等级限制，可单独选择或全部同时上阵；购买仍遵守原等级与材料要求。战斗期间不能改变阵容。')+strip(btn('advPetAll','全部上阵','good',busy||mask===(ownedMask|(life().pet?256:0))),btn('advPetNone','全部休息','',busy||!mask))+'<div class="advPetGrid">';
 for(let i=0;i<battlePets.length;i++){const [n,t,p,atk,mag]=battlePets[i],owned=!!(ownedMask&(1<<i)),on=!!(mask&(1<<i)),locked=!canTier(a,t),rare=t===4&&(a.mat[6]<2||a.mat[7]<1);h+='<div class="advPetCard">'+petArt(i)+'<strong>'+n+' '+atier(t)+'</strong><small>助攻 '+atk+' · 法强 +'+mag+'</small><small>'+(owned?(on?'已上阵':'已拥有'):'Lv.'+levelReq[t]+' · '+p+'金币'+(t===4?' + 稀有材料':''))+'</small>'+btn(owned?'advPetToggle:'+i:'advPetBuy:'+(i+1),owned?(on?'休息':'上阵'):locked?'等级不足':'购买',on?'good':'',busy||(!owned&&(locked||S.money<p||rare)))+'</div>'}
 if(life().pet){const p=life().pet,on=!!(mask&256);h+='<div class="advPetCard">'+petArt(p.type==='狗'?2:0)+'<strong>生活宠物 · '+p.type+'</strong><small>助攻 '+(p.type==='狗'?7:5)+' · 法强 +3</small>'+btn('advPetToggle:8',on?'休息':'上阵',on?'good':'',busy)+'</div>'}
 custom('宠物全员上阵 · 伙伴驿站',h+'</div>'+hint('当前出战 '+petSquad(a).length+' 只 · 总助攻 '+petAtk(a)+' · 总法强 +'+petMagic(a))+strip(btn('family','切换家庭角色'),btn('adv','矿洞'),btn('advArena','竞技场')));}

const ag=['普通','中级','高级','特级'],aslots=['枪械','刀具','头盔','胸甲','胸挂','背包','矿镐','子弹','回血药'];
const anames=[['训练枪','巡林枪','晶核枪','星陨枪'],['铁刀','合金刀','晶刃','星陨刃'],['布面头盔','铁纹头盔','晶盾头盔','星陨头盔'],['轻型胸甲','合金胸甲','晶盾胸甲','星陨胸甲'],['布制胸挂','战术胸挂','强化胸挂','星陨胸挂'],['小型背包','旅行背包','探险背包','星陨背包'],['铁矿镐','合金矿镐','晶石矿镐','星陨矿镐']];
const amats=['碎石','铁矿','铜矿','晶石','金条','金砖','星陨晶','遗迹核心'],aval=[3,12,22,75,160,450,0,0],aprice=[180,680,2100,4500],afactor=[2,1,1,1.6,.7,1,1.1],aammo=[36,90,220,400],amed=[35,85,180,320];
const astats=[[0,28,52,88,145],[0,17,31,52,83],[0,3,7,13,22],[0,5,11,20,34],[0,4,8,14,22],[0,16,26,42,68],[0,1,2,3,4]],aheals=[25,45,70,100];
const adepth=[['浅层矿道',45,12,95,23],['铜晶洞窟',90,23,180,43],['深渊晶窟',155,39,310,75],['星陨遗迹',240,62,490,115]],amounts=[['栗色小马',500,1.3],['疾风鹿',1600,1.65],['星辉灵兽',4000,2.05]];
const ai=(v,max=99999)=>Number.isFinite(v)?Math.max(0,Math.min(max,Math.floor(v))):0,alist=(v,n,max)=>Array.from({length:n},(_,i)=>ai(v?.[i],max)),az=n=>Array(n).fill(0),achecked=new WeakSet();
function aenemy(d,s){const q=adepth[d];return s===2?[[ '岩甲巨兽','铜晶守卫','深渊魔像','星陨领主'][d],q[3],q[4]]:[[['矿穴蝙蝠','岩石史莱姆'],['洞穴狼','铜甲虫'],['晶石傀儡','暗影兽'],['遗迹哨兵','星蚀兽']][d][s],q[1]+s*15,q[2]+s*3]}
function advState(){
 const l=familyActive()||life();if(l.adventure&&achecked.has(l.adventure))return l.adventure;
 const v=l.adventure,a={owned:az(7),eq:az(7),ammo:az(4),med:az(4),xp:0,bpets:0,bpet:0,mat:az(8),clears:az(4),run:null,arena:null,wins:0,losses:0,mount:0,mountUntil:0,riding:false};
 if(v&&typeof v==='object'){
 a.xp=ai(v.xp,xpAt(30));a.bpets=ai(v.bpets,255);a.bpet=ai(v.bpet,8);if(a.bpet&&(!(a.bpets&(1<<(a.bpet-1)))||!canTier(a,battlePets[a.bpet-1][1])))a.bpet=0;
 a.owned=alist(v.owned,7,15);a.eq=alist(v.eq,7,4).map((n,i)=>canTier(a,n)&&(a.owned[i]&(1<<(n-1)))?n:0);
 for(const k of ['ammo','med','mat','clears'])a[k]=alist(v[k],k==='mat'?8:4,99999);
 a.wins=ai(v.wins);a.losses=ai(v.losses);a.mount=ai(v.mount,3);a.mountUntil=ai(v.mountUntil,1000000000);a.riding=!!v.riding&&!!a.mount&&a.mountUntil>S.day;
 if(v.run&&Number.isInteger(v.run.d)&&v.run.d>=0&&v.run.d<4&&ai(v.run.hp,460)>0){const r=v.run,s=ai(r.s,2),b=stats(a);a.run={d:r.d,s,hp:ai(r.hp,b.hp),mp:r.mp===undefined?b.mp:ai(r.mp,b.mp),xp:ai(r.xp),enemy:ai(r.enemy,aenemy(r.d,s)[1]),mined:!!r.mined,loot:alist(r.loot,8,999),round:ai(r.round),log:'已恢复探险进度'};}
 if(v.arena&&v.arena.ver===2&&Number.isInteger(v.arena.lv)&&v.arena.lv>=0&&v.arena.lv<=30&&ai(v.arena.hp,460)>0&&ai(v.arena.enemy,460)>0){const r=v.arena,b=stats(a),o=opponent(r.lv);a.arena={ver:2,lv:r.lv,t:o.t,hp:ai(r.hp,b.hp),mp:ai(r.mp,b.mp),enemy:ai(r.enemy,o.hp),power:fightScore(a),foe:o.score,stake:alist(r.stake,7,4),round:ai(r.round),log:'已恢复竞技进度'};}
 }l.adventure=a;achecked.add(a);return a
}
const asave=()=>{save();hud()},aown=(a,s,t)=>!!(a.owned[s]&(1<<(t-1))),acost=(s,t)=>s===7?aammo[t-1]:s===8?amed[t-1]:Math.round(aprice[t-1]*afactor[s]),aname=(s,t)=>s===7?ag[t-1]+'弹药 ×20':s===8?ag[t-1]+'回血药':anames[s][t-1];
const astat=(a,s)=>astats[s][a.eq[s]],acap=a=>Math.max(6,astat(a,4)+astat(a,5)),aarmor=a=>astat(a,2)+astat(a,3),apower=a=>astat(a,0)+astat(a,1)+aarmor(a)*2+a.eq[4]*7+a.eq[5]*5,aload=r=>r.loot.reduce((x,y)=>x+y,0);
const atier=t=>'<span class="advTier q'+t+'">'+ag[t-1]+'</span>',atabs=k=>'<div class="advTabs">'+[['adv','矿洞'],['advShop','装备商'],['advGear','战备'],['advForge','制造炉'],['advArena','竞技场'],['advMount','坐骑'],['advPet','战宠']].map(([c,n])=>btn(c,n,c===k?'good':'')).join('')+'</div>';
const acats=(op,k)=>'<div class="advTabs">'+aslots.map((n,i)=>btn(op+':'+i,n,i===k?'good':'')).join('')+'</div>';
function ascene(d,boss=false,arena=false){
 const color=['#426b60','#65516e','#435684','#664373'][d];let gem='';for(let i=0;i<15;i++){let x=(i*61+11)%330,y=60+(i*19)%58;gem+='<path d="M'+x+' '+y+'l5 -11 6 8 -4 7z" fill="'+(i%3?'#81b6bf':'#e4b165')+'" opacity=".65"/>'}
 return '<svg class="advScene" viewBox="0 0 330 135" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges"><rect width="330" height="135" fill="#292f3a"/><path d="M0 0H330V75L294 49 260 59 219 29 175 47 127 23 87 52 44 34 0 73Z" fill="'+color+'"/><path d="M0 112L54 91 111 107 172 94 239 110 295 91 330 111V135H0Z" fill="#796651"/>'+gem+'<g transform="translate(73 103)"><rect x="-15" y="4" width="30" height="4" fill="#342c38"/><rect x="-11" y="-25" width="22" height="23" fill="#507459"/><rect x="-13" y="-39" width="26" height="17" fill="#dcb58c"/><rect x="-15" y="-44" width="30" height="10" fill="#bd9859"/><rect x="-7" y="-31" width="4" height="5" fill="#34333f"/><rect x="5" y="-31" width="4" height="5" fill="#34333f"/><rect x="-10" y="-2" width="8" height="9" fill="#404452"/><rect x="3" y="-2" width="8" height="9" fill="#404452"/><rect x="10" y="-17" width="26" height="6" fill="#aeb8b3"/></g><g transform="translate(246 94) scale('+(boss?1.45:1)+')"><rect x="-25" y="12" width="50" height="5" fill="#302b36"/><rect x="-21" y="-23" width="42" height="35" fill="'+(arena?'#647aa3':boss?'#c78549':'#78b98a')+'"/><rect x="-15" y="-31" width="30" height="8" fill="#65796a"/><rect x="-26" y="-14" width="8" height="23" fill="#48434c"/><rect x="18" y="-14" width="8" height="23" fill="#48434c"/><rect x="-12" y="-16" width="6" height="5" fill="#ffe4a5"/><rect x="6" y="-16" width="6" height="5" fill="#ffe4a5"/><rect x="-10" y="0" width="20" height="4" fill="#4d3944"/></g></svg>'
}
const abar=(n,m,enemy=false)=>'<div class="advBar '+(enemy?'enemy':'')+'"><i style="width:'+Math.round(100*Math.max(0,Math.min(1,n/m)))+'%"></i></div>';
const avitals=(hp,n,max,name,mp=0,mpMax=1,hpMax=100)=>'<div class="advVitals"><div>我方 '+hp+'/'+hpMax+abar(hp,hpMax)+'<div class="advMana">法力 '+mp+'/'+mpMax+abar(mp,mpMax)+'</div></div><div>'+name+' '+n+'/'+max+abar(n,max,true)+'</div></div>';
// Entry is actionable: one click buys/equips the missing pickaxe, then starts the run.
function minePick(a){for(let t=4;t>=1;t--)if(canTier(a,t)&&aown(a,6,t))return t;return 0}
function minePlan(a,d){
 const pick=minePick(a),buy=!pick,fee=15+d*20,price=buy?acost(6,1):0,minutes=15+(buy?5:0);
 let reason='';
 if(a.arena)reason='竞技场还有未结束的对局，请先结算';
 else if(advLv(a)<depthReq[d])reason='需要 Lv.'+depthReq[d]+'（当前 Lv.'+advLv(a)+'）';
 else if(S.money<fee+price)reason='金币不足，还需 '+(fee+price-S.money)+' 金币';
 else if(S.energy<5)reason='体力不足，需要5点体力';
 else if(S.minute+minutes>1380)reason='时间不足，今晚请先休息';
 return {pick:pick||1,buy,fee,price,minutes,reason}
}
function mineEnter(d){
 const a=advState();if(a.run)return abattle();if(!Number.isInteger(d)||d<0||d>=adepth.length)return advPage();
 const p=minePlan(a,d);if(p.reason){toast(p.reason);return advPage()}
 if(!spend(p.fee+p.price,p.minutes,5))return advPage();
 if(p.buy)a.owned[6]|=1;
 a.eq[6]=p.pick;
 const b=stats(a);a.run={d,s:0,hp:b.hp,mp:b.mp,xp:0,enemy:aenemy(d,0)[1],mined:false,loot:az(8),round:0,log:(p.buy?'已购买并装备铁矿镐。': '已装备'+aname(6,p.pick)+'。')+'前方发现怪物！'};
 asave();abattle()
}
function mineSupplyPlan(a){
 const slots=[];for(let s=0;s<7;s++){let t=0;for(let i=4;i>=1;i--)if(canTier(a,i)&&aown(a,s,i)){t=i;break}slots.push({s,t:t||1,buy:!t})}
 const ammoTier=slots[0].t,ammo=a.ammo[ammoTier-1]<20,med=a.med[0]<3;
 return {slots,ammoTier,ammo,med,cost:slots.reduce((n,q)=>n+(q.buy?acost(q.s,1):0),0)+(ammo?aammo[ammoTier-1]:0)+(med?amed[0]*3:0)}
}
function mineSupply(){
 const a=advState();if(a.run||a.arena)return toast('战斗期间不能更换战备');
 const p=mineSupplyPlan(a);if(!spend(p.cost,5))return advPage();
 for(const q of p.slots){if(q.buy)a.owned[q.s]|=1;a.eq[q.s]=q.t}
 if(p.ammo)a.ammo[p.ammoTier-1]+=20;if(p.med)a.med[0]+=3;
 asave();toast('战备已购买并装备');advPage()
}
function advPage(){
 const a=advState();if(a.run)return abattle();
 const p=mineSupplyPlan(a);
 let h=atabs('adv')+profile(a)+ascene(0)+'<div class="mineReady"><strong>出发准备</strong><small>矿镐：'+(minePick(a)?aname(6,minePick(a)):'未购买（入场时自动购买198金币铁矿镐）')+' · 体力 '+S.energy+' · '+clock()+'</small>'+strip(btn('advSupply','一键整备 · '+p.cost+'金币','good',!!a.arena||S.money<p.cost),btn('advGear','检查装备'))+'</div>';
 if(a.arena)h+=strip(btn('advArena','返回未结束的竞技场','good'));
 if(S.energy<5||S.minute+20>1380)h+=strip(btn('rest','休息恢复体力','good'));
 if(testMode)h+=strip(btn('advTestReady','测试：恢复体力和时间','good'));
 h+=hint('进入按钮会自动购买或装备缺少的矿镐，并扣除明确标注的门票与装备费用。战斗后挖矿、安全撤离才能结算经验和战利品。');
 for(let i=0;i<adepth.length;i++){
  const q=adepth[i],p=minePlan(a,i),label=p.reason?'查看条件':p.buy?'购镐并进入 · '+(p.fee+p.price)+'金币':'进入 · '+p.fee+'金币';
  h+='<div class="mineEntry"><div class="mineEntryTop"><strong>'+q[0]+' '+atier(i+1)+'</strong><small>Lv.'+depthReq[i]+' · BOSS '+q[3]+'血 / '+q[4]+'攻</small></div><small class="'+(p.reason?'mineBlocked':'mineOpen')+'">'+(p.reason||'可进入 · '+(p.buy?'含铁矿镐 '+p.price+'金币':'矿镐已就绪'))+'</small>'+btn('advEnter:'+i,label,p.reason?'':'good')+'</div>'
 }
 custom('矿洞探险营地',h)
}
function ashop(k=0){
 const a=advState();k=ai(k,8);let h=atabs('advShop')+acats('advShop',k);
 for(let t=1;t<=4;t++){const stat=k===7?'匹配同品质枪械':k===8?'恢复 '+aheals[t-1]+' 生命':(['攻击','攻击','防御','防御','额外容量','容量','采矿加成'][k]+' '+astats[k][t]);
 h+=row('bag',aname(k,t)+' '+atier(t),stat+' · Lv.'+levelReq[t]+' · '+(t===4?'仅制造炉':acost(k,t)+'金币'),t===4?btn('advForge:'+k,'制造'):k<7&&aown(a,k,t)?btn('advGear','已拥有'):btn('advBuy:'+k+':'+t,'购买','good',S.money<acost(k,t)))}
 custom('矿区装备商店',h+hint('普通、中级、高级可购买；特级只能使用稀有矿物制造。可提前购买或制造，佩戴和使用受等级限制。'))
}
function agear(){
 const a=advState();let h=atabs('advGear')+profile(a)+row('bag','战备评分 '+apower(a),'防御 '+aarmor(a)+' · 容量 '+acap(a),btn('advShop','装备商店'));
 for(let s=0;s<7;s++){h+='<h3 class="advHeading">'+aslots[s]+' · '+(a.eq[s]?aname(s,a.eq[s]):'未装备')+'</h3><div class="advTabs">';for(let t=1;t<=4;t++)if(aown(a,s,t))h+=btn('advEquip:'+s+':'+t,ag[t-1]+' Lv.'+levelReq[t]+(a.eq[s]===t?' ✓':''),a.eq[s]===t?'good':'',!canTier(a,t)||!!a.run||!!a.arena);h+='</div>'}
 h+='<h3>弹药与药品</h3>'+ag.map((n,i)=>row(null,n,'弹药 '+a.ammo[i]+' 发 · 药品 '+a.med[i]+' 瓶','')).join('')+'<h3>矿物与战利品</h3>'+amats.map((n,i)=>row('gold',n+' ×'+a.mat[i],aval[i]?'单价 '+aval[i]+'金币':'稀有制造材料 · 不出售',aval[i]?btn('advSell:'+i,'全部出售','',!a.mat[i]):'')).join('');
 custom('战备仓库',h)
}
function arecipe(s,t){const q=[[0,4,2,0,0,0,0,0],[0,8,5,2,0,0,0,0],[0,12,9,6,1,0,0,0],[0,12,12,10,0,1,2,1]][t-1];return {mat:q.map((n,i)=>s>=7?(i>=6?Math.min(n,1):Math.ceil(n/3)):n),gold:Math.ceil(acost(s,t)*.4)}}
const ahas=(a,r)=>S.money>=r.gold&&r.mat.every((n,i)=>a.mat[i]>=n);
function aforge(k=0){
 const a=advState();k=ai(k,8);let h=atabs('advForge')+'<div class="advFurnace">▥ 熔岩制造炉 · 矿物熔炼</div>'+acats('advForge',k);
 for(let t=1;t<=4;t++){const r=arecipe(k,t);h+=row('bag',aname(k,t)+' '+atier(t),'Lv.'+levelReq[t]+' · '+r.gold+'金币 · '+r.mat.map((n,i)=>n?amats[i]+' '+a.mat[i]+'/'+n:'').filter(Boolean).join(' · '),btn('advCraft:'+k+':'+t,k<7&&aown(a,k,t)?'已拥有':'制造','good',!ahas(a,r)||(k<7&&aown(a,k,t))))}
 custom('装备制造炉',h+hint('特级配方必须使用星陨晶与遗迹核心，深层矿洞与BOSS掉落。'))
}
function agrant(a,s,t){if(s===7)a.ammo[t-1]=Math.min(99999,a.ammo[t-1]+20);else if(s===8)a.med[t-1]=Math.min(99999,a.med[t-1]+1);else{a.owned[s]|=1<<(t-1);if(!a.run&&!a.arena&&t>a.eq[s]&&canTier(a,t))a.eq[s]=t}}
function abattle(){
 const a=advState(),r=a.run;if(!r)return advPage();const [n,max,atk]=aenemy(r.d,r.s),b=stats(a);
 let h=atabs('adv')+'<div class="advStatus">Lv.'+advLv(a)+' · '+adepth[r.d][0]+' · '+(r.s+1)+'/3 · '+(r.s===2?'BOSS':'小怪')+' · 敌攻 '+atk+'</div>'+ascene(r.d,r.s===2)+avitals(r.hp,r.enemy,max,n,r.mp,b.mp,b.hp)+'<div class="advLog">'+r.log+'</div><div class="advStatus">待结算 EXP '+r.xp+' · '+(battlePet(a)?battlePet(a)[0]+' 助攻 '+petAtk(a):'未携带战宠')+'</div>';
 if(r.enemy){h+='<div class="advCombat">'+btn('advHit:0','开枪 · '+(a.eq[0]?a.ammo[a.eq[0]-1]+'发':'无枪'),'good',!a.eq[0]||!a.ammo[a.eq[0]-1])+btn('advHit:1',(a.eq[1]?'刀具':'徒手')+' · '+(b.atk+astat(a,1)),'good')+btn('advHit:3','法术 · '+b.magic+' / 12蓝','good',r.mp<12)+btn('advHit:2','防御 · 回4蓝')+'</div><div class="advTabs">'+ag.map((n,i)=>btn('advHeal:'+i,n+'药 '+a.med[i],'',!canTier(a,i+1)||!a.med[i]||r.hp===b.hp)).join('')+'</div>'}
 else h+=strip(btn('advMine',r.mined?'已采矿':'挖矿','good',r.mined||!a.eq[6]),r.s<2?btn('advNext','进入下一层','good'):btn('advExtract','通关撤离','good'));
 h+=row('bag','战利品 '+aload(r)+'/'+acap(a),r.loot.map((n,i)=>n?amats[i]+'×'+n:'').filter(Boolean).join(' · ')||'暂无',btn(r.enemy?'advRetreat':'advExtract',r.enemy?'放弃战利品撤退':'安全撤离'));
 custom('矿洞战斗 · 回合 '+r.round,h)
}
function aloot(a,r,i,n){const take=Math.min(n,Math.max(0,acap(a)-aload(r)));r.loot[i]+=take}
function adrop(a,r){const d=r.d;const q=r.s===2?[[6,d>=2?1+(d===3?1:0):0],[7,d>=2?1:0],[5,d>=1?1:0],[4,1+d],[3,2+d]]:[[3,d>=1?1:0],[4,Math.random()<.35+d*.1?1:0],[1,2+d],[2,1+d]];for(const [i,n] of q)if(n)aloot(a,r,i,n)}
function ahit(k,med=-1){
 const a=advState(),r=a.run;if(!r||!r.enemy)return;const [n,max,atk]=aenemy(r.d,r.s),b=stats(a);let hit=0,guard=0,log='';
 if(med>=0){if(!canTier(a,med+1)||!a.med[med]||r.hp===b.hp)return;a.med[med]--;r.hp=Math.min(b.hp,r.hp+aheals[med]);log='使用药品。'}
 else if(k===0){const t=a.eq[0];if(!t||!a.ammo[t-1])return toast('缺少同品质弹药');a.ammo[t-1]--;hit=b.atk+astat(a,0);log='枪械攻击 '+hit+' 点。'}
 else if(k===1){hit=b.atk+astat(a,1);log='物理攻击 '+hit+' 点。'}
 else if(k===3){if(r.mp<12)return toast('法力不足');r.mp-=12;hit=b.magic;log='法术攻击 '+hit+' 点。'}
 else{guard=Math.ceil(atk*.55);r.mp=Math.min(b.mp,r.mp+4);log='防御并恢复4法力。'}
 if(petAtk(a)){hit+=petAtk(a);log+=battlePet(a)[0]+' 助攻 '+petAtk(a)+' 点。'}
 r.round++;r.enemy=Math.max(0,r.enemy-hit);
 if(!r.enemy){adrop(a,r);const xp=(r.d+1)*(r.s===2?45:18);r.xp+=xp;r.log=log+n+' 已击败，待结算经验 +'+xp;asave();return abattle()}
 const ret=Math.max(2,atk-aarmor(a)-guard);r.hp=Math.max(0,r.hp-ret);r.log=log+n+' 反击 '+ret+' 点。';
 if(!r.hp){a.run=null;asave();toast('阵亡，本次战利品与经验遗失');return advPage()}asave();abattle()
}
function aextract(abandon=false){
 const a=advState(),r=a.run;if(!r||(!abandon&&r.enemy))return;
 if(!abandon){r.loot.forEach((n,i)=>a.mat[i]=Math.min(99999,a.mat[i]+n));if(r.s===2)a.clears[r.d]++;const old=advLv(a);a.xp=Math.min(xpAt(30),a.xp+r.xp);toast('安全撤离 · EXP +'+r.xp+(advLv(a)>old?' · 升到 Lv.'+advLv(a):''))}
 else toast('撤退，战利品及经验遗失');a.run=null;asave();advPage()
}
function opponent(l){
 const t=l>=30?4:l>=20?3:l>=10?2:1,b=baseStats(l),eq=[t,t,t,t,t,t,0],value=gearValue(eq),armor=astats[2][t]+astats[3][t],pet=l>=10?battlePets[(t-1)*2][3]:0,magic=b.magic+(pet?battlePets[(t-1)*2][4]:0),atk=b.atk+astats[0][t];
 const score=astats[0][t]+astats[1][t]+armor*2+t*12+atk+magic+pet*2+Math.floor(b.hp/5)+Math.floor(b.mp/3);
 return {t,hp:b.hp,score,value,pet}
}
function aarpage(group){
 const a=advState(),r=a.arena,b=stats(a);if(a.run)return toast('请先撤离矿洞');
 if(!r){group=group===undefined?Math.min(3,Math.floor(advLv(a)/10)):ai(group,3);let h=atabs('advArena')+profile(a)+hint('本地AI回合制。竞技不提供经验。胜利获得对手装备价值30%的金币；失败或认输永久失去本局穿戴的装备（含矿镐）；备用库存、战宠保留。只匹配相差3级以内的对手。')+row('badge','战备评分 '+fightScore(a),'装备价值 '+gearValue(a.eq)+'金币 · '+a.wins+'胜 / '+a.losses+'负','')+'<div class="advTabs">'+['0–9级','10–19级','20–29级','30级'].map((n,i)=>btn('advArena:'+i,n,i===group?'good':'')).join('')+'</div>';
 for(let l=group*10;l<=Math.min(30,group*10+9);l++){const o=opponent(l);h+=row('p00','Lv.'+l+' '+ag[o.t-1]+'陪练','评分 '+o.score+' · 奖金 '+Math.floor(o.value*.3)+'金币',btn('advDuelConfirm:'+l,'挑战','good',Math.abs(l-advLv(a))>3||!a.eq.some(Boolean)))}
 return custom('竞技场 · 本地模拟PVP',h)}
 const o=opponent(r.lv);
 custom('竞技场 · 回合 '+(r.round+1),atabs('advArena')+ascene(r.t-1,false,true)+avitals(r.hp,r.enemy,o.hp,'Lv.'+r.lv+' 对手',r.mp,b.mp,b.hp)+hint('评分 '+r.power+' / '+r.foe+' · 奖金 '+Math.floor(o.value*.3)+'金币 · 战损风险 '+gearValue(r.stake)+'金币')+'<div class="advLog">'+r.log+'</div><div class="advCombat">'+btn('advDuelTurn:0','物理攻击','good')+btn('advDuelTurn:1','法术攻击 · 12蓝','good',r.mp<12)+btn('advDuelQuit','认输')+'</div>')
}
function duelConfirm(l){const a=advState();if(a.run||a.arena||l<0||l>30||Math.abs(l-advLv(a))>3||!a.eq.some(Boolean))return;const o=opponent(l);let h=profile(a)+hint('对手 Lv.'+l+' · 装备价值 '+o.value+'金币。胜利奖励 '+Math.floor(o.value*.3)+'金币；失败或认输会永久损失以下装备。');for(let s=0;s<7;s++)if(a.eq[s])h+=row('bag',aname(s,a.eq[s]),acost(s,a.eq[s])+'金币','');custom('确认高风险竞技',h+strip(btn('advDuel:'+l,'确认参战','good'),btn('advArena','取消')))}
function duelEnd(win){const a=advState(),r=a.arena;if(!r)return;let msg;
 if(win){const gold=Math.floor(opponent(r.lv).value*.3);set('money',S.money+gold);set('earnings',S.earnings+gold);a.wins++;msg='竞技胜利 · 奖金 '+gold+'金币'}
 else{const lost=gearValue(r.stake);r.stake.forEach((t,s)=>{if(t){a.owned[s]&=~(1<<(t-1));if(a.eq[s]===t)a.eq[s]=0}});a.losses++;msg='竞技失败 · 本局装备全部损失，估值 '+lost+'金币'}
 a.arena=null;asave();toast(msg);aarpage()
}
function aduel(k=0){const a=advState(),r=a.arena;if(!r)return;const b=stats(a),o=opponent(r.lv);if(k===1&&r.mp<12)return toast('法力不足');if(k===1)r.mp-=12;
 const stronger=r.power>=r.foe,hitPct=stronger?25:12,retPct=r.foe>r.power?25:r.foe===r.power?25:12;
 const hit=Math.max(1,Math.ceil(o.hp*(hitPct+(k===1?3:0))/100)),ret=Math.max(1,Math.ceil(b.hp*retPct/100)),petShare=Math.min(hit,Math.floor(petAtk(a)*o.hp/Math.max(1,r.power)));
 r.round++;r.enemy=Math.max(0,r.enemy-hit);if(r.enemy)r.hp=Math.max(0,r.hp-ret);r.log=(k===1?'法术':'物理')+'攻击 '+hit+'点'+(petShare?'（战宠助攻 '+petShare+'）':'')+' · 对手反击 '+(r.enemy?ret:0)+'点';
 if(!r.enemy||!r.hp)return duelEnd(!r.enemy);asave();aarpage()
}
function amountPage(){
 const a=advState(),on=a.mount&&a.mountUntil>S.day;custom('坐骑驿站',atabs('advMount')+'<div class="advFurnace">♞ '+(a.mount?amounts[a.mount-1][0]:'尚未拥有坐骑')+' · '+(on?'剩余 '+(a.mountUntil-S.day)+'天':'休眠 / 待唤醒')+'</div>'+strip(btn('advPill','灵丹 · 40金币 / 7天','good',!a.mount||S.money<40),btn('advRide',a.riding&&on?'下坐骑':'骑乘','good',!on))+amounts.map(([n,p,s],i)=>row('gold',n,'移速 '+Math.round(s*100)+'% · '+p+'金币'+(i===2?' · 星陨晶×2 + 核心×1':''),btn('advMountBuy:'+(i+1),a.mount===i+1?'已拥有':'购买','good',a.mount===i+1||S.money<p||(i===2&&(a.mat[6]<2||a.mat[7]<1))))).join('')+hint('灵丹可延长有效期，每颗7个游戏日。到期自动休眠，步行速度恢复，不自动扣款。'))
}
function advCommand(cmd){
 const [op,x,y]=cmd.split(':'),i=Number(x||0),t=Number(y||0);if(!op.startsWith('adv'))return false;const a=advState();if(!Number.isInteger(i)||!Number.isInteger(t))return true;
 switch(op){
 case 'adv':advPage();break;case 'advShop':ashop(i);break;case 'advGear':agear();break;case 'advForge':aforge(i);break;case 'advArena':aarpage(x===undefined?undefined:i);break;case 'advPet':petBattlePage();break;case 'advMount':amountPage();break;
 case 'advBuy':if(i>=0&&i<=8&&t>=1&&t<=3&&!(i<7&&aown(a,i,t))&&spend(acost(i,t),5)){agrant(a,i,t);asave();toast('购买成功')}ashop(i);break;
 case 'advCraft':if(i>=0&&i<=8&&t>=1&&t<=4&&!(i<7&&aown(a,i,t))){const r=arecipe(i,t);if(ahas(a,r)&&spend(r.gold,15)){r.mat.forEach((n,j)=>a.mat[j]-=n);agrant(a,i,t);asave();toast('制造成功')}else toast('金币或材料不足')}aforge(i);break;
 case 'advEquip':if(!a.run&&!a.arena&&i>=0&&i<7&&t>=1&&t<=4&&canTier(a,t)&&aown(a,i,t)){a.eq[i]=t;asave()}agear();break;
 case 'advSell':if(i>=0&&i<6&&a.mat[i]&&spend(0,5)){const n=a.mat[i]*aval[i];a.mat[i]=0;set('money',S.money+n);set('earnings',S.earnings+n);asave();toast('出售收入 '+n+'金币')}agear();break;
 case 'advEnter':mineEnter(i);break;
 case 'advSupply':mineSupply();break;
 case 'advTestReady':if(testMode&&!a.run&&!a.arena){set('energy',C.maximum());set('minute',480);asave();toast('测试体力与时间已恢复');advPage()}break;
 case 'advHit':if(i>=0&&i<=3)ahit(i);break;case 'advHeal':if(i>=0&&i<=3)ahit(-1,i);break;
 case 'advMine':{const r=a.run;if(r&&!r.enemy&&!r.mined&&a.eq[6]&&spend(0,10,2)){r.mined=true;const d=r.d,t=a.eq[6];r.xp+=10*(d+1);if(d>=2&&Math.random()<.22+t*.06)aloot(a,r,6,1);aloot(a,r,3,d+t-1);aloot(a,r,2,2+t);aloot(a,r,1,2+t);aloot(a,r,0,2);r.log='采矿完成 · 待结算 EXP +'+10*(d+1)+' · '+aload(r)+'/'+acap(a);asave();abattle()}}break;
 case 'advNext':if(a.run&&!a.run.enemy&&a.run.s<2){const r=a.run;r.s++;r.enemy=aenemy(r.d,r.s)[1];r.mined=false;r.log=r.s===2?'BOSS 出现！':'新的怪物出现。';asave();abattle()}break;
 case 'advExtract':aextract();break;case 'advRetreat':aextract(true);break;
 case 'advDuelConfirm':duelConfirm(i);break;
 case 'advDuel':if(!a.run&&!a.arena&&i>=0&&i<=30&&Math.abs(i-advLv(a))<=3&&a.eq.some(Boolean)){const b=stats(a),o=opponent(i);a.arena={ver:2,lv:i,t:o.t,hp:b.hp,mp:b.mp,enemy:o.hp,power:fightScore(a),foe:o.score,stake:a.eq.slice(),round:0,log:'竞技开始 · 装备已锁定'};asave();aarpage()}break;
 case 'advDuelTurn':if(i===0||i===1)aduel(i);break;case 'advDuelQuit':duelEnd(false);break;
 case 'advPetBuy':{const p=battlePets[i-1];if(p&&!a.run&&!a.arena&&!(petRoster(a)&(1<<(i-1)))&&canTier(a,p[1])&&(p[1]!==4||a.mat[6]>=2&&a.mat[7]>=1)&&spend(p[2],10)){if(p[1]===4){a.mat[6]-=2;a.mat[7]--}a.bpets|=1<<(i-1);a.bpet=i;familyState().petTeam|=1<<(i-1);asave();toast('战宠购买成功')}petBattlePage()}break;
  case 'advPetAll':if(!a.run&&!a.arena){familyState().petTeam=511;asave()}petBattlePage();break;
  case 'advPetNone':if(!a.run&&!a.arena){familyState().petTeam=0;asave()}petBattlePage();break;
  case 'advPetToggle':if(!a.run&&!a.arena&&i>=0&&i<=8&&((petRoster(a)|(life().pet?256:0))&(1<<i))){familyState().petTeam^=1<<i;asave()}petBattlePage();break;
  case 'advPetUse':if(!a.run&&!a.arena&&(i===0||i>=1&&i<=8&&(petRoster(a)&(1<<(i-1))))){familyState().petTeam=i?1<<(i-1):0;asave()}petBattlePage();break;
 case 'advMountBuy':if(i>=1&&i<=3&&a.mount!==i&&(i!==3||a.mat[6]>=2&&a.mat[7]>=1)&&spend(amounts[i-1][1],10)){if(i===3){a.mat[6]-=2;a.mat[7]--}a.mount=i;a.mountUntil=0;a.riding=false;asave()}amountPage();break;
 case 'advPill':if(a.mount&&spend(40,0)){a.mountUntil=Math.max(S.day,a.mountUntil)+7;asave();toast('灵丹生效，延长7天')}amountPage();break;
 case 'advRide':if(a.mount&&a.mountUntil>S.day){a.riding=!a.riding;asave();if(a.riding){closeMenu();break}}amountPage();break;
 }return true
}
mountSpeed=()=>{const a=advState();return a.riding&&a.mount&&a.mountUntil>S.day?amounts[a.mount-1][2]:1};
const astand=stand;stand=function(x,y,id,moving,back){if(id!==0||mountSpeed()===1)return astand(x,y,id,moving,back);const a=advState(),c=['#a86f48','#bd9361','#697fa7'][a.mount-1],step=moving?Math.floor(time*10)%2:0;shade(x,y-1,23,5,'#54351d55');px(x-20,y-23,36,17,'#493c42');px(x-18,y-22,32,14,c);px(x+7,y-31,12,18,'#493c42');px(x+9,y-29,9,16,c);px(x+16,y-27,9,8,c);px(x+11,y-36,4,8,'#493c42');px(x+16,y-25,2,2,'#362c38');px(x-23,y-23,6,13,'#493c42');for(const k of [-14,8]){px(x+k,y-8,5,8+step,'#493c42');px(x+k+5,y-8,4,8-step,c)}draw('p0'+(back?3:0),x-3,y-19)};
