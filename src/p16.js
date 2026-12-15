// v16 UI: settings-hosted room panel, permanent PvP shortcut, compact mine actions.
function p16OpenRooms(){
 if(zoneSession||S.crime||motor)return;
 mp.open=true;custom('联机小镇 · 设置','<div id="p16RoomHost"></div>');$('#p16RoomHost').append(mpRoot);mpEl('mpPanel').hidden=false;mpPaint()
}
mpEl('mpClose').onclick=()=>{mp.open=false;mpEl('mpPanel').hidden=true;page('settings')};
const p16Page=page;page=function(which,i=0){const out=p16Page(which,i);if(which==='settings'&&!S.crime){const body=$('#body');if(body&&!body.querySelector('[data-do="p16Rooms"]')){const div=document.createElement('div');div.className='p16Settings';div.innerHTML='<h3>多人联机</h3>'+row('heart','联机小镇','房间、聊天、邀请好友',btn('p16Rooms','打开','good'))+row('badge','真人竞技场','公平练习 · 真人匹配',btn('p16PK','进入','good'));body.prepend(div)}}return out};
const p16Dispatch=dispatch;dispatch=function(cmd){if(!zoneSession&&!S.crime&&!motor){
 if(cmd==='p16Rooms')return p16OpenRooms();
 if(cmd==='p16PK'){if(advState().run||advState().arena)return toast('请先完成当前副本');if(aw)awExit();return onlinePage()}
 }return p16Dispatch(cmd)};
const p16Quick=town14Quick;town14Quick=function(){p16Quick();quick.insertAdjacentHTML('beforeend',button('p16PK',icon('badge',23)+'<span>真人PK</span>','panel p16PK',false,'真人竞技场'))};
town14Quick();
