// Pure rules shared by the offline game and the online battle zone.
const QuestCombat = (() => {
  const tiers = [1,10,20,30];
  const gates = [1,10,20,30,40,50,60,70,80,90,100];
  const talents = [
    ['疾风','每次普攻叠加 12% 攻速，最多 6 层，累满追击一次。','连击'],
    ['回春','每次行动后回复最大生命的 2%。','续航'],
    ['潮汐','每次行动后额外回复 4 点蓝。','施法'],
    ['磐石','常驻 5% 减伤，先减伤再扣护盾。','坚守'],
    ['汲取','每次命中窃取对方 3% 攻击，单场最多 5 层，最高 60%。','削弱'],
    ['悟性','刷怪和采矿获得的经验增加 25%。','发育'],
    ['寻宝','提高高级装备、技能书和珍稀矿物的掉率。','寻宝'],
    ['百炼','每累计击败 5 只怪物，永久攻击 +1，可追溯过去战绩。','发育'],
    ['共鸣','全部装备的攻击、法强、生命与防御收益增加 15%。','收藏'],
    ['灵契','出战宠物的助攻与法强提升 20%。','召唤']
  ];
  // name, mana, cooldown (turns skipped), book price, role, effect
  const skills = [
    ['星火',12,1,95,'爆发','造成 185% 法强的伤害。'],
    ['晶壁',10,3,140,'护盾','获得 22% 最大生命的护盾，可叠加至 60%。'],
    ['焰心',10,4,180,'强化','接下来 3 次攻击伤害提高 60%。'],
    ['霜缚',14,3,240,'控制','造成 95% 法强伤害，冻结对手 1 次行动。'],
    ['回春术',16,3,270,'治疗','生命低于 70% 时自动施放，恢复 32% 最大生命。'],
    ['追风',8,3,190,'连击','立即普攻两次，触发攻速与连击。'],
    ['碎星',24,2,450,'爆发','造成 320% 法强伤害，打破敌方护盾。'],
    ['月蚀',15,2,320,'吸血','造成 140% 攻击伤害，吸取实际伤害的 55%。'],
    ['雷鸣',18,2,390,'终结','造成 175% 攻击伤害，敌方生命低于 40% 时翻倍。'],
    ['镜海',12,4,410,'防御','未来 3 次受击减伤 40%，并反弹所受伤害的 50%。']
  ];
  const values = [[0,3,6,10,16],[0,2,4,7,11],[0,1,2,3,5],[0,1,3,5,8],[0,1,2,3,5],[0,3,5,8,12],[0,1,2,3,4]];
  const cost = (s,t) => Math.round([180,680,2100,4500][t-1]*[2,1,1,1.6,.7,1,1.1][s]);
  const maxValue = 500;
  const xpAt = l => l<=1 ? 0 : 50*l + 10*l*l;
  function level(x) {
    let lo=1,hi=100;
    while(lo<hi){const m=Math.ceil((hi+lo)/2);if(x>=xpAt(m))lo=m;else hi=m-1}
    return lo;
  }
  const points = a => gates.filter(n=>n<=level(a.xp)).length;
  const rank = (a,i) => a.traits.filter(x=>x===i).length;
  const total = (a,s) => a.gear[s].reduce((n,q,i)=>n+q*values[s][i+1],0);
  function stats(a,pet=0,spell=0) {
    const l=level(a.xp), amp=1+.15*rank(a,8), animal=1+.2*rank(a,9);
    const v=i=>total(a,i);
    const atk=8+3*l, growth=Math.floor(a.kills/5)*rank(a,7);
    return {
      hp:100+12*l+Math.round((v(4)*3+v(5))*amp), mp:30+4*l,
      atk, attack:atk+Math.round((v(0)+v(1))*amp)+growth,
      armor:Math.round((v(2)+v(3))*amp), magic:12+4*l+Math.round(v(6)*amp+spell*animal),
      pet:Math.round(pet*animal),growth
    };
  }
  function xpRisk(xp) {
    const n=level(xp);
    return Math.min(100, Math.floor((xpAt(n+1)-xpAt(n))*.05), Math.max(0,xp-xpAt(n)));
  }
  const lootOptions = a => {
    const items=[];
    a.gear.forEach((row,s)=>row.forEach((n,t)=>{if(n>0&&cost(s,t+1)<=maxValue)items.push({s,t:t+1})}));
    return items.sort((x,y)=>cost(y.s,y.t)-cost(x.s,x.t));
  };
  function state(b) {
    return {hp:b.hp,mp:b.mp,shield:0,cd:[0,0,0,0],haste:0,chain:0,charge:0,mirror:0,drain:0,stun:0};
  }
  function pick(a,u,v){
    return a.slots.findIndex((id,i)=>{
      if(id<0||u.cd[i]||u.mp<skills[id][1])return false;
      if(id===1)return u.shield<=0;
      if(id===2)return !u.charge;
      if(id===3)return !v.stun;
      if(id===4)return u.hp<a.b.hp*.7;
      if(id===9)return !u.mirror;
      return true;
    });
  }
  // A turn mutates only the two combat states. Illegal actions spend nothing.
  function act(a,u,other,v,s=-1) {
    const b=a.b,enemy=other.b;
    if(u.hp<=0||v.hp<=0)return null;
    if(u.stun){u.stun--;return {name:'冻结',hit:0,kind:'frost'}}
    const id=s>=0?a.slots[s]:-1;
    if(s>=0&&(!skills[id]||u.cd[s]||u.mp<skills[id][1]))return null;
    u.cd=u.cd.map(n=>Math.max(0,n-1));
    let name='普攻',kind='strike',power=0,heal=0,extra=0;
    if(id>=0){const sk=skills[id];u.mp-=sk[1];u.cd[s]=sk[2];name=sk[0];kind='arc'}
    const attack=b.attack*(1-v.drain)+enemy.attack*u.drain;
    if(id===-1||id===5){
      const times=id===5?2:1;
      u.haste=Math.min(6,u.haste+times);
      u.chain+=Math.round(12*rank(a,0)*u.haste)*times;
      extra=Math.floor(u.chain/100);u.chain%=100;
      power=attack*(times+extra);
      if(id===-1)u.mp=Math.min(b.mp,u.mp+3);
      if(extra)name+=' · 追击×'+extra;
    }
    if(id===0)power=b.magic*1.85;
    if(id===1){u.shield=Math.min(Math.ceil(b.hp*.6),u.shield+Math.ceil(b.hp*.22));kind='ward'}
    if(id===2){u.charge=3;kind='boost'}
    if(id===3){power=b.magic*.95;v.stun=1;kind='frost'}
    if(id===4){heal=Math.ceil(b.hp*.32);kind='heal'}
    if(id===6){power=b.magic*3.2;v.shield=0}
    if(id===7)power=attack*1.4;
    if(id===8)power=attack*(v.hp<enemy.hp*.4?3.5:1.75);
    if(id===9){u.mirror=3;kind='ward'}
    if(power&&u.charge){power*=1.6;u.charge--}
    power+=(b.pet||0);
    let hit=0,absorbed=0;
    if(power){
      const mirror=v.mirror>0;
      const dmg=Math.max(1,Math.round(power*100/(100+enemy.armor)*(1-.05*rank(other,3))*(mirror?.6:1)));
      absorbed=Math.min(v.shield,dmg);v.shield-=absorbed;
      hit=Math.min(v.hp,dmg-absorbed);v.hp-=hit;
      if(mirror){v.mirror--;u.hp=Math.max(0,u.hp-Math.floor(hit/2))}
      if(id===7)heal+=Math.round(hit*.55);
      const rate=.03*rank(a,4);
      u.drain=Math.min(.60,5*rate,u.drain+rate);
    }
    if(u.hp)u.hp=Math.min(b.hp,u.hp+heal+Math.ceil(.02*b.hp*rank(a,1)));
    u.mp=Math.min(b.mp,u.mp+4*rank(a,2));
    return {name,hit,kind,absorbed,extra};
  }
  // Both players fight automatically using the same priorities as in a dungeon.
  function match(left,right,first=0){
    const fighters=[left,right], states=fighters.map(a=>state(a.b)), trace=[];
    for(let n=0;n<160&&states.every(u=>u.hp);n++){
      const i=(n+first)%2,j=1-i,u=states[i],v=states[j],a=fighters[i];
      const e=act(a,u,fighters[j],v,pick(a,u,v));
      trace.push([i,e.name,e.hit,u.hp,v.hp,u.mp]);
    }
    const d=states[0].hp/left.b.hp-states[1].hp/right.b.hp;
    return {winner:d===0?-1:Number(d<0),trace};
  }

  // Shared turn-based arena rules; one hero and every deployed pet act independently.
  const teamPets=[['岩耳兔',8,3],['矿洞狸',10,2],['疾风狼',23,9],['铜羽鹰',27,7],['晶甲熊',45,18],['霜火狐',52,14],['星陨龙',88,30],['幽冥麒麟',96,34],['狗',7,3],['猫',5,3]];
  function teamSide(a,ids,name){
    const base={xp:a.xp,kills:a.kills,gear:a.gear.map(r=>r.slice()),traits:a.traits.slice(),slots:a.slots.slice(),b:stats(a,0,0)},lv=level(a.xp);
    return [{name,pet:-1,p:base,u:state(base.b)},...ids.filter((id,i)=>Number.isInteger(id)&&teamPets[id]&&ids.indexOf(id)===i).slice(0,9).map(id=>{
      const q=teamPets[id],amp=1+.2*rank(a,9),b={hp:Math.round(45+lv*5+q[1]*1.7),mp:24+lv,attack:Math.round((q[1]+lv)*amp),armor:Math.round(lv/2+q[2]),magic:Math.round((q[2]+lv*1.3)*amp),pet:0};
      return {name:q[0],pet:id,p:{b,traits:[],slots:[[5,1],[0,5],[5,8],[3,5],[1,9],[0,3],[6,0],[7,8],[5,4],[3,4]][id].concat([-1,-1])},u:state(b)}
    })]
  }
  function teamCreate(a,b,idsA=[],idsB=[],names=['我方角色','对方角色']){
    return {round:1,sides:[teamSide(a,idsA,names[0]),teamSide(b,idsB,names[1])],winner:null,trace:[]}
  }
  function teamDefault(t,side){return t.sides[side].map((q,i)=>{const enemies=t.sides[1-side],target=enemies.findIndex(x=>x.u.hp>0),slot=pick(q.p,q.u,enemies[Math.max(0,target)].u);return {action:slot>=0?'skill':'attack',slot,target:Math.max(0,target)}})}
  function teamRound(t,orders=[]){
    if(t.winner!==null)return t;
    t.events=[];const list=[];for(let side=0;side<2;side++)t.sides[side].forEach((q,i)=>list.push({side,i,speed:q.pet<0?100+level(q.p.xp):75+q.p.b.attack/5}));
    list.sort((a,b)=>b.speed-a.speed||((a.side+t.round)%2)-((b.side+t.round)%2)||a.i-b.i);
    for(const {side,i} of list){
      const q=t.sides[side][i],enemies=t.sides[1-side];if(!q.u.hp||!enemies.some(x=>x.u.hp>0))continue;
      const cmd=orders[side]?.[i]||{action:'attack'},k=Number.isInteger(cmd.target)&&enemies[cmd.target]?.u.hp>0?cmd.target:enemies.findIndex(x=>x.u.hp>0),target=enemies[k];
      let e;
      if(cmd.action==='guard'&&!q.u.stun){q.u.cd=q.u.cd.map(n=>Math.max(0,n-1));q.u.shield=Math.min(Math.ceil(q.p.b.hp*.6),q.u.shield+Math.ceil(q.p.b.hp*.18));q.u.mp=Math.min(q.p.b.mp,q.u.mp+3);e={name:'防御',hit:0}}
      else{const slot=cmd.action==='skill'&&Number.isInteger(cmd.slot)&&cmd.slot>=0&&cmd.slot<4?cmd.slot:-1;e=act(q.p,q.u,target.p,target.u,slot)||act(q.p,q.u,target.p,target.u,-1)}
      if(e){t.trace.push([side,q.name+' · '+e.name+(e.hit?' → '+target.name:''),e.hit,t.sides[side][0].u.hp,t.sides[1-side][0].u.hp,q.u.mp]);t.events.push({side,i,target:k,name:e.name,kind:e.kind||'ward',hit:e.hit,hp:q.u.hp,mp:q.u.mp,shield:q.u.shield,targetHP:target.u.hp,targetShield:target.u.shield})}
    }
    const alive=t.sides.map(side=>side.some(q=>q.u.hp>0));
    if(!alive[0]||!alive[1])t.winner=alive[0]?0:alive[1]?1:-1;
    else if(t.round>=40){const score=t.sides.map(side=>side.reduce((n,q)=>n+q.u.hp,0)/side.reduce((n,q)=>n+q.p.b.hp,0));t.winner=score[0]===score[1]?-1:score[0]>score[1]?0:1}
    t.eventRound=t.round;t.round++;t.trace=t.trace.slice(-240);return t
  }

  return {tiers,gates,talents,skills,values,cost,maxValue,xpAt,level,points,rank,total,stats,xpRisk,lootOptions,state,pick,act,match,teamPets,teamCreate,teamRound,teamDefault};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=QuestCombat;
