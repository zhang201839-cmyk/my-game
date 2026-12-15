// v10. One inventory and one build per playable family member.
const Q=QuestCombat,levelReq=[0,1,10,20,30],depthReq=[1,8,16,24],xpAt=Q.xpAt;
const advLv=a=>Q.level(a?.xp||0);
const canTier=(a,t)=>t>0&&advLv(a)>=levelReq[t];
const battlePets=[['岩耳兔',1,320,8,3],['矿洞狸',1,450,10,2],['疾风狼',2,1400,23,9],['铜羽鹰',2,1850,27,7],['晶甲熊',3,4800,45,18],['霜火狐',3,5800,52,14],['星陨龙',4,14000,88,30],['幽冥麒麟',4,16500,96,34]];
const petRoster=a=>[life().adventure,...familyState().children.map(c=>c.adventure),a].reduce((m,v)=>m|(Number(v?.bpets)||0),0)&255;
const petMask=a=>(familyState().petTeam??511)&(petRoster(a)|(life().pet?256:0));
const petSquad=a=>{const m=petMask(a),p=battlePets.filter((_,i)=>m&(1<<i));if(m&256)p.push([life().pet.type,1,0,life().pet.type==='狗'?7:5,3]);return p};
const petAtk=a=>petSquad(a).reduce((n,p)=>n+p[3],0),petMagic=a=>petSquad(a).reduce((n,p)=>n+p[4],0);
const battlePet=a=>{const p=petSquad(a);return p.length?[p.length===1?p[0][0]:'宠物小队('+p.length+'只)',Math.max(...p.map(x=>x[1])),0,petAtk(a),petMagic(a)]:null};

const stats=a=>Q.stats(a,petAtk(a),petMagic(a));
function fightScore(a){const b=stats(a);return Math.round(b.attack+b.magic+b.armor*2+b.pet*2+b.hp/5+b.mp/3)}
const gearValue=a=>a.gear.reduce((v,row,s)=>v+row.reduce((n,q,i)=>n+q*acost(s,i+1),0),0);
const gearCount=a=>a.gear.reduce((v,row)=>v+row.reduce((m,n)=>m+n,0),0);
function profile(a){const l=advLv(a),b=stats(a);return '<div class="advProfile"><strong>Lv.'+l+' · 矿洞 / PVP 共用等级</strong><small>'+(l===100?'满级':(a.xp-xpAt(l))+' / '+(xpAt(l+1)-xpAt(l))+' EXP')+'</small><div class="advXP"><i style="width:'+(l===100?100:Math.floor(100*(a.xp-xpAt(l))/(xpAt(l+1)-xpAt(l))))+'%"></i></div><div class="advAttr">'+[['生命',b.hp],['法力',b.mp],['攻击',b.attack],['法强',b.magic],['防御',b.armor],['战宠助攻',b.pet]].map(([k,v])=>'<div><small>'+k+'</small><b>'+v+'</b></div>').join('')+'</div></div>'}
function petArt(i){const c=['#b69a78','#83a9c8','#b797cf','#edbd64'][battlePets[i][1]-1];return '<svg viewBox="0 0 60 60" class="advPetPic" shape-rendering="crispEdges"><path d="'+(i%2?'M12 23L8 3 25 15 M47 23L51 3 35 15':'M12 23L13 1 23 1 26 23 M35 23L37 1 46 1 47 23')+'" fill="'+c+'"/><rect x="9" y="18" width="42" height="29" rx="3" fill="'+c+'"/><rect x="17" y="46" width="26" height="10" fill="'+c+'"/><rect x="18" y="27" width="6" height="6" fill="#303844"/><rect x="36" y="27" width="6" height="6" fill="#303844"/><rect x="27" y="36" width="6" height="4" fill="#694c55"/></svg>'}
function petBattlePage(){const a=advState(),f=familyState(),mask=petMask(a),ownedMask=petRoster(a),busy=!!(a.run||a.arena);let h=atabs('advPet')+profile(a)+hint('全家共享宠物。已拥有的宠物不受角色等级限制，可单独选择或全部同时上阵；购买仍遵守原等级与材料要求。战斗期间不能改变阵容。')+strip(btn('advPetAll','全部上阵','good',busy||mask===(ownedMask|(life().pet?256:0))),btn('advPetNone','全部休息','',busy||!mask))+'<div class="advPetGrid">';
 for(let i=0;i<battlePets.length;i++){const [n,t,p,atk,mag]=battlePets[i],owned=!!(ownedMask&(1<<i)),on=!!(mask&(1<<i)),locked=!canTier(a,t),rare=t===4&&(a.mat[6]<2||a.mat[7]<1);h+='<div class="advPetCard">'+petArt(i)+'<strong>'+n+' '+atier(t)+'</strong><small>助攻 '+atk+' · 法强 +'+mag+'</small><small>'+(owned?(on?'已上阵':'已拥有'):'Lv.'+levelReq[t]+' · '+p+'金币'+(t===4?' + 稀有材料':''))+'</small>'+btn(owned?'advPetToggle:'+i:'advPetBuy:'+(i+1),owned?(on?'休息':'上阵'):locked?'等级不足':'购买',on?'good':'',busy||(!owned&&(locked||S.money<p||rare)))+'</div>'}
 if(life().pet){const p=life().pet,on=!!(mask&256);h+='<div class="advPetCard">'+petArt(p.type==='狗'?2:0)+'<strong>生活宠物 · '+p.type+'</strong><small>助攻 '+(p.type==='狗'?7:5)+' · 法强 +3</small>'+btn('advPetToggle:8',on?'休息':'上阵',on?'good':'',busy)+'</div>'}
 custom('宠物全员上阵 · 伙伴驿站',h+'</div>'+hint('当前出战 '+petSquad(a).length+' 只 · 总助攻 '+petAtk(a)+' · 总法强 +'+petMagic(a))+strip(btn('family','切换家庭角色'),btn('adv','矿洞'),btn('advArena','战斗区')));}

const ag=['普通','中级','高级','特级'],aslots=['枪械','刀具','头盔','胸甲','胸挂','背包','矿镐','子弹','回血药'];
const anames=[['训练枪','巡林枪','晶核枪','星陨枪'],['铁刀','合金刀','晶刃','星陨刃'],['布面头盔','铁纹头盔','晶盾头盔','星陨头盔'],['轻型胸甲','合金胸甲','晶盾胸甲','星陨胸甲'],['布制胸挂','战术胸挂','强化胸挂','星陨胸挂'],['小型背包','旅行背包','探险背包','星陨背包'],['铁矿镐','合金矿镐','晶石矿镐','星陨矿镐']];
// Mine loot: [name, resale gold, backpack cells, rarity, icon].
const mineCollectibles=[["碎玻璃",1,1,0,"junk"],["旧螺丝",1,1,0,"bolt"],["废电池",3,1,0,"battery"],["旧保险丝",5,1,0,"chip"],["铜线卷",8,1,0,"coil"],["铁皮罐",10,1,0,"can"],["扳手",15,2,0,"tool"],["压力表",15,1,0,"dial"],["照明灯泡",18,1,0,"lamp"],["机械齿轮",20,1,0,"gear"],["精密轴承",30,1,1,"gear"],["绝缘电缆",30,2,1,"coil"],["工业润滑剂",35,1,1,"can"],["矿工怀表",42,1,1,"dial"],["旧对讲机",48,2,1,"radio"],["电路板",64,1,1,"chip"],["高压电容",64,1,1,"battery"],["光学镜头",85,1,1,"lens"],["军规测距仪",110,2,2,"radio"],["银质纪念章",128,1,2,"medal"],["密封样本管",150,1,2,"tube"],["古董罗盘",180,1,2,"dial"],["精密传感器",220,1,2,"chip"],["宝石胸针",280,1,2,"gem"],["黄金怀表",380,1,3,"dial"],["古代金印",380,2,3,"medal"],["镶金矿石标本",380,1,3,"gem"],["稀有晶体透镜",640,1,3,"lens"],["遗迹数据模块",880,2,3,"chip"],["星陨收藏徽章",1500,1,3,"medal"],["废铁片",1,1,0,"junk"],["塑料瓶盖",2,1,0,"can"],["矿工手套",4,1,0,"junk"],["旧钥匙",5,2,0,"bolt"],["生锈钉盒",6,1,0,"can"],["破损护目镜",7,1,0,"lens"],["铝箔卷",8,1,0,"coil"],["绝缘胶带",9,2,0,"coil"],["空机油瓶",10,1,0,"can"],["废旧灯座",12,1,0,"lamp"],["六角螺母",12,1,0,"bolt"],["测量尺",15,2,0,"tool"],["短柄锤",16,1,0,"tool"],["矿工哨子",18,1,0,"tube"],["旧门锁",20,1,0,"gear"],["电工钳",22,2,0,"tool"],["手摇发电筒",24,1,0,"lamp"],["铁质矿样盒",25,1,0,"can"],["温度传感器",30,1,1,"chip"],["玻璃试管组",32,1,1,"tube"],["铜制接线端",34,1,1,"bolt"],["微型电机",36,2,1,"gear"],["防水手电",38,1,1,"lamp"],["继电器",40,1,1,"chip"],["维修仪表",45,1,1,"dial"],["便携电源",48,2,1,"battery"],["磁性探头",50,1,1,"tube"],["液压阀门",52,1,1,"gear"],["矿物试剂",55,1,1,"tube"],["工业滤芯",58,2,1,"tube"],["无线通信板",64,1,1,"chip"],["微型摄像头",64,1,1,"lens"],["精密弹簧组",68,1,1,"coil"],["测深仪",72,2,1,"dial"],["密封电池组",78,1,1,"battery"],["高纯铜锭",80,1,1,"gem"],["耐热陶瓷片",85,1,1,"junk"],["红外探测头",95,2,1,"lens"],["矿区记录仪",105,1,2,"radio"],["高频晶振",115,1,2,"chip"],["微型陀螺仪",125,1,2,"gear"],["银质袖扣",132,2,2,"medal"],["军用指南针",145,1,2,"dial"],["地质检测芯片",155,1,2,"chip"],["精密滤光片",165,1,2,"lens"],["天然琥珀",175,2,2,"gem"],["古代铜镜",185,1,2,"medal"],["蓝晶矿样",195,1,2,"gem"],["工业控制器",205,1,2,"radio"],["加密存储盘",215,2,2,"chip"],["黑曜石雕件",230,1,2,"gem"],["珍珠挂坠",245,1,2,"medal"],["稀有合金棒",260,1,2,"tube"],["紫水晶簇",275,2,2,"gem"],["古董望远镜",300,1,2,"lens"],["古文明银币",320,1,2,"medal"],["金镶玉吊坠",380,1,3,"medal"],["纯金纪念币",380,1,3,"medal"],["金制齿轮",380,1,3,"gear"],["黄金矿工勋章",380,2,3,"medal"],["翡翠原石",420,1,3,"gem"],["古代密钥",450,1,3,"bolt"],["红宝石戒指",480,1,3,"gem"],["铂金样本管",520,2,3,"tube"],["陨铁核心",560,1,3,"gem"],["精密导航模块",600,1,3,"chip"],["皇家金杯",640,1,3,"can"],["钻石胸针",680,2,3,"gem"],["失落文明芯片",720,1,3,"chip"],["星辉蓝宝石",760,1,3,"gem"]];
const amats=['碎石','铁矿','铜矿','晶石','金条','金砖','星陨晶','遗迹核心','普通矿','高级矿','金矿','特级矿',...mineCollectibles.map(q=>q[0])],aval=[3,12,22,75,160,450,0,0,10,30,380,10000,...mineCollectibles.map(q=>q[1])],aammo=[36,90,220,400],amed=[35,85,180,320];
const lootCells=i=>i<12?1:mineCollectibles[i-12][2];
const lootRarity=i=>i<12?[0,0,0,1,2,3,3,3,0,1,3,4][i]:mineCollectibles[i-12][3];
const lootColors=['#a8b5b8','#79c99e','#78b9e8','#eac16e','#ef86c5'],lootNames=['普通','实用','稀有','珍贵','特级'];
const lootWorth=arr=>(arr||[]).reduce((n,q,i)=>n+q*(aval[i]||0),0);
function rollCollectible(d,site,rand=Math.random){
 const weights=[[75,22,2.8,.2],[69,26,4.5,.5],[61,31,7,1],[53,35,10,2]][d].slice();
 if(site===2){weights[0]-=6;weights[1]+=3;weights[2]+=2.5;weights[3]+=.5}
 let n=rand()*100,k=0;while(k<3&&n>=weights[k]){n-=weights[k];k++}
 const pool=mineCollectibles.map((q,i)=>({q,i})).filter(v=>v.q[3]===k);
 // The most valuable relics appear only in deeper zones; 380-gold finds can occur anywhere.
 const eligible=pool.filter(v=>v.q[1]<=([380,640,880,1500][d]));return 12+eligible[Math.min(eligible.length-1,Math.floor(rand()*eligible.length))].i
}


const astats=Q.values,aheals=[25,45,70,100];
const adepth=[['浅层矿道',42,8,78,12],['铜晶洞窟',118,17,228,26],['深渊晶窟',230,28,450,46],['星陨遗迹',380,42,765,70]],amounts=[['栗色小马',500,1.3],['疾风鹿',1600,1.65],['星辉灵兽',4000,2.05]];
const ai=(v,max=99999)=>Number.isFinite(v)?Math.max(0,Math.min(max,Math.floor(v))):0,alist=(v,n,max)=>Array.from({length:n},(_,i)=>ai(v?.[i],max)),az=n=>Array(n).fill(0),achecked=new WeakSet();

const asave=()=>{save();hud()},aown=(a,s,t)=>a.gear[s][t-1]>0,acost=(s,t)=>s===7?aammo[t-1]:s===8?amed[t-1]:Q.cost(s,t),
aname=(s,t)=>s===7?ag[t-1]+'弹药 ×20':s===8?ag[t-1]+'回血药':anames[s][t-1];

const acap=a=>20+Q.total(a,4)+Q.total(a,5),aload=r=>r.loot.reduce((x,y,i)=>x+y*lootCells(i),0);
const atier=t=>'<span class="advTier q'+t+'">'+ag[t-1]+'</span>',atabs=k=>'<div class="advTabs">'+[['adv','营地'],['advBuild','技能'],['advTalent','天赋'],['advShop','装备商'],['advGear','战备'],['advForge','制造炉'],['advArena','战斗区'],['advMount','坐骑'],['advPet','战宠']].map(([c,n])=>btn(c,n,c===k?'good':'')).join('')+'</div>';
function highest(a,s){for(let t=4;t>0;t--)if(a.gear[s][t-1])return t;return 0}
function minePick(a){return a.eq[6]}
function agrant(a,s,t,qty=1){
 if(s===7)a.ammo[t-1]=Math.min(99999,a.ammo[t-1]+20*qty);
 else if(s===8)a.med[t-1]=Math.min(99999,a.med[t-1]+qty);
 else{if(qty>0){const room=Math.max(0,Math.floor((warehouseCap()-warehouseLoad())/gearCells[s])),fit=Math.min(qty,room);if(fit<qty){a.overflow[s*4+t-1]=Math.min(99999,a.overflow[s*4+t-1]+qty-fit);toast('仓库容量不足，剩余装备进入待入库')}qty=fit}a.gear[s][t-1]=Math.max(0,a.gear[s][t-1]+qty);a.eq[s]=highest(a,s)}
}
function freshGear(){return Array.from({length:7},()=>az(4))}
function battleState(b,v={}){
 const u=Q.state(b);
 for(const k of ['hp','mp'])if(Number.isFinite(v[k]))u[k]=ai(v[k],b[k]);
 u.shield=ai(v.shield,Math.ceil(.6*b.hp));u.charge=ai(v.charge,3);u.mirror=ai(v.mirror,3);
 u.haste=ai(v.haste,6);u.stun=ai(v.stun,1);u.chain=ai(v.chain,99);u.cd=alist(v.cd,4,4);
 u.drain=Number.isFinite(v.drain)?clamp(v.drain,0,.6):0;
 return u
}
function aenemy(d,s,l=1){
 const q=adepth[d],n=s===2?['岩甲巨兽','铜晶守卫','深渊魔像','星陨领主'][d]:[['矿穴蝙蝠','岩石史莱姆'],['洞穴狼','铜甲虫'],['晶石傀儡','暗影兽'],['遗迹哨兵','星蚀兽']][d][s];
 const deep=d===3?Math.max(l-30,0):0;
 return [n,(s===2?q[3]:q[1]+s*12)+deep*(s===2?20:9),(s===2?q[4]:q[2]+s*2)+deep*(s===2?3:2)]
}
function foeAt(a,r){
 if(r.lv)return opponent(r.lv);
 const [name,hp,attack]=aenemy(r.d,r.s,advLv(a));const factor=r.floor?1+Math.floor((r.floor-1)/5)*.055:1;
 return {name,traits:[],slots:[-1,-1,-1,-1],b:{hp:Math.round(hp*factor),mp:0,attack:Math.round(attack*factor),armor:0,magic:0,pet:0}}
}

const mineFloors=30,mineCols=25,mineRows=20,mineSlots=24;
const mineRng=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const mineNeighbors=k=>[k-1,k+1,k-mineCols,k+mineCols].filter(n=>n>=0&&n<mineCols*mineRows&&Math.abs(n%mineCols-k%mineCols)<=1);
function mineReach(tiles,start,blocked){const seen=new Set([start]),queue=[start];for(let j=0;j<queue.length;j++)for(const n of mineNeighbors(queue[j]))if(tiles[n]&&!blocked.has(n)&&!seen.has(n)){seen.add(n);queue.push(n)}return seen}
function mineLayout(seed,floor){
 const rand=mineRng(seed),tiles=Array(mineCols*mineRows).fill(0),idx=(x,y)=>y*mineCols+x,carve=(x,y,w,h)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if(i>0&&i<mineCols-1&&j>0&&j<mineRows-1)tiles[idx(i,j)]=1};
 const type=floor===30?'boss':floor%7===0?'infested':floor%10===0?'treasure':['岩厅','废弃矿场','曲折石窟','晶湖洞室'][Math.floor(rand()*4)];
 const rooms=[{x:2,y:11,w:8,h:7},{x:3+Math.floor(rand()*4),y:2,w:8,h:7},{x:15,y:4+Math.floor(rand()*5),w:8,h:10}];
 if(type==='废弃矿场')rooms[1]={x:2,y:2,w:13,h:6};if(type==='晶湖洞室')rooms[2]={x:16,y:3,w:7,h:12};if(type==='boss')rooms[2]={x:12,y:2,w:11,h:15};if(type==='曲折石窟')rooms[0]={x:2,y:12,w:12,h:6};
 rooms.forEach(q=>carve(q.x,q.y,q.w,q.h));const centers=rooms.map(q=>({x:q.x+Math.floor(q.w/2),y:q.y+Math.floor(q.h/2)}));
 for(let i=1;i<3;i++){const a=centers[i-1],b=centers[i];if(rand()<.5){carve(Math.min(a.x,b.x),a.y-1,Math.abs(a.x-b.x)+1,3);carve(b.x-1,Math.min(a.y,b.y),3,Math.abs(a.y-b.y)+1)}else{carve(a.x-1,Math.min(a.y,b.y),3,Math.abs(a.y-b.y)+1);carve(Math.min(a.x,b.x),b.y-1,Math.abs(a.x-b.x)+1,3)}}
 const start=idx(centers[0].x,centers[0].y+2),enemy=[idx(centers[2].x,centers[2].y),idx(centers[1].x,centers[1].y),idx(centers[0].x,centers[0].y-1)],reserved=[start,...enemy],spots=[];
 for(let y=2;y<mineRows-2;y++)for(let x=2;x<mineCols-2;x++){const k=idx(x,y);if(tiles[k]&&mineNeighbors(k).every(j=>tiles[j])&&reserved.every(j=>Math.abs(j%mineCols-x)+Math.abs(Math.floor(j/mineCols)-y)>2))spots.push(k)}
 for(let i=spots.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[spots[i],spots[j]]=[spots[j],spots[i]]}
 const sites=[],blocked=new Set();for(const k of spots){if(mineNeighbors(k).some(n=>blocked.has(n)))continue;blocked.add(k);const reach=mineReach(tiles,start,blocked);if(enemy.some(n=>!reach.has(n))||[...blocked].some(n=>!mineNeighbors(n).some(z=>reach.has(z)))){blocked.delete(k);continue}let i=sites.length;sites.push({k,kind:i===0?'vein':i===1?'crate':i===2?'relic':i===3||i===4?'ore':i===5?'barrel':'rock',hits:i===0?3:i<3?1:i<5?2:i===5?1:2});if(sites.length===18)break}
 return {tiles,sites,start,enemy,hidden:6+Math.floor(rand()*(sites.length-6)),waves:type==='infested'?3:floor===30?1:floor%4===0?2:1,type}
}
const mineLayouts=new WeakMap();
function mineMap(r){let q=mineLayouts.get(r);if(!q||q.seed!==r.mineSeed||q.floor!==r.floor){q={...mineLayout(r.mineSeed,r.floor),seed:r.mineSeed,floor:r.floor};mineLayouts.set(r,q)}return q}
function mineInit(r,v={},legacy=false){
 r.floor=clamp(Number.isInteger(v.floor)?v.floor:legacy?(ai(v.s,2)+1):1,1,mineFloors);r.s=r.floor%5===0?2:(r.floor-1)%2;
 r.mineSeed=Number.isInteger(v.mineSeed)&&v.mineSeed>0?v.mineSeed>>>0:1+Math.floor(Math.random()*4294967294);
 const m=mineMap(r);r.wave=ai(v.wave,m.waves-1);r.hits=m.sites.map((q,i)=>Number.isInteger(v.hits?.[i])?ai(v.hits[i],q.hits):legacy&&(i===0&&v.mined||i===1&&(v.searched&1)||i===2&&(v.searched&2))?0:q.hits);
 r.seen=alist(v.seen,mineCols*mineRows,1);r.ladder=!!v.ladder||(!r.hits[m.hidden]&&!['infested','boss'].includes(m.type));r.pos=Number.isInteger(v.pos)&&m.tiles[v.pos]&&!m.sites.some((q,i)=>q.k===v.pos&&r.hits[i])?v.pos:m.start;
 r.containers=Array.from({length:mineSlots},(_,i)=>Array.isArray(v.containers?.[i])?alist(v.containers[i],amats.length,99999):null);r.enemyCell=Number.isInteger(v.enemyCell)&&m.tiles[v.enemyCell]&&!m.sites.some((q,i)=>q.k===v.enemyCell&&r.hits[i])?v.enemyCell:m.enemy[r.wave];r.dropCells=m.enemy.map((k,i)=>Number.isInteger(v.dropCells?.[i])&&m.tiles[v.dropCells[i]]?v.dropCells[i]:k)
}
function mineSiteLabel(r,i){if(i>=18)return '怪物遗留战利品';return {vein:mineLabels[r.d]+'矿脉',ore:'含矿岩石',crate:'废弃工具箱',relic:'遗迹物资箱',barrel:'木桶',rock:'碎岩'}[mineMap(r).sites[i]?.kind]||'矿区物资'}
function mineLadderReady(r){return r.ladder&&(!['infested','boss'].includes(mineMap(r).type)||!r.enemy)}
function mineCheckpoint(a,d){return Math.min(25,Math.floor((a.mineBest?.[d]||0)/5)*5)}

function newRun(a,d,v={}){
 const r={d,s:ai(v.s,2),xp:ai(v.xp),mined:!!v.mined,searched:ai(v.searched,3),containers:Array.from({length:3},(_,j)=>Array.isArray(v.containers?.[j])?alist(v.containers[j],amats.length,30):null),loot:alist(v.loot,amats.length,99999),round:ai(v.round),log:'已恢复探险进度',loop:false,
  finds:alist(v.finds,28,99999),books:alist(v.books,Q.skills.length,1),kills:ai(v.kills,120)};
 mineInit(r,v,v.mineSeed===undefined&&v.s!==undefined);
 r.me=battleState(stats(a),v.me||v);
 const b=foeAt(a,r).b;
 r.them=battleState(b,v.them||{hp:v.enemy});r.enemy=r.them.hp;
 return r
}
function newDuel(a,lv,v={}){
 const foe=opponent(lv),me=battleState(stats(a),v.me||v),them=battleState(foe.b,v.them||{hp:v.enemy});
 return {ver:3,lv,me,them,enemy:them.hp,round:ai(v.round,160),log:'遭遇 '+foe.name+' · 败方最多损失一项'}
}
function advState(){
 const l=familyActive()||life();if(l.adventure&&achecked.has(l.adventure))return l.adventure;
 const v=l.adventure||{},a={lastMatch:typeof v.lastMatch==="string"?v.lastMatch.slice(0,36):"",xp:ai(v.xp,xpAt(100)),bpets:ai(v.bpets,255),bpet:ai(v.bpet,8),run:null,arena:null,
  auto:v.auto!==false,tempo:v.tempo===2?2:1,kills:ai(v.kills,Number.MAX_SAFE_INTEGER),wins:ai(v.wins),losses:ai(v.losses),mount:ai(v.mount,3),mountUntil:ai(v.mountUntil,1000000000)};
 a.riding=!!v.riding&&!!a.mount&&a.mountUntil>S.day;
 // Legacy inventories stored one bit per quality. eq is a display cache only.
 a.gear=freshGear().map((row,s)=>Array.isArray(v.gear?.[s])?alist(v.gear[s],4,Number.MAX_SAFE_INTEGER):row.map((_,i)=>Number(!!(ai(v.owned?.[s],15)&(1<<i)))));
 a.eq=a.gear.map((_,s)=>highest(a,s));
 for(const k of ['ammo','med','mat','clears'])a[k]=alist(v[k],k==='mat'?amats.length:4,99999);
 a.overflow=alist(v.overflow,28,99999);a.mineBest=alist(v.mineBest,4,mineFloors);
 a.traits=(Array.isArray(v.traits)?v.traits:[]).filter(i=>Number.isInteger(i)&&Q.talents[i]).slice(0,Q.points(a));
 a.known=alist(v.known,Q.skills.length,1);a.known[0]=1;
 a.books=alist(v.books,Q.skills.length,1);if(!v.known)a.books[1]=1;
 const sl=Array.isArray(v.slots)?v.slots:[0];a.slots=az(4).map((_,i)=>Number.isInteger(sl[i])&&a.known[sl[i]]&&sl.indexOf(sl[i])===i?sl[i]:-1);
 if(v.run&&Number.isInteger(v.run.d)&&v.run.d>=0&&v.run.d<4&&(v.run.me?.hp??v.run.hp)>0)a.run=newRun(a,v.run.d,v.run);
 else if(v.arena?.ver===4&&v.arena.team&&Array.isArray(v.arena.team.sides)&&v.arena.team.sides.length===2&&Number.isInteger(v.arena.lv))a.arena=v.arena;
 else if([2,3].includes(v.arena?.ver)&&Number.isInteger(v.arena.lv)&&(v.arena.me?.hp??v.arena.hp)>0)a.arena=newDuel(a,clamp(v.arena.lv,1,100),v.arena);
 l.adventure=a;achecked.add(a);return a
}
function minePlan(a,d){
 const pick=minePick(a),buy=!pick,fee=15+d*20,price=buy?acost(6,1):0,minutes=15+(buy?5:0);
 let reason='';
 if(a.arena)reason='战斗区还有未结束的对局，请先结算';
 else if(advLv(a)<depthReq[d])reason='需要 Lv.'+depthReq[d]+'（当前 Lv.'+advLv(a)+'）';
 else if(S.money<fee+price)reason='金币不足，还需 '+(fee+price-S.money)+' 金币';
 else if(buy&&!warehouseRoom(6))reason='仓库空间不足，先购买箱子';
 return {pick:pick||1,buy,fee,price,minutes,reason}
}
function mineEnter(d,start=0){
 const a=advState();if(a.run)return abattle();if(!Number.isInteger(d)||d<0||d>=adepth.length)return advPage();
 const p=minePlan(a,d);if(p.reason){toast(p.reason);return advPage()}
 if(!repairReady()||!spend(p.fee+p.price,0,0))return advPage();
 if(p.buy)agrant(a,6,1);
 
 a.run=newRun(a,d,{floor:start>0&&start<=mineCheckpoint(a,d)&&start%5===0?start:1});a.run.log=(p.buy?'已购买并装备铁矿镐。': '已装备'+aname(6,p.pick)+'。')+'前方发现怪物！';
 asave();abattle()
}
function mineSupplyPlan(a){
 const slots=[];for(let s=0;s<7;s++){let t=0;for(let i=4;i>=1;i--)if(aown(a,s,i)){t=i;break}slots.push({s,t:t||1,buy:!t})}
 const ammoTier=slots[0].t,ammo=a.ammo[ammoTier-1]<20,med=a.med[0]<3;
 return {slots,ammoTier,ammo,med,cost:slots.reduce((n,q)=>n+(q.buy?acost(q.s,1):0),0)+(ammo?aammo[ammoTier-1]:0)+(med?amed[0]*3:0)}
}
function mineSupply(){
 const a=advState();if(a.run||a.arena)return toast('战斗期间不能更换战备');
 const p=mineSupplyPlan(a);if(warehouseLoad()+p.slots.filter(q=>q.buy).reduce((n,q)=>n+gearCells[q.s],0)>warehouseCap())return toast('仓库空间不足');if(!spend(p.cost,5))return advPage();
 for(const q of p.slots){if(q.buy)agrant(a,q.s,1);}
 if(p.ammo)a.ammo[p.ammoTier-1]+=20;if(p.med)a.med[0]+=3;
 asave();toast('战备已购买并装备');advPage()
}
function arecipe(s,t){const q=[[0,4,2,0,0,0,0,0],[0,8,5,2,0,0,0,0],[0,12,9,6,1,0,0,0],[0,12,12,10,0,1,2,1]][t-1];return {mat:q.map((n,i)=>s>=7?(i>=6?Math.min(n,1):Math.ceil(n/3)):n),gold:Math.ceil(acost(s,t)*.4)}}
const ahas=(a,r)=>S.money>=r.gold&&r.mat.every((n,i)=>a.mat[i]>=n);
function aloot(a,r,i,n){const got=Math.min(n,Math.max(0,Math.floor((acap(a)-aload(r))/lootCells(i))));r.loot[i]+=got;return got}
const expGain=(a,n)=>Math.round(n*(1+.25*Q.rank(a,5)));
function drop(a,r){
 const d=r.d,boss=r.s===2,luck=Q.rank(a,6);
 const items=boss?[[6,d>=2?d-1:0],[7,d>=2?1:0],[5,d>=1?1:0],[4,1+d],[3,2+d]]:
 [[3,d>=1?1:0],[4,Math.random()<.20+d*.08+luck*.04?1:0],[1,2+d],[2,1+d]];
 r.dropCells[r.wave]=r.enemyCell;const stash=r.containers[18+r.wave]||(r.containers[18+r.wave]=az(amats.length));for(const [i,n] of items)if(n)stash[i]+=n;
 let loot=[];
 if(Math.random()<(boss?.055:.012)*(1+.12*luck)){
  const roll=Math.random(),quality=roll<.005*(d+1)*(1+luck*.5)?4:roll<.045*(d+1)*(1+luck*.45)?3:roll<.22+.1*d+luck*.04?2:1;
  const s=Math.floor(Math.random()*7);
  r.finds[s*4+quality-1]++;loot.push(aname(s,quality))
 }
 const pool=Q.skills.map((_,i)=>i).filter(i=>!a.known[i]&&!a.books[i]&&!r.books[i]);
 if(pool.length&&((boss&&!a.clears.some(Boolean))||Math.random()<(boss?.20:.04)*(1+.16*luck))){
  const id=pool[Math.floor(Math.random()*pool.length)];r.books[id]=1;loot.push(Q.skills[id][0]+'技能书')
 }
 const gain=expGain(a,(d+1)*(boss?85:28)+(d===3?Math.max(0,advLv(a)-30)*3:0));
 r.kills++;r.xp+=gain;r.log='击败 '+foeAt(a,r).name+' · +'+gain+' 经验'+(loot.length?' · '+loot.join('、'):'');
 if(loot.length)toast('发现 '+loot.join('、')+'，撤离时带回')
}
const mineOdds=[1,.60,.36,.0000001],mineLabels=['普通矿','高级矿','金矿','特级矿'];
const mineSiteNames=['矿脉','废弃工具箱','遗迹物资箱'];
function mineOre(a,site=0){
 const r=a.run;if(!r||!Number.isInteger(site)||site<0||site>=mineSlots)return;const m=mineMap(r),n=m.sites[site];if(r.containers[site])return mineContainerPage(site);if(!n||!r.hits[site])return;
 if(['rock','ore','vein'].includes(n.kind)&&!a.eq[6])return toast('需要矿镐');r.hits[site]=Math.max(0,r.hits[site]-(['rock','ore','vein'].includes(n.kind)?Math.max(1,a.eq[6]):1));if(r.hits[site]){r.log=mineSiteLabel(r,site)+' · 还需 '+r.hits[site]+' 点开采';asave();awRefresh(true);return}
 const rand=mineRng((r.mineSeed^Math.imul(site+1,2654435761))>>>0),stock=az(amats.length),d=r.d;let xp=2*(d+1);
 if(n.kind==='vein'){if(rand()<mineOdds[d])stock[8+d]++;stock[rollCollectible(d,0,rand)]++;xp=10*(d+1)}
 else if(n.kind==='ore'){stock[d>1?3:1+d]++;if(rand()<.32)stock[rollCollectible(d,0,rand)]++;xp=4*(d+1)}
 else if(n.kind==='rock'){if(rand()<.45)stock[0]++;if(rand()<.08)stock[rollCollectible(d,0,rand)]++}
 else{let count=n.kind==='relic'?2+Math.floor(rand()*3):1+Math.floor(rand()*2);if(m.type==='treasure'&&n.kind==='relic')count+=2;for(let j=0;j<count;j++)stock[rollCollectible(d,n.kind==='relic'?2:1,rand)]++;xp=4*(d+1)}
 r.containers[site]=stock;r.xp+=expGain(a,xp);if(site===m.hidden&&!['infested','boss'].includes(m.type)){r.ladder=true;toast('发现隐藏下层楼梯！')}r.log=mineSiteLabel(r,site)+' · '+(stock.some(Boolean)?'发现物品，点击拾取':'没有发现物品')+(r.ladder?' · 下层通道已发现':'');asave();awRefresh(true);if(stock.some(Boolean))mineContainerPage(site)
}
function mineAfterKill(a,r){const m=mineMap(r);if(r.wave+1<m.waves){r.wave++;r.enemyCell=m.enemy[r.wave];r.them=Q.state(foeAt(a,r).b);r.enemy=r.them.hp;if(aw){const q=minePoint(r.enemyCell);aw.ex=q.x;aw.ey=q.y;aw.enemyGoal=null;aw.enemyWait=.7;aw.delay=1.8}r.log='另一处守卫出现，继续探索';return}if(['infested','boss'].includes(m.type)){r.ladder=true;r.log+=' · 守卫已清除，通道开启'}}
function nextRoom(a){const r=a.run;if(!r||r.floor>=mineFloors||!mineLadderReady(r)||!repairReady())return toast('需要先找到下层入口');const next=r.floor+1;mineInit(r,{floor:next});r.them=Q.state(foeAt(a,r).b);r.enemy=r.them.hp;r.mined=false;r.searched=0;r.me.drain=0;r.me.stun=0;r.log='进入 '+next+' 层 · '+mineMap(r).type;asave();abattle()}
function aextract(abandon=false){
 const a=advState(),r=a.run;if(!r)return;if(!abandon&&aw?.mode==='mine'&&!mineAtExit(r))return toast('请到入口或已开启的通关出口撤离');
 const before=advLv(a),power=fightScore(a),gained=[];
 a.run=null;
 if(abandon){asave();advPage();return toast('已撤退，本次未结算的收获遗失')}
 r.loot.forEach((n,i)=>a.mat[i]=Math.min(99999,a.mat[i]+n));
 a.mineBest[r.d]=Math.max(a.mineBest[r.d],r.floor);if(r.floor===mineFloors&&!r.enemy&&r.ladder)a.clears[r.d]++;
 a.kills+=r.kills;a.xp=Math.min(xpAt(100),a.xp+r.xp);
 r.finds.forEach((n,j)=>{if(n){agrant(a,Math.floor(j/4),j%4+1,n);gained.push(aname(Math.floor(j/4),j%4+1)+' ×'+n)}});
 r.books.forEach((n,i)=>{if(n){a.books[i]=1;gained.push('《'+Q.skills[i][0]+'》技能书')}});
 const up=advLv(a)>before,delta=fightScore(a)-power;
 const next=Q.points(a)>Q.points({xp:xpAt(before)}),plan=minePlan(a,r.d);
 asave();
 if(r.loop&&a.auto&&r.s===2&&!next&&!plan.reason&&!plan.buy&&r.containers===undefined){
  toast('已结算 +'+r.xp+' 经验 · '+(gained.join('、')||'继续探索'));
  mineEnter(r.d);if(a.run)a.run.loop=true;return
 }
 advPage();const talent=a.traits.length<Q.points(a);
 qPanel('安全撤离',qHero(6,adepth[r.d][0]+(r.floor===mineFloors&&!r.enemy&&r.ladder?' · 通关':' · '+r.floor+'层归来'),'经验 +'+r.xp+'　战力 +'+delta+'　'+(up?'升级至 ':'')+'Lv.'+advLv(a))+
  qNote('本次撤离可回收估值 '+coins(lootWorth(r.loot))+' 金币 · 已安全入库，出售后才到账')+'<div class="qLoot">'+gained.map(s=>'<span>'+s+'</span>').join('')+'</div>'+mineLootCards(r.loot,false)+
  (r.loop&&plan.reason?qNote('连刷已停止 · '+plan.reason):'')+
  (talent?btn('advTalent','选择天赋 · 剩余 '+(Q.points(a)-a.traits.length)+' 点','good'):'')+
  (a.books.some(Boolean)?btn('advBuild','学习技能书'):'')+strip(btn('advEnter:'+r.d,'再来一次 · '+plan.fee+' 金','good',!!plan.reason),btn('adv','回营地'),btn('advLootMarket','战利品回收')))
}
function opponent(lv){
 const idx=lv%3,t=lv>=30?4:lv>=20?3:lv>=10?2:1;
 const o={xp:Math.min(xpAt(100),xpAt(lv)+55),gear:freshGear(),kills:0,traits:[],slots:[[5,8,-1,-1],[0,1,-1,-1],[3,7,2,-1]][idx],name:['逐风客','铜灯守卫','雾林隐士'][idx]};
 for(let j=0;j<5;j++)o.gear[j][t-1]=1;
 o.gear[5][0]=1;o.traits=Array(Q.points(o)).fill([0,3,4][idx]);
 o.b=Q.stats(o);o.b.hp=Math.round(o.b.hp*.9);o.b.attack=Math.round(o.b.attack*.85);
 return o
}
function startDuel(l){
 const a=advState();if(a.run||a.arena||l<1||l>100||Math.abs(l-advLv(a))>3||!repairReady())return;
 a.arena=newDuel(a,l);a.arena.ver=4;a.arena.teamId=Date.now();a.arena.team=Q.teamCreate(a,opponent(l),arenaPets(a),[Math.min(7,Math.floor(l/12))],['我方角色',opponent(l).name]);asave();if(aw)awExit();arenaTeamPage(a.arena.team,0,false)
}
function applyPrize(a,prize,win){
 if(!prize)return '没有可转移的战利品';
 if(prize.xp){
  const xp=win?Math.min(prize.xp,xpAt(100)-a.xp):Math.min(prize.xp,Q.xpRisk(a.xp));a.xp+=win?xp:-xp;
  return (win?'获得 ':'失去 ')+xp+' 经验'
 }
 const {s,t}=prize;
 if(!Number.isInteger(s)||!Number.isInteger(t)||s<0||s>6||t<1||t>4||acost(s,t)>Q.maxValue||(!win&&!aown(a,s,t)))return '无战损';
 agrant(a,s,t,win?1:-1);return (win?'获得 ':'失去 ')+aname(s,t)+' ×1 · 价值 '+acost(s,t)+' 金'
}
function endDuel(win){
 const a=advState(),r=a.arena;if(!r||!r.enemy&&!win)return;
 battleRepair(a);
 if(win){r.enemy=r.them.hp=0;asave();awOpen('camp');return aarpage()}
 a.losses++;a.arena=null;
 const xp=Q.xpRisk(a.xp),item=Q.lootOptions(a)[0],loss=applyPrize(a,item|| (xp?{xp}:null),false);
 asave();awOpen('camp');qPanel('战斗结束',qHero(3,'本地对决 · 败北',loss)+strip(btn('advArena','回战斗区'),btn('adv','返回营地','good')))
}
function claimDuel(i){
 const a=advState(),r=a.arena;if(!r||r.enemy)return;
 const o=opponent(r.lv),xp=Math.min(Q.xpRisk(o.xp),xpAt(100)-a.xp),prize=i===-1&&xp?{xp}:Q.lootOptions(o)[i];
 if(!prize&&i!==-2)return;
 a.arena=null;a.wins++;const msg=applyPrize(a,prize,true);asave();awOpen('camp');toast(msg)
}
function turn(kind,idx=-1){
 const a=advState(),r=a.run||a.arena;if(!r?.enemy)return;if(econ().debt&&!repairReady()){a.auto=false;asave();awRefresh(true);return}
 const p={...a,b:stats(a)},o=foeAt(a,r),u=r.me,v=r.them;
 if(u.stun)kind='basic';
 if(kind==='med'){
  if(!a.run||!u.mp||!a.med[idx]||!canTier(a,idx+1)||u.hp>=p.b.hp)return;
  a.med[idx]--;u.hp=Math.min(p.b.hp,u.hp+aheals[idx])
 }
 if(kind==='shot'){
  const t=a.ammo.findLastIndex((q,i)=>q&&a.gear[0][i]);
  if(!a.run||t<0)return;a.ammo[t]--;p.b.attack+=3*(t+1)
 }
 const e=kind==='med'?{name:'药品',hit:0,kind:'heal'}:Q.act(p,u,o,v,kind==='skill'?idx:-1);
 if(!e)return toast('蓝量不足或技能冷却中');
 if(kind==='shot')e.name='远程'+e.name;
 let reply=null;
 if(v.hp&&u.hp)reply=Q.act(o,v,p,u,Q.pick(o,v,u));
 r.round++;r.enemy=v.hp;r.log=e.name+' −'+e.hit+(reply?'　'+o.name+' '+reply.name+' −'+reply.hit:'');
 if(aw)combatFX(e,reply);
 if(a.arena&&(!u.hp||!v.hp||r.round>=80)){
  const diff=u.hp/p.b.hp-v.hp/o.b.hp;
  if(diff===0){battleRepair(a);a.arena=null;asave();awOpen('camp');return toast('平局，双方没有损失')}
  return endDuel(diff>0)
 }
 if(!u.hp){battleRepair(a);a.run=null;asave();advPage();return toast('本次探索失败 · 未结算收获遗失，已有装备保留')}
 if(!r.enemy){battleRepair(a);drop(a,r);mineAfterKill(a,r)}
 if(!r.enemy&&aw)aw.delay=1.3;
 asave();awRefresh(true)
}
function autoStep(a,r,dt){
 if(!a.auto||!r||aw.confirm||awGoal||!$('#veil').hidden||document.hidden)return;
 aw.delay=(aw.delay??.9)-dt*a.tempo;if(aw.delay>0)return;
 if(r.enemy){
  if(a.run&&(adist(aw,{x:aw.ex,y:aw.ey})>115||!mineLine(r,aw,{x:aw.ex,y:aw.ey})))return;
  const i=Q.pick({...a,b:stats(a)},r.me,r.them);
  aw.delay=.85/(1+.12*Q.rank(a,0)*r.me.haste);
  awAction(i<0?'advHit:1':'advSkill:'+i)
 }else if(a.run){
  // Auto combat never automatically takes loot or leaves the current floor.
  aw.delay=1.25;
 }
}
function advPage(){const a=advState();if(a.arena?.ver===4&&a.arena.enemy){if(a.arena.team.winner!==null)return arLocalFinish(a.arena.team);return arenaTeamPage(a.arena.team,0,false)}awOpen(a.run?'mine':a.arena?.enemy?'arena':'camp')}
function abattle(){advPage()}
function amountPage(){
 const a=advState(),on=a.mount&&a.mountUntil>S.day;custom('坐骑驿站',atabs('advMount')+'<div class="advFurnace">♞ '+(a.mount?amounts[a.mount-1][0]:'尚未拥有坐骑')+' · '+(on?'剩余 '+(a.mountUntil-S.day)+'天':'休眠 / 待唤醒')+'</div>'+strip(btn('advPill','灵丹 · 40金币 / 7天','good',!a.mount||S.money<40),btn('advRide',a.riding&&on?'下坐骑':'骑乘','good',!on))+amounts.map(([n,p,s],i)=>row('gold',n,'移速 '+Math.round(s*100)+'% · '+p+'金币'+(i===2?' · 星陨晶×2 + 核心×1':''),btn('advMountBuy:'+(i+1),a.mount===i+1?'已拥有':'购买','good',a.mount===i+1||S.money<p||(i===2&&(a.mat[6]<2||a.mat[7]<1))))).join('')+hint('灵丹可延长有效期，每颗7个游戏日。到期自动休眠，步行速度恢复，不自动扣款。'))
}
function advCommand(cmd){
 const [op,x,y]=cmd.split(':'),i=Number(x||0),t=Number(y||0);if(!op.startsWith('adv'))return false;const a=advState();if(!Number.isInteger(i)||!Number.isInteger(t))return true;
 if(buildCommand(op,i,t,x))return true;
 if((a.run||a.arena)&&['advSupply','advCraft','advBuy','advEnter','advDuel'].includes(op)){toast('请先结束当前战斗');return true}
 switch(op){
 case 'adv':advPage();break;case 'advShop':ashop(i);break;case 'advGear':agear();break;case 'advForge':aforge(i);break;case 'advArena':aarpage(x===undefined?undefined:i);break;case 'advPet':petBattlePage();break;case 'advMount':amountPage();break;
 case 'advBuy':if(i>=0&&i<=8&&t>=1&&t<=3){if(!warehouseRoom(i))toast('仓库空间不足');else if(spend(marketPrice(i,t),5)){agrant(a,i,t);marketBuy(i,t);asave();toast('购买成功')}}ashop(i);break;
 case 'advCraft':if(i>=0&&i<=8&&t>=1&&t<=4){const r=arecipe(i,t);if(warehouseRoom(i)&&ahas(a,r)&&spend(r.gold,15)){r.mat.forEach((n,j)=>a.mat[j]-=n);agrant(a,i,t);asave();toast('制造成功')}else toast('金币或材料不足')}aforge(i);break;
 case 'advSell':if(i>=0&&i<aval.length&&aval[i]>0&&a.mat[i]&&spend(0,0)){const qty=Math.min(a.mat[i],Math.max(1,t||a.mat[i])),n=qty*aval[i];if(S.money+n>1000000000){toast('金币余额达到上限');break}a.mat[i]-=qty;set('money',S.money+n);set('earnings',Math.min(1000000000,S.earnings+n));asave();toast('出售 '+amats[i]+' ×'+qty+' · +'+n+' 金币')}agear();break;
 case 'advEnter':mineEnter(i,t);break;
 case 'advSupply':mineSupply();break;
 case 'advTestReady':if(testMode&&!a.run&&!a.arena){set('energy',C.maximum());set('minute',480);asave();toast('测试体力与时间已恢复');advPage()}break;

 case 'advHit':turn(i===0?'shot':'basic');break;
 case 'advSkill':if(i>=0&&i<4)turn('skill',i);break;
 case 'advHeal':if(i>=0&&i<4)turn('med',i);break;
 case 'advMine':mineOre(a,i);break;
 case 'advNext':nextRoom(a);break;
 case 'advExtract':aextract();break;
 case 'advRetreat':aextract(true);break;
 case 'advDuel':startDuel(i);break;
 case 'advDuelQuit':if(a.arena?.enemy)endDuel(false);break;
 case 'advClaim':claimDuel(i);break;
 case 'advAuto':if(a.run||a.arena){a.auto=!a.auto;awGoal=null;aw.delay=.25;asave();awRefresh(true)}break;
 case 'advLoop':if(a.run){a.run.loop=!a.run.loop;if(a.run.loop)a.auto=true;asave();awRefresh(true)}break;
 case 'advTempo':a.tempo=a.tempo===1?2:1;asave();awRefresh(true);break;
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
