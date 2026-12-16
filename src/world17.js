// v17 deterministic world, persistent resource nodes, bounded experience. No gold creation.
const w17Regions=[
 ['青岚森林','松林与野果','#7eaf54','#548c42','#b5ce73',0,1],
 ['樱花谷','春花与果树','#8ab75e','#61984e','#cbd798',1,1],
 ['风车草原','草场与纤维','#a2bd63','#789d49','#d4d995',0,0],
 ['月牙河畔','河岸草木与卵石','#83b965','#569a59','#c5d8a1',2,1],
 ['白帆海岸','贝壳与漂流木','#d8bd84','#b69b60','#f1d9a2',3,1],
 ['云杉山麓','松木与山岩','#91a76a','#697c50','#c2c8a2',4,2],
 ['赤岩峡谷','铜石与耐旱植物','#c39b72','#a67b58','#e6bc8d',5,2],
 ['琥珀沙漠','沙石、仙人掌','#dfbc77','#bfa064','#f7dea0',6,2],
 ['雾隐湿地','药草与水岸','#779b68','#537e59','#b1c38b',2,2],
 ['霜雪山谷','冰晶与雪松','#d0e1df','#a4c2c6','#edf4ee',7,3],
 ['星落遗迹','古石与灵木','#9ca08a','#707e72','#c5c7a7',8,3],
 ['翡翠秘境','稀有灵木与草药','#69a98a','#447d65','#b0d5a0',9,3]
];
w17Regions.push(
 ['松风林场','硬木、树脂与工坊','#82a45b','#547b43','#c1ca82',4,2],
 ['蜂蜜花原','花草与野果','#a9c36b','#77974d','#e9d18a',1,1],
 ['银湾渔港','贝壳与海岸草木','#d4bb8a','#a3a264','#f1e0ae',3,1],
 ['碧水瀑谷','河岸岩石与草药','#76ad74','#487b60','#b7d9a3',2,2],
 ['红枫山道','硬木与山岩','#b9ad60','#927e43','#e5bd73',1,2],
 ['琉璃晶洞口','冰晶与铜岩','#91abb1','#5c8190','#cbded5',7,3],
 ['金砂绿洲','沙地草药与铜矿','#d8bf78','#a99b5c','#e6d697',6,2],
 ['古桥废墟','古石、铜岩与遗迹','#a5a48a','#777d67','#d3c7a2',8,3],
 ['月光蘑菇林','灵木与药草','#83a18a','#527a69','#c5c5a0',9,3],
 ['冰湖松林','雪松与冰晶','#d0dbd4','#96b5b8','#f0f2e4',7,3],
 ['龙息高地','灵木与赤岩','#b48c76','#896a57','#dec3a0',5,3],
 ['晴川远望台','山海尽头的珍稀资源','#83b797','#517c65','#d0dc9c',9,3]
);
const w17Mat=['木材','硬木','石块','纤维','野果','树脂','贝壳','铜矿','冰晶','灵木','药草','古石'];
const w17Types=[
 ['普通树',1,4,0,5,3,1],['硬木树',1,7,1,4,5,2],['石块',2,4,2,4,3,1],['杂草',3,2,3,3,2,1],['野果',0,1,4,2,2,1],['树桩',1,5,1,3,4,2],['贝壳',0,1,6,2,2,1],['铜岩',2,6,7,3,4,2],['冰晶矿',2,8,8,3,5,3],['灵木',1,9,9,3,6,3],['药草',0,1,10,2,3,1],['古石',2,8,11,3,5,3]
];
const w17Pool=[[0,0,0,2,3,4,5,10],[0,0,4,4,3,2,1,10],[3,3,3,0,2,4,10],[0,2,2,3,4,6,10],[6,6,2,3,0,4,10],[1,0,2,2,5,7,10],[2,7,7,3,1,4,5],[2,7,3,3,6,10],[0,1,3,3,4,10,10],[1,0,8,8,2,10],[11,11,9,2,7,3,10],[9,9,1,0,10,4,8]];
w17Pool.push([1,0,0,5,2,3,10],[3,4,4,0,10,2],[6,6,2,0,3,10],[2,2,0,10,10,4],[1,1,0,2,7,5],[8,8,7,2,1,10],[7,3,10,2,6,4],[11,11,7,2,3,1],[9,9,10,1,4,3],[8,8,1,2,10,0],[9,11,7,1,2,10],[9,8,11,1,10,4]);
const W17W=1728,W17H=1152,W17N=80;
const w17Int=(n,max)=>Number.isFinite(n)?Math.min(max,Math.max(0,Math.floor(n))):0;
function w17Hash(n){n=Math.imul(n^(n>>>16),0x45d9f3b);n=Math.imul(n^(n>>>16),0x45d9f3b);return (n^(n>>>16))>>>0}
function w17Nodes(region){const a=[];for(let i=0;i<W17N;i++){const col=i%10,row=Math.floor(i/10),h=w17Hash(region*10000+i+17),pool=w17Pool[region];a.push({id:region+':'+i,x:100+col*164+h%65,y:100+row*132+(h>>>9)%58,type:pool[(h>>>18)%pool.length]})}return a}
function w17Normalize(v,day){const out={materials:Array.from({length:12},(_,i)=>w17Int(v?.materials?.[i],99999)),tools:Array.from({length:3},(_,i)=>Math.max(1,w17Int(v?.tools?.[i],5))),records:{},cap:Math.max(1,w17Int(v?.cap,5)),snacks:w17Int(v?.snacks,99),bandages:w17Int(v?.bandages,99),day:Number.isInteger(v?.day)?Math.max(day,v.day):day,hits:0,xp:0,counts:{wood:w17Int(v?.counts?.wood,1000000),stone:w17Int(v?.counts?.stone,1000000),grass:w17Int(v?.counts?.grass,1000000),gather:w17Int(v?.counts?.gather,1000000),craft:w17Int(v?.counts?.craft,1000000),explore:w17Int(v?.counts?.explore,w17Regions.length),build:w17Int(v?.counts?.build,1000000),event:w17Int(v?.counts?.event,1000000)},seen:Array.from({length:w17Regions.length},(_,i)=>v?.seen?.[i]?1:0),buildings:{},eventDay:Number.isInteger(v?.eventDay)?Math.max(day,v.eventDay):day,events:[],eventBase:{}};
 if(v?.day>=day){out.hits=w17Int(v.hits,45);out.xp=w17Int(v.xp,600)}
 for(const [id,r] of Object.entries(v?.records&&typeof v.records==='object'?v.records:{})){if(!/^\d{1,2}:\d{1,2}$/.test(id)||!r||typeof r!=='object')continue;const [z,i]=id.split(':').map(Number);if(z>=w17Regions.length||i>=W17N)continue;const t=w17Types[w17Nodes(z)[i].type];out.records[id]={hp:w17Int(r.hp,t[2]),drop:w17Int(r.drop,t[4]),until:w17Int(r.until,1000000000)};if(out.records[id].hp)out.records[id].drop=0}
 for(const [id,vv] of Object.entries(v?.buildings||{})){if(!/^\d{1,2}:[0-2]$/.test(id)||Number(id.split(':')[0])>=w17Regions.length)continue;out.buildings[id]={last:w17Int(vv?.last,1000000000)}}
 if(v?.eventDay>=day){out.events=Array.from(new Set((Array.isArray(v.events)?v.events:[]).filter(i=>Number.isInteger(i)&&i>=0&&i<w17Regions.length))).slice(0,3);for(const k of ['wood','stone','grass','gather'])out.eventBase[k]=w17Int(v.eventBase?.[k],1000000)}
 else for(const k of ['wood','stone','grass','gather'])out.eventBase[k]=out.counts[k];
 out.counts.explore=out.seen.reduce((n,x)=>n+x,0);
 return out
}
function w17StateOf(s,n,day){const t=w17Types[n.type],r=s.records[n.id];return !r||(!r.hp&&!r.drop&&day>=r.until)?{hp:t[2],drop:0,until:0}:r}
function w17Capacity(s){return 240*s.cap}
function w17Used(s){return s.materials.reduce((n,x)=>n+x,0)}
function w17Plan(s,n,day,tool){const t=w17Types[n.type],r=w17StateOf(s,n,day);
 if(s.hits>=45)return {error:'今日采集次数已达上限'};
 if(r.drop)return {pickup:true,amount:r.drop,mat:t[3],cost:0};
 if(!r.hp)return {error:'资源正在再生'};
 const k=t[1];if(tool!==-1&&tool!==k)return {error:'请切换对应工具'};
 const tier=k?s.tools[k-1]:1;if(tier<t[6])return {error:'需要 '+t[6]+' 级工具'};
 return {damage:Math.min(r.hp,tier),cost:k?Math.max(1,4-tier):1}
}
function w17Apply(s,n,day,plan){const t=w17Types[n.type],r=w17StateOf(s,n,day);
 if(plan.pickup){if(s.hits>=45)return {error:'今日采集次数已达上限'};if(w17Used(s)+plan.amount>w17Capacity(s))return {error:'材料仓库已满'};s.materials[plan.mat]+=plan.amount;if(n.type===0&&w17Hash(day+n.x)%3===0&&w17Used(s)<w17Capacity(s))s.materials[5]++;s.records[n.id]={hp:0,drop:0,until:Math.min(1000000000,day+t[5])};s.hits++;const key=t[1]===1?'wood':t[1]===2?'stone':t[1]===3?'grass':'gather';s.counts[key]++;const xp=Math.min(600-s.xp,t[1]?18+t[6]*8:12);s.xp+=xp;return {xp,amount:plan.amount,mat:plan.mat}}
 const hp=Math.max(0,r.hp-plan.damage);s.records[n.id]={hp,drop:hp?0:t[4],until:0};return {hp,drop:hp?0:t[4]}
}
const w18ToolNeeds=l=>[[[0,12],[2,12]],[[1,12],[7,12],[2,20]],[[8,9],[11,12],[1,20]],[[9,12],[8,15],[11,20]]][l-1]||[];
const w18Builds=[['休息长椅',[[0,16],[2,8]],'每日恢复15体力'],['野果苗圃',[[0,12],[4,8],[3,8]],'每3游戏日采收4野果'],['补给小屋',[[1,12],[2,25],[5,3]],'每日领取1份便当']];
function w18Build(s,z,i,day){const r=w18Builds[i],id=z+':'+i;if(!r||!w17Regions[z]||s.buildings[id])return {error:'不可建造'};if(!r[1].every(([k,n])=>s.materials[k]>=n))return {error:'材料不足'};for(const [k,n] of r[1])s.materials[k]-=n;s.buildings[id]={last:day};s.counts.build++;return {ok:true}}
function w18Use(s,z,i,day){const v=s.buildings[z+':'+i];if(!v)return {error:'尚未建造'};if(day-v.last<(i===1?3:1))return {error:'尚未恢复'};if(i===1&&w17Used(s)+4>w17Capacity(s))return {error:'材料仓库已满'};if(i===2&&s.snacks>=99)return {error:'便当已满'};v.last=day;if(i===1)s.materials[4]+=4;if(i===2)s.snacks++;return {ok:true}}
function w18Event(s,z){const key=['wood','stone','grass','gather'][w17Hash(s.eventDay+z*31)%4],goal=3;return {key,goal,progress:Math.max(0,s.counts[key]-(s.eventBase[key]??s.counts[key])),done:s.events.includes(z)}}
function w18EventClaim(s,z){const e=w18Event(s,z);if(e.done||s.events.length>=3||e.progress<e.goal)return {error:'委托未完成或今日已结算3次'};const xp=Math.min(600-s.xp,80);s.events.push(z);s.eventBase[e.key]=s.counts[e.key];s.counts.event++;s.xp+=xp;return {xp}}
const w17Recipes=[
 ['木材箱扩容','容量增加240格',[[0,25],[2,15]],'cap',5],
 ['野果便当','恢复20点体力',[[4,4],[3,2]],'snacks',99],
 ['草药绷带','恢复15点生活健康',[[10,3],[3,4]],'bandages',99]
];
function w17Craft(s,id){if(id<3){const level=s.tools[id];if(level>=5)return {error:'工具已满级'};const needs=w18ToolNeeds(level);if(!needs.every(([i,n])=>s.materials[i]>=n))return {error:'材料不足'};for(const [i,n] of needs)s.materials[i]-=n;s.tools[id]++;s.counts.craft++;return {ok:true}}
 const q=w17Recipes[id-3];if(!q||s[q[3]]>=q[4])return {error:'已达到容量上限'};if(!q[2].every(([i,n])=>s.materials[i]>=n))return {error:'材料不足'};for(const [i,n] of q[2])s.materials[i]-=n;s[q[3]]++;s.counts.craft++;return {ok:true}}

// Dedicated top-down exploration overlay: original character atlas, shared pet sprites, independent camera.
const w17Checked=new WeakSet();
function w17SaveState(){const l=life(),d=dayReal();if(!l.world17||!w17Checked.has(l.world17)||l.world17.day<d){l.world17=w17Normalize(l.world17,d);w17Checked.add(l.world17)}return l.world17}
const w17Root=document.createElement('section');w17Root.id='world17';w17Root.hidden=true;
w17Root.innerHTML='<header class="w17Head"><div><b id="w17Title">晴川全境</b><small id="w17Info"></small></div><button data-w17="zoom">视野</button><button data-w17="map">24区地图</button><button data-w17="camp">营地</button><button data-w17="friends">好友</button><button data-w17="exit">回镇</button></header><div class="w17Stage"><canvas id="w17Canvas" aria-label="点击地面移动，点击资源采集"></canvas><div id="w17Tip"></div><div id="w17Mini"></div><canvas id="w17Radar" width="100" height="67" aria-label="当前位置小地图"></canvas></div><footer class="w17Foot"><div id="w17Tools"></div><div id="w17Status"></div></footer><div id="w17Sheet" hidden><div id="w17SheetInner"><header><b id="w17SheetTitle"></b><button data-w17="close">×</button></header><div id="w17SheetBody"></div></div></div>';
document.body.append(w17Root);
const w17El=id=>w17Root.querySelector('#'+id),w17Canvas=w17El('w17Canvas'),w17Ctx=w17Canvas.getContext('2d');
let w17=null,w17RAF=0,w17Last=0,w17Terrain=null,w17Scale=1,w17Cam={x:0,y:0,w:400,h:600},w17FX=[],w17Press=null;
const w17ToolNames=['手','斧头','石镐','镰刀'];
function w17Rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))}
function w17Atlas(c,key,x,y,scale=1){const v=atlas[key];if(v&&art.naturalWidth)c.drawImage(art,...v,Math.round(x-v[2]*scale/2),Math.round(y-v[3]*scale),Math.round(v[2]*scale),Math.round(v[3]*scale))}
function w17Shadow(c,x,y,w,h){c.fillStyle='#31492d55';c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill()}
const w17TreeCache=new Map();
function w17Tree(kind,variant){
 const key=kind+':'+variant;if(w17TreeCache.has(key))return w17TreeCache.get(key);
 const c=document.createElement('canvas');c.width=100;c.height=116;const p=c.getContext('2d'),r=(x,y,w,h,col)=>w17Rect(p,x,y,w,h,col);
 const palette=kind===9?['#2f6555','#3e8d72','#6ab893','#a9d6a1']:variant===1?['#a34f67','#cd7890','#eba1ae','#ffd0cf']:variant===7?['#3d6661','#6b9485','#b1d0c7','#edf2e5']:['#285b38','#3d8140','#6fa64d','#a7c865'];
 r(45,69,11,42,'#795034');r(48,69,4,39,'#ac7444');r(42,106,17,5,'#745037');r(37,110,9,3,'#745037');r(54,109,9,3,'#745037');
 // Layered, stepped foliage clusters; lit crown, shaded underside, visible silhouette.
 const clusters=[[50,21,23,19],[31,33,22,22],[68,34,24,22],[22,51,19,19],[77,52,18,18],[45,48,29,27],[58,63,25,20],[32,65,20,16]];
 for(const [x,y,rx,ry] of clusters){for(let yy=-ry;yy<=ry;yy+=3){const w=Math.floor(rx*Math.sqrt(Math.max(0,1-yy*yy/(ry*ry)))/3)*3;r(x-w,y+yy,w*2,3,palette[0])}}
 for(const [x,y,rx,ry] of clusters){for(let yy=-ry+3;yy<=ry-6;yy+=3){const w=Math.floor((rx-3)*Math.sqrt(Math.max(0,1-yy*yy/(ry*ry)))/3)*3;r(x-w-2,y+yy-2,w*2,3,palette[1]);if(yy<-2)r(x-w-2,y+yy-2,Math.max(3,w+3),3,palette[2])}}
 for(let i=0;i<105;i++){const n=w17Hash(i*89+variant*45+kind*7),x=10+n%80,y=6+(n>>>8)%70;if(p.getImageData(x,y,1,1).data[3]&&y<66){r(x,y,3+n%4,3,palette[(n>>>17)%3+1]);if(i%7===0)r(x,y-2,3,2,palette[3])}}
 w17TreeCache.set(key,c);return c
}
function w17Ground(region){
 const p=w17Regions[region],c=document.createElement('canvas');c.width=W17W;c.height=W17H;const a=c.getContext('2d');a.imageSmoothingEnabled=false;w17Rect(a,0,0,W17W,W17H,p[2]);
 for(let i=0;i<9000;i++){const n=w17Hash(i*271+region*3571),x=n%W17W,y=(n>>>12)%W17H;w17Rect(a,x,y,2+n%6,1+(n>>>22)%3,i%3?p[3]+'40':p[4]+'70')}
 // Connected paths form a walkable landscape rather than mirrored town edges.
 for(let x=0;x<W17W;x+=8){const y=568+Math.round(Math.sin(x/215+region)*38);w17Rect(a,x,y-23,8,55,region===9?'#c0c4b6':'#d8bc83');w17Rect(a,x,y-20,8,47,region===9?'#dbe0d0':'#e8ce99');if(x%24===0){w17Rect(a,x+2,y+(x%31)-13,5,2,'#c6aa76');w17Rect(a,x+1,y-25,6,3,p[3]);w17Rect(a,x+3,y+26,4,3,p[4])}}
 for(let y=0;y<W17H;y+=8){const x=865+Math.round(Math.sin(y/190)*23);w17Rect(a,x-19,y,43,8,region===9?'#dbe0d0':'#e8ce99')}
 if([3,4,8].includes(region)){for(let y=0;y<W17H;y+=5){const x=W17W-54+Math.sin(y/140)*22;w17Rect(a,x-12,y,90,5,'#e5ce94');w17Rect(a,x,y,78,5,'#438f9c');if(y%15===0)w17Rect(a,x+10,y,20,2,'#78c3c3')}}
 for(let i=0;i<260;i++){const n=w17Hash(i*313+region*89),x=35+n%(W17W-90),y=35+(n>>>11)%(W17H-70);if(Math.abs(y-568)<72||Math.abs(x-865)<65)continue;w17Rect(a,x,y,2,5,p[3]);w17Rect(a,x-2,y-1,6,3,i%4===0?'#f6d888':i%4===1?'#e7a4b3':p[4]);}
 // Region-specific landscape clusters and visual landmarks, drawn on the cached terrain.
 const style=p[5],patch=(x,y,rx,ry,col)=>{for(let yy=-ry;yy<=ry;yy+=4){const ww=Math.round(rx*Math.sqrt(Math.max(0,1-yy*yy/(ry*ry))));w17Rect(a,x-ww,y+yy,ww*2,4,col)}};
 for(let i=0;i<14;i++){const k=w17Hash(region*1709+i*311),x=65+k%(W17W-150),y=65+(k>>>10)%(W17H-150);if(Math.abs(x-865)<105||Math.abs(y-568)<100)continue;
 if(style===6){patch(x,y,38,15,'#c5a566');for(let j=0;j<4;j++)w17Rect(a,x-19+j*10,y-5+j%2*4,17,2,'#f3d49a')}
 else if(style===7){patch(x,y,42,28,'#b9d1d0');for(let j=0;j<5;j++)w17Rect(a,x-20+j*9,y-8+j%3*4,15,2,'#f5faf3')}
 else if(style===5||style===8||style===4){patch(x,y,34,18,p[3]);for(let j=0;j<3;j++){const xx=x-24+j*18;w17Rect(a,xx,y-16+j%2*5,13,13,'#706a56');w17Rect(a,xx+2,y-17+j%2*5,10,4,'#c6b48d')}}
 else{patch(x,y,35,20,p[3]+'65');for(let j=0;j<9;j++){const xx=x-26+(j*11)%52,yy=y-12+(j*7)%24;w17Rect(a,xx,yy,3,4,'#37734d');w17Rect(a,xx-2,yy-2,6,3,style===1?'#efb5ba':style===9?'#b8e8ac':'#e6d896')}}}
 for(let i=0;i<120;i++){const n=w17Hash(i*733+region*83),x=25+n%(W17W-50),y=25+(n>>>12)%(W17H-50);if(Math.abs(x-865)<70||Math.abs(y-568)<80)continue;for(let j=0;j<4;j++){const xx=x+j*3,yy=y-j%2*3;w17Rect(a,xx,yy,2,5,p[3]);if(i%3===0)w17Rect(a,xx-1,yy-2,3,3,i%2?'#f6e5ad':'#f0aabe')}}
 if(region===2&&art.naturalWidth)w17Atlas(a,'mill',260,465,.82);
 if(region===4&&art.naturalWidth)w17Atlas(a,'sail',W17W-35,430,.7);
 return c
}
function w17NodeDraw(c,n,s){const r=w17StateOf(s,n,S.day),type=n.type,x=n.x,y=n.y;if(r.drop){w17Shadow(c,x,y,11,4);w17Rect(c,x-6,y-9,12,8,'#9e793b');w17Rect(c,x-4,y-11,8,4,'#f2d48c');w17Rect(c,x+8,y-14,2,7,'#fff4bf');return}
 if(!r.hp){if(w17Types[type][1]===1){w17Shadow(c,x,y,10,4);w17Rect(c,x-8,y-9,16,9,'#845634');w17Rect(c,x-6,y-11,12,4,'#d3a36c')}return}
 if([0,1,9].includes(type)){const v=w17Regions[w17.region][5],img=w17Tree(type,v),scale=type===1||type===9?1.05:.85;w17Shadow(c,x,y,26,8);c.drawImage(img,Math.round(x-50*scale),Math.round(y-116*scale),Math.round(100*scale),Math.round(116*scale))}
 else if(type===5){w17Shadow(c,x,y,13,5);w17Rect(c,x-12,y-16,24,16,'#805231');w17Rect(c,x-9,y-19,18,7,'#c79b61');w17Rect(c,x-5,y-17,10,3,'#936c43')}
 else if([2,7,8,11].includes(type)){w17Shadow(c,x,y,14,5);w17Atlas(c,'stone',x,y,.72);if(type!==2){const color=type===7?'#da9861':type===8?'#9ce5ec':'#e0c47e';w17Rect(c,x-8,y-18,4,7,color);w17Rect(c,x+3,y-12,6,4,color);w17Rect(c,x-7,y-19,2,2,'#fff0c2')}}
 else{w17Shadow(c,x,y,9,3);if(type===6){w17Rect(c,x-8,y-8,16,7,'#e8c5a2');w17Rect(c,x-5,y-11,10,6,'#fff0d7');w17Rect(c,x-1,y-8,2,6,'#c48f7b')}else{for(let i=0;i<5;i++){w17Rect(c,x-10+i*4,y-12-(i%2)*5,3,12+(i%2)*5,'#377842');w17Rect(c,x-11+i*4,y-10-(i%2)*5,5,3,'#9ec65b')}if(type===4||type===10){w17Rect(c,x-5,y-15,5,5,type===4?'#c85f4e':'#e3c46b');w17Rect(c,x+6,y-9,4,4,'#f5b67c')}}}
 if(r.hp<w17Types[type][2]||w17.target?.id===n.id){w17Rect(c,x-15,y+4,30,4,'#674c33');w17Rect(c,x-14,y+5,28*r.hp/w17Types[type][2],2,'#9ed16f')}
}
function w17Btn(cmd,name,cls='',disabled=false){return '<button data-w17="'+cmd+'" class="'+cls+'" '+(disabled?'disabled':'')+'>'+name+'</button>'}
function w17UpdateHUD(){if(!w17)return;const s=w17SaveState(),a=advState();w17El('w17Title').textContent=w17Regions[w17.region][0];w17El('w17Info').textContent='Lv.'+advLv(a)+' · 第'+S.day+'天 '+clock();w17El('w17Status').textContent='体力 '+S.energy+'/'+C.maximum()+' · 采集 '+s.hits+'/45 · 今日经验 '+s.xp+'/600';const tools=[[-1,'智能','work'],[1,'斧头','work'],[2,'石镐','stone'],[3,'镰刀','farm'],[0,'拾取','bag']];w17El('w17Tools').innerHTML=tools.map(([id,n,img])=>w17Btn('tool:'+id,icon(img,23)+'<span>'+n+(id>0?' '+s.tools[id-1]:'')+'</span>',w17.tool===id?'selected':'')).join('')+w17Btn('bag',icon('bag',23)+'<span>材料</span>')+w17Btn('craft',icon('build',23)+'<span>制作</span>');w17El('w17Mini').textContent='区域 '+(w17.region+1)+'/'+w17Regions.length+' · '+w17Regions[w17.region][1]}
function w17Tip(t){w17El('w17Tip').textContent=t}
function w17Panel(kind){if(!w17)return;w17.goal=null;w17.target=null;const s=w17SaveState(),sheet=w17El('w17Sheet'),body=w17El('w17SheetBody');sheet.hidden=false;w17.panel=kind;w17El('w17SheetTitle').textContent=kind==='map'?'晴川 · 世界地图':kind==='bag'?'采集材料仓库':kind==='camp'?'野外营地与委托':'野外工坊';
 if(kind==='map')body.innerHTML='<p class="w17Hint">进入24大探索区域 · 每个区域80个固定资源点。点击区域直接前往。</p><div class="w17MapGrid">'+w17Regions.map((r,i)=>w17Btn('region:'+i,'<i style="background:'+r[2]+'">'+icon(i===4?'sail':i===9?'stone':i===10?'scroll':'farm',35)+'</i><b>'+r[0]+'</b><small>'+r[1]+' · '+(s.seen[i]?'已探索':'未探索')+'</small>',i===w17.region?'selected':'')).join('')+'</div>';
 else if(kind==='bag')body.innerHTML='<p>材料容量 '+w17Used(s)+' / '+w17Capacity(s)+' · 不可直接兑换金币</p><div class="w17MatGrid">'+w17Mat.map((n,i)=>'<article>'+icon(i===2||i===7||i===8||i===11?'stone':i===4?'bread':i===3||i===10?'seed':'work',31)+'<b>'+n+'</b><small>×'+s.materials[i]+'</small></article>').join('')+'</div>'+w17Btn('use:snacks','野果便当 ×'+s.snacks,'',!s.snacks)+w17Btn('use:bandages','草药绷带 ×'+s.bandages,'',!s.bandages);
 else if(kind==='camp'){const e=w18Event(s,w17.region),names={wood:'伐木',stone:'采石',grass:'割草',gather:'拾取'};body.innerHTML='<p>在当前区域建设补给设施。消耗材料，不生成金币。</p>'+w18Builds.map((r,i)=>{const v=s.buildings[w17.region+':'+i];return '<article class="w17Recipe"><b>'+r[0]+'</b><small>'+r[2]+' · '+(v?'已建造':r[1].map(([k,n])=>w17Mat[k]+n).join(' + '))+'</small>'+w17Btn((v?'facility:':'build:')+i,v?'使用':'建造','good',!!v&&S.day-v.last<(i===1?3:1))+'</article>'}).join('')+'<h3>今日野外委托</h3><p>完成'+names[e.key]+'资源点 '+Math.min(e.goal,e.progress)+'/'+e.goal+' · 每日全区域最多结算3项，计入采集经验上限。</p>'+w17Btn('event',e.done?'已结算':'领取经验','good',e.done||e.progress<e.goal||s.events.length>=3)}
 else body.innerHTML='<p class="w17Hint">使用采集材料制造，不额外收取金币。高级工具可采集更稀有的资源。</p>'+[0,1,2].map(i=>{const l=s.tools[i],need=w18ToolNeeds(l).map(([k,n])=>w17Mat[k]+n).join(' + ');return '<article class="w17Recipe"><b>'+w17ToolNames[i+1]+' Lv.'+l+'</b><small>'+(l===5?'已满级':need)+'</small>'+w17Btn('make:'+i,'升级','good',l===5)+'</article>'}).join('')+w17Recipes.map((r,i)=>'<article class="w17Recipe"><b>'+r[0]+'</b><small>'+r[1]+' · '+r[2].map(([k,n])=>w17Mat[k]+n).join(' + ')+'</small>'+w17Btn('make:'+(i+3),'制作','good',s[r[3]]>=r[4])+'</article>').join('');
}
function w17Enter(region){if(!Number.isInteger(region)||!w17Regions[region])return false;const s=w17SaveState();if(!s.seen[region]){s.seen[region]=1;s.counts.explore=s.seen.reduce((n,v)=>n+v,0);save()}w17={region,x:864,y:568,tool:-1,zoom:0,goal:null,target:null,back:false,moving:false,panel:'',nextHit:0,nodes:w17Nodes(region),keys:new Set()};w17Terrain=w17Ground(region);w17FX=[];w17El('w17Sheet').hidden=true;
 const candidate=w17.nodes.filter(n=>{const r=w17StateOf(s,n,S.day),t=w17Types[n.type];return (r.hp||r.drop)&&(!t[1]||s.tools[t[1]-1]>=t[6])}).sort((a,b)=>(a.type===0?0:1000)+Math.hypot(a.x-864,a.y-568)-(b.type===0?0:1000)-Math.hypot(b.x-864,b.y-568))[0];
 if(candidate){w17.x=clamp(candidate.x+45,30,W17W-85);w17.y=clamp(candidate.y+22,45,W17H-30)}
 w17UpdateHUD();w17Tip(candidate?'点击附近的'+w17Types[candidate.type][0]+'开始采集 · 掉落后再次点击拾取':'点击地面移动 · 点击资源采集');return true}
function w17Open(showMap=false,region=0){
 if(S.crime||testMode||zoneSession||motor||inside||aw||!arLayer.hidden||!pfLayer.hidden||advState().run||advState().arena){toast('请先回到室外小镇并结束战斗，再进入世界探索');return false}
 try{closeMenu();keys.clear();w17Root.hidden=false;document.body.classList.add('inWorld17');w17Enter(region);if(showMap)w17Panel('map');cancelAnimationFrame(w17RAF);w17Last=0;w17RAF=requestAnimationFrame(w17Frame);return true}
 catch(e){console.error('World entry failure',e);w17Close();toast('探索加载失败，已返回小镇，存档保留');return false}
}
function w17Close(){cancelAnimationFrame(w17RAF);w17=null;w17Terrain=null;w17Root.hidden=true;document.body.classList.remove('inWorld17');keys.clear();save();hud()}
function w17Interact(n){q15State();const s=w17SaveState(),p=w17Plan(s,n,S.day,w17.tool);if(p.error){w17Tip(p.error);w17.target=null;return}if(p.pickup&&w17Used(s)+p.amount>w17Capacity(s)){w17Tip('材料仓库已满，请制作木材箱扩容');w17.target=null;return}if(p.cost&&!spend(0,2,p.cost)){w17.target=null;w17Tip('体力不足或时间太晚');return}const out=w17Apply(s,n,S.day,p);if(out.error){w17Tip(out.error);w17.target=null;return}
 if(p.pickup){const a=advState(),gain=Math.min(out.xp,Math.max(0,xpAt(100)-a.xp));a.xp+=gain;w17Tip('拾取 '+w17Mat[out.mat]+' ×'+out.amount+(gain?' · +'+gain+' EXP':''));w17FX.push({x:n.x,y:n.y-15,at:performance.now(),text:'+'+out.amount+' '+w17Mat[out.mat]});w17.target=null}
 else {w17FX.push({x:n.x,y:n.y-16,at:performance.now(),text:out.hp?'−'+p.damage:'掉落！'});w17Tip(out.hp?w17Types[n.type][0]+' · 耐久 '+out.hp+'/'+w17Types[n.type][2]:'资源已掉落，再点击拾取');if(!out.hp)w17.target=null}
 save();hud();w17UpdateHUD()
}
function w17RadarDraw(s){const c=w17El('w17Radar').getContext('2d'),w=100,h=67;c.fillStyle=w17Regions[w17.region][2];c.fillRect(0,0,w,h);c.fillStyle='#f2d8a0';c.fillRect(0,32,w,3);c.fillRect(49,0,3,h);for(const n of w17.nodes){const r=w17StateOf(s,n,S.day);if(!r.hp&&!r.drop)continue;c.fillStyle=r.drop?'#f8dfa0':w17Types[n.type][1]===1?'#3d754a':'#967d5a';c.fillRect(n.x/W17W*w,n.y/W17H*h,2,2)}c.strokeStyle='#fff8de';c.strokeRect(w17Cam.x/W17W*w,w17Cam.y/W17H*h,w17Cam.w/W17W*w,w17Cam.h/W17H*h);c.fillStyle='#b64b3e';c.fillRect(w17.x/W17W*w-1,w17.y/W17H*h-1,4,4)}
function w17Frame(ms){if(!w17)return;const dt=Math.min(.05,Math.max(0,(ms-(w17Last||ms))/1000));w17Last=ms;try{const b=w17Canvas.getBoundingClientRect();if(!b.width||!b.height)return;const w=Math.max(240,Math.min(Math.round(b.width*[.68,.95,1.4][w17.zoom]),Math.floor(W17H*b.width/b.height),W17W)),h=Math.round(w*b.height/b.width);if(w17Canvas.width!==w||w17Canvas.height!==h){w17Canvas.width=w;w17Canvas.height=h}w17Ctx.imageSmoothingEnabled=false;w17Cam.w=w;w17Cam.h=h;
 if(!w17.panel){const dx=Number(w17.keys.has('arrowright')||w17.keys.has('d'))-Number(w17.keys.has('arrowleft')||w17.keys.has('a')),dy=Number(w17.keys.has('arrowdown')||w17.keys.has('s'))-Number(w17.keys.has('arrowup')||w17.keys.has('w'));w17.moving=false;if(dx||dy){w17.goal=w17.target=null;const d=Math.hypot(dx,dy);w17.x=clamp(w17.x+dx/d*dt*168,30,W17W-85);w17.y=clamp(w17.y+dy/d*dt*168,45,W17H-30);w17.back=dy<0;w17.moving=true}else if(w17.goal){const q=w17.goal,dx=q.x-w17.x,dy=q.y-w17.y,d=Math.hypot(dx,dy),step=Math.min(d,dt*172);if(d<3)w17.goal=null;else{w17.x+=dx/d*step;w17.y+=dy/d*step;w17.back=dy<0;w17.moving=true}}
 if(w17.target&&!w17.goal&&Math.hypot(w17.x-w17.target.x,w17.y-w17.target.y)<=44&&ms>=w17.nextHit){w17.nextHit=ms+420;w17Interact(w17.target)}}
 w17Cam.x=clamp(Math.round(w17.x-w/2),0,Math.max(0,W17W-w));w17Cam.y=clamp(Math.round(w17.y-h/2),0,Math.max(0,W17H-h));const c=w17Ctx;c.setTransform(1,0,0,1,0,0);c.fillStyle=w17Regions[w17.region][2];c.fillRect(0,0,w,h);c.save();c.translate(-w17Cam.x,-w17Cam.y);c.drawImage(w17Terrain,0,0);
 const s=w17SaveState(),visible=w17.nodes.filter(n=>n.x>w17Cam.x-80&&n.x<w17Cam.x+w+80&&n.y>w17Cam.y-20&&n.y<w17Cam.y+h+130);
 const drawables=visible.map(n=>({y:n.y,draw:()=>w17NodeDraw(c,n,s)}));for(let i=0;i<3;i++)if(s.buildings[w17.region+':'+i]){const x=790+i*74,y=515;drawables.push({y,draw:()=>{w17Shadow(c,x,y,22,5);if(i===0){w17Rect(c,x-21,y-22,42,8,'#a36c3b');w17Rect(c,x-20,y-11,40,7,'#d4a05b');w17Rect(c,x-17,y-5,4,8,'#765332');w17Rect(c,x+13,y-5,4,8,'#765332')}else if(i===1){w17Rect(c,x-24,y-16,48,16,'#805635');for(let j=0;j<4;j++){w17Rect(c,x-20+j*11,y-20,8,14,'#568c4b');w17Rect(c,x-17+j*11,y-18,4,4,'#d97054')}}else w17Atlas(c,'home00',x,y,.68)}})}drawables.push({y:w17.y,draw:()=>{w17Shadow(c,w17.x,w17.y,13,4);w17Atlas(c,'p0'+((w17.back?3:0)+(w17.moving?1+Math.floor(ms/110)%2:0)),w17.x,w17.y,1.18);const a=advState(),mask=petMask(a);if(mask&256&&life().pet)town14CanvasAnimal(c,life().pet.type==='狗'?8:9,w17.x+27,w17.y+10,28);for(let i=0;i<8;i++)if(mask&(1<<i))town14CanvasAnimal(c,i,w17.x+(i%2?1:-1)*(32+Math.floor(i/2)*12),w17.y+10+Math.floor(i/2)*6,26)}});drawables.sort((a,b)=>a.y-b.y).forEach(v=>v.draw());if(typeof mpDrawScene==='function')mpDrawScene(c,'wild:'+w17.region,40);
 if(w17.goal){c.strokeStyle='#fff5b6';c.lineWidth=2;c.strokeRect(w17.goal.x-4,w17.goal.y-4,8,8)}
 w17FX=w17FX.filter(v=>ms-v.at<1000);for(const v of w17FX){c.font='bold 12px sans-serif';c.textAlign='center';c.strokeStyle='#473c2d';c.lineWidth=3;const y=v.y-(ms-v.at)/40;c.strokeText(v.text,v.x,y);c.fillStyle='#fff3ba';c.fillText(v.text,v.x,y)}
 c.restore();w17RadarDraw(s);if(S.minute>1080){c.fillStyle='#253f5b33';c.fillRect(0,0,w,h)}
 }catch(e){console.error('Exploration frame',e);w17Close();toast('探索场景异常，已安全返回小镇')}finally{if(w17)w17RAF=requestAnimationFrame(w17Frame)}}
w17Canvas.addEventListener('pointerdown',e=>{if(e.isPrimary===false||e.button!==0)return;w17Press={x:e.clientX,y:e.clientY,id:e.pointerId};try{w17Canvas.setPointerCapture(e.pointerId)}catch{}});
w17Canvas.addEventListener('pointercancel',()=>{w17Press=null});
w17Canvas.addEventListener('pointerup',e=>{const p=w17Press;w17Press=null;if(!w17||w17.panel||!p||p.id!==e.pointerId||Math.hypot(e.clientX-p.x,e.clientY-p.y)>15)return;const b=w17Canvas.getBoundingClientRect(),x=w17Cam.x+(e.clientX-b.left)/b.width*w17Cam.w,y=w17Cam.y+(e.clientY-b.top)/b.height*w17Cam.h,s=w17SaveState();
 const n=w17.nodes.filter(n=>{const r=w17StateOf(s,n,S.day);return (r.hp||r.drop)&&Math.abs(n.x-x)<(r.drop?20:35)&&y<n.y+16&&y>n.y-([0,1,9].includes(n.type)&&r.hp?96:33)}).sort((a,b)=>b.y-a.y)[0];
 if(n){w17.target=n;const dx=w17.x-n.x,dy=w17.y-n.y,d=Math.hypot(dx,dy);w17.goal=d<40?null:{x:clamp(n.x+dx/d*30,30,W17W-85),y:clamp(n.y+dy/d*30,45,W17H-30)};w17.nextHit=0;w17Tip(w17Types[n.type][0]);return}
 w17.target=null;w17.goal={x:clamp(x,30,W17W-85),y:clamp(y,45,W17H-30)}
});
w17Root.addEventListener('click',e=>{const el=e.target.closest('[data-w17]');if(!el||el.disabled||!w17)return;const [op,raw]=el.dataset.w17.split(':'),i=Number(raw),s=w17SaveState();if(op==='friends'){if(typeof mpOpenDialog==='function')mpOpenDialog();return}if(op==='exit')return w17Close();if(op==='zoom'){w17.zoom=(w17.zoom+1)%3;w17Tip(['近景','标准','广角'][w17.zoom]);return}if(op==='close'){w17.panel='';w17El('w17Sheet').hidden=true;return}if(['map','bag','craft','camp'].includes(op))return w17Panel(op);if(op==='region'&&Number.isInteger(i)&&w17Regions[i])return w17Enter(i);if(op==='tool'){w17.tool=i;w17.target=null;w17UpdateHUD();return}if(op==='build'||op==='facility'||op==='event'){q15State();let r;if(op==='build')r=w18Build(s,w17.region,i,S.day);else if(op==='facility'){if(i===0&&S.energy>=C.maximum())return w17Tip('体力已满');r=w18Use(s,w17.region,i,S.day);if(r.ok&&i===0)set('energy',Math.min(C.maximum(),S.energy+15))}else{r=w18EventClaim(s,w17.region);if(!r.error){const a=advState();a.xp=Math.min(xpAt(100),a.xp+r.xp)}}w17Tip(r.error||'已完成');save();hud();w17UpdateHUD();w17Panel('camp');return}if(op==='make'){q15State();const r=w17Craft(s,i);w17Tip(r.error||'制作完成');save();w17UpdateHUD();w17Panel('craft');return}if(op==='use'){if(raw==='snacks'&&s.snacks&&S.energy<C.maximum()){s.snacks--;set('energy',Math.min(C.maximum(),S.energy+20));w17Tip('体力恢复')}else if(raw==='bandages'&&s.bandages&&life().health<100){s.bandages--;life().health=Math.min(100,life().health+15);w17Tip('健康恢复')}else return w17Tip('当前不需要使用');save();hud();w17UpdateHUD();w17Panel('bag')}});
window.addEventListener('keydown',e=>{if(!w17||e.target?.closest?.('#mpRoot'))return;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','a','s','d','Escape'].includes(e.key)){e.preventDefault();e.stopImmediatePropagation();if(e.key==='Escape'){if(w17.panel){w17.panel='';w17El('w17Sheet').hidden=true}else w17Close()}else w17.keys.add(e.key.toLowerCase())}},true);
window.addEventListener('keyup',e=>{if(w17)w17.keys.delete(e.key.toLowerCase())},true);window.addEventListener('blur',()=>{if(w17)w17.keys.clear()});
const w17Dispatch=dispatch;dispatch=function(cmd){
 if(cmd==='w17Explore'||cmd==='w17Map')return w17Open(cmd==='w17Map');
 const out=w17Dispatch(cmd);
 if(cmd==='travel'||cmd==='lifeDirectory'||cmd.startsWith('hubTab:'))w17AddEntry();
 return out
};
function w17AddEntry(){if(S.crime||$('#veil').hidden)return;const body=$('#body');if(!body||body.querySelector('.w19Entry'))return;body.insertAdjacentHTML('afterbegin','<div class="w19Entry"><div><b>山海大世界 · 24个探索区域</b><small>砍树、采石、拾取、工具升级、营地建设</small></div>'+btn('w17Explore','进入森林','good')+btn('w17Map','世界地图')+'</div>')}
const w17Quick=town14Quick;town14Quick=function(){w17Quick();const z=quick.querySelector('[data-do="t14ZoomNext"]');if(z)z.remove();quick.insertAdjacentHTML('afterbegin',button('w17Explore',icon('farm',23)+'<span>砍树探索</span>','panel w19Explore',false,'进入森林砍树采集'))};
town14Quick();
const w17OldPage=page;page=function(which,i=0){const out=w17OldPage(which,i);if(which==='travel'&&!S.crime)w17AddEntry();return out};
