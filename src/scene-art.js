// The room uses the same pixel grid and sprites as the streets. Static layers
// are painted once per visit. All hit boxes are in the same coordinates.
function paintRoom(r) {
 const {kind:k,back,front,x0,y0}=r, W=back.width,H=back.height, l=life(),home=r.domestic;
 let g=back.getContext('2d'),seed=113;
 function begin(surface){g=surface.getContext('2d');g.imageSmoothingEnabled=false;g.translate(x0,y0)}
 begin(back);
 const random=n=>((seed=seed*16807%2147483647)%n);
 const ink='#542e30',deep='#773934',oak='#ae5534',cedar='#d57a3d',pine='#f2a957',ray='#ffda83',snow='#fff4cb';
 const mint=['#25504b','#358264','#60b884','#a5dd87','#e2f89b'],rose=['#822e44','#bd4350','#ec6656','#ff9971','#ffda91'],blue=['#263353','#405888','#4788b2','#6bc6d3','#c7fff0'],gold=[deep,oak,cedar,pine,ray];
 const theme=[mint,rose,blue,gold][home?l.fabric[residenceView]:['hotel','dine','court','hotelroom'].includes(k)?1:['bath','police','vet','clinic','jail','case','patrol','arrest','garage','dealer'].includes(k)?2:0];
 const health=['vet','clinic','bath','laundry'].includes(k),blueRoom=['police','arrest','case','jail','garage','patrol','dealer'].includes(k);
 const dark=k==='karaoke',barn=k==='mill'||k==='ranch',hotel=k==='hotel'||k==='hotelroom',alt=k==='balcony'||k==='fish';
 const b=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
 function dot(x,y,a,d,c){for(let j=-d;j<=d;j++){let h=Math.round(a*Math.sqrt(1-j*j/(d+.25)**2));b(x-h,y+j,h*2+1,1,c)}}
 function step(x,y,w,h,c,d=2){b(x+d,y,w-2*d,h,c);b(x,y+d,w,h-2*d,c);if(d>1)b(x+1,y+1,w-2,h-2,c)}
 function bevel(x,y,w,h,p=gold){
  step(x,y,w,h,p[0]);step(x+1,y+1,w-2,h-2,p[1]);step(x+2,y+2,w-4,h-5,p[2],1);
  b(x+3,y+1,w-6,2,p[3]);b(x+2,y+3,1,h-7,p[3]);b(x+4,y+1,Math.round(w*.46),1,p[4])
 }
 function atlasAt(n,x,y,w,h){let [u,v,a,d]=atlas[n];if(art.naturalWidth)g.drawImage(art,u,v,a,d,x,y,w||a,h||d)}
 function pad(x,y,w,h=6){dot(x,y,w,h,'#6c2d3038');dot(x,y-1,Math.floor(w*.82),Math.ceil(h*.55),'#65303540')}
 function hit(x,y,w,h,cmd,name,tx,ty){
  if(!home&&cmd!=='exitInterior'&&cmd!=='service'&&cmd!=='hotelLobby'&&cmd!=='hotelRoom')cmd='service';
  r.spots.push({x,y,w,h,cmd,name,tx:tx??clamp(x+w/2,25,215),ty:ty??clamp(y+h+19,257,325)})
 }
 function beam(x,y,w,h){
  b(x,y,w,h,ink);b(x,y+1,w,h-3,oak);b(x,y+2,w,2,cedar);b(x,y+1,w,1,pine);
  for(let i=0;i<w/4;i++)b(x+random(w-6),y+3+random(h-5),random(6)+1,1,random(2)?'#e88a404f':'#65312855')
 }
 function trim(x,y,h){b(x,y,11,h,ink);b(x+1,y,8,h,oak);b(x+2,y,2,h,cedar);b(x+2,y,1,h,pine);for(let j=0;j<h/2;j++)b(x+1+random(7),y+random(h-6),1,2+random(4),'#66222d62')}
 function glow(x,y,size,c='#ffed8375'){const a=g.createRadialGradient(x,y,0,x,y,size);a.addColorStop(0,c);a.addColorStop(1,'#ffc35600');b(x-size,y-size,size*2,size*2,a)}
 function lamp(x,y,n=y-top){
  b(x-1,y-n,3,n,ink);b(x,y-n,1,n,pine);bevel(x-4,y-9,9,8,gold);
  for(let j=0;j<10;j++){let a=5+Math.floor(j*.92);b(x-a-1,y+j,2*a+3,2,ink);b(x-a,y+j,2*a+1,1,j<2?pine:'#ed8738');b(x-a+2,y+j,4,1,ray)}
  step(x-14,y+9,29,5,ink);b(x-13,y+10,27,2,ray);dot(x,y+14,5,3,'#fffbd5');glow(x,y+14,36)
 }
 function foliage(x,y,size=1,flowers=false){
  const colors=['#234b38','#2b7346','#519746','#83be3b','#c5dd43','#ecf779'];
  for(let i=0;i<18*size;i++){
   let a=x+random(size*18)-9*size,d=y-random(size*8)-2;
   let u=2+random(4)*size;dot(a,d,u,u,colors[0]);dot(a,d-2,u-1,u-1,colors[1+random(2)]);b(a-1,d-u,3,2,colors[4]);
   if(i%4===0){b(a,d-u-1,3,2,colors[5]);b(a+3,d-u,2,3,colors[3])}
   if(flowers&&i%3===0){dot(a,d-4,3,3,'#ee5473');b(a-1,d-7,2,3,'#ffad96');b(a,d-5,2,2,'#fff589')}
  }
 }
 function pot(x,y,size=1,flowers=false){
  let w=size*7;step(x-w,y-10*size,w*2,10*size,ink);b(x-w+1,y-9*size,2*w-2,8*size,oak);b(x-w+3,y-9*size,w,8*size,'#ef7640');b(x-w+4,y-7*size,2,3*size,pine);bevel(x-w-2,y-12*size,w*2+4,7,gold);foliage(x,y-11*size,size,flowers)
 }
 function vine(x,y,n){
  for(let j=0;j<n;j+=4){let a=x+Math.round(3*Math.sin(j/7));b(a,y+j,2,6,'#285340');let u=a+(j%8?-4:1);step(u,y+j,6,6,'#38603c',1);b(u+1,y+j,4,4,'#74a434');b(u+1,y+j,3,2,'#bed84c')}
 }
 function windowPane(x,y,w,h,p=theme){
  b(x-4,y-3,w+8,h+11,'#96463950');bevel(x-3,y-4,w+6,h+8,gold);b(x,y,w,h,deep);
  if(map.naturalWidth)g.drawImage(map,1742+residenceView*200,0,177,146,x+2,y+2,w-4,h-4);
  if(S.minute>=1100)b(x+2,y+2,w-4,h-4,'#3830697a');else if(C.weather(S.day))b(x+2,y+2,w-4,h-4,'#7489a575');
  for(let j=0;j<2;j++){let u=x+Math.floor(w*(j+1)/3);b(u-1,y,5,h,oak);b(u,y,2,h,ray)}
  b(x,y+22,w,4,oak);b(x,y+22,w,2,snow);
  for(let j=0;j<12;j++){b(x+14-j,y+6+j,6,1,'#fffee166');b(x+w-27-j,y+29+j,3,1,'#fffed773')}
  for(let s of [-1,1]){
   const a=s===1?x+w+5:x-6;
   for(let i=0;i<h;i++){
    const n=Math.floor(Math.abs((h*.68-i)*.34))+8,u=s<0?a:a-n;
    b(u,y+i,n,1,p[0]);b(u+1,y+i,n-2,1,p[2]);b(u+(s<0?2:n-5),y+i,3,1,p[1]);b(u+Math.floor(n/2),y+i,2,1,p[3]);b(s<0?u+n-3:u+1,y+i,2,1,p[4])
   }
   bevel(s<0?a-2:a-10,y+Math.floor(.68*h),12,6)
  }
  beam(x-10,y-5,w+20,7);beam(x-8,y+h,w+16,7);b(x-7,y+h+1,w+14,1,snow);
 }
 function door(x,y,color=gold){
  for(let j=0;j<13;j++){const d=Math.floor(Math.sqrt(1-(j-12)**2/169)*20);b(x+21-d,y+j,d*2,2,ink);if(j>2)b(x+24-d,y+j,d*2-6,2,cedar)}
  b(x,y+12,42,74,ink);b(x+2,y+12,38,72,color[1]);for(let j=0;j<6;j++){b(x+4+j*6,y+12,5,70,color[2]);b(x+4+j*6,y+13,1,69,color[3])}
  bevel(x+6,y+14,30,28,gold);b(x+9,y+17,24,20,'#446080');b(x+10,y+18,22,17,'#6ababf');
  for(let i=0;i<10;i++)b(x+20-i,y+19+i,4,1,'#c8ffff');
  b(x+20,y+17,2,20,oak);b(x+9,y+26,24,2,oak);b(x+3,y+46,36,5,deep);b(x+3,y+47,36,2,pine);dot(x+33,y+57,4,4,ink);dot(x+33,y+56,3,3,'#ffb22a');b(x+32,y+54,2,2,snow);beam(x-2,y+82,46,7)
 }
 function shelf(x,y,w,rows,goods=false){
  let h=rows*18+9;pad(x+w/2,y+h,w/2+2);b(x,y,w,h,ink);b(x+2,y+1,w-4,h-3,oak);b(x+4,y+2,w-8,h-5,'#663337');
  for(let j=0;j<rows;j++){
   const a=y+j*18;beam(x-1,a,w+2,6);
   for(let u=x+5;u<x+w-9;){
    const c=[mint,blue,gold,rose][random(4)],v=4+random(3),t=7+random(6);
    if(goods){bevel(u,a+9,9,10,c);b(u+2,a+8,5,2,snow);b(u+1,a+13,7,3,snow);u+=10}
    else{b(u,a+18-t,v,t,c[1]);b(u+1,a+18-t,v-2,t-1,c[2]);b(u+1,a+20-t,v-2,1,c[4]);b(u+1,a+16,v-2,1,c[3]);u+=v}
   }
  }
  beam(x-2,y+rows*18,w+4,8)
 }
 function cabinet(x,y,w,n=2,p=gold){
  pad(x+w/2,y+26,w/2+3);b(x+1,y+1,w-2,25,ink);b(x+3,y+2,w-6,21,oak);
  let d=Math.floor((w-6)/n);for(let j=0;j<n;j++){let u=x+3+d*j;bevel(u,y+6,d-1,16,p);b(u+d/2-3,y+12,6,3,deep);b(u+d/2-3,y+11,6,2,ray)}
  beam(x-2,y-2,w+4,8);b(x,y-1,w,2,ray)
 }
 function sofa(x,y,p=theme){
  pad(x+35,y+49,41,8);b(x+7,y+44,6,8,ink);b(x+57,y+44,6,8,ink);
  bevel(x+2,y,66,40,p);for(let i=0;i<3;i++){let u=x+5+i*20;bevel(u,y+2,21,28,p);b(u+9,y+13,3,2,p[1]);b(u+9,y+12,3,1,p[3]);bevel(u,y+26,21,16,p)}
  bevel(x+4,y+39,62,10,p);for(let u of [x,x+57])bevel(u,y+20,13,28,p);
  for(let [u,v,a] of [[x+10,y+15,rose],[x+44,y+14,gold]]){
   bevel(u,v,16,16,a);for(let j=0;j<7;j++){let q=Math.abs(j-3);b(u+4+q,v+4+j,8-2*q,1,snow)}b(u+7,v+6,2,4,a[2])
  }
 }
 function table(x,y,w=54){
  pad(x+w/2,y+26,w/2+1);for(let u of [x+4,x+w-10]){b(u,y+9,6,18,ink);b(u+1,y+9,3,15,oak)}
  bevel(x,y,w,19);b(x+3,y+3,w-6,9,pine);b(x+2,y+13,w-4,2,ray);
  for(let j=0;j<14;j++)b(x+3+random(w-12),y+3+random(9),5,1,'#b35b3644')
 }
 function cup(x,y){
  dot(x,y,7,3,deep);dot(x,y-1,6,2,snow);dot(x+5,y-5,3,3,snow);b(x+5,y-6,2,3,oak);step(x-5,y-9,10,9,deep);b(x-4,y-8,8,7,snow);b(x-3,y-8,6,2,oak);b(x-3,y-5,2,3,'#efae64');r.steam.push([x,y-10])
 }
 function bed(x,y,p){
  pad(x+35,y+84,38,10);bevel(x,y,70,83);bevel(x+3,y+4,64,35,gold);bevel(x+2,y+23,66,58,p);
  for(let u of [x+6,x+36]){step(u,y+16,28,21,oak);step(u+1,y+17,26,19,'#f2c58e');step(u+2,y+18,24,14,snow);b(u+4,y+20,18,2,'#fff')}
  bevel(x+2,y+34,66,44,p);b(x+4,y+36,62,5,snow);
  for(let i=0;i<5;i++)for(let j=0;j<3;j++){let u=x+10+i*12,v=y+47+j*10;b(u-2,v,5,1,p[4]);b(u,v-2,1,5,p[4]);b(u,v,1,1,snow)}
  for(let j=0;j<6;j++)b(x+7+j*10,y+67,5,8,p[1]);beam(x-2,y+77,74,9)
 }
 function mat(x,y,w,h,p){
  let a=x+w/2;step(x-2,y-1,w+4,h+4,'#80363061',5);step(x,y,w,h,p[0],4);step(x+1,y+1,w-2,h-2,p[2],4);step(x+3,y+3,w-6,h-6,p[4]);step(x+5,y+5,w-10,h-10,p[1]);step(x+10,y+10,w-20,h-20,p[2]);
  for(let i=x+7;i<x+w-4;i+=6)for(let j of [y+6,y+h-9]){b(i,j,3,3,pine);b(i,j,2,1,snow);b(i,y+h,3,3,ray)}
  for(let u=x+16;u<x+w-10;u+=16)for(let v=y+17;v<y+h-12;v+=13){b(u-2,v,5,1,p[3]);b(u,v-2,1,5,p[3])}
  for(let i=-16;i<=16;i++){let n=22-Math.floor(Math.abs(i)*1.3);b(a-n,y+h/2+i,n*2,1,p[3]);if(n>4)b(a-n+4,y+h/2+i,n*2-8,1,p[2]);if(n>13)b(a-n+13,y+h/2+i,n*2-26,1,p[4])}
 }
 function pc(x,y){
  table(x,y+29,58);bevel(x+6,y,33,26,[ink,'#543d55','#92787b','#d6b395',snow]);b(x+9,y+3,27,18,'#1e334c');b(x+10,y+4,25,16,'#51a6c2');
  b(x+13,y+6,17,12,'#e6ffec');b(x+13,y+6,17,3,'#586bbe');b(x+15,y+11,10,1,'#86a8b3');b(x+15,y+13,6,1,'#86a8b3');b(x+27,y+7,2,1,'#ff955d');
  b(x+20,y+26,6,5,ink);b(x+15,y+29,16,2,ink);bevel(x+41,y+10,12,23,blue);b(x+44,y+15,6,2,ink);b(x+44,y+24,2,2,mint[4]);
  b(x+8,y+32,29,7,ink);b(x+9,y+32,27,6,snow);for(let j=0;j<8;j++)b(x+11+3*j,y+33,2,3,'#957479');dot(x+43,y+36,3,2,snow)
 }
 function screen(x,y){
  cabinet(x-8,y+34,76,3);b(x+10,y+30,5,6,ink);b(x+46,y+30,5,6,ink);step(x,y,60,34,'#352035');step(x+1,y+1,58,31,'#644051');b(x+3,y+3,54,26,'#203247');
  let ch=home?l.tv:1;
  if(ch&&map.naturalWidth){g.drawImage(map,ch===1?1890:ch===2?3190:0,ch===2?292:0,136,78,x+3,y+3,54,26);b(x+4,y+25,52,3,'#ffffffbc');b(x+4,y+25,9,3,rose[2]);if(ch===3)atlasAt('sheep0',x+20,y+11,19,14);r.screen=[x+3,y+3]}
  else{for(let j=0;j<25;j++){b(x+30-j,y+3+j,7,1,'#ffffff12');b(x+41-j,y+3+j,2,1,'#ffffff12')}}
  b(x+49,y+30,4,1,ch?'#9bec54':'#ff5c38');b(x+26,y+30,8,1,'#b29f99')
 }
 function clockArt(x,y){dot(x,y,12,12,ink);dot(x,y,11,11,cedar);dot(x,y,9,9,deep);dot(x,y,8,8,snow);for(let j=0;j<4;j++){b(x+7*Math.sin(j*1.57),y+7*Math.cos(j*1.57),1,1,deep)}for(let [a,n] of [[S.minute/60,6],[S.minute/720,4]])for(let j=1;j<=n;j++)b(x+j*Math.sin(a*2*Math.PI),y-j*Math.cos(a*2*Math.PI),1,1,ink);b(x,y,2,2,rose[2])}
 function framed(x,y,w=32,h=26){bevel(x,y,w,h);b(x+3,y+3,w-6,h-6,snow);if(map.naturalWidth)g.drawImage(map,2940,11,159,107,x+5,y+5,w-10,h-10)}
 function bubbles(x,y){for(let j=0;j<14;j++)dot(x+random(44),y+random(9),random(4)+1,random(3)+1,'#eaffff')}
 function white(x,y,w,h){bevel(x,y,w,h,['#403045','#748692','#bcdfd9','#eafff1','#fff']);b(x+3,y+3,w-7,h-9,'#fff7d6')}
 function stove(x,y){cabinet(x,y,65,2,theme);white(x+6,y+6,26,19);b(x+9,y+10,20,11,'#493847');b(x+10,y+11,18,3,'#995159');b(x+3,y-6,30,6,ink);bevel(x+6,y-20,24,16,rose);beam(x+3,y-21,30,6);b(x+15,y-24,6,3,ink);r.steam.push([x+18,y-25]);b(x+39,y-16,16,16,oak);for(let j=0;j<4;j++)b(x+40+4*j,y-22+random(6),2,16,pine)}
 function fridge(x,y){white(x,y,42,76);b(x+2,y+27,38,3,'#735561');for(let a of [y+14,y+34])b(x+6,a,3,11,'#80979e');b(x+21,y+8,12,14,'#efcc69');b(x+24,y+7,4,3,rose[2]);b(x+26,y+39,5,4,blue[2]);b(x+18,y+47,4,4,mint[2])}
 function tub(x,y){
  pad(x+44,y+38,47);white(x,y,87,40);step(x+5,y+4,77,18,'#50a6b2');step(x+8,y+6,72,15,'#97e3e4');bubbles(x+12,y+9);b(x+67,y-13,4,23,blue[1]);b(x+59,y-13,10,4,blue[2]);r.steam.push([x+37,y])
 }
 function pet(x,y,dog){
  let c=dog?'#bf652e':'#ea9636';pad(x,y,15,4);step(x-11,y-13,23,14,ink);step(x-10,y-12,21,12,c);step(x-13,y-23,26,18,ink);step(x-12,y-22,24,16,c);
  for(let s of [-1,1]){let a=x+s*9;b(a-3,y-28,6,dog?17:8,ink);b(a-2,y-26,4,dog?14:6,dog?oak:'#ffab85');b(x+s*6-1,y-17,2,4,ink);b(x+s*6-1,y-17,1,1,snow);b(x+s*5-2,y-4,5,4,snow)}
  dot(x,y-10,5,3,snow);b(x-1,y-12,3,2,ink);b(x-1,y-9,2,2,rose[2])
 }
 // Shared structure. Continue the room into the side bays on wide screens.
 const left=-x0,right=W-x0,top=-y0,bot=H-y0;
 const wall=dark?'#4d366e':health?'#a8e3d9':blueRoom?'#aec5ce':barn?'#cd7843':hotel?'#ffbd76':'#ffe1a0';
 b(left,top,W,H,wall);
 for(let j=left;j<right;j+=12){
  b(j,top,2,190-top,'#72312112');
  for(let y=top;y<185;y+=13){b(j+6,y,1,5,'#98402028');b(j+5,y+1,3,2,'#98402028');b(j+6,y,1,1,'#fffbd274')}
 }
 const tile=health||blueRoom||k==='bank'||dark;
 if(tile){
  for(let y=195;y<bot;y+=16)for(let x=left;x<right;x+=24){
   let n=((x-left)/24+(y-195)/16)%2;
   b(x,y,24,16,dark?'#483259':'#86969d');b(x+1,y+1,23,15,dark?(n?'#6f4075':'#473467'):n?(health?'#88c6c0':'#9baeaf'):(health?'#cdeed9':'#cbccc2'));b(x+2,y+1,20,1,'#f8ffeb70')
  }
 }else{
  b(left,195,W,bot-195,'#b46339');
  for(let y=195;y<bot;y+=12)for(let x=left-60+random(60);x<right;x+=60){
   b(x+1,y+1,59,11,['#e59951','#ec9d55','#efaa60','#f3ab5a'][random(4)]);b(x+1,y+1,59,1,'#ffcf77');
   for(let j=0;j<10;j++)b(x+random(47)+1,y+3+random(8),1+random(12),1,random(2)?'#cc723835':'#ffdf924c');
   b(x+3,y+3,1,1,'#994b3875');b(x+3,y+8,1,1,'#994b3875');
   if(!random(4)){dot(x+25,y+6,5,1,'#bf63374d');b(x+24,y+6,3,1,'#c47343')}
  }
 }
 for(let x=left-1;x<right;x+=13){
  let p=blueRoom||health?blue:gold;b(x,165,13,34,p[1]);b(x+1,166,11,34,p[2]);b(x+2,166,2,34,p[3])
 }
 beam(left,161,W,7);beam(left,194,W,9);b(left,203,W,7,'#8630293a');
 if(alt){
  if(map.naturalWidth){
   const width=Math.min(3800,Math.ceil(193*W/(212-top)));
   g.drawImage(map,Math.round(1900-width/2),0,width,193,left,top,W,212-top)
  }
  for(let x=left;x<right;x+=15)trim(x,161,45);
  beam(left,161,W,10);beam(left,204,W,9);
  for(let x=left;x<right;x+=22)foliage(x,216,1,true);
  for(let x of [12,217])trim(x,top,208-top);
  beam(left,65,W,10);for(let x of [23,37,202,216])vine(x,70,30+random(35));
  for(let x=left;x<right;x+=16)foliage(x,70,1,true);
 }else{
  for(let x=left;x<right;x+=22){b(x,top,22,62-top,deep);b(x+1,top,21,61-top,oak);b(x+3,top,1,61-top,cedar)}
  beam(left,52,W,15);b(left,67,W,7,'#ac503333');
  // On a wide screen adjoining bays stay furnished and lead into other rooms.
  if(left<-4){
   windowPane(-184,91,78,61,blue);lamp(-145,76);framed(-79,105,47,32);
   if(home&&k!=='rest'){
    mat(-178,213,148,71,blue);bed(-103,151,blue);cabinet(-142,187,35,1);pot(-124,187,1,true);
    if(left<-65)hit(-104,141,70,98,'room:1','去卧室',-70,257)
   }else if(!home&&['dine','market','goods'].includes(k)){
    shelf(-85,135,62,4,true);table(-123,251,80);cup(-93,261)
   }else{sofa(-99,188,blue);table(-101,244,64);cup(-71,252)}
   trim(-204,66,138);pot(-189,263,2,true);
   for(let x=-370;x>left-165;x-=161){shelf(x+22,103,94,5,true);cabinet(x+8,195,131,5);pot(x+13,193,2);trim(x-2,66,138)}
  }
  if(right>246){
   windowPane(342,96,79,60,gold);lamp(382,78);trim(435,66,137);
   if(home&&k!=='kitchen'){
    shelf(261,97,60,2,true);fridge(263,146);stove(309,187);cabinet(375,187,49);pot(399,186);
    table(314,246,76);cup(337,255);atlasAt('bread',356,238,22,18);
    if(right>287)hit(260,140,118,82,'room:2','去厨房',303,251)
   }else{
    door(269,119);clockArt(290,93);pot(332,216,2,true);table(352,248,69);cup(367,257)
   }
   for(let x=460;x<right;x+=162){framed(x+28,118,47,34);shelf(x+88,126,59,4);sofa(x+15,182);pot(x+107,251,2)}
  }
  trim(-4,64,140);trim(233,64,140);
  if(!blueRoom&&!barn){vine(7,65,37);vine(13,66,22);vine(229,65,29);vine(223,65,16);foliage(17,73);foliage(221,73)}
  if(barn){for(let a=0;a<95;a++){b(8+a,70+a,11,1,deep);b(221-a,70+a,11,1,deep)}}
  if(k==='kitchen'){
   windowPane(69,95,102,50,rose);
   for(let a=0;a<6;a++){let x=73+a*8;b(x,147,2,14,ink);dot(x+1,162,3,4,[deep,cedar,blue[1]][a%3])}
  }else if(k==='study'||k==='office'){
   framed(91,102,58,44);beam(69,148,102,7);pot(80,148,1,true);pot(159,148);
  }else if(k==='bath'||k==='laundry'){
   windowPane(85,93,69,49,blue);for(let j=0;j<3;j++){b(57+11*j,134,4,17,ink);bevel(54+11*j,141,10,19,[rose,gold,mint][j])}
  }else if(k==='dine'){
   windowPane(76,111,85,46,rose);for(let x of [32,203]){lamp(x,89);glow(x,102,20)}
  }else if(!['jail','karaoke','court','ranch','mill','hotel','goods','market','dealer','garage','drive'].includes(k))windowPane(72,87,96,68,theme);
  lamp(120,72)
 }
 // Morning light falls across the floor in broken panes.
 if(!alt&&!dark&&!C.weather(S.day)&&S.minute<1090){
  for(let j=0;j<134;j++){if(j>62&&j<69)continue;for(let u=0;u<3;u++)b(94+u*28-Math.floor(j*.48),204+j,23,1,'#fff5a329')}
 }
 let rug=theme===rose?mint:rose;
 if(k==='kitchen'){mat(108,222,101,45,mint)}
 else if(k==='rest'||k==='guestroom'){mat(23,238,124,75,k==='rest'?blue:rose)}
 else if(k==='pets'||k==='adopt'){mat(32,231,177,82,gold)}
 else if(k==='hotel'||k==='court'){mat(80,192,80,187,rose)}
 else if(k==='study'||k==='office'){mat(67,219,102,103,blue)}
 else if(!tile&&!barn&&!alt)mat(36,216,168,101,rug);
 if(k==='home'){
  door(12,119);clockArt(36,95);shelf(183,121,45,4);pot(202,121,1,true);vine(223,125,28);
  hit(9,120,47,77,'room:1','卧室',49,269);hit(181,119,48,69,'books','书柜',179,267);
  pot(70,212,1,true);screen(90,154);hit(83,152,75,62,'tv','电视',122,229);
  sofa(4,205,theme);hit(4,205,67,51,'sofa','沙发',51,275);
  pc(173,195);hit(169,191,66,60,'pc','电脑',187,271);
  table(84,234,55);cup(97,244);atlasAt('bread',110,229,19,16);hit(83,228,57,34,'tea','茶几',85,278);
  pot(9,287,2,true);pot(231,275,1);
  if(l.pet&&home){pet(66,301,l.pet.type==='狗');hit(51,272,31,32,'pets','宠物',86,305)}
 }else if(['rest','guestroom','hotelroom'].includes(k)){
  framed(18,98,40,32);clockArt(202,94);bed(14,151,k==='guestroom'?rose:theme);cabinet(89,185,32,1);lamp(104,157,5);cup(114,184);
  hit(12,145,74,93,'bed','床铺',62,264);
  if(k==='hotelroom'){door(181,119);sofa(160,224,rose)}
  else if(k==='guestroom'){bed(150,157,blue);hit(149,152,74,94,'bed','客床',162,266)}
  else{
   bevel(169,125,58,91);for(let u of [172,199]){bevel(u,129,25,79);bevel(u+3,132,19,42);dot(u===172?191:204,183,2,2,ray)}
   hit(168,122,61,94,'wardrobe','衣柜',188,246);pot(149,219,1,true);
   table(154,245);framed(173,222,24,27);hit(149,222,62,50,'mirror','梳妆台',168,291)
  }
  pot(13,284,2,true)
 }else if(k==='kitchen'){
  shelf(12,103,47,2,true);shelf(181,112,44,2,true);fridge(14,146);cabinet(60,188,49,2,theme);white(64,183,40,10);
  stove(109,188);cabinet(175,188,53,2,theme);pot(199,187,1,true);
  table(31,245,77);cup(46,253);atlasAt('crop02',61,225,19,25);atlasAt('bread',84,235,17,14);
  hit(12,144,47,79,'fridge','冰箱',33,238);hit(61,170,44,45,'sink','水槽',94,233);hit(108,158,69,58,'stove','炉灶',140,234);hit(30,220,78,54,'tea','餐桌',81,294)
 }else if(health){
  shelf(179,104,46,3,true);framed(18,103);cabinet(102,187,60,2,mint);pot(139,186,1,true);
  if(k==='bath'){
   tub(10,181);white(173,164,48,54);b(179,173,36,15,blue[3]);b(188,167,7,9,blue[1]);mat(34,238,76,33,blue);hit(10,174,88,49,'bath','浴缸');hit(172,158,50,61,'sink','洗手台')
  }else if(k==='laundry'){
   for(let u of [13,61]){white(u,163,46,59);dot(u+23,194,17,17,blue[1]);dot(u+23,194,13,13,blue[3]);bubbles(u+3,195);b(u+6,169,14,5,blue[1]);b(u+28,169,8,4,rose[2])}
   cabinet(167,190,61,2,blue);hit(10,161,101,64,'wash','洗衣机');hit(162,167,66,50,'wardrobe','衣物柜')
  }else{
   b(26,151,12,37,rose[2]);b(14,163,36,12,rose[2]);white(21,192,77,36);atlasAt('p50',164,166);cabinet(149,202,75,3,mint);
   if(k==='vet')pet(58,201,l.pet?.type==='狗');else bed(21,158,blue);
   hit(14,150,84,95,'service','诊疗床');hit(144,156,81,74,'service','问诊')
  }
 }else if(k==='pets'||k==='adopt'){
  shelf(13,107,40,3,true);framed(181,106,39,31);pot(208,210,2,true);
  for(let x of [24,147]){
   bevel(x,188,60,46);for(let j=0;j<24;j++){b(x+26-j,168+j,9+2*j,4,deep);b(x+28-j,168+j,5+2*j,2,rose[2])}
   step(x+15,200,30,34,ink,5);bevel(x+8,227,44,12,rose);if(k==='adopt'||(l.pet&&x===24))pet(x+28,237,k==='adopt'?x===147:l.pet.type==='狗')
  }
  dot(55,258,16,7,ink);dot(55,257,15,6,blue[2]);dot(55,255,12,4,cedar);dot(177,272,9,9,rose[1]);dot(174,269,5,5,rose[3]);
  hit(18,166,74,98,'pets','食盆');hit(144,169,69,111,'pets','陪玩')
 }else if(k==='balcony'||k==='fish'){
  for(let x of [14,49,83,120,226])pot(x,240+random(9),1,true);
  table(23,272,62);cup(45,281);sofa(157,236);hit(10,191,218,54,'garden','花草');hit(17,251,72,50,'tea','下午茶');hit(157,242,71,41,'sofa','藤椅')
 }else if(k==='study'||k==='office'||k==='rental'){
  for(let x of [11,176]){shelf(x,107,51,5);pot(x+25,107)}
  pc(91,168);sofa(9,236);table(169,246);cup(185,256);
  hit(84,161,75,67,'pc','电脑');hit(10,104,52,100,'books','书架');hit(174,101,54,102,'books','书架');hit(7,236,72,51,'sofa','沙发')
 }else if(k==='goods'||k==='market'){
  for(let x of [14,88,162]){shelf(x,113,64,4,k==='goods');if(k==='market')for(let j=0;j<3;j++)atlasAt('crop'+j+'2',x+3+j*18,94,19,22)}
  for(let i=0;i<14;i++){let x=8+i*16;bevel(x,77,16,22,i%2?gold:rose)}
  atlasAt('p50',130,180);cabinet(106,213,109,4,theme);pot(199,213,1,true);
  for(let j=0;j<3;j++){cabinet(12,186+j*28,66);for(let i=0;i<3;i++)atlasAt(k==='goods'?['bag','gift','bread'][j]:'crop'+j+'2',15+20*i,169+j*28,19,20)}
  hit(11,122,74,147,'service','货架');hit(105,163,109,84,'service','结账')
 }else if(k==='hotel'||k==='dine'||k==='bank'){
  if(hotel){for(let x of [18,173])door(x,114);clockArt(120,111);shelf(80,127,78,3)}
  else{for(let x of [15,177])shelf(x,116,47,4,k==='dine');clockArt(120,99)}
  atlasAt('p50',99,157);cabinet(58,194,124,4,hotel?rose:theme);pot(75,194,1,true);atlasAt(k==='bank'?'gold':hotel?'key':'bread',143,175,21,19);
  hit(57,148,125,76,'service',hotel?'前台':k==='dine'?'点菜':'柜台');
  if(hotel){sofa(10,249,rose);pot(209,266,2);hit(171,110,44,95,l.hotelUntil>S.day?'hotelRoom':'service','客房')}
  if(k==='dine')for(let x of [14,166]){sofa(x-5,208,rose);table(x,254,58);cup(x+11,263);atlasAt('bread',x+23,244,21,18);hit(x,212,60,72,'service','餐桌')}
  if(k==='bank'){for(let x of [16,181]){bevel(x,193,40,60,blue);b(x+6,201,28,17,mint[3]);b(x+9,224,22,4,ink);hit(x,190,43,65,'service','存取款')}}
 }else if(k==='dealer'||k==='garage'||k==='drive'){
  bevel(63,97,115,78,blue);b(67,103,107,68,'#303746');
  if(map.naturalWidth)g.drawImage(map,370,15,193,143,69,107,103,63);
  for(let j=0;j<5;j++){b(65,101+j*5,111,5,blue[1]);b(65,101+j*5,111,2,blue[3])}
  for(let x of [9,184]){shelf(x,114,46,4,true);for(let j=0;j<3;j++){dot(x+23,196+j*8,20,7,ink);dot(x+23,195+j*8,17,5,'#4e5261')}}
  mat(40,209,160,64,blue);paintCar(g,119,246,l.car||2,1,0,2);hit(43,166,150,98,'service',k==='dealer'?'看车':'车辆')
 }else if(barn){
  windowPane(74,91,91,58,gold);for(let i=0;i<6;i++){let u=i<3?12:178,y=161+i%3*21;bevel(u,y,51,22);for(let j=0;j<28;j++)b(u+3+random(39),y+3+random(14),7,1,ray);b(u+9,y,3,22,deep);b(u+39,y,3,22,deep)}
  if(k==='mill'){for(let n of [45,38,32,23,9])dot(120,184,n,n,n%2?ink:pine);for(let j=0;j<8;j++)for(let a=9;a<39;a++)b(118+a*Math.cos(j*.7854),181+a*Math.sin(j*.7854),5,5,oak)}
  else{for(let x of [63,126,164])atlasAt('sheep0',x,202,42,35);beam(33,194,172,8)}
  hit(48,145,144,101,'service',k==='mill'?'磨盘':'羊群')
 }else if(dark){
  const neon=ktvThemes[tpState().theme];for(let j=0;j<15;j++){let x=18+14*j;glow(x,103,24,(j%2?neon[2]:neon[3])+'be');dot(x,103,3,3,snow)}for(let j=0;j<8;j++)b(22+j*27,77,21,3,j%2?neon[2]:neon[3]);mat(74,244,94,67,blue);for(let j=0;j<6;j++)dot(89+j*13,274,4,4,j%2?neon[2]:neon[3]);
  screen(90,127);for(let x of [28,176]){bevel(x,146,37,64,blue);for(let y of [163,190]){dot(x+18,y,12,12,ink);dot(x+18,y,7,7,blue[2])}}
  const roomType=tpState().room;if(roomType===0){sofa(18,221,rose);table(93,260,54);cup(111,268)}else if(roomType===1){sofa(18,221,rose);sofa(151,221,rose);table(92,267,58);cup(112,276)}else if(roomType===2){sofa(13,209,blue);sofa(151,209,blue);table(73,260,94);for(let j=0;j<4;j++)cup(88+j*19,270);pot(17,306,1,true);pot(221,306,1,true)}else{sofa(8,222,gold);sofa(162,222,gold);bevel(66,211,108,43,gold);for(let j=0;j<5;j++)glow(76+j*20,236,18,j%2?neon[2]+'aa':neon[3]+'aa');table(83,285,74);cup(103,294);cup(132,294)}atlasAt('music',104,198,32,32);hit(87,120,69,116,'service','点歌')
 }else if(k==='jail'){
  bed(12,140,blue);table(164,201);atlasAt('p60',118,195);for(let x=91;x<230;x+=16){b(x,79,7,111,ink);b(x+1,79,3,111,'#859699')}
  beam(86,181,151,11);hit(98,170,66,70,'service','值班室')
 }else if(k==='court'){
  for(let x of [28,187]){trim(x,79,124);beam(x-7,77,25,10);beam(x-7,194,25,10)}
  atlasAt('badge',105,91,32,32);atlasAt('p50',100,132);cabinet(55,168,130,4);for(let x of [14,157]){table(x,234,67);cup(x+23,242)}hit(54,124,134,85,'service','审判席')
 }else{
  shelf(12,112,49,5);shelf(177,112,49,5);atlasAt('badge',105,96,29,30);atlasAt('p60',95,160);cabinet(70,194,98,3,blue);pot(151,194);pc(13,207);
  if(k==='patrol')paintCar(g,178,258,2,1,0,1);
  hit(72,140,95,84,'service','值班台');hit(8,108,56,153,'service','档案柜')
 }
 if(!r.spots.length)hit(45,132,150,90,'service','查看');
 if(home){
  const d=dirtyLevel(r.index);
  for(let i=0;i<Math.floor(d/4);i++){let x=17+random(200),y=244+random(89);dot(x,y,6,2,'#82462e90');b(x-5,y-4,3,3,i%2?oak:'#b18b65');b(x+2,y-2,4,1,'#625142')}
 }
 // Foreground furniture overlaps the player, like the trees outside.
 begin(front);
 for(let i=left;i<right;i+=27){b(i,387,26,bot-387,deep);b(i+1,388,23,bot-388,oak)}
 beam(left,379,W,14);
 if(!tile&&!alt){mat(87,334,66,43,theme);for(let j=0;j<5;j++)b(111+j*4,358+Math.min(j,4-j)*3,4,3,snow)}
 if(k==='kitchen'||k==='dine'){
  table(-11,328,73);cup(45,338);atlasAt('bread',8,321,24,19)
 }else if(health||blueRoom){pot(24,355,2)}
 else{cabinet(-7,346,77,3);pot(9,346,2,true)}
 if(left<-35){sofa(-177,322,blue);pot(-69,358,2);table(-324,335,99);cup(-289,345)}
 if(k==='rest'||k==='guestroom'||k==='study'){sofa(174,316,theme)}
 else if(health||blueRoom){cabinet(165,339,75,3,blue);pot(203,338,1,true)}
 else{cabinet(171,345,75,3);pot(228,345,2,true)}
 if(right>275){table(312,339,72);cup(333,349);pot(421,364,2,true);sofa(479,317,rose)}
 if(k==='home'){
  bevel(29,319,37,28);dot(41,332,9,9,ink);dot(41,332,6,6,'#4b4255');dot(41,332,3,3,ray);b(54,324,8,18,deep);b(55,326,5,2,ray);b(55,331,5,2,pine);
  hit(26,315,44,47,'radio','唱片机',56,316);
  atlasAt('bread',180,321,25,22);hit(167,309,52,55,'room:2','厨房',179,311);
  for(let j=0;j<l.decor[residenceView];j++){
   let x=[69,171,51,190,120][j],y=[124,125,89,92,118][j];b(x,65,1,y-79,deep);pot(x,y,1,true)
  }
 }else if(!tile&&k!=='kitchen'&&k!=='dine'){pot(55,347,1,true)}
 if(k!=='fish')hit(87,340,66,35,'exitInterior','出门',120,336);
 if(!alt){
  if(S.minute>1080||dark)b(left,top,W,H,dark?'#29165b28':'#27165348');else if(C.weather(S.day))b(left,top,W,H,'#22356919');
  glow(120,84,92,'#fff99f47');
 }
 for(let x=left;x<right;x+=86)foliage(x+22,399,2);
}
