'use strict';
// Pointer navigation shares the same focus path as the remote; never synthesizes a click.
(function(){
 const list=$('items');let pending=null,timer=0,lastX=null,lastY=null;
 function cancel(){clearTimeout(timer);timer=0;pending=null}
 function allowed(){return ['home','movies','series','live'].includes(page)&&!fullscreen182()&&!modal190()&&!window.ownBoot220&&!episodeView100&&!document.hidden}
 function move(e){
  if(e.buttons||e.pointerType==='touch'||!allowed()){cancel();return}
  if(e.clientX===lastX&&e.clientY===lastY)return;
  lastX=e.clientX;lastY=e.clientY;
  const b=e.target.closest('button.poster,button.item[data-index]');
  if(!b||!list.contains(b)||!contextFor80(b)||b===document.activeElement){cancel();return}
  if(pending===b)return;
  cancel();pending=b;const owner=db,screen=page;
  timer=setTimeout(()=>{pending=null;timer=0;if(owner!==db||screen!==page||!allowed()||!b.isConnected||!visible80(b)||b===document.activeElement)return;const hit=document.elementFromPoint(lastX,lastY);if(!hit||!b.contains(hit))return;b.focus({preventScroll:true})},700);
 }
 list.addEventListener('mousemove',move,{passive:true});
 list.addEventListener('mouseleave',()=>{cancel();lastX=lastY=null});
 window.addEventListener('keydown',cancel,true);window.addEventListener('pointerdown',cancel,true);window.addEventListener('blur',cancel);list.addEventListener('scroll',cancel,{passive:true});
})();

// Selecting a navigation tab transfers focus into its content, collapsing the floating rail.
for(const b of Object.values(buttons80)){
 const action=b.onclick;if(typeof action!=='function')continue;
 b.onclick=function(e){
  const previous=page;
  const result=action.call(this,e);
  if(modal190()||fullscreen182()||b.dataset.page==='more'||page!==b.dataset.page)return result;
  if(previous!==page)contentFocus80=null;
  focusContent80();
  if(rail80.contains(document.activeElement)){
   const target=Array.from(document.querySelectorAll('main button,main input,main select')).find(visible80);
   if(target)target.focus({preventScroll:true});
   else document.activeElement.blur();
  }
  railState80();
  return result;
 };
}
