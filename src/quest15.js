// Quest catalog and deterministic reward engine. All objectives are backed by existing counters.
const q15Tracks=[
 ['plant','农场','farm','播种','播种新作物','farm',[1,5,15,40,100],['第一颗种子','春日播种人','田间新绿','百花田的准备','四季耕作者']],
 ['harvest','农场','farm','采收','收获成熟地块','farm',[1,3,10,30,80],['初次丰收','满篮蔬果','河湾供货人','丰收季节','农田大师']],
 ['land','农场','farm','土地','开放农场地块','farm',[7,12,24,36,48],['扩建一角','小型农园','半亩丰收','农场拓展','四十八块沃土']],
 ['soil','农场','farm','肥沃','升级农田次数（按等级累计）','farm',[1,4,12,24,48],['改良土壤','肥沃菜畦','精耕细作','高级农庄','沃土专家']],
 ['fish','探索','fish','垂钓','成功钓鱼次数','fish',[1,5,15,35,80],['湖畔第一竿','河鱼熟手','水岸访客','渔获达人','晴川钓王']],
 ['kill','探索','gold','战斗','安全结算的击怪数量','adv',[1,5,20,60,150],['矿道守卫','洞窟猎手','清理险区','深渊战士','星陨猎人']],
 ['depth','探索','gold','深度','四个矿区最高撤离层数合计','adv',[1,5,15,40,100],['踏进矿道','深入岩层','地下测绘师','深渊足迹','地底开拓者']],
 ['clear','探索','gold','通关','成功结算的矿区通关次数','adv',[1,3,8,20,50],['洞窟归来','矿区通行证','探险队骨干','遗迹征服者','地下传奇']],
 ['win','竞技','badge','竞技','已结算竞技胜场','advArena',[1,3,10,25,60],['初战告捷','切磋之友','演武新星','擂台高手','晴川武者']],
 ['work','经营','work','工作','完成工作与职业委托次数','hall',[1,5,15,40,100],['第一份差事','镇公所帮手','勤勉居民','职业骨干','小镇实干家']],
 ['sell','经营','market','出售','累计售出物品数量（原有统计）','inventoryLife',[1,10,30,100,250],['第一次交易','街角小商','稳定供货','商业伙伴','河湾商人']],
 ['build','经营','home00','建设','累计建筑建设次数','build',[1,2,3,4],['第一座建筑','街道新面貌','繁荣商业街','小镇建设者']],
 ['shift','经营','work','营业','亲自经营次数','work',[1,5,15,40,100],['开门营业','熟客上门','日常经营','生意兴隆','经营达人']],
 ['chat','社交','heart','对话','居民累计对话次数','storyResidents',[1,5,15,40,100],['初来问候','邻里闲谈','居民朋友','人情小镇','知心旅人']],
 ['rapport','社交','heart','信任','八位居民累计剧情交流信任','storyResidents',[5,20,60,150,300],['建立信任','熟悉彼此','社区友人','信任桥梁','小镇挚友']],
 ['visit','社交','scroll','拜访','累计拜访次数','heart',[1,5,15,30,60],['第一次做客','串门时间','常来常往','温暖邻里','小镇常客']],
 ['donate','收藏','book','捐赠','博物馆不同矿物首次捐赠数','cpMuseum',[1,3,8,15,30],['第一件藏品','矿物图鉴','博物馆朋友','收藏家','稀珍守护者']],
 ['community','收藏','book','共建','完成不同社区项目数','cpOrders',[1,2,3],['社区第一单','河湾共建者','社区支柱']],
 ['pet','伙伴','heart','伙伴','已拥有不同战宠与生活宠物数','advPet',[1,2,3,5,9],['毛茸茸的新朋友','双伙伴','旅途伙伴','奇兽小队','万兽之友']],
 ['care','伙伴','heart','照护','实际改善宠物状态的照护次数','t13Tab:1',[1,3,10,25,60],['温柔的手','伙伴日常','悉心照料','宠物知己','守护每一只伙伴']],
 ['meal','生活','bread','餐饮','实际改善饱食或体力的餐饮次数','t13Tab:3',[1,3,10,25,60],['第一顿热饭','小镇美味','美食之旅','餐桌故事','生活美食家']],
 ['machine','农场','farm','加工','拥有加工设备数','farm',[1,2,4,8,16],['手作工坊','双机生产','农产加工站','工坊主人','河湾制造家']]
];
q15Tracks.push(
 ['w17wood','探索','work','伐木','拾取伐木资源点次数','w17Explore',[1,5,20,50,120],['初次伐木','森林工匠','木材达人','山林守望','林业大师']],
 ['w17stone','探索','stone','采石','拾取采石资源点次数','w17Explore',[1,5,20,50,120],['第一块山石','采石学徒','岩石工匠','矿物专家','岩层大师']],
 ['w17grass','探索','farm','割草','拾取割草资源点次数','w17Explore',[1,5,20,50,120],['清理杂草','纤维收集者','草场达人','草原守护','自然大师']],
 ['w17gather','探索','seed','拾取','拾取野生资源点次数','w17Explore',[1,5,20,50,120],['野果初采','山野旅人','采集达人','四季采集者','荒野专家']],
 ['w17craft','经营','build','制作','制作或工具升级次数','w17Explore',[1,3,8,15,30],['第一件工具','工坊学徒','巧手匠人','工坊专家','制造大师']],
 ['w17explore','探索','scroll','踏遍世界','首次进入不同探索区域数','w17Explore',[1,3,6,9,12],['走出小镇','远行旅人','半境探索','山海漫游','晴川全境']],
 ['w18world','探索','scroll','远方','首次进入不同探索区域数','w17Explore',[16,20,24],['山海外的路','远境漫游','世界旅行家']],
 ['w18build','经营','build','营地建设','完成野外设施建设','w17Explore',[1,3,8,16,30],['野外长椅','营地工匠','旅途补给','山海建设者','荒野建筑师']],
 ['w18event','探索','book','野外委托','完成野外委托','w17Explore',[1,5,15,40,100],['山野来信','远方差事','旅人信任','山海委托人','荒野之星']]
);
const q15Missions=q15Tracks.flatMap(([key,cat,art,verb,desc,cmd,targets,names])=>targets.map((goal,i)=>({id:'m:'+key+':'+i,key,cat,art,name:names[i],desc,cmd,goal,xp:[90,180,360,750,1500][i],tier:i})));
const q15Daily=[
 ['harvest','farm','今日鲜蔬','收获1块成熟菜地','farm',1,100],['fish','fish','湖边小憩','成功钓鱼2次','fish',2,130],['shift','work','今日营业','亲自营业1次','work',1,120],['job','book','居民差事','完成1次职业工作','hall',1,120],['sell','market','市集供货','完成1次有效出售','inventoryLife',1,90],['herd','barn','牧场清晨','照顾羊群1次','ranch',1,110],['kill','gold','矿道守望','安全结算击败3只怪物','adv',3,170],['care','heart','伙伴时光','有效照护宠物1次','t13Tab:1',1,100],['meal','bread','认真生活','有效用餐1次','t13Tab:3',1,90],['plant','farm','新芽计划','播种2次','farm',2,110],['w17wood','work','森林日课','拾取3处伐木资源','w17Explore',3,140],['w17stone','stone','山岩日课','拾取3处采石资源','w17Explore',3,140]
].map(([key,art,name,desc,cmd,goal,xp])=>({id:'d:'+key,key,art,name,desc,cmd,goal,xp,cat:'日常'}));
const q15Weekly=[
 ['harvest','farm','丰收周','累计收获8块地','farm',8,700],['fish','fish','河湾渔讯','成功钓鱼12次','fish',12,800],['kill','gold','地下远征','安全结算击败20只怪物','adv',20,1100],['work','work','勤劳一周','完成8次工作或职业委托','hall',8,800],['care','heart','伙伴陪伴周','有效照护宠物7次','t13Tab:1',7,650],['plant','farm','春耕计划','播种12次','farm',12,700],['w18event','book','山海委托周','完成5次野外委托','w17Explore',5,800]
].map(([key,art,name,desc,cmd,goal,xp])=>({id:'w:'+key,key,art,name,desc,cmd,goal,xp,cat:'周常'}));
const q15Story=Array.from({length:5},(_,i)=>({id:'s:'+i,key:'story'+i,cat:'主线',art:'book',goal:1,xp:[650,900,1200,1500,2000][i],cmd:'storyOpen:'+i,tier:2}));
const q15All=[...q15Missions,...q15Daily,...q15Weekly,...q15Story];
const q15ById=new Map(q15All.map(q=>[q.id,q]));
const q15Num=(n,max=1000000000)=>Number.isFinite(n)?Math.min(max,Math.max(0,Math.floor(n))):0;
const q15Sum=a=>Array.isArray(a)||ArrayBuffer.isView(a)?Array.from(a).reduce((n,x)=>n+q15Num(x),0):0;
const q15Keys=[...new Set(q15All.map(q=>q.key))];
function q15CleanCounts(v){return Object.fromEntries(q15Keys.map(k=>[k,q15Num(v?.[k])]))}
function q15Normalize(raw,day,week,metrics){
 const cleanClaims=(v,prefix)=>Object.fromEntries(Object.keys(v&&typeof v==='object'?v:{}).filter(k=>k.startsWith(prefix)&&q15ById.has(k)&&v[k]===1).map(k=>[k,1]));
 const period=(v,id,prefix)=>{const same=Number.isInteger(v?.id)&&v.id>=id;return {id:same?v.id:id,base:same?q15CleanCounts(v.base):q15CleanCounts(metrics),claimed:same?cleanClaims(v.claimed,prefix):{},xp:same?q15Num(v.xp):0}};
 return {claimed:{...cleanClaims(raw?.claimed,'m:'),...cleanClaims(raw?.claimed,'s:')},daily:period(raw?.daily,day,'d:'),weekly:period(raw?.weekly,week,'w:'),events:{care:q15Num(raw?.events?.care),meal:q15Num(raw?.events?.meal)},total:q15Num(raw?.total),count:q15Num(raw?.count),tracked:q15ById.has(raw?.tracked)?raw.tracked:''}
}
function q15Progress(q,state,metrics,quotaCounts){
 const p=q.id[0],v=q15Num(metrics[q.key]);
 if(p==='d'){if(['harvest','fish','shift','job','sell','herd'].includes(q.key))return q15Num(quotaCounts?.[q.key]);return Math.max(0,v-q15Num(state.daily.base[q.key]))}
 if(p==='w')return Math.max(0,v-q15Num(state.weekly.base[q.key]));
 return v
}
function q15Reward(q,level){return q.id.startsWith('d:')||q.id.startsWith('w:')?Math.round(q.xp*(1+Math.min(3,Math.floor((level-1)/25)))):q.xp}
function q15Decision(q,state,metrics,quotaCounts,xp,level,cap){
 if(!q)return {error:'任务不存在'};
 const kind=q.id[0],p=kind==='d'?state.daily:kind==='w'?state.weekly:state,claimed=p.claimed;
 if(claimed[q.id])return {error:'奖励已领取'};
 if(kind==='d'&&Object.keys(claimed).length>=5)return {error:'今日已结算5项日常'};
 if(kind==='w'&&Object.keys(claimed).length>=4)return {error:'本周已结算4项周常'};
 if(q15Progress(q,state,metrics,quotaCounts)<q.goal)return {error:'任务尚未完成'};
 if(xp>=cap)return {error:'当前角色已满级，奖励保留'};
 return {gain:Math.min(cap-xp,q15Reward(q,level)),kind}
}

// The original WASM state and adventure XP stay authoritative.
function q15Metrics(){
 const l=life(),f=ftState(),cp=cpState(),st=storyState(),p=pfState(),current=advState(),all=[l.adventure,...familyState().children.map(c=>c.adventure)].filter(Boolean),sum=k=>all.reduce((n,a)=>n+q15Num(a[k]),0),arrays=k=>all.reduce((n,a)=>n+q15Sum(a[k]),0);
 const v={plant:S.planted,harvest:S.harvests,land:f.open,soil:q15Sum(f.lv),fish:S.fish,kill:sum('kills'),depth:arrays('mineBest'),clear:arrays('clears'),win:sum('wins'),work:S.jobs+S.shifts,job:S.jobs,shift:S.shifts,sell:S.sold,build:S.builds,chat:q15Sum(l.chats),rapport:q15Sum(st.rapport),visit:S.visits,donate:q15Sum(cp.donated),community:q15Sum(cp.done),pet:(petRoster(current).toString(2).match(/1/g)||[]).length+(l.pet?1:0),care:q15Num(l.quest15?.events?.care),meal:q15Num(l.quest15?.events?.meal),machine:p.machine.filter(m=>m.owned).length};
 st.arcs.forEach((a,i)=>v['story'+i]=a.claimed?1:0);for(const k of ['wood','stone','grass','gather','craft','explore'])v['w17'+k]=q15Num(l.world17?.counts?.[k]);v.w18world=q15Num(l.world17?.counts?.explore);v.w18build=q15Num(l.world17?.counts?.build);v.w18event=q15Num(l.world17?.counts?.event);
 return q15CleanCounts(v)
}
const q15Checked=new WeakSet();
function q15State(metrics=q15Metrics()){const l=life(),day=dayReal(),week=Math.floor((day+3)/7),raw=l.quest15;if(!raw||!q15Checked.has(raw)||raw.daily.id<day||raw.weekly.id<week){l.quest15=q15Normalize(raw,day,week,metrics);q15Checked.add(l.quest15)}return l.quest15}
function q15Claimed(q,s){return (q.id[0]==='d'?s.daily:q.id[0]==='w'?s.weekly:s).claimed[q.id]===1}
function q15Name(q){return q.id.startsWith('s:')?storyArcs[Number(q.id.slice(2))].n:q.name}
function q15Desc(q){return q.id.startsWith('s:')?'完成八幕剧情及原有报酬结算':q.desc}
let q15Tab=0,q15Filter='全部',q15ShowDone=false;
const q15Tabs=['推荐','主线','日常','周常','历练','已追踪'];
function q15Card(q,s,m,d,a){const done=q15Claimed(q,s),n=Math.min(q.goal,q15Progress(q,s,m,d)),ready=n>=q.goal&&!done,dec=q15Decision(q,s,m,d,a.xp,advLv(a),xpAt(100)),xp=q15Reward(q,advLv(a));return '<article class="q15Card'+(ready?' ready':'')+'"><div class="q15CardTop">'+icon(q.art,34)+'<div><small>'+q.cat+(s.tracked===q.id?' · 已追踪':'')+'</small><h3>'+town13Esc(q15Name(q))+'</h3></div><b class="q15XP">+'+xp+' EXP</b></div><p>'+town13Esc(q15Desc(q))+' · '+q.goal+'</p><div class="q15Progress"><div class="t13Track"><i style="width:'+Math.round(n/q.goal*100)+'%"></i></div><span>'+n+'/'+q.goal+'</span></div><div class="q15Actions">'+(done?'<span class="q15Done">已完成</span>':btn('q15Go:'+q.id,'前往')+btn('q15Track:'+q.id,s.tracked===q.id?'取消追踪':'追踪')+btn('q15Claim:'+q.id,ready&&dec.error?dec.error:'领取经验','good',!!dec.error))+'</div></article>'}
function q15Page(tab=q15Tab){q15Tab=clamp(Number(tab)||0,0,5);const a=advState(),m=q15Metrics(),s=q15State(m),d=quota().counts,lv=advLv(a),next=lv===100?1:xpAt(lv+1)-xpAt(lv),progress=lv===100?1:a.xp-xpAt(lv);let list=[];
 if(q15Tab===0){list=q15All.filter(q=>!q15Claimed(q,s)&&!q15Decision(q,s,m,d,a.xp,lv,xpAt(100)).error).slice(0,12);if(!list.length)list=[...q15Story,...q15Daily,...q15Missions.filter(q=>q.tier===0)].filter(q=>!q15Claimed(q,s)).slice(0,10)}
 else if(q15Tab===1)list=q15Story;
 else if(q15Tab===2)list=q15Daily;
 else if(q15Tab===3)list=q15Weekly;
 else if(q15Tab===4)list=q15Missions.filter(q=>q15Filter==='全部'||q.cat===q15Filter);
 else list=s.tracked?[q15ById.get(s.tracked)].filter(Boolean):[];
 if(q15Tab===4&&!q15ShowDone)list=list.filter(q=>!q15Claimed(q,s));
 const categories=['全部',...new Set(q15Tracks.map(t=>t[1]))];
 const controls=q15Tab===4?'<div class="q15Filters">'+categories.map((n,i)=>button('q15Filter:'+i,n,'q15Chip'+(n===q15Filter?' selected':''))).join('')+button('q15ToggleDone',q15ShowDone?'隐藏已完成':'显示已完成','q15Chip')+'</div>':'';
 const notes=q15Tab===2?'每日最多结算5项，现实时间 UTC+8 00:00 重置。':q15Tab===3?'每周最多结算4项，UTC+8 周一重置；从本周首次登录或动作开始记录。':q15Tab===1?'保留原有五条八幕剧情；结算剧情后领取角色经验。':q15Tab===4?'终身历练按实际累计进度完成，全家共享一次性领奖记录。':'所有奖励进入当前角色的原有战斗经验，任务不新增金币。';
 custom('冒险手账 · 任务中心','<div class="q15Hero"><div>'+icon('p00',50)+'</div><section><small>当前角色 · '+town13Esc(prefs.name)+'</small><h2>Lv.'+lv+' <span>冒险成长</span></h2>'+town13Meter('经验',progress,next,'gold')+'</section><aside class="q15Total"><b>'+s.count+'</b><small>累计领奖</small><b>'+s.total+'</b><small>任务经验</small></aside></div><div class="q15Summary"><span>日常 '+Object.keys(s.daily.claimed).length+'/5</span><span>周常 '+Object.keys(s.weekly.claimed).length+'/4</span><span>历练 '+Object.keys(s.claimed).length+'/'+(q15Missions.length+q15Story.length)+'</span></div><div class="q15Tabs">'+q15Tabs.map((n,i)=>button('q15Tab:'+i,n,'q15Chip'+(q15Tab===i?' selected':''))).join('')+'</div><p class="q15Note">'+notes+'</p>'+controls+(q15Tab===1?strip(btn('q15StoryJournal','进入原版剧情手账','good')):'')+'<div class="q15Grid">'+(list.length?list.map(q=>q15Card(q,s,m,d,a)).join(''):'<p class="q15Empty">暂无任务。可在历练中选择新的目标。</p>')+'</div>');$('#modal').classList.add('q15Modal');save()
}
function q15Claim(id){const a=advState();if(S.crime||testMode||zoneSession||a.run||a.arena)return toast('请结束当前战斗或特殊状态后领取');const m=q15Metrics(),s=q15State(m),q=q15ById.get(id),r=q15Decision(q,s,m,quota().counts,a.xp,advLv(a),xpAt(100));if(r.error)return toast(r.error);const lv=advLv(a),p=r.kind==='d'?s.daily:r.kind==='w'?s.weekly:s;p.claimed[id]=1;if(p!==s)p.xp+=r.gain;s.count++;s.total+=r.gain;a.xp+=r.gain;if(s.tracked===id)s.tracked='';save();hud();q15Page();toast('任务完成 · +'+r.gain+' EXP'+(advLv(a)>lv?' · 升至 Lv.'+advLv(a):''))}
const q15OldDispatch=dispatch;
dispatch=function(cmd){
 const op=cmd.split(':')[0],arg=cmd.slice(op.length+1);
 if(!S.crime&&!zoneSession&&!motor&&arLayer.hidden&&pfLayer.hidden&&!aw){
  if(op==='questsLife'||op==='q15Tab')return q15Page(op==='questsLife'?0:Number(arg));
  if(op==='q15StoryJournal'){ $('#modal').classList.remove('q15Modal');return storyJournal()}
  if(op==='q15Filter'){q15Filter=['全部',...new Set(q15Tracks.map(t=>t[1]))][Number(arg)]||'全部';return q15Page(4)}
  if(op==='q15ToggleDone'){q15ShowDone=!q15ShowDone;return q15Page(4)}
  if(op==='q15Track'){const s=q15State();if(q15ById.has(arg)){s.tracked=s.tracked===arg?'':arg;save();q15Tracker()}return q15Page()}
  if(op==='q15Claim')return q15Claim(arg);
  if(op==='q15Go'){const q=q15ById.get(arg);if(q){$('#modal').classList.remove('q15Modal');return q15OldDispatch(q.cmd)}return}
 }
 if(op==='close')$('#modal').classList.remove('q15Modal');
 if(testMode||S.crime||op==='familySwitch'||op==='load'||op==='confirmLoad')return q15OldDispatch(cmd);
 const s=q15State(),l=life(),pet=l.pet,care=['feedPet','playPet','washPet','healPet'].includes(op),meal=['meal','t13Drink','eat','truckEat'].includes(op);
 const before=care&&pet?[pet.food,pet.health,pet.mood,pet.clean]:meal?[l.hunger,S.energy]:null;
 const out=q15OldDispatch(cmd);
 if(before&&l===life()){const after=care&&l.pet?[l.pet.food,l.pet.health,l.pet.mood,l.pet.clean]:meal?[l.hunger,S.energy]:[];if(after.some((v,i)=>Number(v)>Number(before[i]))){s.events[care?'care':'meal']++;save()}}
 return out
};
const q15OldClose=closeMenu;closeMenu=function(){const out=q15OldClose();$('#modal').classList.remove('q15Modal');return out};
const q15TrackEl=document.createElement('button');q15TrackEl.id='q15Tracker';q15TrackEl.className='panel';q15TrackEl.type='button';q15TrackEl.dataset.do='q15Tab:5';q15TrackEl.hidden=true;document.body.append(q15TrackEl);
function q15Tracker(){try{const m=q15Metrics(),s=q15State(m),q=q15ById.get(s.tracked);if(!q||q15Claimed(q,s)){q15TrackEl.hidden=true;return}const n=Math.min(q.goal,q15Progress(q,s,m,quota().counts));q15TrackEl.innerHTML=icon(q.art,22)+'<span><b>'+town13Esc(q15Name(q))+'</b><small>'+n+'/'+q.goal+(n>=q.goal?' · 可领取':'')+'</small></span>';q15TrackEl.hidden=false}catch(e){q15TrackEl.hidden=true;console.error('Quest tracker',e)}}
const q15OldHUD=paintGrowthHUD;paintGrowthHUD=()=>{q15OldHUD();try{q15Tracker()}catch(e){console.error('Quest HUD',e)}};
q15State();q15Tracker();
