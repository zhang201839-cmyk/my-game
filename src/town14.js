// v14 original-town style bridges. No currency, inventory or save migrations.
function town14CanvasAnimal(c,id,x,y,size){
 const sprite=town13Sprites[id];if(!sprite)return;
 const k=size/34;for(const [sx,sy,w,h,col] of sprite){c.fillStyle=col;c.fillRect(Math.round(x-size/2+sx*k),Math.round(y-size+sy*k),Math.max(1,Math.round(w*k)),Math.max(1,Math.round(h*k)))}
}
const town14Hud=paintGrowthHUD;
paintGrowthHUD=()=>{town14Hud();try{
 const who=$('#who');if(who){who.innerHTML='<span class="t14PlayerName">'+town13Esc(prefs.name)+'</span><span class="t14Level">Lv.'+advLv(advState())+'</span>'}
 }catch(e){console.error('HUD level display',e)}};
const town14Dispatch=dispatch;
dispatch=function(cmd){
 if(cmd==='t14ZoomNext'&&!zoneSession&&!S.crime&&!motor&&arLayer.hidden&&pfLayer.hidden&&!aw&&!inside){townZoom=(townZoom+1)%3;try{localStorage.setItem('qingchuan.mapZoom',String(townZoom))}catch{}resize();resetView();town14Quick();toast(['近景','标准','广角'][townZoom]);return}
 return town14Dispatch(cmd)
};
function town14Quick(){
 quick.innerHTML=button('adv',icon('gold',23)+'<span>矿洞</span>','panel',false,'矿洞探险')+button('myCar','<canvas class="carGlyph" width="70" height="44"></canvas><span>开车</span>','panel',false,'我的车辆')+button('t13Tab:1',town13Art(8)+'<span>伙伴</span>','panel',false,'宠物伙伴')+button('t13Tab:3',icon('bread',23)+'<span>生活</span>','panel',false,'吃喝玩乐')+button('t14ZoomNext',icon('scroll',23)+'<span>'+['近景','标准','广角'][townZoom]+'</span>','panel',false,'切换地图视野');
 paintShortcut()
}
town14Quick();paintGrowthHUD();
