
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
function gStat(s,t){return s===7?'匹配'+ag[t-1]+'枪械 · 20发':s===8?'生命恢复 +'+aheals[t-1]:['攻击','攻击','防御','防御','额外容量','容量','采矿加成'][s]+' +'+astats[s][t]}
const gMoney=n=>'<span class="gearMoney">'+n.toLocaleString()+' 金币</span>';
function gTabs(k,mode){return '<div class="gearNav">'+btn('adv','返回营地')+btn('advShop','装备商',mode==='shop'?'good':'')+btn('advGear','我的战备',mode==='gear'?'good':'')+btn('advForge','制造炉',mode==='forge'?'good':'')+'</div><div class="gearCats">'+gLabels.map((n,i)=>btn((mode==='forge'?'advForge:':'advShop:')+i,gearArt(i,1)+'<span>'+n+'</span>',i===k?'good':'')).join('')+'</div>'}
function gFrame(title,html){custom(title,'<div class="gearScreen">'+html+'</div>')}
function gItem(a,s,t,mode){
 const owned=s<7&&aown(a,s,t),equipped=owned&&a.eq[s]===t,locked=!canTier(a,t),rec=mode==='forge'?arecipe(s,t):null,cmd=mode==='forge'?'advForgeDetail:':'advGearDetail:';
 let line=equipped?'已佩戴':owned?'已入库':locked?'Lv.'+levelReq[t]+' 解锁':'Lv.'+levelReq[t]+' 可使用';
 return '<div class="gearCard tier'+t+'"><div class="gearItemTop"><span>'+ag[t-1]+'</span><small>'+line+'</small></div>'+btn(cmd+s+':'+t,gearArt(s,t),'gearPreview')+'<strong>'+aname(s,t)+'</strong><small>'+gStat(s,t)+'</small><div class="gearCardFoot">'+(owned?'<small>已拥有</small>':mode==='forge'?gMoney(rec.gold):t===4?'<small>稀有材料制造</small>':gMoney(acost(s,t)))+btn(cmd+s+':'+t,'详情','good')+'</div></div>'
}
ashop=function(s=0){const a=advState();s=ai(s,8);gFrame('矿区装备铺',gTabs(s,'shop')+'<div class="gearBanner"><div><strong>'+gLabels[s]+'</strong><small>'+gShort[s]+' · 四档品质</small></div><span>Lv.'+advLv(a)+'</span></div><div class="gearGrid">'+[1,2,3,4].map(t=>gItem(a,s,t,'shop')).join('')+'</div><p class="gearNote">普通0级、中级10级、高级20级、特级30级。特级不直接出售，需矿洞稀有材料制造。</p>')};
aforge=function(s=0){const a=advState();s=ai(s,8);gFrame('熔岩制造炉',gTabs(s,'forge')+'<div class="gearBanner furnace"><strong>熔炼与制造</strong><small>金币 + 矿洞材料 · '+gLabels[s]+'</small></div><div class="gearGrid">'+[1,2,3,4].map(t=>gItem(a,s,t,'forge')).join('')+'</div><p class="gearNote">点击装备详情查看具体配方，材料不足不能制造。</p>')};
function gDetail(s,t,mode='shop'){
 if(s<0||s>8||t<1||t>4)return;const a=advState(),owned=s<7&&aown(a,s,t),on=owned&&a.eq[s]===t,locked=!canTier(a,t),busy=!!a.run||!!a.arena,rec=arecipe(s,t),forge=mode==='forge';
 let h='<div class="gearNav">'+btn((forge?'advForge:':'advShop:')+s,'返回列表')+btn('advGear','我的战备')+'</div><div class="gearHero tier'+t+'">'+gearArt(s,t)+'<div><span>'+ag[t-1]+' · '+gLabels[s]+'</span><h3>'+aname(s,t)+'</h3><small>使用等级 Lv.'+levelReq[t]+' · '+(locked?'尚未解锁': '已解锁')+'</small></div></div><div class="gearStat"><strong>'+gStat(s,t)+'</strong><small>'+gShort[s]+'</small>';
 if(s<7){const current=a.eq[s],delta=astats[s][t]-astats[s][current];h+='<small>当前：'+(current?aname(s,current):'未佩戴')+' · 属性 '+(delta>=0?'+':'')+delta+'</small>'}
 else h+='<small>库存 '+(s===7?a.ammo[t-1]+'发':a.med[t-1]+'瓶')+'</small>';h+='</div>';
 if(forge||t===4){h+='<div class="gearRecipe"><strong>制造配方</strong>'+rec.mat.map((n,i)=>n?'<div class="'+(a.mat[i]>=n?'enough':'missing')+'"><span>'+amats[i]+'</span><b>'+a.mat[i]+' / '+n+'</b></div>':'').join('')+'</div>'}
 if(owned)h+='<div class="gearBuyBar"><span>'+ (on?'已佩戴':locked?'已拥有 · 等级不足':'已拥有 · 可佩戴')+'</span>'+btn('advEquip:'+s+':'+t,on?'已佩戴':'佩戴','good',on||locked||busy)+'</div>';
 else if(!forge&&t===4)h+='<div class="gearBuyBar"><span>特级仅制造</span>'+btn('advForgeDetail:'+s+':'+t,'查看制造','good')+'</div>';
 else {const cost=forge?rec.gold:acost(s,t);h+='<div class="gearBuyBar">'+gMoney(cost)+btn((forge?'advCraft:':'advBuy:')+s+':'+t,forge?'确认制造':'确认购买','good',forge?!ahas(a,rec):S.money<cost)+'</div>'}
 h+='<p class="gearNote">'+(locked?'可提前获得装备，但未达到等级不能佩戴或使用。':'购买和制造会扣除金币，装备可在战备仓库中管理。')+'</p>';gFrame('装备详情',h)
}
function gDoll(a){
 const part=(s,x,y,w)=>'<g transform="translate('+x+' '+y+') scale('+w/64+')">'+(a.eq[s]?gearArt(s,a.eq[s]).replace(/^<svg[^>]*>/,'').replace(/<\/svg>$/,''):'')+'</g>';
 return '<svg class="gearDoll" viewBox="0 0 140 175" shape-rendering="crispEdges"><ellipse cx="70" cy="157" rx="36" ry="8" fill="#161e26"/><rect x="48" y="88" width="44" height="42" fill="#46505a"/><rect x="47" y="127" width="20" height="26" fill="#39414d"/><rect x="73" y="127" width="20" height="26" fill="#39414d"/><rect x="44" y="150" width="24" height="7" fill="#292b32"/><rect x="72" y="150" width="24" height="7" fill="#292b32"/><rect x="39" y="81" width="13" height="32" fill="#c89971"/><rect x="88" y="81" width="13" height="32" fill="#c89971"/><rect x="51" y="34" width="38" height="37" fill="#d6a579"/><rect x="48" y="29" width="44" height="12" fill="#785c42"/><rect x="58" y="47" width="5" height="7" fill="#2f3339"/><rect x="77" y="47" width="5" height="7" fill="#2f3339"/>'+part(5,68,65,52)+part(3,35,65,70)+part(4,38,77,64)+part(2,37,12,66)+part(0,76,96,64)+part(1,0,96,55)+'</svg>'
}
function gSlot(a,s){const t=a.eq[s];return btn('advGearSlot:'+s,'<span class="gearSlotIcon tier'+(t||0)+'">'+(t?gearArt(s,t):'<span class="gearEmpty">＋</span>')+'</span><small>'+gLabels[s]+'</small><b>'+(t?aname(s,t):'未佩戴')+'</b>','gearSlot')}
agear=function(){const a=advState(),b=stats(a);let h='<div class="gearNav">'+btn('adv','返回营地')+btn('advShop','装备商')+btn('advForge','制造炉')+'</div><div class="gearBanner"><div><strong>战备仓库 · Lv.'+advLv(a)+'</strong><small>战力 '+fightScore(a)+' · 负重 '+acap(a)+'</small></div>'+gMoney(gearValue(a.eq))+'</div><div class="gearLoadout"><div>'+[2,3,4].map(s=>gSlot(a,s)).join('')+'</div><div class="gearModel">'+gDoll(a)+'<small>装备预览</small></div><div>'+[0,1,5].map(s=>gSlot(a,s)).join('')+'</div></div><div class="gearBottomSlot">'+gSlot(a,6)+'</div><div class="gearMiniStats"><span>攻击 <b>'+b.attack+'</b></span><span>防御 <b>'+b.armor+'</b></span><span>法强 <b>'+b.magic+'</b></span></div><h3>弹药 / 药品</h3><div class="gearSupplies">';
 for(let s=7;s<=8;s++)for(let t=1;t<=4;t++)h+=btn('advGearDetail:'+s+':'+t,gearArt(s,t)+'<small>'+ag[t-1]+gLabels[s]+'</small><b>×'+(s===7?a.ammo[t-1]:a.med[t-1])+'</b>','gearSupply tier'+t);
 h+='</div><h3>矿物仓库</h3><div class="gearMats">'+amats.map((n,i)=>'<div><span>'+n+'</span><b>×'+a.mat[i]+'</b>'+(aval[i]?btn('advSell:'+i,'出售','',!a.mat[i]):'<small>制造材料</small>')+'</div>').join('')+'</div>';gFrame('我的战备',h)};
function gSlotPage(s){if(s<0||s>6)return;const a=advState();let h='<div class="gearNav">'+btn('advGear','返回战备')+btn('advShop:'+s,'购买装备')+'</div><div class="gearBanner"><strong>'+gLabels[s]+'装备槽</strong><small>选择已拥有的装备</small></div><div class="gearGrid">';
 for(let t=1;t<=4;t++)if(aown(a,s,t)){const on=a.eq[s]===t;h+='<div class="gearCard tier'+t+'"><div class="gearItemTop"><span>'+ag[t-1]+'</span><small>Lv.'+levelReq[t]+'</small></div>'+gearArt(s,t)+'<strong>'+aname(s,t)+'</strong><small>'+gStat(s,t)+'</small>'+btn('advEquip:'+s+':'+t,on?'已佩戴':canTier(a,t)?'佩戴':'等级不足','good',on||!canTier(a,t)||!!a.run||!!a.arena)+'</div>'}
 if(!a.owned[s])h+='<p class="gearNote">当前没有此类装备，请到装备商购买。</p>';gFrame('装备选择',h+'</div>')}
const gearOldCommand=advCommand;
advCommand=function(cmd){const [op,ss,tt]=cmd.split(':'),s=Number(ss),t=Number(tt);if(['advGearDetail','advForgeDetail','advGearSlot'].includes(op)){if(Number.isInteger(s)){if(op==='advGearSlot')gSlotPage(s);else if(Number.isInteger(t))gDetail(s,t,op==='advForgeDetail'?'forge':'shop')}return true}return gearOldCommand(cmd)};
