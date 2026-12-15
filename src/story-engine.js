
 // v9.5 authored story engine. Never depend on current UI to restore saved data.
 function storyNormalize(v){
  const num=(n,max)=>Number.isInteger(n)?Math.max(0,Math.min(max,n)):0;
  return {rapport:Array.from({length:8},(_,i)=>num(v?.rapport?.[i],100)),seen:Array.from({length:8},(_,i)=>Array.from({length:3},(_,j)=>num(v?.seen?.[i]?.[j],1000000000))),memory:Array.from({length:8},(_,i)=>Array.from({length:3},(_,j)=>Number.isInteger(v?.memory?.[i]?.[j])?Math.max(-1,Math.min(2,v.memory[i][j])):-1)),arcs:Array.from({length:5},(_,i)=>{
   const a=v?.arcs?.[i],p=num(a?.p,8),pending=a?.pending;
   return {p,started:!!a?.started||p>0,score:Number.isInteger(a?.score)?Math.max(-24,Math.min(24,a.score)):0,evidence:num(a?.evidence,7),history:Array.from({length:p},(_,j)=>num(a?.history?.[j],2)),follow:Array.from({length:p},(_,j)=>num(a?.follow?.[j],2)),pending:p<8&&Number.isInteger(pending)&&pending>=0&&pending<3?pending:null,act:num(a?.act,3),claimed:p===8&&!!a?.claimed}
  })};
 }
 function storyState(){const l=life();return l.story||(l.story=storyNormalize(null))}
 const storyBits=n=>[1,2,4].filter(k=>n&k).length;
 const storyAvailable=i=>Number.isInteger(i)&&i>=0&&i<8&&!isDead(i)&&!(i===4&&S.grave);
 const storyFace=i=>i<3?'p'+(i+1)+'0':i===3?'p60':i===4?'p80':'p50';
 const storySpeaker=i=>storyAvailable(i)?i:3;
 const storyEnds=[
  ['花车重返广场 · 联合庆典','缩小的庆典 · 商户仍有希望','熄灯的花车 · 商户要求补偿'],
  ['白帆新生 · 安稳的酒店','试营业 · 债务仍待化解','空荡大堂 · 经营信任受损'],
  ['档案归来 · 雾夜散去','暂缓结案 · 继续核查','遗留争议 · 证据不足'],
  ['互助之家 · 自愿共建','小型试点 · 尚待扩展','分歧中的家庭 · 互助暂停'],
  ['星陨公会 · 公平契约','试行章程 · 矿区待复核','矿区争端 · 公会失去信任']
 ];
 function storyRank(a){return a.score>=12&&storyBits(a.evidence)>=2&&a.act?0:a.score>=3?1:2}
 function storyReward(q,a){return Math.floor(q.reward*[1,.7,.4][storyRank(a)])}
 function storyCommit(){save();hud()}
 function storyPanel(title,html,i=0){custom(title,scene(i===3?'police':i===7?'court':'home','剧情对话')+html);if(inside)showSheet()}
 const storyClues=[
  [['订单编号F-20，印章时间14:10；原单F-20写着次日06:00。两份记录编号相同。','哪一点值得进一步核验？',['两份记录时间不同','花的颜色不同','箱子重量相同'],0],['收货条记载20箱，接收方签名是中间商。','这份材料能直接证明什么？',['司机身份','有中间商签收','货物已被偷窃'],1],['发货登记与收货条编号一致，付款账户与原订单不同。','哪一项可以关联两份记录？',['船名','天气','相同编号'],2]],
  [['旧租约附页有一笔未结维修债务，主合同没有列出。','签约前应确认什么？',['债务归属及金额','酒店装饰','客人姓名'],0],['预算表列出漏水维修和大厅装饰两类支出。','优先核验哪类项目？',['墙纸颜色','漏水维修','门牌样式'],1],['排班表显示前台每晚仅一人，同时有多份客诉。','下一步怎样核实？',['只改宣传文案','取消投诉记录','核对高峰客流和工时'],2]],
  [['信封邮戳为前日19:20，但正文未写交寄人。','邮戳支持哪项判断？',['处理时间','寄信人身份','盗档者姓名'],0],['渡船提前停航，末名乘客登记时间早于停航。','可以确定什么？',['乘客就是盗档者','登记发生在停航前','所有证词都真实'],1],['磨坊时钟慢20分钟，目击者用墙钟记时。','怎样校正？',['减去20分钟','保持不变','加上20分钟'],2]],
  [['需求清单中独居者、育儿家庭和宠物家庭都有不同需求。','怎样设计规则？',['允许自愿选择服务','只照顾育儿家庭','统一规定时间'],0],['照护排班显示周二早上空缺，其他时段已有人员。','应优先处理什么？',['周末宣传','周二早上缺口','增加重复班次'],1],['预算将照护物资、培训和管理费分开。','怎样保证透明？',['公布家庭隐私','拒绝监督','公布分类支出与凭证'],2]],
  [['矿工求助信提到入口拥堵和撤离指示不清。','应先核验什么？',['撤离通道与标识','矿石价格','花店订单'],0],['两块相似矿石登记编号不同，检测结果也不同。','交易时应依据什么？',['卖家口头承诺','样本编号及检测结果','矿石颜色'],1],['公会章程写明自愿参赛、退出权和安全责任。','比赛前应确认什么？',['装备颜色','对手姓名','规则与风险告知'],2]]
 ];
 // Action requirements genuinely consume town resources or time; all arcs have a free alternative.
 const storyActs=[
  [['捐交番茄2份与河鱼2条',0,20,0,()=>S.items[3]>=2&&S.items[9]>=2,()=>{S.items[3]-=2;S.items[9]-=2}],['出资300金币补贴摊位',300,15,0,()=>true,()=>{}],['志愿协助搬运与登记',0,90,15,()=>true,()=>{}]],
  [['支付400金币维修基金',400,20,0,()=>true,()=>{}],['提交酒店库存2份',0,15,0,()=>life().hotelOwned&&life().hotelStock>=2,()=>{life().hotelStock-=2}],['亲自清点客房与排班',0,100,15,()=>true,()=>{}]],
  [['提交三份完整核验记录',0,20,0,a=>storyBits(a.evidence)===3,()=>{}],['出资180金币复印归档',180,30,0,()=>true,()=>{}],['志愿逐页整理社区档案',0,100,10,()=>true,()=>{}]],
  [['捐赠宠物粮和清洁包各一份',0,20,0,()=>life().goods[1]>=1&&life().goods[2]>=1,()=>{life().goods[1]--;life().goods[2]--}],['支付240金币互助基金',240,20,0,()=>true,()=>{}],['亲自参与社区照护排班',0,90,15,()=>true,()=>{}]],
  [['提交一次实际矿洞通关记录',0,15,0,()=>advState().clears.some(n=>n>0),()=>{}],['出资350金币建设安全标识',350,20,0,()=>true,()=>{}],['志愿维护矿区安全标识',0,100,15,()=>true,()=>{}]]
 ];
 function storyJournal(){
  const st=storyState();let h=hint('故事主线 · 八幕连续任务，每幕两轮决策。证据、承诺、资源投入和居民信任共同决定不同结局。');
  storyArcs.forEach((q,i)=>{let a=st.arcs[i],next=q.steps[a.p];h+=row('book',q.n+' · '+a.p+'/8',q.sub+'<br>'+(a.p===8?storyEnds[i][storyRank(a)]+(a.claimed?' · 已结算':' · 待结算'):a.started?(a.pending!==null?'待完成第二轮沟通：':'下一步：')+next.title+' · '+storyNPC[storySpeaker(next.npc)].name:'尚未接取'),btn('storyOpen:'+i,a.p===8?'查看结局':a.started?'继续调查':'了解任务','good'),38)});
  h+=strip(btn('storyResidents','居民对话'),btn('oldQuests','旧版经营委托'),btn('book','原有手账'),btn('close','返回'));
  custom('晴川故事手账 · 五条主线',h)
 }
 function storyResidents(){
  const s=storyState();custom('晴川居民 · 自由交流',hint('每位居民有独立话题、回答反馈和长期记忆。每日同一话题仅首次增加信任。')+storyNPC.map((n,i)=>row(storyFace(i),n.name+' · '+n.job,storyAvailable(i)?'交流信任 '+s.rapport[i]+'/100':'当前不可见',btn('storyNPC:'+i,'面对面聊天','good',!storyAvailable(i)),44)).join('')+strip(btn('questsLife','故事手账'),btn('heart','恋爱关系'),btn('close','返回')))
 }
 function storyNPCPage(i,topic=-1,choice=-1){
  if(!storyAvailable(i))return toast('这位居民当前不在小镇');
  const n=storyNPC[i],s=storyState(),r=s.rapport[i];let h=row(storyFace(i),n.name+' · '+n.job,'交流信任 '+r+'/100 · '+(r>=70?'知己':r>=30?'熟悉':'初识'),'',52);
  if(topic<0){let mem=s.memory[i].findIndex(x=>x>=0);h+=dialog((mem<0?'初次见面。':('上回你说「'+n.topics[mem].opts[s.memory[i][mem]][0]+'」，我还记得。'))+n.intro);h+=n.topics.map((t,j)=>row('heart',t.name,s.seen[i][j]?'聊过 · 可以回顾':'新的话题',btn('storyTopic:'+i+':'+j,'聊聊','good'))).join('')}
  else{const t=n.topics[topic];if(!t)return storyNPCPage(i);h+=dialog(t.opening);if(choice<0)h+=t.opts.map((o,j)=>row('book',o[0],'',btn('storyReply:'+i+':'+topic+':'+j,'回答','good'))).join('');else h+=dialog('你：'+t.opts[choice][0]+'<br>'+n.name+'：'+t.opts[choice][1])+hint('回答已记入居民记忆。')+strip(btn('storyNPC:'+i,'继续聊其他话题','good'))}
  const arcs=storyArcs.map((q,j)=>{const a=s.arcs[j],step=q.steps[a.p];return step&&storySpeaker(step.npc)===i?row('book',q.n,'当前剧情：'+step.title,btn('storyOpen:'+j,a.started?'继续任务':'接取任务','good')):''}).join('');
  if(arcs)h+='<h3>与我有关的委托</h3>'+arcs;
  h+=strip(i<3?btn('person:'+i,'送礼 / 约会 / 求婚'):'',i===3?btn('police','警局业务'):'',i===4?btn('traveler','旅商交易'):'',i===5?btn('thief','失窃事件'):'',i===6?btn('butler','家政服务'):'',i===7?btn('site:court','法院业务'):'',btn('storyResidents','其他居民'),btn('questsLife','任务'),btn('close','结束对话'));
  storyPanel(n.name+' · 多轮对话',h,i)
 }
 function storyOpen(qi){const q=storyArcs[qi],a=storyState().arcs[qi];if(!q||!a)return;
  let h=hint(q.sub+' · 基础报酬 '+q.reward+' 金币');
  if(!a.started){h+=dialog('八幕剧情、每幕两轮沟通、三个现场调查点和三种结局。接取后需要亲自作出决策。')+strip(btn('storyAccept:'+qi,'接取委托','good'),btn('questsLife','返回手账'));return custom(q.n,h)}
  if(a.p===8){const bonus=storyReward(q,a);h+=dialog(storyEnds[qi][storyRank(a)]+'<br>沟通评分 '+a.score+' · 线索 '+storyBits(a.evidence)+'/3 · 实际行动 '+(a.act?'已完成':'未完成'))+hint('本次报酬 '+bonus+' 金币。不能重复领取。')+strip(btn('storyClaim:'+qi,a.claimed?'已结算':'结算 '+bonus+' 金币','good',a.claimed),btn('questsLife','其他故事'))}
  else{const step=q.steps[a.p],i=storySpeaker(step.npc);h+=row(storyFace(i),'第 '+(a.p+1)+' 幕 · '+step.title,'与 '+storyNPC[i].name+' 沟通 · 线索 '+storyBits(a.evidence)+'/3',btn('storyMeet:'+qi,a.pending!==null?'继续第二轮':'前往并交谈','good'),48);h+=hint('当前沟通倾向：'+(a.score>=4?'相互信任':a.score<0?'存在争议':'尚在了解')+'。证据、实际行动和回应方式都会影响结果。');
  q.ev.forEach((v,j)=>h+=row('scroll',v,q.places[j],btn('storyInspect:'+qi+':'+j,a.evidence&(1<<j)?'已核验':'查看现场','',!!(a.evidence&(1<<j)))));
  if(a.p>=3)h+='<h3>实际行动 · '+(a.act?'已完成':'三选一')+'</h3>'+storyActs[qi].map((d,j)=>row('work',d[0],d[1]+'金币 · '+d[2]+'分钟 · '+d[3]+'体力',btn('storyAct:'+qi+':'+j,a.act===j+1?'已完成':'执行','good',!!a.act||!d[4](a)))).join('');
  h+=strip(btn('questsLife','返回手账'),btn('storyResidents','自由聊天'))}
  if(a.history.length){h+='<h3>沟通档案</h3>'+a.history.map((v,j)=>{const s=q.steps[j],opt=s.opts[v];return row('book',(j+1)+' · '+s.title,'你：'+opt[0]+'<br>回应：'+opt[1]+'<br>第二轮：'+['承诺落实','保留复核','暂不承诺'][a.follow[j]],'')}).join('')}
  custom(q.n+' · 调查档案',h)
 }
 function storyMeet(qi,result=false,previous=-1){
  const q=storyArcs[qi],a=storyState().arcs[qi];if(!q||!a||!a.started)return;
  let p=result?previous:a.p,step=q.steps[p];if(!step)return storyOpen(qi);
  const speaker=storySpeaker(step.npc),n=storyNPC[speaker],st=storyState();let h=row(storyFace(speaker),q.n+' · 第 '+(p+1)+' 幕',step.title+' · '+n.name+' · 信任 '+st.rapport[speaker]+'/100','',52);
  if(speaker!==step.npc)h+=hint('原联系人无法出面，由周警官转述其留存材料。');
  h+=dialog(step.opening);
  if(result){const opt=step.opts[a.history[p]];h+=dialog('你：'+opt[0]+'<br>'+n.name+'：'+opt[1])+dialog(['我会记住你的承诺。请用后续行动证明。','我们先保留意见，等证据和记录齐备再确认。','我明白你的立场，但这并不意味着我赞同。'][a.follow[p]])+hint('本幕已存档。')+strip(btn('storyOpen:'+qi,a.p===8?'查看结局':'查看下一幕','good'),btn('storyResidents','继续自由交流'))}
  else if(a.pending===null){if(p>0){const prior=q.steps[p-1].opts[a.history[p-1]];h+=hint('上一幕你选择「'+prior[0]+'」。'+(a.score<0?'居民对你的态度仍有顾虑。':'之前的承诺会影响后续判断。'))}h+=step.opts.map((o,j)=>row('heart',o[0],'',btn('storyChoose:'+qi+':'+p+':'+j,'选择','good'))).join('')}
  else{const opt=step.opts[a.pending];h+=dialog('你：'+opt[0]+'<br>'+n.name+'：'+opt[1])+dialog(a.pending===2?'你的做法引起了顾虑。你愿意接受后续监督，还是坚持自己的立场？':a.pending===1?'协商方案还缺少明确的保障，你愿意继续承担责任吗？':'你提出的方案值得讨论，但如何保证这不是空话？');
  const canVerify=storyBits(a.evidence)>0||st.rapport[speaker]>=15;
  h+=row('heart','承诺落实并承担后续责任','消耗5分钟；承诺会写入档案',btn('storyFollow:'+qi+':'+p+':0','确认','good'))+row('scroll','提出复核或补充证据',canVerify?'已具备信任或至少一项证据':'需要先获得线索或提高该居民信任',btn('storyFollow:'+qi+':'+p+':1','复核','good',!canVerify))+row('book','暂不承诺，保留不同立场','继续剧情，但对方可能降低信任',btn('storyFollow:'+qi+':'+p+':2','继续'))}
  h+=strip(btn('storyOpen:'+qi,'调查档案'),btn('close','稍后再谈'));
  storyPanel(step.title+' · 对话',h,speaker)
 }
 function storyCommand(cmd){
  const [op,x,y,z]=cmd.split(':'),i=Number(x),j=Number(y),k=Number(z);if(op==='oldQuests'){questsLife();return true}
  if(op==='questsLife'){storyJournal();return true}
  if(op==='storyResidents'){storyResidents();return true}
  if(['npcChat','chatNext','storyNPC'].includes(op)){storyNPCPage(i);return true}
  if(op==='storyTopic'){if(storyAvailable(i)&&Number.isInteger(j)&&j>=0&&j<3)storyNPCPage(i,j);return true}
  if(op==='storyReply'){
   if(!storyAvailable(i)||!Number.isInteger(j)||j<0||j>2||!Number.isInteger(k)||k<0||k>2)return true;
   const s=storyState(),l=life();if(!spend(0,5))return true;
   if(s.seen[i][j]!==S.day){s.rapport[i]=Math.min(100,s.rapport[i]+[5,3,1][k]);s.seen[i][j]=S.day;l.chats[i]=Math.min(1000000,l.chats[i]+1);l.fun=Math.min(100,l.fun+2)}
   s.memory[i][j]=k;l.choices[i]=k;storyCommit();storyNPCPage(i,j,k);return true
  }
  if(!['storyOpen','storyAccept','storyMeet','storyChoose','storyFollow','storyInspect','storyVerify','storyAct','storyClaim'].includes(op))return false;
  const q=storyArcs[i],a=storyState().arcs[i];if(!Number.isInteger(i)||!q||!a)return true;
  if(op==='storyOpen'){storyOpen(i);return true}
  if(op==='storyAccept'){if(!a.started){a.started=true;storyCommit()}storyOpen(i);return true}
  if(!a.started)return true;
  if(op==='storyMeet'){const s=q.steps[a.p];if(s){const n=storySpeaker(s.npc),pos=n<3?npcs[n].x:n===3?cop.x:n===4?guest.x:n===5?268:n===6?homeX():1860;go(pos);storyMeet(i)}else storyOpen(i);return true}
  if(op==='storyChoose'){
   if(j!==a.p||j<0||j>=8||a.pending!==null||!Number.isInteger(k)||k<0||k>2)return true;
   if(!spend(0,5))return true;a.pending=k;storyCommit();storyMeet(i);return true
  }
  if(op==='storyFollow'){
   if(j!==a.p||j<0||j>=8||a.pending===null||!Number.isInteger(k)||k<0||k>2)return true;
   const s=q.steps[j],opt=s.opts[a.pending],n=storySpeaker(s.npc),st=storyState();
   if(k===1&&!storyBits(a.evidence)&&st.rapport[n]<15)return toast('先核验一项线索或提高居民信任'),true;
   if(!spend(0,5))return true;
   const v=a.pending,delta=opt[2]+(k===0?1:k===1?1:-1);
   a.history.push(v);a.follow.push(k);a.score=Math.max(-24,Math.min(24,a.score+delta));if(s.clue>=0&&v===0&&k!==2)a.evidence|=1<<s.clue;a.p++;a.pending=null;
   st.rapport[n]=Math.max(0,Math.min(100,st.rapport[n]+delta*2));life().chats[n]=Math.min(1000000,life().chats[n]+1);storyCommit();storyMeet(i,true,j);return true
  }
  if(op==='storyInspect'||op==='storyVerify'){
   if(a.p>=8||!Number.isInteger(j)||j<0||j>2||a.evidence&(1<<j))return true;
   const d=storyClues[i][j];
   if(op==='storyInspect'){go(q.sites[j]);storyPanel(q.places[j]+' · 现场调查',dialog(d[0])+hint(d[1])+d[2].map((v,k)=>row('scroll',v,'',btn('storyVerify:'+i+':'+j+':'+k,'提交判断','good'))).join('')+strip(btn('storyOpen:'+i,'暂不核验')));return true}
   if(!Number.isInteger(k)||k<0||k>2||!spend(0,15))return true;
   if(k!==d[3]){storyCommit();toast('判断有误，请重新阅读材料');storyCommand('storyInspect:'+i+':'+j);return true}
   a.evidence|=1<<j;storyCommit();toast('已获得线索：'+q.ev[j]);storyOpen(i);return true
  }
  if(op==='storyAct'){if(a.p<3||a.p>=8||a.act||!Number.isInteger(j)||j<0||j>2)return true;const d=storyActs[i][j];if(!d[4](a)||!spend(d[1],d[2],d[3]))return true;d[5]();a.act=j+1;storyCommit();toast('已落实实际行动');storyOpen(i);return true}
  if(op==='storyClaim'){if(a.p!==8||a.claimed)return true;const bonus=storyReward(q,a);
   if(!spend(0,0))return true;set('money',Math.min(1000000000,S.money+bonus));set('earnings',Math.min(1000000000,S.earnings+bonus));set('trust',Math.max(0,Math.min(100,S.trust+[8,3,-4][storyRank(a)])));a.claimed=true;storyCommit();storyOpen(i);return true}
  return true
 }
 // NPC sprite hit-testing has priority over buildings; original services remain available via menus.
 const storyMapId=p=>p.id<=3?p.id-1:p.id===6?3:p.id===8?4:5;
 const storyOldAt=at;at=function(x,y){for(const p of [...npcs,...locals()])if(Math.abs(x-p.x)<25&&y>p.y-49&&y<p.y+8){const i=storyMapId(p);if(storyAvailable(i))return 'storyNPC:'+i}return storyOldAt(x,y)};
 const storyOldLabels=labels;labels=function(){storyOldLabels();for(const p of [...npcs,...locals()]){const i=storyMapId(p);if(storyAvailable(i))label(storyNPC[i].name+' · 对话','storyNPC:'+i,()=>p.x,()=>p.y-57)}};
 const storyOldPage=page;page=function(which,i=0){if(S.crime)return storyOldPage(which,i);if(which==='heart'){storyOldPage(which,i);add(strip(btn('storyResidents','所有居民 · 深度对话','good'),btn('questsLife','故事手账')));return}storyOldPage(which,i);if(which==='person'&&storyAvailable(i))add(strip(btn('storyNPC:'+i,'深入交流','good'),btn('questsLife','剧情任务')));if(which==='police')add(strip(btn('storyNPC:3','与周警官对话','good')));if(which==='traveler'&&storyAvailable(4))add(strip(btn('storyNPC:4','与顾平对话','good')))};
 const storyKeys=window.onkeydown;window.onkeydown=function(e){if(!inside&&!aw&&!motor&&!menu&&!S.crime&&e.key.toLowerCase()==='e'){const p=[...npcs,...locals()].find(p=>Math.hypot(hero.x-p.x,hero.y-p.y)<50);if(p){const i=storyMapId(p);if(storyAvailable(i)){e.preventDefault();return dispatch('storyNPC:'+i)}}}return storyKeys(e)};
