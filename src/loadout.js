const glyphs=[
 'M18 3Q20 11 25 14Q31 25 17 29Q1 27 8 14L12 18Q10 9 18 3ZM16 14Q10 24 16 26Q23 24 16 14Z',
 'M16 3L28 8V15Q27 24 16 30Q5 24 4 15V8ZM16 7V25Q23 21 24 15V11Z',
 'M4 24L8 10L13 15L17 4L21 15L28 9L26 24ZM9 27H25',
 'M16 2V30M4 9L28 23M4 23L28 9M11 6L16 10L21 6M11 26L16 22L21 26M5 14L10 13L9 7M23 25L22 19L27 18M5 18L10 19L9 25M23 7L22 13L27 14',
 'M12 4H20V12H28V20H20V28H12V20H4V12H12Z',
 'M3 9H18Q29 9 24 4M7 15H26Q32 15 29 10M3 21H18Q25 21 21 27Q17 30 15 26',
 'M16 2L20 12L30 16L20 20L16 30L12 20L2 16L12 12ZM4 4L9 9M24 24L28 28M4 28L8 24M24 8L28 4',
 'M22 4Q4 6 5 18Q9 34 27 23Q11 21 22 4ZM24 9L25 12L29 13L25 14L24 17L23 14L20 13L23 12Z',
 'M17 3H25L18 13H27L8 30L13 19H5Z',
 'M16 2L27 12L24 24L16 30L8 24L5 12ZM5 12H27M16 2L11 12L16 30L21 12Z'
];
function qRune(i){
 const color=['#ff9d72','#88d9ff','#ffd582','#88f4e6','#9be4a9','#b8f6bf','#ffdc8a','#ff91b6','#d4b0ff','#a5bfff'][i];
 return '<svg aria-hidden="true" class="rune" viewBox="0 0 40 40" style="color:'+color+'"><path fill="currentColor" opacity=".10" d="M20 1L37 10V30L20 39L3 30V10Z"/><path d="M20 2L36 11V29L20 38L4 29V11Z" stroke="currentColor" opacity=".48" fill="none"/><path transform="translate(4 4)" d="'+glyphs[i]+'" fill="currentColor" fill-rule="evenodd" fill-opacity="'+([3,5,9].includes(i)?0:.65)+'" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/></svg>'
}
const qNote=s=>'<div class="qNote">'+s+'</div>';
const qHero=(i,title,sub)=>'<div class="qHero">'+qRune(i)+'<div><b>'+title+'</b><small>'+sub+'</small></div></div>';
function qPanel(title,h){custom(title,'<div class="qPage">'+h+'</div>')}
function qNav(op){
 return '<div class="qNav">'+[['adv','营地'],['advBuild','配招'],['advTalent','天赋'],['advBooks','书铺'],['advGear','战备']].map(([c,n])=>btn(c,n,op===c?'good':'')).join('')+'</div>'
}
function talentPage(){
 const a=advState(),used=a.traits.length,free=Q.points(a)-used,lock=!!(a.run||a.arena);
 let h=qNav('advTalent')+qHero(6,'天赋 · 还可选 '+free+' 次','Lv.'+advLv(a)+'　'+(free?'可重复强化同一天赋':used<11?'下一次选择在 Lv.'+Q.gates[used]:'已点满')+'　累计击败 '+a.kills+' 只');
 h+='<div class="qPath">'+Q.gates.map((l,i)=>'<i class="'+(i<used?'lit':i<Q.points(a)?'open':'')+'">'+l+'</i>').join('')+'</div>';
 h+=qNote(lock?'战斗中已锁定天赋。':a.traits.length?a.traits.map((x,i)=>Q.gates[i]+'级 '+Q.talents[x][0]).join('　·　'):'1 级任选一项，以后每 10 级再选一次，满级共 11 次。战斗外可免费重选。');
 h+='<div class="qList">'+Q.talents.map(([n,d,k],i)=>qLine([5,4,9,1,7,6,2,0,8,3][i],n+'　'+(Q.rank(a,i)?'×'+Q.rank(a,i):k),d,btn('advPoint:'+i,Q.rank(a,i)?'强化':'选择','good',lock||!free))).join('')+'</div>'+strip(btn('advUndo','撤回上次选择','',lock||!used),btn('advRespec','重选全部','',lock||!used),btn('advBuild','搭配技能','good'));
 qPanel('天赋成长',h)
}
function qLine(i,label,info,actions){
 return '<div class="qLine">'+qRune(i)+'<div><b>'+label+'</b><small>'+info+'</small></div><div class="qButtons">'+actions+'</div></div>'
}
function buildPage(sel=0,shop=false){
 const a=advState(),busy=!!(a.run||a.arena);
 sel=clamp(sel,0,3);
 let h=qNav(shop?'advBooks':'advBuild');
 if(shop)h+=qHero(9,'技能书商城','金币购书后在配招页学习，怪物和首领也会掉书。');
 else h+='<div class="qDeck">'+a.slots.map((id,j)=>btn('advBuild:'+j,(id<0?'<span>＋</span>':qRune(id))+'<b>'+(j+1)+' · '+(Q.skills[id]?.[0]||'空槽')+'</b><small>'+(id<0?'待装入':Q.skills[id][1]+' 蓝')+'</small>',sel===j?'picked':'')).join('')+'</div>'+
 qNote(busy?'战斗中锁定配招。':'当前选中第 '+(sel+1)+' 槽。自动战斗从左到右优先施放，蓝量不足或都在冷却时普攻回 3 蓝。')+
 strip(btn('advUnset:'+sel,'清空此槽','',busy||a.slots[sel]<0),btn('advBooks','购买技能书','good'));
 let order=Q.skills.map((_,i)=>i);
 if(!shop)order.sort((x,y)=>(a.books[y]*2+a.known[y])-(a.books[x]*2+a.known[x]));
 h+='<div class="qList">';
 for(const i of order){
  const [n,mp,cd,price,k,desc]=Q.skills[i],on=a.slots.indexOf(i),known=a.known[i],book=a.books[i];
  let act;
  if(known)act=shop?btn('advBuild','已学会'):btn('advSet:'+i+':'+sel,on===sel?'已装入':on>=0?'交换':'装入','good',busy||on===sel);
  else if(book)act=btn('advLearn:'+i+':'+sel,'学习','good',busy);
  else act=btn('advBookBuy:'+i+':'+sel,price+' 金购书','',busy||S.money<price);
  h+=qLine(i,n+' · '+(book?'待学习':on>=0?'第 '+(on+1)+' 槽':k),mp+' 蓝 · 冷却 '+cd+' 回合<br>'+desc,act)
 }
 qPanel(shop?'技能书商城':'技能搭配',h+'</div>')
}
function buildCommand(op,i,t){
 const a=advState(),lock=!!(a.run||a.arena);
 if(op==='advTalent'){talentPage();return true}
 if(op==='advBuild'||op==='advBooks'){buildPage(i,op==='advBooks');return true}
 if(op==='advOnline'||op==='advLootMode'){onlinePage(i);return true}
 if(op==='advJoin'){joinZone(i);return true}
 if(!['advPoint','advRespec','advUndo','advLearn','advSet','advUnset','advBookBuy'].includes(op))return false;
 if(lock){toast('战斗期间无法调整');return true}
 if(['advPoint','advRespec','advUndo'].includes(op)){
  if(op==='advPoint'&&Q.talents[i]&&a.traits.length<Q.points(a))a.traits.push(i);
  else if(op==='advRespec')a.traits=[];
  else if(op==='advUndo')a.traits.pop();
  asave();talentPage();return true
 }
 if(op==='advUnset'&&i>=0&&i<4){a.slots[i]=-1;t=i}
 if(Q.skills[i]&&t>=0&&t<4){
  if(op==='advBookBuy'&&!a.known[i]&&!a.books[i]&&spend(Q.skills[i][3],0)){a.books[i]=1;toast('购书成功，点「学习」掌握技能')}
  if(op==='advLearn'&&a.books[i]&&!a.known[i]){
   a.books[i]=0;a.known[i]=1;const empty=a.slots.indexOf(-1);
   if(empty!==-1){t=a.slots[t]<0?t:empty;a.slots[t]=i}
   toast('学会'+Q.skills[i][0]+(empty!==-1?' · 已装入第 '+(t+1)+' 槽':' · 选择槽位装入'))
  }
  if(op==='advSet'&&a.known[i]){const old=a.slots.indexOf(i);if(old>=0)a.slots[old]=a.slots[t];a.slots[t]=i}
 }
 asave();buildPage(t);if(op==='advSet')$('#body').scrollTop=0;
 return true
}
function chooseMine(first=0){
 const a=advState();
 let h=qHero(4,'和平区 · 晶矿山脉','四大矿区，每区30层；探索房间、敲碎岩石，寻找隐藏楼梯。和平区不会被其他玩家攻击。')+qNote('自动战斗仅在接近怪物时触发。物品手动拾取，安全撤离才结算。每5层检查点在安全撤离后开放。战利品需安全撤离后出售。小怪掉装备 1.2%，首领 5.5%，寻宝可提高概率。');
 for(const i of [...new Set([first,0,1,2,3])]){
  const p=minePlan(a,i),boss=aenemy(i,2,advLv(a));
  h+=qLine([4,1,8,2][i],adepth[i][0]+' · Lv.'+depthReq[i],p.reason||boss[0]+' · '+boss[1]+' 生命'+(p.buy?'<br>含首次购镐 198 金':''),btn('advEnter:'+i,p.reason?'未开放':(p.price+p.fee)+' 金进入','good',!!p.reason))
  if(!p.reason&&mineCheckpoint(a,i))h+=strip(...Array.from({length:mineCheckpoint(a,i)/5},(_,j)=>btn('advEnter:'+i+':'+((j+1)*5),'电梯 '+((j+1)*5)+'层')));
 }
 qPanel('和平区',h+strip(btn('advSupply','一键补齐战备 · '+mineSupplyPlan(a).cost+' 金','',!!a.arena||S.money<mineSupplyPlan(a).cost))+strip(btn('advTalent','天赋'),btn('advBuild','配招'),btn('advPet','战宠')))
}
const riskInfo='败方只损失一件估值 ≤ 500 金的装备，或本级经验条的 5% 以内（最多 100，不掉级）。宠物、技能、房产不受影响。';
function aarpage(){
 const a=advState(),r=a.arena,l=advLv(a);
 if(a.run)return toast('先撤离和平区');
 if(r?.enemy)return r.ver===4?(r.team.winner!==null?arLocalFinish(r.team):arenaTeamPage(r.team,0,false)):awOpen('arena');
 if(r){
  const o=opponent(r.lv),xp=Math.min(Q.xpRisk(o.xp),xpAt(100)-a.xp);
  let h=qHero(2,'对决胜利 · 选一项带走','本地对手 '+o.name+'　Lv.'+r.lv);
  h+=Q.lootOptions(o).map(({s,t},i)=>qLine(6,aname(s,t),'估值 '+acost(s,t)+' 金',btn('advClaim:'+i,'带走','good'))).join('');
  return qPanel('选择战利品',h+strip(btn('advClaim:-1','经验 +'+xp,'good',!xp),btn('advClaim:-2','放弃')))
 }
 let h=qHero(8,'战斗区 · 赤砂原','Lv.'+l+'　战力 '+fightScore(a)+'　'+a.wins+' 胜 / '+a.losses+' 负')+qNote(riskInfo)+strip(btn('advOnline','进入真人区','good'),btn('adv','返回和平营地'));
 h+='<h3>回合制擂台 · AI 陪练</h3>'+qNote('双方角色与全部上阵宠物独立行动；选目标、技能、防御后提交回合。认输按战败结算。');
 for(const lv of new Set([Math.max(1,l-2),l,Math.min(100,l+2)])){
  const o=opponent(lv);h+=qLine(o.slots[0],o.name+' · Lv.'+lv,o.b.hp+' 生命 · '+o.b.attack+' 攻击 · '+Q.talents[o.traits[0]][0],btn('advDuel:'+lv,'强制开战','war'))
 }
 qPanel('战斗区',h)
}
