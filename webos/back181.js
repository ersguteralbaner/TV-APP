'use strict';
// LG disableBackHistoryAPI routes the remote Back key to the app. Capture once,
// before document-level handlers; never request platformBack on ordinary navigation.
let backPages181=[];let backGoing181=false;
const show181=show;show=function(p){let old=page,result=show181(p);if(!backGoing181&&page!==old){backPages181.push(old);if(backPages181.length>30)backPages181.shift()}return result};
function back181(){
 if(!$('oled180').hidden){return true} // OLED handler has already consumed and woken on keydown.
 if(!modal80.hidden){close80();return true}
 let d=$('playerDialog60');if(d){if(d._quickClose196){d._quickClose196();return true}d.remove();controls60.querySelector('button')?.focus();return true}
 if(document.body.classList.contains('fullscreen')){full();return true}
 if(!overlay50.hidden){back50?back50():close50();return true}
 if(!editor.hidden){closeEditor();return true}
 let ed=$('profileEditor70');if(ed&&!ed.hidden){profileStage();$('profileList').querySelector('button')?.focus();return true}
 if(gate70)return true;
 if(page==='settings'&&!settingsContent.hidden){settingsHome();settingsMenu.querySelector('button')?.focus();return true}
 if(episodeView100){selectionEpoch100++;episodeView100=false;render();focusContent80();return true}
 if(page!=='home'){let target=backPages181.pop()||'home';backGoing181=true;try{show(target===page?'home':target);focusContent80()}finally{backGoing181=false}return true}
 if(!rail80.contains(document.activeElement)){(buttons80.home||rail80.querySelector('button')).focus();return true}
 // Only the explicit Home/More exit command should leave the application; Back stays inside.
 return true;
}
window.addEventListener('keydown',e=>{if(!OwnTune181.backKey(e,document.activeElement?.tagName))return;e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)back181()},true);
window.addEventListener('keyup',e=>{if(OwnTune181.backKey(e,document.activeElement?.tagName)){e.preventDefault();e.stopImmediatePropagation()}},true);

// Remote Up/Down must navigate out of text entry. Keep horizontal arrows,
// typing, select boxes, range controls and native keyboard input unchanged.
function textField185(a){return a&&(!a.disabled)&&(
 a.tagName==='TEXTAREA'||a.tagName==='INPUT'&&['text','search','password','url','email','tel','number'].includes(a.type));}
function textScope185(a){
 // Never move focus behind a dialog or out of a gated profile view.
 for(let id of ['playerDialog60','modal80','detail50','playlistEditor','profileEditor70']){let el=$(id);if(el&&!el.hidden&&el.contains(a))return el}
 if(fullscreen182())return hud60;
 if(gate70)return $('profilePanel');
 return document;
}
function textArrow185(e){
 let a=document.activeElement,k=e.key==='ArrowUp'||e.keyCode===38?'ArrowUp':e.key==='ArrowDown'||e.keyCode===40?'ArrowDown':'';
 if(!k||!textField185(a)||e.isComposing)return;
 let scope=textScope185(a);if(!scope)return;
 let list=Array.from(scope.querySelectorAll('button,input,textarea,select,[tabindex="0"]')).filter(b=>b!==a&&visible80(b));
 let next=nearest80(list,a,k);
 // At the edge of a form, still allow leaving the field; prefer an existing
 // non-text control in this same view rather than focusing behind a dialog.
 if(!next){let r=a.getBoundingClientRect();next=list.filter(b=>!textField185(b)).sort((x,y)=>{let dist=b=>{let t=b.getBoundingClientRect();return Math.abs(t.top-r.top)+Math.abs(t.left-r.left)};return dist(x)-dist(y)})[0]}
 e.preventDefault();e.stopImmediatePropagation();
 if(next){next.focus();if(next.isConnected)next.scrollIntoView({block:'nearest',inline:'nearest'})}
 if(document.activeElement===a){a.blur();if(scope!==document){scope.tabIndex=-1;scope.focus()}}
}
// Legacy harnesses without the new field engine retain the original behavior.
if(typeof fieldMove194==='undefined')window.addEventListener('keydown',textArrow185,true);
