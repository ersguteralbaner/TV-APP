'use strict';
// Register before boot so remote OK is intercepted before generic navigation.
(()=>{
 let hold=null, blockedUntil=0, blockedTarget=null;
 const ok=e=>e.key==='Enter'||e.key==='OK'||e.keyCode===13||e.which===13;
 const stop=e=>{e.preventDefault();e.stopImmediatePropagation()};
 function target(b){if(!b||typeof contextFor80!=='function'||typeof catFav216==='undefined')return null;
  if(!modal80.hidden){if(!catMove216&&b.dataset.cat216&&b.dataset.cat216!==catFav216)return ()=>catContext216(b.dataset.cat216);return null}
  if(document.body.classList.contains('fullscreen')||!overlay50.hidden||!editor.hidden||document.getElementById('profileEditor70')&&!document.getElementById('profileEditor70').hidden)return null;
  const c=contextFor80(b);return c?()=>context80(c):null;
 }
 function begin(b,action,kind){hold={b,action,kind,fired:false,timer:null};let h=hold;h.timer=setTimeout(()=>{if(hold!==h||!h.b.isConnected||!visible80(h.b))return;h.fired=true;h.action()},650)}
 function finish(activate){let h=hold;if(!h)return;clearTimeout(h.timer);hold=null;blockedTarget=h.b;blockedUntil=Date.now()+350;if(activate&&!h.fired&&h.b.isConnected&&visible80(h.b)){blockedUntil=0;h.b.click();blockedUntil=Date.now()+350}}
 window.addEventListener('keydown',e=>{if(!ok(e)){if(hold&&hold.kind==='key')finish(false);return}if(hold){stop(e);return}let b=document.activeElement,action=target(b);if(!action)return;stop(e);if(!e.repeat)begin(b,action,'key')},true);
 window.addEventListener('keyup',e=>{if(!ok(e)||!hold||hold.kind!=='key')return;stop(e);finish(true)},true);
 window.addEventListener('pointerdown',e=>{if(e.button!==0||hold)return;let b=e.target.closest('button'),action=target(b);if(!action)return;stop(e);b.focus({preventScroll:true});begin(b,action,'pointer')},true);
 window.addEventListener('pointerup',e=>{if(hold?.kind!=='pointer')return;stop(e);finish(hold.b.contains(e.target))},true);
 window.addEventListener('pointercancel',()=>{if(hold?.kind==='pointer')finish(false)},true);
 window.addEventListener('click',e=>{if(hold||(Date.now()<blockedUntil&&(e.detail===0||blockedTarget?.contains(e.target))))stop(e)},true);
 window.addEventListener('contextmenu',e=>{if(hold){stop(e)}},true);
 window.addEventListener('blur',()=>finish(false));
})();
