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
if(!h.includes('function mpDraw()')){const needle='\nzoneRecover();';if(!h.includes(needle))throw Error('Multiplayer boot marker missing');h=h.replace(needle,()=>'\n'+mp+'\nzoneRecover();');const drawMarker='  for(let i=0;i<11;i++){';if(!h.includes(drawMarker))throw Error('World draw marker missing');h=h.replace(drawMarker,()=> '  mpDraw();\n'+drawMarker);h=h.replace('</style>',()=>mpCss+'\n</style>')}
require('./test-multiplayer.cjs');

for(const m of h.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g))new vm.Script(m[1]);
if(!h.includes('arPixelLand')||!h.includes('ftAdvance')||!h.includes('立即出招')||h.includes('确定当前单位'))throw Error('Interaction patch not applied');
fs.writeFileSync(file,h);console.log('Game scripts parsed; pixel arena, direct farm and mine interaction applied');
