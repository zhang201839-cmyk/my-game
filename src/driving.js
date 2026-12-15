// Vehicles share the town's east-west road. Both a selected route and manual
// steering advance through the same distance, fuel and clock accounting.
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
const roadAt=at;
at=function(x,y){return carInfo()&&Math.abs(life().carX-x)<35&&y>=246&&y<=292?'myCar':roadAt(x,y)};
function roadMeter(){
 if(!motor)return;
 const l=life(),d=motor.target,near=driveStops.find(a=>Math.abs(a[1]()-hero.x)<42);
 const msg=d?d[0]+' · 剩余 '+Math.ceil(Math.abs(d[1]()-hero.x)):near?near[0]:zones[zone()];
 const content=msg+'　油 '+l.fuel+' · 车况 '+l.carCondition;
 if(wheel.firstElementChild.textContent!==content)wheel.firstElementChild.textContent=content
}
function startDrive(index){
 if(motor||S.crime)return;
 const m=carInfo(),l=life();if(!m)return dealer();
 const target=driveStops[index],walk=Math.ceil(Math.abs(hero.x-l.carX)/120),q=carQuote(m,l.carX,target?target[1]():l.carX);
 if(target&&Math.abs(l.carX-target[1]())<1)return toast('车已经停在这里了');
 if(l.fuel<q.fuel)return toast('油量不足，请先加油');
 if(l.carCondition<q.wear+10)return toast('车况过低，请先维修');
 if(S.minute+walk+q.minutes>1380)return toast(errors[3]);
 if(!spend(0,walk))return;
 go(l.carX,275);keys.clear();pan=null;hero.move=false;hero.back=false;
 motor={target,v:0,dir:target?Math.sign(target[1]()-l.carX):1,input:0,meters:0,paid:{minutes:0,fuel:0,wear:0},braking:false};
 wheel.innerHTML='<div class="roadInfo"></div><div class="pedals"><button data-pedal="-1" aria-label="向左开">◀</button><button data-pedal="1" aria-label="向右开">▶</button><button data-pedal="0" class="brake">刹车</button><button class="park">停车下车</button></div>';
 wheel.hidden=false;document.body.classList.add('driving');roadMeter();hud();save();
 if(!target)toast('按住左右键驾驶，松开滑行')
}
function park(message='已停车'){
 if(!motor)return;
 const l=life();l.carX=Math.round(hero.x);
 hero.x=clamp(l.carX+(motor.dir>0?-44:44),WEST+23,EAST-23);hero.y=269;
 if(Math.abs(hero.x-l.carX)<39)hero.x=l.carX+motor.dir*44;
 cam=hero.x;keys.clear();motor=null;wheel.hidden=true;document.body.classList.remove('driving');
 save();hud();toast(message+' · 油量 '+l.fuel+'　车况 '+l.carCondition)
}
function releaseWheel(){if(motor){motor.input=0;motor.braking=false;motor.pointer=null}}
wheel.onpointerdown=e=>{
 if(!motor||!e.isPrimary)return;
 const pedal=e.target.closest('[data-pedal]');if(!pedal)return;
 e.preventDefault();wheel.setPointerCapture(e.pointerId);motor.target=null;motor.pointer=e.pointerId;motor.input=+pedal.dataset.pedal;motor.braking=!motor.input
};
wheel.onpointerup=wheel.onpointercancel=wheel.onlostpointercapture=e=>{if(motor?.pointer===e.pointerId)releaseWheel()};
wheel.onclick=e=>{if(e.target.closest('.park'))park()};
function steeringKey(e){
 const k=e.key.toLowerCase();if(e.altKey||e.ctrlKey||e.metaKey)return;
 if(['a','d','arrowleft','arrowright',' ','s','arrowdown'].includes(k)){
  e.preventDefault();motor.target=null;keys.add(k)
 }
 if(!e.repeat&&['escape','e','p','enter'].includes(k))park()
}
window.addEventListener('blur',()=>{if(motor){releaseWheel();motor.target=null;motor.v=0;save()}});
window.addEventListener('pagehide',()=>{if(motor)save()});
advanceCar=function(dt){
 const a=motor;if(!a)return false;
 const m=carInfo(),l=life(),goal=a.target?.[1]();
 const turn=a.input||Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft'));
 const brake=a.braking||keys.has(' ')||keys.has('s')||keys.has('arrowdown');
 const desired=brake?0:(goal!=null?Math.sign(goal-hero.x):turn)*(goal!=null?180:101)*m.speed;
 const dv=(brake?940:desired?476:232)*dt;
 a.v+=clamp(desired-a.v,-dv,dv);if(Math.abs(a.v)<.01){a.v=0;roadMeter();return true}
 a.dir=Math.sign(a.v);
 let x=clamp(hero.x+dt*a.v,WEST+23,EAST-30);
 if(goal!=null&&a.dir*(x-goal)>=0)x=goal;
 const distance=a.meters+Math.abs(hero.x-x),q=carQuote(m,0,distance),prev=a.paid;
 if(distance===a.meters){a.v=0;return true}
 if(l.fuel<q.fuel-prev.fuel||l.carCondition<10+q.wear-prev.wear||S.minute+q.minutes-prev.minutes>1380){
  park(l.fuel<q.fuel-prev.fuel?'油量不足':l.carCondition<10+q.wear-prev.wear?'需要维修':'到休息时间了');return true
 }
 if(!a.meters)l.driveCount=Math.min(1000000,l.driveCount+1);
 l.fuel-=q.fuel-prev.fuel;l.carCondition-=q.wear-prev.wear;
 l.mileage=Math.min(1000000000,l.mileage+Math.round(distance)-Math.round(a.meters));
 set('minute',S.minute+q.minutes-prev.minutes);a.paid=q;a.meters=distance;
 l.carX=Math.round(x);hero.x=x;cam=x+a.dir*Math.min(28,Math.abs(a.v)*.1);moveLocals();roadMeter();
 if(q.minutes!==prev.minutes){$('#calendar b').textContent=clock();save()}
 if(goal!=null&&x===goal)park('抵达'+a.target[0]);
 return true
};
render=function(){
 v86Render();const l=life();if(!l.car||l.carX<cx-45||l.carX>cx+vw+45)return;
 if(motor&&Math.abs(motor.v)>54)for(let j=0;j<6;j++){
  let u=(time*4+.16*j)%1;px(l.carX-motor.dir*(26+u*18),280-u*5,4-Math.floor(u*3),2,'#fff0bb80')
 }
 paintCar(ctx,l.carX-cx,(motor?275:281)-cy,l.car,motor?.dir||1,motor?hero.x/7:0,1,!!motor)
};
