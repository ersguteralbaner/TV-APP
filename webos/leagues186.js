'use strict';
// OwnTV Core SportsCatalog + Android SportsSettingsScreen LeaguePicker (GPLv3).
// Like the original TV picker, keep a fixed order while a switch is toggled.
let picker186=null, heldLeague186=null, leagueHoldTimer186=null, leagueHoldFired186=false;
function openLeaguePicker186(){
 const owner=db, {el}=open50('Sportarten und Ligen',()=>{picker186=null;close50();if(page==='sports')paintHub50()});
 const shell=node('div'), left=node('div'), right=node('div'), hint=node('p','OK: Ein/Aus · ◀ ▶: Spalte wechseln · OK halten: Verschieben');
 shell.id='leaguePicker186';shell.className='leaguePicker186';left.className='leagueSports186';right.className='leagueRows186';shell.append(left,right);el.append(node('p','Wähle die Wettbewerbe, denen du folgen möchtest. Mehr Ligen können die Ladezeit erhöhen.'),shell,hint);
 let selected=sportOrder186()[0], chosen=followed186();
 function focus(b){if(b){b.focus();b.scrollIntoView({block:'nearest',inline:'nearest'})}}
 function counts(){for(let b of left.querySelectorAll('button[data-sport]')){let s=b.dataset.sport;b.querySelector('small').textContent=String(followed186().filter(k=>k.startsWith(s+'/')).length);b.classList.toggle('selected186',s===selected)}}
 function fillRows(){right.replaceChildren();let all=leagues.filter(l=>l[0]===selected).map(l=>l[0]+'/'+l[1]);let order=followed186().filter(k=>all.includes(k));order=order.concat(all.filter(k=>!order.includes(k)));for(let k of order){let l=catalog186.get(k), b=button('',()=>{if(db!==owner)return;let c=sportConfig();c.leagues=toggle50(followed186(),k);save();paintSwitch(b,k);counts()});b.dataset.league=k;b.className='leagueRow186';b.setAttribute('role','switch');let label=node('span');label.append(node('strong',l[2]));if(l[3])label.append(node('small',l[3]));let sw=node('span');sw.className='leagueSwitch186';sw.append(node('span'));b.append(label,sw);paintSwitch(b,k);right.append(b)}right.scrollTop=0;counts()}
 function paintSwitch(b,k){let on=followed186().includes(k);b.setAttribute('aria-checked',String(on));b.classList.toggle('on186',on)}
 function fillSports(){left.replaceChildren();for(let s of sportOrder186()){let b=button('',()=>{if(selected!==s){selected=s;fillRows()}focus(right.querySelector('button'))});b.dataset.sport=s;b.className='leagueRow186';b.append(node('strong',sportLabels186[s]),node('small',''));b.onfocus=()=>{if(selected!==s){selected=s;fillRows()}};left.append(b)}counts()}
 function move(b){if(db!==owner)return;let k=b.dataset.league||b.dataset.sport, isSport=!!b.dataset.sport, list=isSport?sportOrder186():followed186().filter(x=>x.startsWith(selected+'/'));if(!list.includes(k)||list.length<2)return;let start=list.indexOf(k);popup80('Verschieben','Sportarten und Ligen',panel=>{let pos=start, value=node('p');function preview(){value.textContent=(pos+1)+' / '+list.length+' · '+(isSport?sportLabels186[k]:labelLeague(k))}preview();panel.append(value,button('▲ Nach oben',()=>{pos=Math.max(0,pos-1);preview()}),button('▼ Nach unten',()=>{pos=Math.min(list.length-1,pos+1);preview()}),button('Speichern',()=>{let x=list.splice(start,1)[0];list.splice(pos,0,x);let c=sportConfig();if(isSport)c.sportOrder=list;else{let i=0;c.leagues=followed186().map(x=>x.startsWith(selected+'/')?list[i++]:x)}save();close80();fillSports();fillRows();focus(isSport?left.querySelector('[data-sport="'+k+'"]'):Array.from(right.children).find(x=>x.dataset.league===k))}),button('Abbrechen',close80))})}
 picker186={shell,left,right,focus,move,get selected(){return selected}};fillSports();fillRows();focus(left.firstChild);
}
function pickerActive186(){return picker186&&!overlay50.hidden&&picker186.shell.isConnected&&modal80.hidden}
// Capture remote arrows before the generic detail overlay handler. Keep rows in
// their own column; Left always restores the current sport, not a nearby row.
window.addEventListener('keydown',e=>{
 if(!pickerActive186())return;let p=picker186,a=document.activeElement,k=e.key,ls=p.left.contains(a),rs=p.right.contains(a);if(!ls&&!rs)return;
 if(k==='Enter'||e.keyCode===13){e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;heldLeague186=a;leagueHoldFired186=false;clearTimeout(leagueHoldTimer186);leagueHoldTimer186=setTimeout(()=>{if(heldLeague186===a&&pickerActive186()){leagueHoldFired186=true;p.move(a)}},650);return}
 if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(k))return;e.preventDefault();e.stopImmediatePropagation();let list=Array.from((ls?p.left:p.right).children),i=list.indexOf(a);
 if(k==='ArrowRight'&&ls)p.focus(p.right.firstChild);else if(k==='ArrowLeft'&&rs)p.focus(p.left.querySelector('[data-sport="'+p.selected+'"]'));else if(k==='ArrowUp'&&i===0)overlay50.querySelector('.detailTop50 button').focus();else if(k==='ArrowUp'||k==='ArrowDown')p.focus(list[i+(k==='ArrowUp'?-1:1)]);
},true);
window.addEventListener('keyup',e=>{if((e.key==='Enter'||e.keyCode===13)&&heldLeague186){let b=heldLeague186;heldLeague186=null;clearTimeout(leagueHoldTimer186);e.preventDefault();e.stopImmediatePropagation();if(!leagueHoldFired186&&pickerActive186()&&b.isConnected)b.click()}},true);
const settings186=settingsHome;settingsHome=function(){settings186();let cards=settingsMenu.querySelector('.settingsCards');if(cards){let b=button('',()=>openLeaguePicker186());b.append(node('strong','Sportarten und Ligen'),node('small',followed186().length+' von '+leagues.length+' Wettbewerben ausgewählt'));cards.append(b)}};
if(page==='settings'&&!settingsMenu.hidden)settingsHome();
