'use strict';
// Fullscreen HUD has two explicit navigation rows. Register before generic field handlers.
(()=>{
 let lastButton=null;
 window.addEventListener('keydown',e=>{
  const k=({37:'ArrowLeft',38:'ArrowUp',39:'ArrowRight',40:'ArrowDown'})[e.keyCode]||e.key;
  if(e.isComposing||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(k)||!document.body.classList.contains('fullscreen'))return;
  if(typeof hud60==='undefined'||hud60.hidden||document.getElementById('playerDialog60'))return;
  const oled=document.getElementById('oled180');if(oled&&!oled.hidden)return;
  const a=document.activeElement,buttons=Array.from(controls60.querySelectorAll('button:not(:disabled)')).filter(b=>b.getClientRects().length),i=buttons.indexOf(a);
  if(a!==bar60&&i<0)return;
  e.preventDefault();e.stopImmediatePropagation();armHud182();
  if(a===bar60){
   if(k==='ArrowLeft'||k==='ArrowRight'){
    const step=Number(prefs190().seekStep)||10;
    if(!bar60.disabled){seek60((k==='ArrowLeft'?-1:1)*step);const r=range60();if(r&&r[1]>r[0])bar60.value=Math.round(1000*(video.currentTime-r[0])/(r[1]-r[0]));}
   }else if(k==='ArrowDown'){(buttons.find(b=>b.dataset.hudAction237===lastButton)||buttons[0])?.focus();}
   return;
  }
  lastButton=a.dataset.hudAction237;
  if(k==='ArrowUp'){if(!bar60.disabled)bar60.focus();return;}
  if(k==='ArrowDown')return;
  const next=buttons[i+(k==='ArrowLeft'?-1:1)];if(next)next.focus();
 },true);
})();

// Capture LG legacy key codes before generic input and player handlers.
window.addEventListener('keydown',e=>{
 if(typeof overlay50==='undefined'||overlay50.hidden||!overlay50.querySelector('.sportPreview238')||document.body.classList.contains('fullscreen')||e.isComposing)return;
 if(typeof modal80!=='undefined'&&!modal80.hidden)return;
 const k=({13:'Enter',37:'ArrowLeft',38:'ArrowUp',39:'ArrowRight',40:'ArrowDown'})[e.keyCode||e.which]||e.key;
 if(!['Enter','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(k))return;
 const a=document.activeElement; if(a?.matches('input,textarea,select')&&(k==='Enter'||k==='ArrowLeft'||k==='ArrowRight'))return;
 e.preventDefault();e.stopImmediatePropagation();
 const buttons=Array.from(overlay50.querySelectorAll('button,input,select,.sportPreview238')).filter(visible80);
 if(!overlay50.contains(a)||!buttons.includes(a)){(overlay50.querySelector('.watch50')||buttons[0])?.focus();return;}
 if(k==='Enter'){if(!e.repeat)a.click();return;}
 const rows=Array.from(overlay50.querySelectorAll('.watch50')).filter(visible80),i=rows.indexOf(a);
 let next;if(a.matches('.sportPreview238')&&k==='ArrowDown'){next=rows.find(b=>b.dataset.sportKey===sportPlayback212?.selected)||rows[0];}if(i>=0&&(k==='ArrowUp'||k==='ArrowDown'))next=rows[i+(k==='ArrowUp'?-1:1)];
 if(k==='ArrowUp'){
  if(a.dataset.sportFocus==='manual')next=buttons.find(b=>b.dataset.sportFocus==='german');
  else if(a.dataset.sportFocus==='german')next=buttons.find(b=>b.matches('.sportPreview238'));
 }
 if(!next)next=nearest80(buttons,a,k);
 if(next){next.focus({preventScroll:true});next.scrollIntoView({block:'nearest',inline:'nearest'});}
},true);
