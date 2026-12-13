(()=>{
const mobile=typeof tt!=='undefined',cv=mobile?tt.createCanvas():document.querySelector('canvas')
let W=405,H=720,sw=W,sh=H
if(mobile){
 const info=tt.getSystemInfoSync()
 sw=info.windowWidth;sh=info.windowHeight
 const d=Math.min(3,info.pixelRatio||2)
 cv.width=sw*d;cv.height=sh*d
}
const ctx=cv.getContext('2d'),scale=Math.min(cv.width/W,cv.height/H)
const dx=(cv.width-W*scale)/2,dy=(cv.height-H*scale)/2
ctx.scale(scale,scale);ctx.translate(dx/scale,dy/scale)
const key='zhixia.demo.1',fresh=()=>({p:1,bag:[],route:[-1,-1,-1],clue:0})
let s={...fresh(),day:'',coins:0,seen:0},page=0,targets=[],note='',look=0
try{Object.assign(s,JSON.parse((mobile?tt.getStorageSync(key):localStorage.getItem(key))||'{}'))}catch{}
function save(){try{let v=JSON.stringify(s);if(mobile)tt.setStorageSync(key,v);else localStorage.setItem(key,v)}catch{}}
const gold='#dfb674',ink='#502432',cream='#fff6e6',wine='#84213a'
function rect(x,y,w,h,r,col,edge=gold){
 ctx.beginPath();ctx.moveTo(x+r,y)
 for(const [a,b,c,d] of [[x+w,y,x+w,y+h],[x+w,y+h,x,y+h],[x,y+h,x,y],[x,y,x+w,y]])ctx.arcTo(a,b,c,d,r)
 ctx.closePath();ctx.fillStyle=col;ctx.fill();ctx.strokeStyle=edge;ctx.lineWidth=1.1;ctx.stroke()
}
function txt(v,y,size=17,x=202.5,color=ink,max=345){
 ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle'
 ctx.font='bold '+size+'px "Songti SC","Noto Serif CJK SC",serif'
 ctx.fillText(v,x,y,max)
}
function hit(x,y,w,h,fn){targets.push({x,y,w,h,fn})}
function btn(v,y,fn,x=33,w=339,on=true,h=46){
 let grad=ctx.createLinearGradient(0,y,0,y+h)
 grad.addColorStop(0,on?'#ae384e':'#fffdf4');grad.addColorStop(1,on?'#681529':'#f5dfcd')
 rect(x,y,w,h,14,grad);txt(v,y+h/2,16,x+w/2,on?cream:ink,w-12);hit(x,y,w,h,fn)
}
function go(n){note='';page=n;if(n>0&&n<=6)s.p=n}
function header(v){
 rect(17,35,371,44,18,'#441729ed');txt(v,57,17,178,cream,264)
 btn('首页',35,()=>go(0),317,71,false,44)
}
function panel(y){rect(12,y,381,707-y,19,'#fff6eaf7');rect(18,y+6,369,695-y,15,'#ffffff05','#d8b798')}
const items=['针线盒','设计稿','旧钥匙','公交卡','面包','雨伞','相册','怀表','丝巾']
const hints=['夹层里有张老照片。','裙摆的暗纹像一片银杏。','钥匙上刻着城南二字。','末班车还能刷一次。','可以省下晚饭钱。','下雨也能步行去城南。','外婆站在一家老店前。','表停在九点零七分。','边角绣着一个「夏」字。']
const has=i=>s.bag.includes(i)
const options=()=>[[['打车',36],['末班车',has(3)?0:6],has(5)?['撑伞走',0]:['买伞步行',15]],[['热汤面',18],['热粥',8],has(4)?['吃面包',0]:['饭团',5]],[['单人间',76],['青年旅舍',48],has(2)?['店里留宿',0]:['钟点房',60]]]
const looks=['铃兰初绽','雨中离家','初学裁衣','翡翠之夜','独当一面']
const today=()=>new Date().toDateString()
function draw(){
 targets=[]
 let bg=page===0||page>6?0:page<=2?1:page===3?2:3
 ctx.drawImage(images[bg],0,0,W,H)
 if(page===0){
 hit(0,376,87,95,()=>go(7));hit(319,376,86,95,()=>go(8))
 hit(23,603,360,88,()=>go(s.p))
 if(s.p>1){btn(s.p===6?'查看结局':'继续游戏',618,()=>go(s.p),47,311,true,60)}
 return
 }
 if(page===1){
 hit(22,616,360,49,()=>{s.clue=0;go(2)})
 hit(22,668,360,48,()=>{s.clue=1;go(2)})
 btn('首页',85,()=>go(0),322,68,false,40);return
 }
 if(page===2){
 panel(449)
 txt(s.clue?'沈母 · 沉默之后':'沈知夏 · 三天前',485,21)
 const lines=s.clue?['“我早就知道了。你外婆说过，','要是哪天你离开，记得带上旧钥匙。”']:['报告是三天前出的。可就在昨天，','爸爸还亲手写了我的生日请柬。']
 lines.forEach((t,i)=>txt(t,525+i*27,16))
 txt('顾承泽摘下了订婚戒指。“婚约就到这吧。”',594,15)
 btn('回房间收拾行李',631,()=>go(3));return
 }
 if(page===3){
 header('第二关  ·  只能带走三件')
 panel(360);txt('箱子还剩 '+(3-s.bag.length)+' 个空位',395,20)
 txt(note||'轻点装箱，再点可取出。',431,15)
 items.forEach((v,i)=>btn((has(i)?'✓ ':'')+v,460+52*Math.floor(i/3),()=>{
 if(has(i)){s.bag.splice(s.bag.indexOf(i),1);note='已取出'+v}
 else if(s.bag.length===3)note='箱子满了，先取出一件吧。'
 else{s.bag.push(i);note=hints[i]}
 s.route=[-1,-1,-1]
 },30+i%3*117,111,has(i),44))
 btn('合上行李箱',631,()=>{if(s.bag.length===3)go(4);else note='再挑 '+(3-s.bag.length)+' 件就能出发了。'});return
 }
 if(page===4){
 header('第三关  ·  雨夜的 100 元')
 const opts=options(),left=100-s.route.reduce((a,b,i)=>a+(b<0?0:opts[i][b][1]),0)
 panel(285);txt('去城南找外婆的裁缝铺',316,20)
 txt(left<0?'超出预算 '+(-left)+' 元':'剩余 '+left+' 元',349,18,202,wine)
 opts.forEach((row,i)=>{
 txt(['路程','晚饭','过夜'][i],383+i*79,15)
 row.forEach(([name,n],j)=>btn(name+' ¥'+n,400+i*79,()=>{s.route[i]=j;note=''},29+117*j,112,s.route[i]===j,43))
 })
 txt(note||'每行选一项，至少留 10 元给明天。',624,14)
 btn('就这样安排',646,()=>{if(s.route.includes(-1))note='还有一项没选好。';else if(left<10)note='还差 '+(10-left)+' 元，换个安排试试。';else{s.left=left;go(5)}} ,32,341,true,42);return
 }
 if(page===5){
 header('城南  ·  夜里九点零七分')
 panel(437);txt('一条定时短信',478,21)
 txt('“夏夏，找到门上的银杏叶了吗？”',520)
 txt('“我留给你的礼物，得用你自己的手打开。”',555,16)
 txt(has(2)?'旧钥匙在掌心硌出了一道浅痕。':'玻璃门后，有人给我留了一盏灯。',593,15)
 btn(has(2)?'转动旧钥匙':'轻敲玻璃门',634,()=>{s.seen|=1<<ending();go(6)});return
 }
 if(page===6){
 const e=ending()
 header('序章完  ·  结局 '+[1,2,4].filter(i=>s.seen&i).length+' / 3')
 panel(355);txt(['灯下的陌生人','迟到的约定','隐藏结局 · 银杏暗纹'][e],399,23)
 const story=[['门从里面开了。苏奶奶看着我的脸，','轻声说：“你跟你妈妈年轻时真像。”'],['锁开了。椅背上搭着一件未完成的裙子。','衣领的标签上，绣着我的名字。'],['我用针挑开设计稿的夹层，一片银杏滑落。','叶背上是外婆的字：“这是你妈妈的原稿。”']][e]
 story.forEach((t,i)=>txt(t,447+i*29,16))
 txt(s.clue?'线索  ·  母亲早已知情':'线索  ·  提前出具的报告',521,15)
 txt('余款 ¥'+s.left+'   ·   '+s.bag.map(i=>items[i]).join(' / '),554,14)
 btn('重新选行李',588,()=>go(3),31,166,false)
 btn('重回生日宴',588,()=>{Object.assign(s,fresh());go(1)},208,166)
 btn('返回首页',642,()=>go(0),31,343,true,42);return
 }
 ctx.fillStyle='#271320ba';ctx.fillRect(0,0,W,H)
 if(page===7){
 header('衣橱  ·  造型图鉴')
 panel(105)
 let img=images[look?5:4],w=look?img.width/4:img.width
 let f=Math.min(330/w,402/img.height)
 ctx.drawImage(img,look?(look-1)*w:0,0,w,img.height,(W-w*f)/2,126,w*f,img.height*f)
 txt(looks[look],558,21);txt((look+1)+' / 5',594,15)
 btn('上一套',625,()=>look=(look+4)%5,33,164)
 btn('下一套',625,()=>look=(look+1)%5,208,164)
 }else{
 header('每日签到');panel(407);txt('衣橱金币  ·  '+s.coins,461,24)
 txt(s.day===today()?'今日已领取，明天再来吧。':'每日可领取 10 枚金币。',522)
 txt('试玩版可累计，暂未开放兑换。',564,14)
 btn(s.day===today()?'返回首页':'领取 10 枚金币',612,()=>{if(s.day===today())go(0);else{s.coins+=10;s.day=today()}})
 }
}
function ending(){return has(2)?has(0)&&has(1)?2:1:0}
function tap(x,y){
 const a=(x*cv.width-dx)/scale,b=(y*cv.height-dy)/scale
 const t=targets.find(t=>a>=t.x&&a<=t.x+t.w&&b>=t.y&&b<t.y+t.h)
 if(t){t.fn();save();draw()}
}
if(mobile)tt.onTouchStart(e=>{let p=e.touches[0];tap(p.clientX/sw,p.clientY/sh)})
else cv.onpointerdown=e=>{let r=cv.getBoundingClientRect();tap((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)}
let remaining=6
txt('正在打开设计手稿…',360,18,202,cream)
const images=['9cd1','1aff','2a02','92b9','6fc9','1270'].map(id=>{
 const im=mobile?tt.createImage():new Image()
 im.onload=()=>{if(!--remaining)setTimeout(draw,0)}
 im.onerror=()=>{ctx.clearRect(0,0,W,H);txt('图片加载失败，请重新打开',360,16,202,cream)}
 im.src=(!mobile&&window.art?window.art[id]:id+'.jpg');return im
})
})()
