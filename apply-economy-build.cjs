const fs=require('node:fs'),vm=require('node:vm');
const file='public/index.html',front=fs.readFileSync('src/frontier.js','utf8'),css=fs.readFileSync('src/battle.css','utf8');
let h=fs.readFileSync(file,'utf8');
function sync(a,b){const i=h.indexOf(a),j=h.indexOf(b,i+1),p=front.indexOf(a),q=front.indexOf(b,p+1);if(i<0||j<i||p<0||q<p)throw Error('Arena bundle markers missing: '+a);h=h.slice(0,i)+front.slice(p,q)+h.slice(j)}
sync('function arLand()','function arClock()');
sync('function arenaTeamPage(','function arUpdate(');
const commandStart='function arenaTeamCommand(',commandEnd=front.slice(front.indexOf(commandStart)).match(/\n}\n/);
if(!commandEnd)throw Error('Arena command boundary missing');
const a=h.indexOf(commandStart),b=h.indexOf('\n}\n',a)+3,p=front.indexOf(commandStart),q=front.indexOf('\n}\n',p)+3;
if(a<0||b<3||p<0||q<3)throw Error('Arena command missing');h=h.slice(0,a)+front.slice(p,q)+h.slice(b);
const mark='/* v10.9 original-town arena skin */';
const skin=css.slice(css.indexOf(mark));if(!skin.startsWith(mark))throw Error('Missing arena skin');
if(!h.includes(mark))h=h.replace('</style>',()=>skin+'\n</style>');
for(const m of h.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g))new vm.Script(m[1]);
if(!h.includes('arPixelLand')||!h.includes(mark))throw Error('Arena patch not applied');
fs.writeFileSync(file,h);console.log('Game scripts parsed; original pixel arena applied');
