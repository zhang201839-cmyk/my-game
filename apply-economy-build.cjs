const fs=require('node:fs'),vm=require('node:vm');
const file='public/index.html',front=fs.readFileSync('src/frontier.js','utf8'),css=fs.readFileSync('src/battle.css','utf8'),game=fs.readFileSync('src/game.js','utf8'),mine=fs.readFileSync('src/adventure-world.js','utf8');
let h=fs.readFileSync(file,'utf8');
function sync(a,b,src){const i=h.indexOf(a),j=h.indexOf(b,i+1),p=src.indexOf(a),q=src.indexOf(b,p+1);if(i<0||j<i||p<0||q<p)throw Error('Bundle markers missing: '+a);h=h.slice(0,i)+src.slice(p,q)+h.slice(j)}
sync("let arenaOrderKey=","function arClock()",front);
sync('function arenaTeamPage(','function arUpdate(',front);
const commandStart='function arenaTeamCommand(',a=h.indexOf(commandStart),b=h.indexOf('\n}\n',a)+3,p=front.indexOf(commandStart),q=front.indexOf('\n}\n',p)+3;
if(a<0||b<3||p<0||q<3)throw Error('Arena command missing');h=h.slice(0,a)+front.slice(p,q)+h.slice(b);
const original='function ftState()',end='const farmOldPage=page;';const growth=game.indexOf('function ftAdvance('),old=game.indexOf(original);if(growth<0||old<growth)throw Error('Farm growth source missing');
if(!h.includes('function ftAdvance('))h=h.replace(original,()=>game.slice(growth,old)+original);
sync('function ftAdvance(',end,game);
sync("awRefresh=function(force=false){if(!aw||aw.mode!=='mine')","awTick=function(dt){if(!aw||aw.mode!=='mine')",mine);
const mark='/* v10.9 original-town arena skin */',skin=css.slice(css.indexOf(mark));
if(!skin.startsWith(mark))throw Error('Missing skin');
if(!h.includes(mark))h=h.replace('</style>',()=>skin+'\n</style>');

const mp=fs.readFileSync('src/multiplayer.js','utf8'),mpCss=fs.readFileSync('src/multiplayer.css','utf8');
if(!h.includes('function mpDraw()')){const needle='\nzoneRecover();';if(!h.includes(needle))throw Error('Multiplayer boot marker missing');h=h.replace(needle,()=>'\n'+mp+'\nzoneRecover();');const drawMarker='  for(let i=0;i<11;i++){';if(!h.includes(drawMarker))throw Error('World draw marker missing');h=h.replace(drawMarker,()=> '  paintMultiplayer();\n'+drawMarker);h=h.replace('</style>',()=>mpCss+'\n</style>')}

function swap(a,b,src){const i=h.indexOf(a),j=h.indexOf(b,i+1),p=src.indexOf(a),q=src.indexOf(b,p+1);if(i<0||j<i||p<0||q<p)throw Error('Runtime patch markers missing: '+a);h=h.slice(0,i)+src.slice(p,q)+h.slice(j)}
swap('let drawInterior=','let menu=',game);
swap('function frame(ms){','function at(x,y){',game);
if(!h.includes('let frameFaultAt='))h=h.replace('function frame(ms){','let frameFaultAt=0,frameFaultCount=0;\nfunction frame(ms){');
const input='// Pointer-up tap is authoritative;';
if(!h.includes(input)){const a=h.indexOf('canvas.onpointerdown=e=>{'),z=h.indexOf('window.onresize=resize;',a),p=game.indexOf(input),q=game.indexOf('window.onresize=resize;',p);if(a<0||z<a||p<0||q<p)throw Error('Pointer patch markers missing');h=h.slice(0,a)+game.slice(p,q)+h.slice(z)}
h=h.replace('Promise.all([art.decode(),map.decode()]).then(()=>requestAnimationFrame(frame));',()=>game.split('\n').find(l=>l.startsWith('Promise.all([art.decode(),map.decode()])')));
const loadStart=h.indexOf('<script>\n(function(){'),loadEnd=h.indexOf('</script>',loadStart)+9;if(loadStart<0||loadEnd<9)throw Error('Startup reporter missing');h=h.slice(0,loadStart)+'<script>\n'+fs.readFileSync('src/compat24.js','utf8')+'</script>'+h.slice(loadEnd);
if(h.includes('\n  mpDraw();'))throw Error('Out-of-scope multiplayer renderer call');
if(!h.includes('paintMultiplayer=()=>{')||!h.includes('finally{requestAnimationFrame(frame)}'))throw Error('Runtime fixes missing');


const t13=fs.readFileSync('src/town13.js','utf8'),t13css=fs.readFileSync('src/town13.css','utf8');
swap('function hud(){','// World coordinates',game);
const viewStart=game.indexOf('let townZoom=1;'),viewEnd=game.indexOf('function label(',viewStart),vStart=h.indexOf('function resize(){'),vEnd=h.indexOf('function label(',vStart);
if(viewStart<0||viewEnd<0||vStart<0||vEnd<0)throw Error('Camera patch markers missing');
h=h.slice(0,vStart)+game.slice(viewStart,viewEnd)+h.slice(vEnd);
swap('function render(){','function ceiling(',game); // render through preceding floorLimit, retain ceiling
if(!h.includes('function town13Pixels(')){const needle='\nzoneRecover();';if(!h.includes(needle))throw Error('Town13 boot marker missing');h=h.replace(needle,()=>'\n'+t13+'\nzoneRecover();');h=h.replace('</style>',()=>t13css+'\n</style>')}
h=h.replace('v10.8.0</span>','v13.0</span>');
if(!h.includes('paintCompanions();paintMultiplayer();')||!h.includes('paintGrowthHUD();')||!h.includes('let townZoom=1;'))throw Error('Town13 bridge missing');


const t14=fs.readFileSync('src/town14.js','utf8'),t14css=fs.readFileSync('src/town14.css','utf8'),gear14=fs.readFileSync('src/gear-ui.js','utf8');
// arenaActor already synchronized with frontier; farm drawing already synchronized with game.
swap('function pet(x,y,p){','function ',mine);
swap('function gDoll(a){','function gSlot(',gear14);
if(!h.includes('function town14CanvasAnimal(')){h=h.replace('\nzoneRecover();',()=>'\n'+t14+'\nzoneRecover();');h=h.replace('</style>',()=>t14css+'\n</style>')}
h=h.replace('v13.0</span>','v14.0</span>');

const q15=fs.readFileSync('src/quest15.js','utf8'),q15css=fs.readFileSync('src/quest15.css','utf8');
if(!h.includes('const q15Tracks=')){h=h.replace('\nzoneRecover();',()=>'\n'+q15+'\nzoneRecover();');h=h.replace('</style>',()=>q15css+'\n</style>')}
h=h.replace('x.story=storyNormalize(v.story);','x.story=storyNormalize(v.story);x.quest15=v.quest15;x.world17=v.world17;');
h=h.replace('v14.0</span>','v15.0</span>');
const p16=fs.readFileSync('src/p16.js','utf8'),p16css=fs.readFileSync('src/p16.css','utf8');
swap('function onlinePage(', 'function zoneRecover(){',front);
swap('awDraw=function(dt){if(!aw||aw.mode!==\'mine\')','awRefresh=function(force=false){if(!aw||aw.mode!==\'mine\')',mine);
if(!h.includes('function p16OpenRooms(')){h=h.replace('\nzoneRecover();',()=>'\n'+p16+'\nzoneRecover();');h=h.replace('</style>',()=>p16css+'\n</style>')}
h=h.replace('v15.0</span>','v16.0</span>');
const w17=fs.readFileSync('src/world17.js','utf8'),w17css=fs.readFileSync('src/world17.css','utf8');
if(!h.includes('const w17Regions=')){h=h.replace('\nzoneRecover();',()=>'\n'+w17+'\nzoneRecover();');h=h.replace('</style>',()=>w17css+'\n</style>')}
h=h.replace('v16.0</span>','v24.0</span>');
const meetMineMarker="awAction=function(cmd,fromMap=false,arrived=false){if(!aw||aw.mode!=='mine')return mineOldAction(cmd,fromMap,arrived);";
if(!h.includes(meetMineMarker))throw Error('Mine friend action missing');
h=h.replace(meetMineMarker,()=>meetMineMarker+"if(cmd==='friends'){if(typeof mpOpenDialog==='function')mpOpenDialog();return}");
const mp19css=fs.readFileSync('src/mp19.css','utf8'),mp19boot=fs.readFileSync('src/mp19-boot.js','utf8'),room19=fs.readFileSync('src/indoors.js','utf8');
h=h.replace('rg.restore();rg.drawImage(r.front,0,0);',()=>room19.split('\n').find(l=>l.includes("mpDrawScene(rg,'room:'")).trim());
// v28: keep the indoor seven-slot toolbar; social buttons have their own dock.
h=h.replace('\nconst w17Regions=',()=>'\n'+mp19boot+'\nconst w17Regions=');h=h.replace('</style>',()=>mp19css+'\n</style>');

// Server-verified login gate wraps the game script before any WASM/save initialization.
const authClient=fs.readFileSync('src/auth22-client.js','utf8'),authCss=fs.readFileSync('src/auth22.css','utf8');
h=h.replace('</style>',()=>authCss+'\n</style>');
h=h.replace('<script>\nconst fields=',()=>'<script>\n'+authClient+'\n</script>\n<script>\n(async()=>{const account=await window.qcAuth();if(!account)return;\nwindow.qcBootPhase=\'core\';\nconst localStorage=account.storage,sessionStorage=account.storage;\nconst fields=');
if(!h.includes('const account=await window.qcAuth()'))throw Error('Auth gate missing');
const lastScript=h.lastIndexOf('</script>');h=h.slice(0,lastScript)+'\nwindow.qcInitialized=true;\n})().catch(window.qcBootError);\n'+h.slice(lastScript);
for(const [old,next] of [["const saveKey='qingchuan.8',","const saveKey=account.key,"],["const testBackupKey='qingchuan.8.testBackup',","const testBackupKey=saveKey+'.testBackup',"],["JSON.stringify({town:[...memory],...prefs})","JSON.stringify({town:[...memory],...prefs,season:'s23',cloudAux:account.snapshotAux()})"],["localStorage.getItem(saveKey)||localStorage.getItem('qingchuan.7')","localStorage.getItem(saveKey)"],["localStorage.setItem(saveKey,snapshot());saved=true","const s=snapshot();localStorage.setItem(saveKey,s);account.saveCloud(s);saved=true"],["btn('export','导出存档','good'),btn('import','导入存档'),btn('reset','重新开始')","btn('accountSave','立即保存','good'),btn('accountLogout','保存并退出')"],["const [op,st,jt]=cmd.split(':'),","if(cmd==='accountSave')return account.flush().then(ok=>toast(ok?'云端已保存':'云端尚未确认，请重试'));if(cmd==='accountLogout')return account.logout();if(['export','import','loadNow','newgame','reset'].includes(cmd))return toast('新赛季禁止导入旧存档或重置账号');const [op,st,jt]=cmd.split(':'),"],["const zoneKey='qingchuan.frontier.10';","const zoneKey=account.key+'.frontier';"]]){if(!h.includes(old))throw Error('Account patch missing '+old);h=h.replace(old,()=>next)}
h=h.replace('游戏设置 · v10.0.0','游戏设置 · v24.0.2');h=h.replace('进度自动保存在当前浏览器。更换设备或移动文件前请先导出存档。','游戏进度仅保存在服务器，请确认云端已保存再退出。').replace('浏览器未能保存进度，请导出存档。','云端存档尚未确认，请点击立即保存。');
h=h.replace('const tools=[[', 'account.onAux=()=>save();\nconst tools=[[');
h=h.replace(/(const econKey=)['"][^'"]+['"]/, "$1saveKey+'.quota'");
// Track the failing startup stage; keep the same native WebAssembly simulation.
h=h.replace('const C=new WebAssembly.Instance','window.qcBootPhase="wasm";if(typeof WebAssembly==="undefined")throw Error("WebAssembly unavailable");const C=new WebAssembly.Instance');
h=h.replace('const memory=new Int32Array','window.qcBootPhase="state";const memory=new Int32Array');
h=h.replace('resize();hud();if(S.residence)','window.qcBootPhase="hud";resize();hud();if(S.residence)');
h=h.replace(/Promise\.all\(\[art\.decode\(\),map\.decode\(\)\]\)\.then\(\(\)=>requestAnimationFrame\(frame\)\)\.catch\([^\n]+\);/,"Promise.all([window.qcAssetReady(art),window.qcAssetReady(map)]).then(()=>{window.qcBootPhase='first-frame';requestAnimationFrame(frame)}).catch(window.qcBootError);");
h=h.replace('const quick=document.createElement','window.qcBootPhase="features";const quick=document.createElement');
h=h.replace('if(menu===\'stage\')playSong(ms);',"if(menu==='stage')playSong(ms);if(typeof window!==typeof void 0&&window.qcInitialized&&!window.qcReady){window.qcReady=true;window.qcBootPhase='ready';const failure=document.getElementById('gameLoadError');if(failure)failure.remove()}");
h=h.replace('frameFaultCount++;if(ms-frameFaultAt','if(typeof window!==typeof void 0&&!window.qcReady)window.qcBootError(e);frameFaultCount++;if(ms-frameFaultAt');
h=h.replace('zoneRecover();\nif(testMode)','window.qcBootPhase="finalize";\nzoneRecover();\nif(testMode)');
// v25 scene code is injected after all existing gameplay modules and before startup.
const pm25js=fs.readFileSync('src/party-mine25.js','utf8'),pm25css=fs.readFileSync('src/pixel-mine25.css','utf8');
const pm25anchor='\nzoneRecover();\nif(testMode)';if(!h.includes(pm25anchor))throw Error('Party mine startup anchor missing');
h=h.replace(pm25anchor,()=> '\nzoneRecover();\n'+pm25js+'\nif(testMode)');h=h.replace('</style>',()=>pm25css+'\n</style>');
// v27: preserve expansion inventory and hook actual combat and scene rendering.
const qc27Source=fs.readFileSync('src/catalog27.js','utf8');
function qc27Patch(old,next){if(!h.includes(old))throw Error('Catalog integration missing: '+old);h=h.replace(old,()=>next)}
qc27Patch('x.story=storyNormalize(v.story);','x.story=storyNormalize(v.story);x.catalog27=v.catalog27;');
qc27Patch('const stats=a=>Q.stats(a,petAtk(a),petMagic(a));','const stats=a=>qc27Bonus(Q.stats(a,petAtk(a),petMagic(a)));');
qc27Patch('pfLabel(g,prefs.name,px,py-48);','if(typeof qc27Ready!=="undefined"&&qc27Ready)qc27Draw(g,px,py,!!pfTarget,false);pfLabel(g,prefs.name,px,py-48);');
qc27Patch("if(typeof mpDrawScene==='function')mpDrawScene(c,'wild:'+w17.region,40);","if(typeof qc27Ready!=='undefined'&&qc27Ready)qc27Draw(c,w17.x,w17.y,w17.moving,w17.back);if(typeof mpDrawScene==='function')mpDrawScene(c,'wild:'+w17.region,40);");
qc27Patch("txt(prefs.name,aw.x,aw.y-53,'#fff1cf',10);","if(typeof qc27Ready!=='undefined'&&qc27Ready)qc27Draw(ac,aw.x,aw.y,aw.walk,aw.back);txt(prefs.name,aw.x,aw.y-53,'#fff1cf',10);");
qc27Patch('\nif(testMode)','\n'+qc27Source+'\nif(testMode)');
// v28: separate social controls after all gameplay feature wrappers are installed.
const social28=fs.readFileSync('src/social28.js','utf8'),social28css=fs.readFileSync('src/social28.css','utf8');
qc27Patch('\nif(testMode)','\n'+social28+'\nif(testMode)');
h=h.replace('</style>',()=>social28css+'\n</style>');
qc27Patch("const chat=mp.messages.map(m=>","const chat=mp.messages.filter(m=>mpEl('mpScope').value==='party'?!!m.party:!m.party).map(m=>");
qc27Patch("if(mpEl('mpChat').innerHTML!==chat){mpEl('mpChat').innerHTML=chat;mpEl('mpChat').scrollTop=mpEl('mpChat').scrollHeight}","if(mpEl('mpChat').innerHTML!==chat){const box=mpEl('mpChat'),atBottom=box.scrollHeight-box.scrollTop-box.clientHeight<48;box.innerHTML=chat;if(atBottom)box.scrollTop=box.scrollHeight}");
qc27Patch("if(cmd==='friends'){if(typeof mpOpenDialog==='function')mpOpenDialog();return}","if(cmd==='friends'){if(typeof mpOpenDialog==='function')mpOpenDialog('friends');return}");
qc27Patch("if(op==='chat'){mpOpenDialog();return}","if(op==='chat'){mpOpenDialog('chat');return}");
h=h.replace('全服居民、聊天、组队邀请','在线居民、联机状态、组队邀请').replace('打开好友面板','打开设置中的联机小镇').replace('打开居民面板','打开设置中的联机小镇');

// v30: select named staff and render actual room cleaning before foreground furniture.
qc27Patch("x.butler=!!v.butler;","x.butler=!!v.butler;x.houseStaff=Number.isInteger(v.houseStaff)&&v.houseStaff>=0&&v.houseStaff<4?v.houseStaff:0;x.houseDone=Array.from({length:36},(_,i)=>clampLife(v.houseDone?.[i],S.day));");
qc27Patch("rg.restore();rg.drawImage(r.front,0,0);","if(typeof hkDraw==='function')hkDraw(r,dt,t);rg.restore();rg.drawImage(r.front,0,0);");
qc27Patch('\nif(testMode)','\n'+"\n// v30: visible household NPCs; one employee, compatible with the original daily payroll.\nconst hkPeople=[\n {name:'阿宁',role:'全能管家',hair:'#59443b',coat:'#365a50',trim:'#d8bf87',skin:'#f3be91',style:0,say:'我会按时巡查每个房间，也会照顾宠物。'},\n {name:'小薇',role:'甜心女仆',hair:'#895038',coat:'#a65369',trim:'#fff2de',skin:'#f4c49f',style:1,say:'今天也要把房间收拾得香香的！'},\n {name:'雪梨',role:'经典女仆',hair:'#40354d',coat:'#41465f',trim:'#fff1df',skin:'#f5c6ab',style:1,say:'灰尘和杂物就交给我吧。'},\n {name:'陆辰',role:'男模家政',hair:'#332c32',coat:'#567b9b',trim:'#e9e9e4',skin:'#e9b18b',style:2,say:'家务交给我，你去做喜欢的事。'}\n];\nlet hkReturn=0;\nfunction hkState(){\n const l=life();\n if(!Number.isInteger(l.houseStaff)||!hkPeople[l.houseStaff])l.houseStaff=0;\n if(!Array.isArray(l.houseDone)||l.houseDone.length!==36)l.houseDone=Array(36).fill(0);\n return l;\n}\nfunction hkPerson(){return hkPeople[hkState().houseStaff]}\nfunction hkAllowed(r){return !!(r&&r.domestic&&!previewHome&&residenceView===S.residence&&!S.crime&&hkState().butler)}\nfunction hkPortrait(p){\n return '<svg class=\"hkPortrait30\" viewBox=\"0 0 24 32\" aria-hidden=\"true\" shape-rendering=\"crispEdges\"><path fill=\"'+p.hair+'\" d=\"M6 2h12v3h3v12H3V5h3z\"/><path fill=\"'+p.skin+'\" d=\"M6 7h12v10H6z\"/><path fill=\"#362c32\" d=\"M8 10h2v3H8zm6 0h2v3h-2z\"/><path fill=\"'+p.coat+'\" d=\"M5 17h14v10H5z\"/><path fill=\"'+p.trim+'\" d=\"'+(p.style===1?'M5 17h14v3H5zm4 3h6v7H9zM6 3h12v2H6z':'M11 17h2v10h-2z')+'\"/><path fill=\"'+p.skin+'\" d=\"M2 19h3v6H2zm17 0h3v6h-3z\"/><path fill=\"#493b39\" d=\"M6 27h5v4H6zm7 0h5v4h-5z\"/></svg>';\n}\nfunction hkPage(){\n if(inside?.domestic)hkReturn=inside.index;\n const l=hkState();\n const active=l.butler?hkPerson():null;\n let html='<div class=\"hkSummary30\"><b>'+(active?'在岗 · '+active.name+' / '+active.role:'尚未雇佣家政人员')+'</b><small>90 金币/游戏日 · 每日结算 · 一次雇佣一位<br>自动巡房、清洁住宅、照顾宠物</small><small>累计工资 '+coins(l.wages)+' · 余额 '+coins(S.money)+'</small></div>';\n html+='<div class=\"hkRoster30\">'+hkPeople.map((p,i)=>'<article class=\"hkCard30\">'+hkPortrait(p)+'<div><b>'+p.name+' · '+p.role+'</b><small>'+p.say+'</small></div>'+btn('hkHire:'+i,l.butler&&l.houseStaff===i?'已在岗':l.butler?'更换':'雇佣','good',l.butler&&l.houseStaff===i)+'</article>').join('')+'</div>';\n html+=strip(btn('hkReturn','返回房间','good'),l.butler?btn('hkFire','解聘'):'');\n custom('家政服务 · 人员管理',html);\n}\nfunction hkStart(r,manual=false){\n if(!hkAllowed(r))return false;\n const l=hkState(),k=dirtyIndex(r.index);\n if(!manual&&l.houseDone[k]===S.day)return false;\n const old=r.hkWorker;\n if(old&&old.staff===l.houseStaff&&old.phase!=='idle')return false;\n const x=old&&old.staff===l.houseStaff?old.x:(r.x<120?204:36);\n r.hkWorker={staff:l.houseStaff,phase:'walk',x,y:329,target:x<120?174:66,elapsed:0,day:S.day,index:k};\n return true;\n}\nfunction hkDraw(r,dt,t){\n if(!hkAllowed(r)){r.hkWorker=null;return}\n const l=hkState(),p=hkPerson(),k=dirtyIndex(r.index);\n if(!r.hkWorker||r.hkWorker.staff!==l.houseStaff||r.hkWorker.day!==S.day||r.hkWorker.index!==k){\n  r.hkWorker={staff:l.houseStaff,phase:'idle',x:r.x<120?204:36,y:329,day:S.day,index:k};\n }\n const w=r.hkWorker;\n if(!r.sheet){\n  if(w.phase==='idle'&&l.houseDone[k]!==S.day)hkStart(r);\n  else if(w.phase==='walk'){\n   const step=Math.min(Math.abs(w.target-w.x),Math.max(0,dt)*65);\n   w.x+=Math.sign(w.target-w.x)*step;\n   if(Math.abs(w.target-w.x)<1){w.x=w.target;w.phase='sweep';w.elapsed=0}\n  }else if(w.phase==='sweep'){\n   w.elapsed+=Math.max(0,Math.min(.1,dt));\n   if(w.elapsed>=3){\n    const before=l.dirty[k]||0;l.dirty[k]=Math.max(0,before-55);l.houseDone[k]=S.day;w.phase='idle';\n    save();hud();\n    if(before!==l.dirty[k]){toast(p.name+' 已完成清扫 · 脏乱 -'+(before-l.dirty[k]));\n     setTimeout(()=>{if(inside===r){const dest=r.dest;layoutRoom();r.dest=dest}},0)}\n   }\n  }\n }\n const a=r.hkWorker,x=Math.round(a.x),y=Math.round(a.y),walk=a.phase==='walk',sweep=a.phase==='sweep';\n const step=walk?Math.floor(t*8)%2:0,bob=walk?step:0;\n const px=(dx,dy,ww,hh,c)=>{rg.fillStyle=c;rg.fillRect(x+dx,y+dy-bob,ww,hh)};\n rg.save();\n px(-12,-1,24,4,'#633b3455');\n px(-10,-33,20,13,p.hair);px(-8,-35,16,4,p.hair);\n if(p.style===1){px(-11,-29,4,12,p.hair);px(7,-29,4,12,p.hair);px(-7,-34,14,2,p.trim)}\n px(-7,-29,14,10,p.skin);px(-5,-26,2,3,'#392c36');px(3,-26,2,3,'#392c36');\n px(-2,-21,4,1,'#a65f58');px(-3,-19,6,3,p.skin);\n px(-9,-17,18,13,p.coat);\n if(p.style===1){px(-7,-17,14,3,p.trim);px(-5,-13,10,9,p.trim);px(-10,-7,20,3,p.coat)}\n else{px(-2,-17,4,11,p.trim);px(-1,-16,2,7,p.style===2?'#33465f':'#77614a')}\n px(-12,-16,3,8,p.coat);px(-12,-8,3,3,p.skin);\n px(9,-16,3,8,p.coat);px(9,-8,3,3,p.skin);\n px(-7,-4,5,4+step,'#40383b');px(2,-4,5,5-step,'#40383b');\n if(sweep||walk){\n  const swing=sweep?Math.round(Math.sin(t*10)*5):0;\n  rg.strokeStyle='#9b6339';rg.lineWidth=2;rg.beginPath();rg.moveTo(x+10,y-16);rg.lineTo(x+18+swing,y+1);rg.stroke();\n  px(14+swing,-1,8,4,'#e1b45d');px(13+swing,2,10,2,'#b77b3d');\n  if(sweep){for(let j=0;j<3;j++){let q=(Math.floor(t*9)+j*4)%12;px(18+q,-2-q/2,2,2,'#fff0b5')}}\n }\n rg.font='bold 8px sans-serif';rg.textAlign='center';rg.textBaseline='middle';\n const label=p.name+' · '+(walk?'巡房':sweep?'清扫中':'待命');\n const width=Math.ceil(rg.measureText(label).width)+8;rg.fillStyle='#fff8e9ed';rg.fillRect(x-width/2,y-49-bob,width,11);\n rg.fillStyle='#344f40';rg.fillText(label,x,y-43-bob);rg.restore();\n}\nfunction hkTalk(){\n if(!hkAllowed(inside))return;\n const p=hkPerson(),w=inside.hkWorker;\n popup(p.name+' · '+p.role,p.say+' 当前：'+(w&&w.phase!=='idle'?'正在工作':'待命'),[['hkClean','安排清扫',!!w&&w.phase!=='idle'],['butler','人员管理'],['in:cancel','继续生活']]);\n}\nconst hkOldActivate=activate;\nactivate=function(cmd){\n if(cmd==='tidy'&&inside?.domestic&&!previewHome&&residenceView===S.residence&&!S.crime){\n  const i=inside.index,l=hkState(),busy=inside.hkWorker&&inside.hkWorker.phase!=='idle';\n  return popup(rooms[i][0]+' · '+dirtyWord(dirtyLevel(i)),'脏乱 '+dirtyLevel(i)+'/100 · '+(l.butler?hkPerson().name+' '+(busy?'工作中':'已在岗'):'尚未雇佣家政'),[['cleanRoom:'+i,'自己打扫',!dirtyLevel(i)],['hkClean',l.butler?'安排清扫':'雇佣家政',!!busy],['butler','人员管理'],['homeManage','住宅管理']]);\n }\n return hkOldActivate(cmd);\n};\nconst hkOldClick=surface.onclick;\nsurface.onclick=function(e){\n const r=inside,w=r?.hkWorker;\n if(hkAllowed(r)&&w&&!r.sheet){\n  const x=e.clientX*surface.width/innerWidth-r.x0,y=e.clientY*surface.height/innerHeight-r.y0;\n  if(Math.abs(x-w.x)<18&&y>=w.y-50&&y<=w.y+7){hkTalk();return}\n }\n return hkOldClick.call(this,e);\n};\nbutlerPage=hkPage;\nconst hkOldDispatch=dispatch;\ndispatch=function(cmd){\n const [op,arg]=cmd.split(':');\n if(S.crime)return hkOldDispatch(cmd);\n if(op==='butler')return hkPage();\n if(op==='butlerHire'||op==='hkHire'){\n  const l=hkState(),i=op==='butlerHire'?0:Number(arg);\n  if(!Number.isInteger(i)||!hkPeople[i])return;\n  if(!l.butler&&S.money<90)return toast('至少需要90金币才能雇佣');\n  l.butler=true;l.houseStaff=i;save();hud();toast('已安排 '+hkPeople[i].name+' 上岗 · 次日结算工资');return hkPage();\n }\n if(op==='butlerFire'||op==='hkFire'){\n  const l=hkState();l.butler=false;save();toast('家政人员已离岗');return hkPage();\n }\n if(op==='hkReturn'){residenceView=S.residence;previewHome=false;return room(domesticIds.includes(hkReturn)?hkReturn:0)}\n if(op==='hkClean'){\n  if(!hkState().butler)return hkPage();\n  if(!hkAllowed(inside))return toast('请先进入自己的住宅');\n  pop.hidden=true;if(!hkStart(inside,true))return toast('家政人员正在清扫');return toast(hkPerson().name+' 开始清扫');\n }\n return hkOldDispatch(cmd);\n};\n"+'\nif(testMode)');
h=h.replace('</style>',()=>"\n.hkSummary30{display:grid;gap:4px;padding:12px;border:1px solid #d9c6a0;border-radius:14px;background:#fbf4df;color:#3c5343}\n.hkSummary30 small,.hkCard30 small{display:block;line-height:1.35;font-weight:600;opacity:.85;overflow-wrap:anywhere}\n.hkRoster30{display:grid;gap:8px;margin:10px 0}\n.hkCard30{display:grid;grid-template-columns:40px minmax(0,1fr) auto;align-items:center;gap:8px;padding:8px;border:1px solid #d9c6a0;border-radius:12px;background:#fffbef;color:#3c5343}\n.hkPortrait30{width:36px;height:48px;image-rendering:pixelated}\n.hkCard30 b{font-size:14px}.hkCard30 small{font-size:11px}.hkCard30 button{min-width:44px;max-width:75px;padding:6px 8px;font-size:12px;white-space:nowrap}\n"+'\n</style>');

require('./test-social28.cjs');

require('./test-multiplayer.cjs');

for(const m of h.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g))new vm.Script(m[1]);
if(!h.includes('arPixelLand')||!h.includes('ftAdvance')||!h.includes('立即出招')||h.includes('确定当前单位'))throw Error('Interaction patch not applied');
fs.writeFileSync(file,h);require('./test-movement.cjs');require('./test-town13.cjs');require('./test-town14.cjs');require('./test-quest15.cjs');require('./test-p16.cjs');require('./test-world17.cjs');require('./test-exploration-entry.cjs');require('./test-mp19.cjs');require('./test-party21.cjs');require('./test-auth22.cjs');require('./test-account-api.cjs');require('./test-public-world.cjs');console.log('Game scripts parsed; pixel arena, direct farm and mine interaction applied');
// Transpile modern syntax for Android Chromium/WebView without changing the game logic.
const esbuild=require('esbuild');
h=h.replace(/(<script(?:\s[^>]*)?>)([\s\S]*?)(<\/script>)/g,(_,a,js,b)=>a+esbuild.transformSync(js,{loader:'js',target:['chrome70','safari12'],legalComments:'none',minify:false}).code.replace(/<\/script/gi,'<\\/script')+b);
fs.writeFileSync(file,h);

