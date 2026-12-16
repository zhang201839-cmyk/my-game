
// v27: distinct human companions, expanded animals and functional catalog.
// Every catalog has 100 stable IDs; existing legacy inventory remains untouched.
var qc27Ready=false;
const qc27Kinds=[['comp','人物伙伴','p00'],['pet','宠物图鉴','heart'],['mount','坐骑市场','gold'],['food','美食','bread'],['med','药品','heart'],['gift','礼物','gift'],['care','宠物用品','heart'],['gear','探险装备','bag'],['mat','采集物资','farm']];
const qc27Roles=[
 ['剑士','近战助攻','攻击','我在练习剑法，矿洞里要注意走位。'],['守卫','防御支援','防御','遇到危险先找掩护，我会保护队伍。'],['术士','法术支援','法强','晶石能帮助我理解不同的元素。'],['医师','生命支援','生命','出发前检查伤药，不要带伤深入。'],['吟游诗人','法力支援','法力','冒险故事比金币更值得记录。'],['矿工','近战助攻','攻击','岩壁上的纹理能告诉我们哪里有矿。'],['猎人','远程支援','攻击','森林的脚印可以告诉我们动物去向。'],['工匠','防御支援','防御','好的护甲需要持续维护。'],['学者','法术支援','法强','我正在研究晴川古老的遗迹。'],['旅人','生命支援','生命','每到一个地方我都会记下沿途风景。']];
const qc27Species=['岩耳兔','雪团兔','矿洞狸','花栗鼠','赤尾狐','霜火狐','疾风狼','灰原犬','铜羽鹰','青羽雀','晶甲熊','竹林熊','星陨龙','翠鳞龙','幽冥麒麟','云角兽','月影猫','金纹猫','露珠鹿','松果獾'];
const qc27MountTypes=['小马','山地马','骆驼','疾风鹿','岩角兽','雪原牦牛','云角兽','灵驹','星辉灵兽','赤羽兽'];
const qc27Colors=['栗色','银灰','金纹','青玉','雪白','墨影','赤霞','琥珀','月蓝','星紫'];
const qc27Palette=['#b67e52','#87949c','#d5a84e','#519c84','#e8dbba','#62566b','#d17563','#c19c59','#7196bb','#9b78b4'];
const qc27Food=['奶油面包','野莓果酱','蘑菇浓汤','烤鱼便当','南瓜派','蔬菜沙拉','豆乳布丁','烤玉米','番茄意面','蜂蜜茶'];
const qc27Med=['止血绷带','草药膏','活力饮','恢复药剂','清洁包','舒缓茶','营养液','体力药','复苏汤','清凉药水'];
const qc27Gift=['手工花束','木雕','明信片','果酱礼盒','音乐盒','画册','晶石挂件','织物','陶瓷杯','旅行笔记'];
const qc27Care=['肉粒粮','鱼肉粮','蔬果粮','谷物粮','营养饼','清洁泡沫','梳毛刷','布球玩具','磨牙棒','护理膏'];
const qc27Gear=['短剑','长弓','法杖','护甲','护盾','头盔','护符','法典','旅靴','护腕'];
const qc27Mat=['木材','硬木','石块','纤维','野果','树脂','贝壳','铜矿','冰晶','灵木'];
const qc27Prefixes=['初级','精制','山野','河湾','晨露','暮色','星辉','月影','珍藏','大师'];
const qc27Catalog={};
for(const [kind] of qc27Kinds)qc27Catalog[kind]=Array.from({length:100},(_,i)=>{
 const a=Math.floor(i/10),b=i%10,t=Math.floor(i/20)+1;let name,price,desc,stat,amount,artId;
 if(kind==='comp'){const r=qc27Roles[a];name=['林','苏','许','沈','顾','陆','叶','江','程','唐'][a]+['清禾','星遥','知夏','远山','白露','景行','小满','听雨','云川','初晴'][b];price=280+a*75+b*35;stat=r[2];amount=3+a%3+b;desc=r[0]+' · '+r[1]+' · '+stat+' +'+amount;artId=a}
 else if(kind==='pet'){name=['普通','晨露','月影','星辉','珍稀'][Math.floor(i/20)]+qc27Species[i%20];price=180+Math.floor(i/20)*210+i%20*23;amount=2+t+i%5;desc='助攻 +'+amount+' · 法强 +'+Math.ceil(amount/2)+' · 可喂养、上阵';artId=[0,0,1,1,5,5,2,8,3,3,4,4,6,6,7,7,9,9,4,1][i%20]}
 else if(kind==='mount'){name=qc27Colors[b]+qc27MountTypes[a];price=420+a*220+b*70;amount=110+a*3+b*2;desc='小镇移动速度 '+amount+'% · 永久拥有，可切换';artId=10+a%3}
 else {const names={food:qc27Food,med:qc27Med,gift:qc27Gift,care:qc27Care,gear:qc27Gear,mat:qc27Mat}[kind];name=qc27Prefixes[b]+names[a];amount=kind==='gear'?2+b*2+a:kind==='mat'?2+b*2:8+b*3+a;price=kind==='gear'?180+a*45+b*85:kind==='mat'?12+amount*8+a*3:15+amount*2+a*4;stat=kind==='gear'?['攻击','攻击','法强','防御','防御','生命','法力','法强','生命','攻击'][a]:null;
 desc=kind==='food'?'饱食 +'+amount+' · 体力 +'+Math.ceil(amount/2):kind==='med'?'健康 +'+amount+' · 体力 +'+Math.floor(amount/3):kind==='gift'?'人物伙伴好感 +'+amount+'（每日一次）':kind==='care'?(a<5?'宠物饱食 +':a<7?'宠物清洁 +':'宠物心情 +')+amount:kind==='gear'?stat+' +'+amount+' · 探险装备位 '+(a+1):'使用后加入野外材料仓库 '+amount+' 份'}
 return {id:i,kind,name,price,desc,stat,amount,artId,a,b};
});
const qc27Checked=new WeakSet();
const qc27Int=(v,max)=>Number.isInteger(v)?Math.max(0,Math.min(max,v)):0;
function qc27Normalize(raw){
 const s={owned:{},team:{comp:[],pet:[]},mount:-1,gear:Array(10).fill(-1),selected:{comp:-1,pet:-1},day:qc27Int(raw?.day,1000000000)};
 for(const [kind] of qc27Kinds){s.owned[kind]={};const src=raw?.owned?.[kind];if(!src||typeof src!=='object')continue;for(const k of Object.keys(src)){const i=Number(k),v=src[k];if(!Number.isInteger(i)||i<0||i>=100||String(i)!==k)continue;
 if(kind==='comp'||kind==='pet'){if(!v||typeof v!=='object')continue;s.owned[kind][i]={bond:qc27Int(v.bond,100),xp:qc27Int(v.xp,10000),food:qc27Int(v.food,100),mood:qc27Int(v.mood,100),clean:v.clean===undefined?90:qc27Int(v.clean,100),talk:qc27Int(v.talk,1000000000),train:qc27Int(v.train,1000000000),gift:qc27Int(v.gift,1000000000)}}
 else{const n=qc27Int(v,['mount','gear'].includes(kind)?1:99);if(n)s.owned[kind][i]=n}}
 }
 for(const k of ['comp','pet']){s.team[k]=[...new Set((Array.isArray(raw?.team?.[k])?raw.team[k]:[]).filter(i=>Number.isInteger(i)&&s.owned[k][i]))].slice(0,k==='comp'?3:100);const i=raw?.selected?.[k];if(Number.isInteger(i)&&s.owned[k][i])s.selected[k]=i}
 if(Number.isInteger(raw?.mount)&&s.owned.mount[raw.mount])s.mount=raw.mount;
 for(let j=0;j<10;j++){const i=raw?.gear?.[j];if(Number.isInteger(i)&&s.owned.gear[i]&&Math.floor(i/10)===j)s.gear[j]=i}
 return s
}
function qc27State(){const l=life();if(!l.catalog27||!qc27Checked.has(l.catalog27)){l.catalog27=qc27Normalize(l.catalog27);qc27Checked.add(l.catalog27)}const s=l.catalog27;if(s.day!==S.day){const days=s.day?Math.max(0,Math.min(20,S.day-s.day)):0;for(const p of Object.values(s.owned.pet)){p.food=Math.max(0,p.food-12*days);p.mood=Math.max(0,p.mood-6*days);p.clean=Math.max(0,(p.clean??90)-8*days)}s.day=S.day}return s}
function qc27Locked(){const a=advState();return !!(a.run||a.arena||zoneSession||aw||motor||S.crime||typeof pm25!=='undefined'&&pm25.open)}
function qc27Owned(k,i){return qc27State().owned[k][i]}
function qc27Record(){return {bond:0,xp:0,food:85,mood:75,clean:90,talk:0,train:0,gift:0}}
function qc27Lv(r){return Math.min(20,1+Math.floor((r?.xp||0)/20))}
function qc27Buy(k,i){const s=qc27State(),d=qc27Catalog[k]?.[i];if(!d||qc27Locked())return false;const old=s.owned[k][i];if(['comp','pet','mount','gear'].includes(k)?!!old:(old||0)>=99)return false;if(!spend(d.price,0))return false;s.owned[k][i]=k==='comp'||k==='pet'?qc27Record():(old||0)+1;return true}
function qc27Bonus(base){if(!qc27Ready)return base;const s=qc27State(),z={攻击:0,防御:0,法强:0,生命:0,法力:0};for(const id of s.team.comp){const d=qc27Catalog.comp[id],r=s.owned.comp[id];z[d.stat]+=d.amount+qc27Lv(r)-1+Math.floor(r.bond/25)}for(const id of s.gear){const d=qc27Catalog.gear[id];if(d)z[d.stat]+=d.amount}const pet=s.team.pet.reduce((n,i)=>n+qc27Catalog.pet[i].amount+Math.floor((s.owned.pet[i].mood||0)/50),0);return {...base,attack:base.attack+z.攻击,armor:base.armor+z.防御,magic:base.magic+z.法强+Math.min(60,Math.floor(pet/3)),hp:base.hp+z.生命,mp:base.mp+z.法力,pet:base.pet+Math.min(120,pet)}}
function qc27Use(k,i){const s=qc27State(),d=qc27Catalog[k]?.[i];if(!d||!s.owned[k][i]||qc27Locked())return false;const l=life(),bump=(r,key,n)=>r[key]=Math.min(100,(r[key]||0)+n);if(k==='food'){if(l.hunger===100&&S.energy>=C.maximum())return false;if(!spend(0,5))return false;bump(l,'hunger',d.amount);set('energy',Math.min(C.maximum(),S.energy+Math.ceil(d.amount/2)))}
 else if(k==='med'){if(l.health===100&&S.energy>=C.maximum())return false;if(!spend(0,5))return false;bump(l,'health',d.amount);set('energy',Math.min(C.maximum(),S.energy+Math.floor(d.amount/3)))}
 else if(k==='gift'){const id=s.selected.comp,r=s.owned.comp[id];if(!r||r.gift===S.day||r.bond>=100){toast('请先选定人物伙伴，且今日尚未送礼');return false}if(!spend(0,5))return false;bump(r,'bond',d.amount);r.gift=S.day}
 else if(k==='care'){const r=s.owned.pet[s.selected.pet];if(!r){toast('请先在宠物图鉴选定宠物');return false}const key=d.a<5?'food':d.a<7?'clean':'mood';if(r[key]===100)return false;if(!spend(0,5))return false;bump(r,key,d.amount);bump(r,'mood',Math.ceil(d.amount/4))}
 else if(k==='mat'){const v=w17SaveState();if(!v||w17Used(v)+d.amount>w17Capacity(v)){toast('野外材料仓库空间不足');return false}v.materials[d.a]=Math.min(99999,(v.materials[d.a]||0)+d.amount)}
 else return false;
 if(--s.owned[k][i]===0)delete s.owned[k][i];return true
}
const qc27Esc=town13Esc;
let qc27Kind='comp',qc27Index=0,qc27Only=false,qc27Detail=-1;
const qc27AnimalCache=new Map();function qc27AnimalRects(d){const k=d.kind+':'+d.id;if(!qc27AnimalCache.has(k)){const base=town13Species[d.artId][1],col=qc27Palette[d.kind==='mount'?d.b:(Math.floor(d.id/20)+d.id%20)%10];qc27AnimalCache.set(k,town13Sprites[d.artId].map(([x,y,w,h,c])=>[x,y,w,h,c===base?col:c]))}return qc27AnimalCache.get(k)}
function qc27AnimalDraw(c,d,x,y,size){const f=size/34;for(const [a,b,w,h,col] of qc27AnimalRects(d)){c.fillStyle=col;c.fillRect(Math.round(x-size/2+a*f),Math.round(y-size+b*f),Math.max(1,Math.round(w*f)),Math.max(1,Math.round(h*f)))}}
function qc27Art(d){if(d.kind==='comp'){const color=qc27Palette[d.b];return '<svg viewBox="0 0 34 42" shape-rendering="crispEdges" aria-hidden="true"><path fill="#48372f" d="M9 1h16v3h4v15h-3v4h4v13h-5v6h-6v-6h-4v6H9v-6H4V23h4v-4H5V5h4z"/><path fill="'+color+'" d="M8 5h18v6H8zM8 23h18v12H8z"/><path fill="#f1c49a" d="M8 12h18v10H8zM5 25h3v8H5zM26 25h3v8h-3z"/><path fill="#49372f" d="M11 15h3v3h-3zM20 15h3v3h-3zM15 20h4v1h-4z"/><path fill="#e4c178" d="M10 25h14v3H10z"/><path fill="#433c49" d="M10 35h5v5h-5zM19 35h5v5h-5z"/></svg>'}
 if(d.kind==='pet'||d.kind==='mount')return '<svg class="t13Animal" viewBox="0 0 34 34" shape-rendering="crispEdges">'+qc27AnimalRects(d).map(([x,y,w,h,c])=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>').join('')+'</svg>';
 return icon(qc27Kinds.find(v=>v[0]===d.kind)[2],40)
}
function qc27Button(cmd,label,off=false,cls=''){return btn(cmd,label,cls,off)}
function qc27Page(k=qc27Kind,index=0,only=qc27Only){if(!qc27Catalog[k])k='comp';qc27Kind=k;qc27Only=!!only;qc27Detail=-1;const s=qc27State(),catalog=qc27Catalog[k],rows=qc27Only?catalog.filter(d=>s.owned[k][d.id]):catalog;qc27Index=Math.max(0,Math.min(Math.max(0,Math.ceil(rows.length/10)-1),Number(index)||0));const lock=qc27Locked(),kind=qc27Kinds.find(v=>v[0]===k);
 const nav='<nav class="qc27Tabs">'+qc27Kinds.map(([id,n,img])=>button('qc27Tab:'+id,icon(img,20)+'<span>'+n+'</span>','qc27Tab'+(id===k?' active':''))).join('')+'</nav>';
 const legacy=k==='pet'?btn('qc27Legacy:pet','原有宠物与生活宠物'):k==='mount'?btn('qc27Legacy:mount','原有坐骑驿站'):k==='gear'?btn('qc27Legacy:gear','原有装备铺'):k==='food'?btn('qc27Legacy:goods','原有综合百货'):'';
 const action=k==='pet'?btn('qc27All:pet','新宠物全部上阵','good',lock)+btn('qc27None:pet','新宠物全部休息','',lock):'';
 const cards=rows.slice(qc27Index*10,qc27Index*10+10).map(d=>{const owned=s.owned[k][d.id],active=k==='comp'||k==='pet'?s.team[k].includes(d.id):k==='mount'?s.mount===d.id:k==='gear'?s.gear[d.a]===d.id:false;let buttons='';
 if(!owned||!['comp','pet','mount','gear'].includes(k))buttons+=qc27Button('qc27Buy:'+k+':'+d.id,d.price+' 金 · '+(k==='comp'?'招募':k==='pet'?'领养':'购买'),lock||S.money<d.price||(owned||0)>=99,'good');
 if(owned){if(k==='comp'||k==='pet')buttons+=btn('qc27Detail:'+k+':'+d.id,'详情')+btn('qc27Toggle:'+k+':'+d.id,active?'休息':'上阵','good',lock||!active&&k==='comp'&&s.team.comp.length>=3);
 else if(k==='mount'||k==='gear')buttons+=btn('qc27Equip:'+k+':'+d.id,active?(k==='mount'?'下坐骑':'卸下'):(k==='mount'?'骑乘':'装备'),'good',lock);else buttons+=btn('qc27Use:'+k+':'+d.id,'使用','good',lock)}
 return '<article class="qc27Card"><div class="qc27Art">'+qc27Art(d)+'</div><div><b>'+qc27Esc(d.name)+'</b><small>'+qc27Esc(d.desc)+'</small><small>'+(owned?(typeof owned==='object'?'Lv.'+qc27Lv(owned)+' · '+(active?'上阵中':'已拥有'):'已拥有 '+owned+(active?' · 使用中':'')):'未拥有')+'</small></div><div class="qc27Actions">'+buttons+'</div></article>'}).join('');
 custom('晴川 · '+kind[1],'<div class="qc27">'+nav+'<div class="qc27Intro"><b>'+kind[1]+' · '+catalog.length+'项</b><small>'+Object.keys(s.owned[k]).length+' 已拥有 · '+coins(S.money)+' 金</small><p>'+(k==='comp'?'人物招募、职业支援、对话与培养；最多3人出战，独立于宠物。':k==='pet'?'独立宠物收藏、照料、上阵；原有宠物仍保留。':k==='mount'?'购买后永久拥有，随时在非战斗状态更换。':'不同物品拥有独立价格、效果和库存。')+'</p></div><div class="qc27Actions">'+btn('qc27Filter',qc27Only?'显示全部':'只看已拥有')+action+legacy+'</div><div class="qc27Cards">'+(cards||'<p>暂未拥有该类物品</p>')+'</div><div class="qc27Pager">'+btn('qc27Page:'+(qc27Index-1),'上一页','',qc27Index===0)+'<b>'+(qc27Index+1)+' / '+Math.max(1,Math.ceil(rows.length/10))+'</b>'+btn('qc27Page:'+(qc27Index+1),'下一页','',qc27Index>=Math.ceil(rows.length/10)-1)+'</div></div>');$('#modal').classList.add('qc27Modal')
}
function qc27ShowDetail(k,i,line=''){const s=qc27State(),d=qc27Catalog[k]?.[i],r=s.owned[k]?.[i];if(!d||!r||!['comp','pet'].includes(k))return;qc27Kind=k;qc27Detail=i;s.selected[k]=i;save();const role=qc27Roles[d.a];
 const content=k==='comp'?'<p>'+qc27Esc(line||role[3])+'</p><div class="qc27Actions">'+btn('qc27Talk:'+i+':0','讨论职业','good',r.talk===S.day)+btn('qc27Talk:'+i+':1','聊聊小镇','',r.talk===S.day)+btn('qc27Talk:'+i+':2','约定探险','',r.talk===S.day)+btn('qc27Train:'+i,'训练 · '+(40+qc27Lv(r)*10)+' 金','good',r.train===S.day||qc27Lv(r)>=20)+btn('qc27Tab:gift','送礼')+'</div>':'<p>饱食 '+r.food+'/100 · 心情 '+r.mood+'/100 · 清洁 '+r.clean+'/100</p><div class="qc27Actions">'+btn('qc27Feed:'+i,'喂食 · 20金','good',r.food===100&&r.mood===100)+btn('qc27PetPlay:'+i,'陪玩','',r.talk===S.day)+btn('qc27Tab:care','宠物用品')+'</div>';
 custom(k==='comp'?'伙伴交流 · '+d.name:'宠物照料 · '+d.name,'<div class="qc27"><div class="qc27Detail">'+qc27Art(d)+'<div><h2>'+qc27Esc(d.name)+'</h2><p>Lv.'+qc27Lv(r)+' · '+(k==='comp'?'好感 '+r.bond+'/100':'成长 '+r.xp)+'</p><small>'+qc27Esc(d.desc)+'</small></div></div>'+content+btn('qc27Tab:'+k,'返回图鉴')+'</div>');$('#modal').classList.add('qc27Modal')
}
const qc27OldDispatch=dispatch;dispatch=function(cmd){const [op,k,x]=String(cmd).split(':');if(!op.startsWith('qc27')){$('#modal').classList.remove('qc27Modal');const out=qc27OldDispatch(cmd);return out}const s=qc27State(),i=Number(x),r=s.owned[k]?.[i];if(op==='qc27Tab')return qc27Page(k,0,false);if(op==='qc27Page')return qc27Page(qc27Kind,Number(k));if(op==='qc27Filter')return qc27Page(qc27Kind,0,!qc27Only);if(op==='qc27Detail')return qc27ShowDetail(k,i);
 if(op==='qc27Legacy'){ $('#modal').classList.remove('qc27Modal');return qc27OldDispatch(({pet:'t13Tab:1',mount:'t13Tab:2',gear:'advShop',goods:'site:goods'})[k]||'lifeDirectory')}
 if(qc27Locked()){toast('请先安全结束副本或驾驶');return}
 let ok=false;if(op==='qc27Buy')ok=qc27Buy(k,i);else if(op==='qc27Use')ok=qc27Use(k,i);else if(op==='qc27Toggle'&&r&&['comp','pet'].includes(k)){const t=s.team[k],n=t.indexOf(i);if(n>=0){t.splice(n,1);ok=true}else if(k==='pet'||t.length<3){t.push(i);ok=true}}
 else if(op==='qc27All'&&k==='pet'){s.team.pet=Object.keys(s.owned.pet).map(Number);ok=true}else if(op==='qc27None'&&k==='pet'){s.team.pet=[];ok=true}
 else if(op==='qc27Equip'&&r){if(k==='mount'){s.mount=s.mount===i?-1:i;ok=true}else if(k==='gear'){const a=qc27Catalog.gear[i].a;s.gear[a]=s.gear[a]===i?-1:i;ok=true}}
 else if(['qc27Talk','qc27Train','qc27Feed','qc27PetPlay'].includes(op)){const kind=op==='qc27Talk'||op==='qc27Train'?'comp':'pet',id=Number(k),v=s.owned[kind][id];if(!v)return;let line='';
 if(op==='qc27Talk'&&v.talk!==S.day&&spend(0,5)){v.talk=S.day;v.bond=Math.min(100,v.bond+3+i%3);v.xp=Math.min(10000,v.xp+5);line=[qc27Roles[qc27Catalog.comp[id].a][3],'我很喜欢晴川的生活，今天也一起去看看吧。','等你准备好，我们就一起出发。'][i]||'';ok=true}
 if(op==='qc27Train'&&v.train!==S.day&&qc27Lv(v)<20&&spend(40+qc27Lv(v)*10,15)){v.train=S.day;v.xp=Math.min(10000,v.xp+20);ok=true}
 if(op==='qc27Feed'&&(v.food<100||v.mood<100)&&spend(20,5)){v.food=Math.min(100,v.food+30);v.mood=Math.min(100,v.mood+10);ok=true}
 if(op==='qc27PetPlay'&&v.talk!==S.day&&spend(0,5)){v.talk=S.day;v.mood=Math.min(100,v.mood+15);v.xp=Math.min(10000,v.xp+10);ok=true}
 if(ok){save();hud();toast('已更新养成进度')}return qc27ShowDetail(kind,id,line)}
 if(ok){save();hud();toast(op==='qc27Buy'?'购买成功':op==='qc27Use'?'使用成功':'已更新配置')}else toast('当前无法执行该操作');return qc27Page(qc27Kind,qc27Index)
};
const qc27OldQuick=town14Quick;town14Quick=function(){qc27OldQuick();const old=quick.querySelector('[data-do="t13Tab:1"]');if(old){old.dataset.do='qc27Tab:comp';old.innerHTML=icon('p00',23)+'<span>伙伴</span>';old.setAttribute('aria-label','人物伙伴')}if(!quick.querySelector('[data-do="qc27Tab:pet"]'))quick.insertAdjacentHTML('beforeend',button('qc27Tab:pet',town13Art(8)+'<span>宠物</span>','panel',false,'独立宠物图鉴'))};
const qc27Close=closeMenu;closeMenu=function(){const r=qc27Close();$('#modal').classList.remove('qc27Modal');return r};
if(typeof itemsShop==='function'){const old=itemsShop;itemsShop=function(){const r=old();$('#body').insertAdjacentHTML('afterbegin','<div class="qc27Actions">'+btn('qc27Tab:food','扩展美食市场','good')+btn('qc27Tab:med','药品市场')+btn('qc27Tab:gift','礼物市场')+btn('qc27Tab:care','宠物用品')+btn('qc27Tab:mat','采集物资')+'</div>');return r}}
if(typeof ashop==='function'){const old=ashop;ashop=function(...args){const r=old(...args);$('#body').insertAdjacentHTML('afterbegin',btn('qc27Tab:gear','100款扩展装备','good'));return r}}
const qc27OldPets=town13Pets;town13Pets=function(){return qc27OldPets().replace('伙伴图鉴','原有宠物图鉴').replace('领养生活伙伴','领养生活宠物')+'<div class="qc27Actions">'+btn('qc27Tab:pet','100种新宠物图鉴','good')+btn('qc27Tab:comp','人物伙伴')+'</div>'};
const qc27OldMounts=town13Mounts;town13Mounts=function(){return qc27OldMounts()+btn('qc27Tab:mount','100款新坐骑市场','good')};
directoryGroups[1][2].push(['qc27Tab:gear','bag','扩展装备市场','100款独立装备'],['qc27Tab:mount','gold','新坐骑市场','100款坐骑']);
directoryGroups[2][2].push(['qc27Tab:comp','p00','人物伙伴','100名独立可招募角色'],['qc27Tab:pet','heart','新宠物图鉴','100种宠物']);
directoryGroups[3][2].push(...qc27Kinds.filter(x=>['food','med','gift','care','mat'].includes(x[0])).map(([k,n,ico])=>['qc27Tab:'+k,ico,n+'市场','100项独立商品']));
const qc27OldSpeed=mountSpeed;mountSpeed=()=>{if(!qc27Ready)return qc27OldSpeed();const d=qc27Catalog.mount[qc27State().mount];return d?d.amount/100:qc27OldSpeed()};
function qc27Draw(c,x,y,walk=false,back=false){
 if(!qc27Ready||!art.naturalWidth)return;const s=qc27State();let n=0;const f=(id,kind)=>{const d=qc27Catalog[kind][id],i=n++,ring=Math.floor(i/8),theta=(i%8)*Math.PI/4+Math.PI/2,dx=Math.round(Math.cos(theta)*(31+ring*23)),dy=Math.round(Math.sin(theta)*(17+ring*15));const xx=x+dx,yy=y+dy; if(kind==='comp'){const a=atlas['p'+(1+id%5)+((back?3:0)+(walk?1+Math.floor(time*9)%2:0))]||atlas.p00;if(a)c.drawImage(art,...a,xx-16,yy-38,32,38)}else qc27AnimalDraw(c,d,xx,yy,27);};
 s.team.comp.forEach(i=>f(i,'comp'));s.team.pet.forEach(i=>f(i,'pet'))
}
const qc27OldPaint=paintCompanions;paintCompanions=()=>{qc27OldPaint();if(hero&&!document.body.classList.contains('driving'))qc27Draw(ctx,hero.x-cx,hero.y-cy,hero.move,hero.back)};
const qc27OldStand=stand;stand=function(x,y,id,moving,back){const d=qc27Ready&&id===0?qc27Catalog.mount[qc27State().mount]:null;if(!d)return qc27OldStand(x,y,id,moving,back);shade(x,y,20,5,'#54351d55');qc27AnimalDraw(ctx,d,x-cx,y-cy,50);draw('p0'+(back?3:0),x-4,y-17+(moving?Math.sin(time*10)*1.5:0))};
qc27Ready=true;qc27State();town14Quick();
