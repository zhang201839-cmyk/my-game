// Four-way driving: road bounds, parked position, fuel, wear and clock.
let motor=null;
const wheel=$('#wheel');
function paintCar(g,x,y,id,dir,roll,scale=1,occupied=false){
 const [shade,body,light]=[['#2f5d60','#50ac9b','#9de6be'],['#294d85','#4184cc','#7fcdff'],['#555132','#979b44','#d5d96d'],['#9e2936','#ed5032','#ff9950']][id-1];
 const c='#382739',big=id===3,low=id===4,top=low?-25:big?-36:-31;
 g.save();g.translate(Math.round(x),Math.round(y));g.scale(dir*scale,scale);
 function b(x,y,w,h,p){g.fillStyle=p;g.fillRect(x,y,w,h)}
 function disc(x,y,a,p){for(let j=-a;j<=a;j++){let n=Math.floor(Math.sqrt((a+.3)**2-j*j));b(x-n,y+j,n*2+1,1,p)}}
 b(-32,1,63,4,'#5420344d');b(-27,4,54,2,'#5420343d');
 for(let i=top;i<=-15;i++){
  let j=i-top,a=(big?-23:-17)-Math.floor(j*(big?.13:.52)),end=(low?6:10)+Math.floor(j*(big?.45:.93));
  b(a-2,i,end-a+4,2,c);if(j>1)b(a,i,end-a,1,j===2?light:body);
  if(j>=4&&i<=-17){b(a+2,i,end-a-4,1,j>6?'#83d2e6':'#5592b6');b(a+4,i,2,1,'#ceffef');b(-5,i,3,1,shade);b(-1,i,1,1,light);b(12-j,i,2,1,'#ffffff7a')}
 }
 if(occupied&&art.naturalWidth){
  const [u,v]=atlas.p00;
  g.drawImage(art,u+5,v+6,30,27,1,top+4,13,-top-19)
 }
 b(-32,-15,65,14,c);b(-30,-17,59,16,c);b(28,-14,6,11,c);b(-30,-14,61,11,shade);b(-29,-16,58,8,body);b(-29,-16,58,2,light);b(-30,-8,61,2,body);
 b(-4,-14,1,10,shade);b(11,-14,1,9,shade);b(-1,-13,4,2,'#ffe39c');b(-14,-13,5,2,'#ffe39c');
 b(-31,-13,5,5,'#9a2e31');b(-31,-13,4,3,'#ff603b');b(27,-13,6,5,'#fff8bb');b(28,-13,4,2,'#fff');b(30,-8,4,3,'#ffd454');b(-33,-6,6,3,'#9b8580');b(27,-6,7,3,'#b2a8a0');
 if(big){b(-24,top-3,35,3,c);b(-21,top-2,28,1,'#c9d5c5')}
 if(low){b(-32,-20,11,2,c);b(-30,-18,3,3,c)}
 for(const a of [-20,20]){
  disc(a,-2,8,c);disc(a,-2,6,'#4b4556');disc(a,-2,4,'#d1bdb7');disc(a,-2,3,'#78919c');
  for(let i=0;i<4;i++){let t=roll+i*Math.PI/2;b(a+Math.round(2.6*Math.cos(t)),-2+Math.round(2.6*Math.sin(t)),1,1,'#fff8da')}
  b(a-1,-3,2,2,'#d3dacf')
 }
 g.restore()
}
paintShortcut=function(){
 const glyph=$('#lifeQuick .carGlyph');
 if(!glyph?.getContext)return;
 const g=glyph.getContext('2d');g.clearRect(0,0,70,44);paintCar(g,35,38,life().car||2,1,0)
};
// Vertical car sprites keep a visible roof, windows and front/rear lights.
function paintVerticalCar(g,x,y,id,dir,occupied){
 const [shade,body,light]=[['#2f5d60','#50ac9b','#9de6be'],['#294d85','#4184cc','#7fcdff'],['#555132','#979b44','#d5d96d'],['#9e2936','#ed5032','#ff9950']][id-1];
 g.save();g.translate(Math.round(x),Math.round(y));g.scale(1,dir<0?-1:1);
 const b=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 b(-13,-22,26,43,'#382739');b(-11,-24,22,47,'#382739');b(-10,-21,20,42,body);
 b(-14,-15,4,10,'#382739');b(10,-15,4,10,'#382739');b(-14,7,4,10,'#382739');b(10,7,4,10,'#382739');
 b(-9,-19,18,5,shade);b(-9,-13,18,8,'#79bed6');b(-9,-13,18,2,'#c5f4ec');
 b(-8,-4,16,10,light);b(-7,-3,14,8,body);b(-9,7,18,8,'#79bed6');b(-9,7,18,2,'#d0f7f2');
 b(-9,16,18,4,shade);b(-10,19,5,3,'#fff8bb');b(5,19,5,3,'#fff8bb');b(-10,-21,5,3,'#ff603b');b(5,-21,5,3,'#ff603b');
 g.restore();
}
const roadAt=at;
const roadYMin=x=>Math.min(275,ceiling(x)+18),roadYMax=x=>Math.max(275,floorLimit(x)-8);
const legalY=(x,y)=>clamp(y,roadYMin(x),roadYMax(x));
at=function(x,y){const l=life();return carInfo()&&Math.abs(l.carX-x)<35&&Math.abs(l.carY-y)<32?'myCar':roadAt(x,y)};
function roadMeter(){
 if(!motor)return;
 const l=life(),d=motor.target,near=driveStops.find(a=>Math.abs(a[1]()-hero.x)<42);
 const msg=d?d[0]+' · 剩余 '+Math.ceil(Math.abs(d[1]()-hero.x)+Math.abs(275-hero.y)):near?near[0]:zones[zone()];
 const content=msg+'　油 '+l.fuel+' · 车况 '+l.carCondition;
 if(wheel.firstElementChild.textContent!==content)wheel.firstElementChild.textContent=content
}
function startDrive(index){
 if(motor||S.crime)return;
 const m=carInfo(),l=life();if(!m)return dealer();
 const target=driveStops[index],y=legalY(l.carX,l.carY),walk=Math.ceil(Math.hypot(hero.x-l.carX,hero.y-y)/120),q=carQuote(m,l.carX,target?target[1]():l.carX,target?Math.abs(y-275):0);
 if(target&&Math.abs(l.carX-target[1]())<1&&Math.abs(y-275)<1)return toast('车已经停在这里了');
 if(l.fuel<q.fuel)return toast('油量不足，请先加油');
 if(l.carCondition<q.wear+10)return toast('车况过低，请先维修');
 if(S.minute+walk+q.minutes>1380)return toast(errors[3]);
 if(!spend(0,walk))return;
 go(l.carX,y);keys.clear();pan=null;hero.move=false;hero.back=false;
 motor={target,vx:0,vy:0,face:l.carFacing,inputs:new Map(),meters:0,paid:{minutes:0,fuel:0,wear:0}};
 wheel.innerHTML='<div class="roadInfo"></div><div class="pedals"><div class="drivePad" role="group" aria-label="四向驾驶"><button class="driveUp" data-pedal="up" aria-label="向上开">▲</button><button class="driveLeft" data-pedal="left" aria-label="向左开">◀</button><button class="driveDown" data-pedal="down" aria-label="向下开">▼</button><button class="driveRight" data-pedal="right" aria-label="向右开">▶</button></div><div class="driveActions"><button data-pedal="brake" class="brake">刹车</button><button class="park">停车下车</button></div></div>';
 wheel.hidden=false;document.body.classList.add('driving');roadMeter();hud();save();
 if(!target)toast('按住上下左右键驾驶，松开滑行')
}
function park(message='已停车'){
 if(!motor)return;
 const l=life();l.carX=Math.round(hero.x);l.carY=Math.round(hero.y);l.carFacing=motor.face;
 hero.x=clamp(l.carX+(motor.face==='left'?44:-44),WEST+23,EAST-23);
 if(Math.abs(hero.x-l.carX)<39)hero.x=clamp(l.carX+44,WEST+23,EAST-23);
 hero.y=clamp(l.carY,ceiling(hero.x),floorLimit(hero.x));
 cam=hero.x;keys.clear();motor=null;wheel.hidden=true;document.body.classList.remove('driving');
 save();hud();toast(message+' · 油量 '+l.fuel+'　车况 '+l.carCondition)
}
function releaseWheel(){if(motor)motor.inputs.clear()}
wheel.onpointerdown=e=>{
 if(!motor)return;
 const pedal=e.target.closest('[data-pedal]');if(!pedal)return;
 e.preventDefault();wheel.setPointerCapture(e.pointerId);motor.target=null;motor.inputs.set(e.pointerId,pedal.dataset.pedal)
};
wheel.onpointerup=wheel.onpointercancel=wheel.onlostpointercapture=e=>{if(motor)motor.inputs.delete(e.pointerId)};
wheel.onclick=e=>{if(e.target.closest('.park'))park()};
function steeringKey(e){
 const k=e.key.toLowerCase();if(e.altKey||e.ctrlKey||e.metaKey)return;
 if(['a','d','w','s','arrowleft','arrowright','arrowup','arrowdown',' '].includes(k)){
  e.preventDefault();motor.target=null;keys.add(k)
 }
 if(!e.repeat&&['escape','e','p','enter'].includes(k)){e.preventDefault();park()}
}
window.addEventListener('blur',()=>{if(motor){releaseWheel();keys.clear();motor.target=null;motor.vx=motor.vy=0;save()}});
window.addEventListener('pagehide',()=>{if(motor)save()});
advanceCar=function(dt){
 const a=motor;if(!a)return false;
 const m=carInfo(),l=life(),goal=a.target?.[1](),active=new Set(a.inputs.values());
 const left=active.has('left')||keys.has('a')||keys.has('arrowleft'),right=active.has('right')||keys.has('d')||keys.has('arrowright'),up=active.has('up')||keys.has('w')||keys.has('arrowup'),down=active.has('down')||keys.has('s')||keys.has('arrowdown');
 const brake=active.has('brake')||keys.has(' ');
 let dx=Number(right)-Number(left),dy=Number(down)-Number(up),autoY=false;
 if(goal!=null){autoY=Math.abs(hero.y-275)>.1;dx=autoY?0:Math.sign(goal-hero.x);dy=autoY?Math.sign(275-hero.y):0}
 const norm=Math.max(1,Math.hypot(dx,dy)),speed=(goal!=null?180:101)*m.speed,ax=brake?0:dx/norm*speed,ay=brake?0:dy/norm*speed;
 const dv=(brake?940:dx||dy?476:232)*dt;
 a.vx+=clamp(ax-a.vx,-dv,dv);a.vy+=clamp(ay-a.vy,-dv,dv);
 if(Math.abs(a.vx)<.01)a.vx=0;if(Math.abs(a.vy)<.01)a.vy=0;
 if(dx||dy)a.face=Math.abs(dx)>=Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down');
 let x=clamp(hero.x+dt*a.vx,WEST+23,EAST-30),y=hero.y;
 if(goal!=null&&autoY){x=hero.x;a.vx=0;if(Math.abs(275-y)<=Math.abs(dt*a.vy)){y=275;a.vy=0}else y+=dt*a.vy}
 else {
  if(goal!=null&&dx*(x-goal)>=0){x=goal;a.vx=0}
  if(hero.y<roadYMin(x)||hero.y>roadYMax(x)){x=hero.x;a.vx=0}
  y=goal!=null?275:hero.y+dt*a.vy;
 }
 const nextY=legalY(x,y);if(nextY!==y)a.vy=0;y=nextY;
 const step=Math.hypot(x-hero.x,y-hero.y);
 if(step<.00001){roadMeter();if(goal!=null&&Math.abs(hero.x-goal)<.1&&Math.abs(hero.y-275)<.1)park('抵达'+a.target[0]);return true}
 const distance=a.meters+step,q=carQuote(m,0,distance),prev=a.paid;
 if(l.fuel<q.fuel-prev.fuel||l.carCondition<10+q.wear-prev.wear||S.minute+q.minutes-prev.minutes>1380){
  park(l.fuel<q.fuel-prev.fuel?'油量不足':l.carCondition<10+q.wear-prev.wear?'需要维修':'到休息时间了');return true
 }
 if(!a.meters)l.driveCount=Math.min(1000000,l.driveCount+1);
 l.fuel-=q.fuel-prev.fuel;l.carCondition-=q.wear-prev.wear;
 l.mileage=Math.min(1000000000,l.mileage+Math.round(distance)-Math.round(a.meters));
 set('minute',S.minute+q.minutes-prev.minutes);a.paid=q;a.meters=distance;
 hero.x=x;hero.y=y;l.carX=Math.round(x);l.carY=Math.round(y);l.carFacing=a.face;cam=x+clamp(a.vx*.1,-28,28);moveLocals();roadMeter();
 if(q.minutes!==prev.minutes){$('#calendar b').textContent=clock();save()}
 if(goal!=null&&Math.abs(x-goal)<.1&&Math.abs(y-275)<.1)park('抵达'+a.target[0]);
 return true
};
render=function(){
 v86Render();const l=life();if(!l.car||l.carX<cx-45||l.carX>cx+vw+45)return;
 const face=motor?.face||l.carFacing,x=motor?hero.x:l.carX,y=motor?hero.y:l.carY;
 if(motor&&Math.hypot(motor.vx,motor.vy)>54)for(let j=0;j<6;j++){
  let u=(time*4+.16*j)%1,h=face==='left'?-1:face==='right'?1:0,v=face==='up'?-1:face==='down'?1:0;
  px(x-h*(26+u*18),y-v*(24+u*15)+5,4-Math.floor(u*3),2,'#fff0bb80')
 }
 if(face==='up'||face==='down')paintVerticalCar(ctx,x-cx,y-cy,l.car,face==='up'?-1:1,!!motor);
 else paintCar(ctx,x-cx,y-cy,l.car,face==='left'?-1:1,motor?motor.meters/7:0,1,!!motor)
};
