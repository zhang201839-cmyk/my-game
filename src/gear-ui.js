
// v9.3.1: hand-drawn pixel inventory sprites and actual equipment storefront.
const gColors=[['#b5a68b','#655b50','#e3d7ad'],['#76b6c9','#355f77','#cbf1ed'],['#b598d9','#5a416e','#edcaff'],['#e8ba5f','#87512f','#fff1ad']];
const gLabels=['枪械','刀具','头盔','胸甲','胸挂','背包','矿镐','子弹','回血药'];
const gShort=['远程武器','近战武器','头部防御','身体防御','扩充负重','战利品容量','采矿工具','匹配枪械','恢复生命'];
function gearArt(s,t=1){
 const [c,d,l]=gColors[t-1],o='#302e37',m='#677078';let a='';
 const r=(x,y,w,h,color)=>{a+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+color+'"/>'};
 const p=(points,color)=>{a+='<polygon points="'+points+'" fill="'+color+'"/>'};
 if(s===0){ // fictional ranged weapons
  if(t===1){p('8,25 18,25 18,20 43,20 43,24 60,24 60,32 39,32 36,37 30,37 26,45 18,45 20,33 8,33',o);r(10,27,13,4,d);r(21,22,20,8,c);r(43,26,15,4,m);r(22,23,17,2,l);r(23,33,7,10,d)}
  else if(t===2){p('4,25 14,21 28,21 28,16 40,16 40,21 52,21 52,25 61,25 61,33 48,33 45,36 36,36 34,49 25,49 24,34 15,34 13,38 4,38',o);r(6,27,13,7,d);r(20,23,27,10,c);r(29,18,10,4,l);r(48,27,11,4,m);r(28,34,6,12,d);r(23,24,18,2,l)}
  else if(t===3){p('4,25 12,20 24,20 28,13 43,13 45,20 57,20 63,27 59,36 43,36 38,44 29,44 25,37 13,37 5,42',o);r(8,26,17,7,d);p('24,22 45,22 53,26 48,33 27,33',c);r(30,16,11,5,l);r(51,24,8,9,m);p('29,35 39,35 34,42 30,42',d);r(30,25,12,5,'#d4b6ff');r(33,26,6,3,'#f5e9ff')}
  else {p('3,28 12,17 24,17 29,10 44,10 49,17 59,17 64,28 60,37 45,37 42,48 31,51 25,38 13,38 5,43',o);p('7,29 15,20 29,23 43,17 57,20 61,28 57,33 42,33 36,45 31,44 27,34 14,34 8,38',d);p('17,22 25,22 31,14 43,14 48,21 56,21 59,28 49,31 30,31 21,35',c);r(33,19,10,7,l);r(35,21,6,3,'#fff9d4');r(49,24,10,3,l);r(15,25,8,3,l)}
 }else if(s===1){const width=t===1?4:t===2?6:t===3?8:10;p('10,50 17,43 12,38 17,33 23,38 47,'+(19-width)+' 57,8 55,21 30,45 35,50 30,55 24,49 16,58',o);p('25,39 49,'+(20-width)+' 55,11 52,21 29,43',c);p('25,39 49,'+(20-width)+' 55,11 47,25 28,42',l);p('13,50 20,43 24,47 17,54',d);r(15,36,5,5,c);r(29,47,5,5,c);if(t>=3){r(40,24,5,5,'#eef3ff');r(45,19,4,4,l)}}
 else if(s===2){p('9,44 9,26 15,15 24,9 40,9 51,16 56,27 56,45 49,52 39,52 39,41 25,41 25,52 15,52',o);p('13,42 13,27 19,18 26,13 39,13 48,19 52,28 52,43 47,48 43,48 43,37 21,37 21,48 17,48',c);p('17,26 22,18 28,15 38,15 44,19 47,25 31,22',l);r(13,32,39,5,d);r(21,37,22,7,'#243d47');r(24,38,16,2,t>=3?l:'#a6bbc0');if(t===4){p('17,19 11,9 23,14 29,6 35,14 46,10 42,20',c);r(29,14,6,7,l)}}
 else if(s===3||s===4){p('7,19 20,11 26,15 38,15 44,11 57,19 53,31 48,29 48,53 16,53 16,29 11,31',o);p('12,21 21,15 27,20 37,20 43,15 52,21 48,27 44,26 44,49 20,49 20,26 16,27',d);r(23,21,18,10,c);r(25,22,14,2,l);if(s===3){p('22,33 42,33 42,44 32,49 22,44',c);r(24,35,16,3,l);r(24,40,16,3,d);if(t>=3){r(29,26,6,7,l);r(31,28,2,3,'#f5f5e9')}}else{for(let i=0;i<3;i++){r(20+i*8,30,8,16,o);r(21+i*8,31,6,12,c);r(21+i*8,31,6,3,l)}r(17,46,30,4,d)}}
 else if(s===5){p('13,17 22,17 22,11 42,11 42,17 50,17 55,25 55,51 48,57 15,57 9,51 9,26',o);r(25,14,14,5,c);p('14,27 20,20 44,20 50,28 50,49 45,53 19,53 14,49',c);r(19,23,26,8,l);r(19,34,26,16,d);r(22,36,20,10,c);r(22,36,20,3,l);r(13,27,4,19,d);r(47,27,4,19,d);r(29,29,6,15,o);r(29,35,6,4,l);if(t>=3){r(5,33,8,15,d);r(51,33,8,15,d);r(7,34,5,3,l);r(52,34,5,3,l)}}
 else if(s===6){p('10,52 15,57 43,25 49,25 57,31 60,26 53,15 40,9 24,9 16,14 18,20 28,16 39,19',o);p('13,52 16,54 43,23 39,21',d);p('19,14 28,12 41,12 51,17 56,25 50,22 43,20 30,16 20,17',c);r(29,13,11,2,l)}
 else if(s===7){for(let i=0;i<3;i++){const x=13+i*14,y=10+i%2*6;p([x,y+10,x+4,y,x+8,y+10,x+8,y+40,x,y+40].join(','),o);r(x+2,y+11,4,24,c);r(x+2,y+11,2,20,l);r(x+1,y+34,6,4,d)}}
 else{p('23,8 41,8 41,20 48,26 48,50 42,56 22,56 16,50 16,26 23,20',o);r(25,11,14,9,d);r(24,21,16,6,l);r(20,28,24,21,c);r(24,31,16,16,'#f5e7da');r(29,33,6,12,'#a84946');r(26,36,12,6,'#a84946');r(20,49,24,3,d)}
 if(t===4){r(4,9,2,6,l);r(2,11,6,2,l);r(59,47,2,6,l);r(57,49,6,2,l)}
 return '<svg class="gearArt" viewBox="0 0 64 64" shape-rendering="crispEdges" aria-hidden="true">'+a+'</svg>'
}
function gStat(s,t){return s===7?'匹配'+ag[t-1]+'枪械 · 20发':s===8?'生命恢复 +'+aheals[t-1]:['攻击','攻击','防御','防御','容量与三倍生命','容量和生命','法强和采矿'][s]+' +'+astats[s][t]}
const gMoney=n=>'<span class="gearMoney">'+n.toLocaleString()+' 金币</span>';
function gTabs(k,mode){return '<div class="gearNav">'+btn('adv','营地')+btn('advBooks','技能书')+btn('advShop','装备商',mode==='shop'?'good':'')+btn('advGear','我的战备',mode==='gear'?'good':'')+btn('advForge','制造炉',mode==='forge'?'good':'')+'</div><div class="gearCats">'+gLabels.map((n,i)=>btn((mode==='forge'?'advForge:':'advShop:')+i,gearArt(i,1)+'<span>'+n+'</span>',i===k?'good':'')).join('')+'</div>'}
function gFrame(title,html){custom(title,'<div class="gearScreen">'+html+'</div>')}
function gItem(a,s,t,mode){
 const rec=mode==='forge'?arecipe(s,t):null,cmd=mode==='forge'?'advForgeDetail:':'advGearDetail:';
 let line=s<7?'生效 ×'+a.gear[s][t-1]:'库存 ×'+(s===7?a.ammo:a.med)[t-1];
 return '<div class="gearCard tier'+t+'"><div class="gearItemTop"><span>'+ag[t-1]+'</span><small>'+line+'</small></div>'+btn(cmd+s+':'+t,gearArt(s,t),'gearPreview')+'<strong>'+aname(s,t)+'</strong><small>'+gStat(s,t)+'</small><div class="gearCardFoot">'+(mode==='forge'?gMoney(rec.gold):t===4?'<small>稀有材料制造</small>':gMoney(marketPrice(s,t)))+btn(cmd+s+':'+t,'详情','good')+'</div></div>'
}
function ashop(s=0){const a=advState();s=ai(s,8);gFrame('矿区装备铺',gTabs(s,'shop')+'<div class="gearBanner"><div><strong>'+gLabels[s]+'</strong><small>'+gShort[s]+' · 四档品质</small></div><span>Lv.'+advLv(a)+'</span></div><div class="gearGrid">'+[1,2,3,4].map(t=>gItem(a,s,t,'shop')).join('')+'</div><p class="gearNote">同款可重复购买，所有装备入库即生效。特级装备来自制造和稀有掉落。</p>')};
function aforge(s=0){const a=advState();s=ai(s,8);gFrame('熔岩制造炉',gTabs(s,'forge')+'<div class="gearBanner furnace"><strong>熔炼与制造</strong><small>金币 + 矿洞材料 · '+gLabels[s]+'</small></div><div class="gearGrid">'+[1,2,3,4].map(t=>gItem(a,s,t,'forge')).join('')+'</div><p class="gearNote">点击装备详情查看具体配方，材料不足不能制造。</p>')};
function gDetail(s,t,mode='shop'){
 if(s<0||s>8||t<1||t>4)return;const a=advState(),locked=s===8&&!canTier(a,t),busy=!!a.run||!!a.arena,rec=arecipe(s,t),forge=mode==='forge';
 let h='<div class="gearNav">'+btn((forge?'advForge:':'advShop:')+s,'返回列表')+btn('advGear','我的战备')+'</div><div class="gearHero tier'+t+'">'+gearArt(s,t)+'<div><span>'+ag[t-1]+' · '+gLabels[s]+'</span><h3>'+aname(s,t)+'</h3><small>'+(s<7?'同款可叠加':s===7?'对应品质的远程普攻':'使用等级 Lv.'+levelReq[t])+'</small></div></div><div class="gearStat"><strong>'+gStat(s,t)+'</strong><small>'+gShort[s]+'</small>';
 if(s<7)h+='<small>已生效 ×'+a.gear[s][t-1]+' · 同类合计 +'+Q.total(a,s)+'</small>';
 else h+='<small>库存 '+(s===7?a.ammo[t-1]+'发':a.med[t-1]+'瓶')+'</small>';h+='</div>';
 if(forge||t===4){h+='<div class="gearRecipe"><strong>制造配方</strong>'+rec.mat.map((n,i)=>n?'<div class="'+(a.mat[i]>=n?'enough':'missing')+'"><span>'+amats[i]+'</span><b>'+a.mat[i]+' / '+n+'</b></div>':'').join('')+'</div>'}
 if(!forge&&t===4)h+='<div class="gearBuyBar"><span>特级可制造</span>'+btn('advForgeDetail:'+s+':'+t,'查看制造','good')+'</div>';
 else {const cost=forge?rec.gold:marketPrice(s,t);h+='<div class="gearBuyBar">'+gMoney(cost)+btn((forge?'advCraft:':'advBuy:')+s+':'+t,forge?'确认制造':'确认购买','good',busy||!warehouseRoom(s)||(forge?!ahas(a,rec):S.money<cost))+'</div>'}
 h+='<p class="gearNote">'+(locked?'未达到等级不能使用药品。':'购买或制造后自动入库。装备属性按全部持有数量累加。')+'</p>';gFrame('装备详情',h)
}
function gDoll(a){
 const part=(s,x,y,w)=>'<g transform="translate('+x+' '+y+') scale('+w/64+')">'+(a.eq[s]?gearArt(s,a.eq[s]).replace(/^<svg[^>]*>/,'').replace(/<\/svg>$/,''):'')+'</g>';
 return '<svg class="gearDoll" viewBox="0 0 140 175" shape-rendering="crispEdges"><ellipse cx="70" cy="157" rx="36" ry="8" fill="#161e26"/><rect x="48" y="88" width="44" height="42" fill="#46505a"/><rect x="47" y="127" width="20" height="26" fill="#39414d"/><rect x="73" y="127" width="20" height="26" fill="#39414d"/><rect x="44" y="150" width="24" height="7" fill="#292b32"/><rect x="72" y="150" width="24" height="7" fill="#292b32"/><rect x="39" y="81" width="13" height="32" fill="#c89971"/><rect x="88" y="81" width="13" height="32" fill="#c89971"/><rect x="51" y="34" width="38" height="37" fill="#d6a579"/><rect x="48" y="29" width="44" height="12" fill="#785c42"/><rect x="58" y="47" width="5" height="7" fill="#2f3339"/><rect x="77" y="47" width="5" height="7" fill="#2f3339"/>'+part(5,68,65,52)+part(3,35,65,70)+part(4,38,77,64)+part(2,37,12,66)+part(0,76,96,64)+part(1,0,96,55)+'</svg>'
}
function gSlot(a,s){const t=a.eq[s];return btn('advGearSlot:'+s,'<span class="gearSlotIcon tier'+(t||0)+'">'+(t?gearArt(s,t):'<span class="gearEmpty">＋</span>')+'</span><small>'+gLabels[s]+'</small><b>'+(t?'合计 ×'+a.gear[s].reduce((x,y)=>x+y,0):'未收集')+'</b>','gearSlot')}
function agear(){const a=advState(),b=stats(a);let h='<div class="gearNav">'+btn('adv','营地')+btn('warehouse','全家仓库')+btn('advBooks','技能书')+btn('advShop','装备商')+btn('advForge','制造炉')+'</div><div class="gearBanner"><div><strong>全装叠加 · Lv.'+advLv(a)+'</strong><small>战力 '+fightScore(a)+' · 负重 '+acap(a)+'</small></div>'+gMoney(gearValue(a))+'</div><div class="gearLoadout"><div>'+[2,3,4].map(s=>gSlot(a,s)).join('')+'</div><div class="gearModel">'+gDoll(a)+'<small>全 ' +gearCount(a)+' 件生效</small></div><div>'+[0,1,5].map(s=>gSlot(a,s)).join('')+'</div></div><div class="gearBottomSlot">'+gSlot(a,6)+'</div><div class="gearMiniStats"><span>攻击 <b>'+b.attack+'</b></span><span>防御 <b>'+b.armor+'</b></span><span>法强 <b>'+b.magic+'</b></span></div><h3>弹药 / 药品</h3><div class="gearSupplies">';
 for(let s=7;s<=8;s++)for(let t=1;t<=4;t++)h+=btn('advGearDetail:'+s+':'+t,gearArt(s,t)+'<small>'+ag[t-1]+gLabels[s]+'</small><b>×'+(s===7?a.ammo[t-1]:a.med[t-1])+'</b>','gearSupply tier'+t);
 h+='</div><h3>矿物及战利品 · 估值 '+coins(lootWorth(a.mat))+' 金</h3>'+mineLootCards(a.mat,false)+strip(btn('advLootMarket','前往回收商','good'));gFrame('我的战备',h)};
function gSlotPage(s){
 if(s<0||s>6)return;const a=advState();
 let h='<div class="gearNav">'+btn('advGear','返回战备')+btn('advShop:'+s,'购买装备')+btn('advForge:'+s,'制造')+'</div><div class="gearBanner"><strong>'+gLabels[s]+' · 合计 +'+Q.total(a,s)+'</strong><small>全部生效</small></div><div class="gearGrid">';
 for(let t=1;t<=4;t++)h+=gItem(a,s,t,'shop');
 gFrame('装备叠加',h+'</div>')
}

const lootShapes={
 junk:'<path d="M9 29 19 8 27 20 44 12 39 42 21 47Z" fill="currentColor"/><path d="M19 8 21 47 39 42" stroke="#fff" opacity=".5"/>',
 bolt:'<path d="m12 9 12-5 9 8-4 10 19 20-8 8-20-19-10 4-6-10Z" fill="currentColor"/>',
 battery:'<rect x="10" y="14" width="43" height="35" rx="5" fill="currentColor"/><path d="M18 8h9v7h-9zM37 8h9v7h-9z" fill="currentColor"/><path d="m33 19-10 15h9l-3 10 13-17H31z" fill="#29363a"/>',
 chip:'<rect x="11" y="10" width="42" height="44" rx="4" fill="currentColor"/><rect x="23" y="22" width="20" height="21" rx="2" fill="#293b3b"/><path d="M4 18h11M4 28h11M4 38h11M4 48h11M50 18h10M50 28h10M50 38h10M50 48h10" stroke="currentColor" stroke-width="3"/>',
 coil:'<circle cx="31" cy="31" r="23" fill="none" stroke="currentColor" stroke-width="9"/><circle cx="31" cy="31" r="11" fill="none" stroke="currentColor" stroke-width="5"/><path d="M44 49 57 56" stroke="currentColor" stroke-width="5"/>',
 can:'<rect x="15" y="10" width="35" height="45" rx="6" fill="currentColor"/><rect x="22" y="24" width="21" height="17" rx="2" fill="#33474a"/><path d="M19 8h26" stroke="currentColor" stroke-width="5"/>',
 tool:'<path d="M9 9 21 8 26 18 18 25 40 46 48 44 55 51 48 58 36 56 12 31 6 22Z" fill="currentColor"/>',
 dial:'<circle cx="32" cy="34" r="23" fill="currentColor"/><circle cx="32" cy="34" r="18" fill="#24373a"/><path d="M32 18v16l12 7" stroke="currentColor" stroke-width="3" fill="none"/><rect x="27" y="5" width="10" height="7" fill="currentColor"/>',
 lamp:'<path d="M32 7a18 18 0 0 1 13 30l-5 8H24l-5-8A18 18 0 0 1 32 7Z" fill="currentColor"/><path d="M25 48h14m-12 5h10" stroke="currentColor" stroke-width="4"/>',
 gear:'<path d="M26 5h12l2 8 7 3 8-2 6 11-6 6v6l6 6-6 10-8-2-7 3-2 7H26l-2-7-7-3-8 2-6-10 6-6v-6l-6-6 6-11 8 2 7-3Z" fill="currentColor"/><circle cx="32" cy="33" r="11" fill="#26383c"/>',
 radio:'<rect x="13" y="17" width="38" height="41" rx="5" fill="currentColor"/><path d="M20 18V4" stroke="currentColor" stroke-width="4"/><rect x="19" y="23" width="26" height="14" rx="2" fill="#28393c"/><path d="M21 43h22m-22 5h22" stroke="#28393c" stroke-width="2"/>',
 lens:'<circle cx="32" cy="32" r="25" fill="currentColor"/><circle cx="32" cy="32" r="17" fill="#293d53"/><circle cx="30" cy="29" r="12" fill="#628ca3"/><path d="M20 28q1-9 11-9" stroke="#e6f7ff" stroke-width="3" fill="none"/>',
 medal:'<path d="M16 5h12l4 17 5-17h12l-8 28H24Z" fill="currentColor"/><circle cx="32" cy="42" r="18" fill="currentColor"/><path d="m32 30 4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1Z" fill="#705f44"/>',
 tube:'<rect x="21" y="7" width="22" height="49" rx="10" fill="currentColor"/><rect x="21" y="8" width="22" height="10" rx="2" fill="#566b75"/><path d="M25 34h14v10q0 8-7 8t-7-8Z" fill="#e0e8c4"/>',
 gem:'<path d="m32 5 21 12 6 19-27 24L5 36l6-19Z" fill="currentColor"/><path d="M32 5 22 27 5 36l27 24 10-33 11-10" stroke="#fff" opacity=".45" fill="none" stroke-width="2"/>'
};
function mineLootIcon(i){const k=i<12?'gem':mineCollectibles[i-12][4];return '<svg viewBox="0 0 64 64" class="mineLootIcon" style="color:'+lootColors[lootRarity(i)]+'" aria-hidden="true">'+lootShapes[k]+'</svg>'}
function mineLootCards(arr,sell=false,bag=false){const ids=amats.map((_,i)=>i).filter(i=>arr[i]>0).sort((a,b)=>aval[b]-aval[a]||a-b);return ids.length?'<div class="mineLootGrid">'+ids.map(i=>'<article class="mineLootCard" style="--loot:'+lootColors[lootRarity(i)]+'"><div class="mineLootTop">'+mineLootIcon(i)+'<b>×'+arr[i]+'</b></div><strong>'+amats[i]+'</strong><small>'+lootNames[lootRarity(i)]+' · '+lootCells(i)+'格/件</small><span>'+(aval[i]?coins(aval[i])+' 金/件':'制造材料')+'</span><b class="mineLootValue">'+(aval[i]?coins(aval[i]*arr[i])+' 金':'不可回收')+'</b>'+(sell&&aval[i]?strip(btn('advLootSell:'+i+':1','卖1'),btn('advLootSell:'+i+':'+arr[i],'全卖','good')):bag?btn('advLootDiscard:'+i,'丢弃1件',''):'' )+'</article>').join('')+'</div>':hint('暂时没有战利品')}
function mineLootPage(bag=false){const a=advState();if(bag&&!a.run)return advPage();const arr=bag?a.run.loot:a.mat;custom(bag?'探险背包 · 战利品':'矿区回收商 · 战利品', '<div class="mineLootBanner"><small>'+(bag?'尚未撤离 · 失败将失去本次战利品':'已安全入库 · 回收按物品固定价值结算')+'</small><strong>'+coins(lootWorth(arr))+' 金币</strong><small>'+(bag?aload(a.run)+' / '+acap(a)+' 格 · 可丢弃低价值物品':'按单价从高到低 · 可逐件或整组出售')+'</small></div>'+mineLootCards(arr,!bag,bag)+strip(btn(bag?'close':'adv',bag?'继续探索':'返回营地','good'),!bag?btn('warehouse','全家仓库'):'',!bag?btn('advGear','我的战备'):''))}

let mineOpenSite=0;
function mineContainerPage(site){const a=advState(),r=a.run,stock=r?.containers?.[site];if(!r||!stock)return;mineOpenSite=site;const grid=(arr,bag)=>{let ids=amats.map((_,i)=>i).filter(i=>arr[i]>0).sort((a,b)=>aval[b]-aval[a]);return '<div class="pxSlots">'+ids.map(i=>button(bag?'advLootInspect:'+i:'advLootTake:'+site+':'+i,mineLootIcon(i)+'<small>'+arr[i]+'</small><em>'+aval[i]+'金</em>','pxSlot',!bag&&aload(r)+lootCells(i)>acap(a),amats[i]+' · '+lootCells(i)+'格')).join('')+Array.from({length:Math.max(0,24-ids.length)},()=>'<span class="pxSlot empty"></span>').join('')+'</div>'};custom('搜索 · '+mineSiteLabel(r,site),'<div class="pxInventory"><div class="pxInvTop"><b>'+mineSiteLabel(r,site)+'</b><span>'+coins(lootWorth(stock))+' 金</span></div><div class="pxInvLabel">容器 · 点击物品直接拾取</div>'+grid(stock,false)+'<div class="pxInvLabel">背包 '+aload(r)+' / '+acap(a)+' 格 · '+coins(lootWorth(r.loot))+' 金</div>'+grid(r.loot,true)+'<div class="pxDetail"><section>上方为尚未拾取的物品，下方为已拾取的物品。点击背包格可查看或丢弃。</section></div><div class="pxActions">'+button('close','继续探索','pxSmall')+button('advLootBag','背包详情','pxSmall')+'</div></div>')}

function lootCommand(cmd){const [op,x,y]=cmd.split(':'),i=Number(x),n=Number(y),a=advState();if(op==='advLootInspect'){const r=a.run;if(r&&Number.isInteger(i)&&r.loot[i]>0){custom('搜索 · 背包物品','<div class="pxInventory"><div class="pxDetail"><div>'+mineLootIcon(i)+'</div><section><b>'+amats[i]+'</b><small>'+aval[i]+' 金/件 · '+lootCells(i)+'格 · 数量 '+r.loot[i]+'</small></section></div><div class="pxActions">'+button('advLootDiscard:'+i,'丢弃1件','pxSmall')+button('advLootBack','返回容器','pxSmall')+'</div></div>')}return true}if(op==='advLootBack'){mineContainerPage(mineOpenSite);return true}if(op==='advLootTake'){const r=a.run,stock=r?.containers?.[i];if(!r||!Number.isInteger(i)||i<0||i>=mineSlots||!Number.isInteger(n)||n<0||n>=amats.length||!stock)return true;if(stock[n]>0&&aload(r)+lootCells(n)<=acap(a)){if(aloot(a,r,n,1)){stock[n]--;asave();toast('拾取 '+amats[n]+' · '+aval[n]+' 金')}}mineContainerPage(i);return true}if(op==='advLootBag'){mineLootPage(true);return true}if(op==='advLootMarket'){if(a.run||a.arena){toast('请先完成探索或战斗');return true}mineLootPage();return true}
 if(op==='advLootDiscard'){if(a.run&&Number.isInteger(i)&&i>=0&&i<amats.length&&a.run.loot[i]>0){a.run.loot[i]--;asave()}if(a.run?.containers?.[mineOpenSite]&&$('#heading').textContent.includes('搜索'))mineContainerPage(mineOpenSite);else mineLootPage(true);return true}
 if(op==='advLootSell'){if(a.run||a.arena)return true;if(Number.isInteger(i)&&i>=0&&i<amats.length&&Number.isInteger(n)&&n>0&&aval[i]>0&&a.mat[i]>=n){const gold=aval[i]*n;if(S.money+gold<=1000000000){a.mat[i]-=n;set('money',S.money+gold);set('earnings',Math.min(1000000000,S.earnings+gold));asave();toast('回收 '+amats[i]+' ×'+n+' · +'+gold+' 金币')}}mineLootPage();return true}return false}

const gearOldCommand=advCommand;
advCommand=function(cmd){if(cmd.startsWith('advLoot')&&lootCommand(cmd))return true;const [op,ss,tt]=cmd.split(':'),s=Number(ss),t=Number(tt);if(['advGearDetail','advForgeDetail','advGearSlot'].includes(op)){if(Number.isInteger(s)){if(op==='advGearSlot')gSlotPage(s);else if(Number.isInteger(t))gDetail(s,t,op==='advForgeDetail'?'forge':'shop')}return true}return gearOldCommand(cmd)};
