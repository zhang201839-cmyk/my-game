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
require('./test-social28.cjs');

require('./test-multiplayer.cjs');

for(const m of h.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g))new vm.Script(m[1]);
if(!h.includes('arPixelLand')||!h.includes('ftAdvance')||!h.includes('立即出招')||h.includes('确定当前单位'))throw Error('Interaction patch not applied');
fs.writeFileSync(file,h);require('./test-movement.cjs');require('./test-town13.cjs');require('./test-town14.cjs');require('./test-quest15.cjs');require('./test-p16.cjs');require('./test-world17.cjs');require('./test-exploration-entry.cjs');require('./test-mp19.cjs');require('./test-party21.cjs');require('./test-auth22.cjs');require('./test-account-api.cjs');require('./test-public-world.cjs');console.log('Game scripts parsed; pixel arena, direct farm and mine interaction applied');
// Transpile modern syntax for Android Chromium/WebView without changing the game logic.
const esbuild=require('esbuild');
h=h.replace(/(<script(?:\s[^>]*)?>)([\s\S]*?)(<\/script>)/g,(_,a,js,b)=>a+esbuild.transformSync(js,{loader:'js',target:['chrome70','safari12'],legalComments:'none',minify:false}).code.replace(/<\/script/gi,'<\\/script')+b);
fs.writeFileSync(file,h);

