// v19 responsive farm layout and multiplayer bootstrap.
function pfMeasureDock(){if(pfLayer.hidden)return;const foot=pfLayer.querySelector('#pfToolbar'),head=pfLayer.querySelector('#pfHud');if(!foot||!head)return;pfLayer.style.setProperty('--pfDock',Math.ceil(foot.getBoundingClientRect().height)+'px');pfLayer.style.setProperty('--pfTop',Math.ceil(head.getBoundingClientRect().bottom)+'px')}
const pf19UI=pfUI;pfUI=function(){const out=pf19UI();pfMeasureDock();return out};
if(typeof ResizeObserver==='function'){const ro=new ResizeObserver(pfMeasureDock);for(const el of [pfLayer.querySelector('#pfToolbar'),pfLayer.querySelector('#pfHud')])if(el)ro.observe(el)}
window.addEventListener('resize',pfMeasureDock);
setTimeout(mpRestore,0);
