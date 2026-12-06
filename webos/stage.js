'use strict';
const stageIcons={search:'<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/>',home:'<path d="m3 11 9-8 9 8v10h-6v-7H9v7H3z"/>',live:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m9 9 6 3-6 3z"/>',guide:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M3 14h18M9 4v16"/>',movies:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 3v18M17 3v18M3 8h4m-4 8h4m10-8h4m-4 8h4"/>',series:'<rect x="5" y="6" width="16" height="13" rx="2"/><path d="M2 15V3h16m-7 7 5 3-5 3z"/>',favorites:'<path d="m12 3 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"/>',sports:'<circle cx="12" cy="12" r="9"/><path d="m12 7 5 4-2 6H9l-2-6zM12 3v4m9 4-4 0M18 19l-3-2M6 19l3-2M3 11h4"/>',settings:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>'};
for(const b of document.querySelectorAll('nav button')){let p=b.dataset.page;if(stageIcons[p])b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+stageIcons[p]+'</svg>';else if(p==='profiles')b.innerHTML='<span class="navavatar">●</span>';b.setAttribute('aria-label',b.title)}
const nav=document.querySelector('nav');nav.append($('nav').querySelector('[data-page=profiles]'));
const head=document.querySelector('header'), provider=node('span');provider.id='providerPill';head.insertBefore(provider,$('clock'));const dateLabel=node('small');dateLabel.id='dateLabel';head.append(dateLabel);
const stageTools=document.querySelector('#browse .tools'), hero=node('div');hero.id='hero';hero.hidden=true;$('browse').prepend(hero);
const stageShow=show;show=function(p){document.body.dataset.page=p;stageShow(p);document.body.dataset.page=page;provider.textContent=db.sources.length?'◉ '+db.sources[0].name:'';provider.hidden=!db.sources.length;dateLabel.textContent=new Date().toLocaleDateString('de-DE',{weekday:'short',day:'numeric',month:'short'});if(p==='settings')settingsHome();if(p==='profiles')profileStage();if(p==='sports')sportTabs();};
const stageRender=render;render=function(){
 const list=$('items'),restoreGuide=page==='guide'&&list.contains(document.activeElement)&&document.activeElement._guide237;
 const guideScroll=restoreGuide?list.scrollTop:0;
 stageRender();
 document.body.dataset.page=page;
 hero.hidden=!['home','movies','series'].includes(page);
 if(page==='home')homeStage();
 if(['movies','series'].includes(page))posterStage();
 if(page==='guide')guideStage(restoreGuide,guideScroll);
};
function artwork(c,cls){let im=node('img');im.className=cls||'';im.alt='';if(c.logo&&/^https?:/i.test(c.logo))im.src=c.logo;im.onerror=()=>{im.removeAttribute('src');};return im}
function cardFor(c){let b=node('button');b.className='poster';let frame=node('span');frame.className='posterArt183';frame.append(artwork(c));b.append(frame,node('strong',c.name));if(c.provider)frame.append(playlistBadge223(c));b.onclick=()=>select(c);b.onfocus=()=>heroFor(c);return b}
let heroSerial=0;
function heroFor(c){let serial=++heroSerial;hero.replaceChildren();hero.style.backgroundImage='';if(!c){hero.append(node('h2','ILLYRIAN IPTV'),node('p','Deine Filme, Serien und Sender an einem Ort.'));return}let h=node('div');h.className='heroCopy';h.append(node('small',c.group||c.provider),node('h2',c.name),node('p',c.provider||''));h.append(button('▶  Abspielen',()=>select(c)),button('☆  Favorit',()=>{let k=key(c);db.favorites=db.favorites.includes(k)?db.favorites.filter(x=>x!==k):[...db.favorites,k];save()}));hero.append(h);if(c.logo&&/^https?:/i.test(c.logo))hero.style.backgroundImage='linear-gradient(90deg,#05080a 25%,transparent 100%),linear-gradient(0deg,#05080a,transparent 65%),url('+JSON.stringify(c.logo)+')';if(!['movies','series'].includes(c.type)||(!tmEnabled186()))return;let kind=c.type==='series'?'tv':'movie',query=c.name.replace(/\b(19|20)\d{2}\b|\b(4K|FHD|UHD|HD|GERMAN|DEUTSCH)\b/gi,' ').trim(),base=(db.tmbase||'https://api.themoviedb.org/3').replace(/\/$/,''),auth=db.tmbase?'':'&api_key='+encodeURIComponent(tmKey186());request(base+'/search/'+kind+'?query='+encodeURIComponent(query)+'&language=de-DE'+auth).then(r=>r.json()).then(j=>{if(serial!==heroSerial||hero.hidden)return;let m=(j.results||[])[0];if(!m)return;h.querySelector('h2').textContent=m.title||m.name;h.querySelector('p').textContent=m.overview||'';h.querySelector('small').textContent=(m.release_date||m.first_air_date||'').slice(0,4)+'  •  ★ '+Number(m.vote_average||0).toFixed(1);if(m.backdrop_path)hero.style.backgroundImage='linear-gradient(90deg,#05080a 22%,transparent 100%),linear-gradient(0deg,#05080a,transparent 65%),url(https://image.tmdb.org/t/p/w1280'+m.backdrop_path+')'}).catch(()=>{});}
function posterStage(){let list=$('items');list.classList.add('posterGrid183');list.replaceChildren();filtered.slice(0,limit).forEach(c=>list.append(cardFor(c)));if(!filtered.length)list.append(node('p','Keine Einträge'));if(filtered.length>limit)list.append(button('Weitere laden',()=>{limit+=150;render()}));heroFor(filtered[0]);}
function homeStage(){if(window.ownBoot220)return;let list=$('items');list.replaceChildren();let recent=db.history.map(k=>channels.find(c=>key(c)===k)).filter(Boolean);let rows=[['Weiterschauen',recent],['Favoriten',channels.filter(c=>db.favorites.includes(key(c)))],['Filme',channels.filter(c=>c.type==='movies').slice(0,12)],['Serien',channels.filter(c=>c.type==='series').slice(0,12)]];let remembered=typeof memoryMap190==='function'?memoryMap190().get(scope190())?.id:null;heroFor(rows.flatMap(r=>r[1].slice(0,15)).find(c=>key(c)===remembered)||recent[0]||rows[2][1][0]||rows[3][1][0]||rows[1][1][0]);for(let [title,items] of rows){if(!items.length)continue;let row=node('div');row.className='shelf';row.append(node('h2',title));let cards=node('div');cards.className='shelfCards';items.slice(0,15).forEach(c=>cards.append(cardFor(c)));row.append(cards);list.append(row)}if(!list.children.length)list.append(button('＋ Playlist hinzufügen',()=>show('settings')));}
const guideFocus237=new WeakMap();
const guideClock237=new Intl.DateTimeFormat('de-DE',{hour:'2-digit',minute:'2-digit'});
function guideSummary237(c,p){
 let summary=$('guideSummary237');
 if(!summary){
  summary=node('section');summary.id='guideSummary237';$('right').append(summary);
 }
 let preview=$('guideLogo237');
 if(!preview){
  preview=node('div');preview.id='guideLogo237';$('screen').append(preview);
 }
 if(preview._channel237!==c){
  preview._channel237=c;
  preview.replaceChildren(c?.logo?artwork(c):icon80('LIVE_TV'));
 }
 const clock=guideClock237.format.bind(guideClock237);
 const offset=(Number(db.offset)||0)*3600000,at=Date.now()-offset;
 const live=p&&p.start<=at&&p.end>at;
 const info=p?[live?'Jetzt':null,clock(p.start+offset)+' – '+clock(p.end+offset),
  Math.round((p.end-p.start)/60000)+' Min.',c.name].filter(Boolean).join(' · '):c?.name||'';
 summary.replaceChildren(node('small',info),node('h2',p?.title||c?.name||'TV-Guide'),
  node('p',p?.desc||(c?'Keine weitere Programmbeschreibung verfügbar.':'Wähle einen Sender oder ändere den Filter.')));
}
function guideStage(restoreFocus,scroll){
 const list=$('items');
 const saved=guideFocus237.get(db),at=Date.now(),offset=(Number(db.offset)||0)*3600000,halfHour=1800000;
 const start=Math.floor(at/halfHour)*halfHour-2*halfHour+(typeof guideShift60==='number'?guideShift60:0);
 const end=start+6*halfHour,pct=t=>(t-start)/(end-start)*100+'%';
 const clock=guideClock237.format.bind(guideClock237);
 list.replaceChildren();
 const toolbar=node('div');toolbar.className='guideTools237';
 if(typeof guideControls60==='function')guideControls60(toolbar);
 list.append(toolbar);
 const grid=node('div');grid.className='guideGrid237';
 const ruler=node('div');ruler.className='guideRow ruler';
 ruler.append(node('span','Sender'));
 const marks=node('div');marks.className='guideMarks237';
 for(let t=start;t<end;t+=halfHour){
  const mark=node('span',clock(t));mark.style.left=pct(t);marks.append(mark);
 }
 const withNow=start<=at&&at<end;
 if(withNow){
  grid.classList.add('guideHasNow237');grid.style.setProperty('--guide-now237',pct(at));
  const nowMarker=node('span',clock(at));nowMarker.className='guideClockNow237';marks.append(nowMarker);
 }
 ruler.append(marks);grid.append(ruler);
 let preferred=null,first=null;
 for(const c of filtered.slice(0,limit)){
  if(restricted70(c))continue;
  const row=node('div');row.className='guideRow guideChannelRow237';
  const channel=button('',()=>select(c));channel.className='guideChannel237';
  channel.append(node('span',Number(c.channelNumber)>0?String(c.channelNumber):''),artwork(c),node('strong',c.name));channel.title=c.name;
  const nowProgramme=now(c);
  function bind(b,p){
   b._guide237={channel:c,programme:p};
   b.addEventListener('focus',()=>{
    guideFocus237.set(db,{key:key(c),start:p?.start??null});
    guideSummary237(c,p||nowProgramme);
   });
   if(saved?.key===key(c)&&saved.start===(p?.start??null))preferred=b;
  }
  bind(channel,null);if(!first)first=channel;
  row.append(channel);
  const track=node('div');track.className='guideTrack';
  for(const p of programmes(c)){
   const from=p.start+offset,to=p.end+offset;
   if(!Number.isFinite(from)||!Number.isFinite(to)||to<=from||to<=start||from>=end)continue;
   const cell=button('',()=>typeof programme60==='function'?programme60(c,p):select(c));
   cell.className='guideCell237';
   cell.style.left=pct(Math.max(start,from));
   cell.style.width=(Math.min(end,to)-Math.max(start,from))/(end-start)*100+'%';
   const range=clock(from)+' – '+clock(to);
   cell.setAttribute('aria-label',(p.title||'Sendung')+', '+range);
   cell.append(node('strong',p.title||'Sendung'),node('small',range));
   if(from<=at&&at<to)cell.classList.add('onNow');
   bind(cell,p);track.append(cell);
  }
  if(!track.children.length){const empty=node('span','Keine Programmdaten');empty.className='guideEmpty237';track.append(empty)}
  row.append(track);grid.append(row);
 }
 list.append(grid);
 if(filtered.length>limit)list.append(button('Weitere Sender',()=>{limit+=150;render()}));
 const active=preferred||first;
 if(active){
  const {channel,programme}=active._guide237;
  guideSummary237(channel,programme||now(channel));
  if(restoreFocus){list.scrollTop=scroll;active.focus({preventScroll:true})}
 }else guideSummary237(null,null);
}

const settings=$('settings');const settingsContent=node('div');settingsContent.id='settingsContent';while(settings.firstChild)settingsContent.append(settings.firstChild);settings.append(settingsContent);const settingsMenu=node('div');settingsMenu.id='settingsMenu';settings.prepend(settingsMenu);const settingGroups=[];let group;for(let el of Array.from(settingsContent.children)){if(el.tagName==='H2'||!group){group=node('div');group.className='settingGroup';settingGroups.push(group);settingsContent.append(group)}group.append(el)}
function settingsHome(){settingsMenu.hidden=false;settingsContent.hidden=true;settingsMenu.replaceChildren();const aside=node('aside');aside.append(node('h2',activeProfile.name),button('Profile wechseln',()=>show('profiles')),button('Profile verwalten',()=>{show('profiles');profiles();$('profileName').hidden=false;$('newProfile').hidden=false}),button('Favoriten',()=>show('favorites')),button('Verlauf',()=>show('home')));const grid=node('div');grid.className='settingsGrid';grid.append(node('h2','Einstellungen'));let search=node('input');search.placeholder='Einstellungen suchen';grid.append(search);let cards=node('div');cards.className='settingsCards';let entries=[['Profil','Profile verwalten',()=>{show('profiles');profiles();$('profileName').hidden=false;$('newProfile').hidden=false}],['Quellen & Guide','Playlists, EPG und Import',()=>openSettings([0,2,3])],['Inhalte & Metadaten','TMDB, Filme und Serien',()=>openSettings([1])],['Backup & Wiederherstellung','Gespeicherte Quellen und Backup',()=>openSettings([3])],['Sport','Wettbewerbe und Übertragungen',()=>show('sports')]];for(let [t,d,fn] of entries){let b=button('',fn);b.append(node('strong',t),node('small',d));cards.append(b)}search.oninput=()=>Array.from(cards.children).forEach(b=>b.hidden=!b.textContent.toLowerCase().includes(search.value.toLowerCase()));grid.append(cards);settingsMenu.append(aside,grid);}
function openSettings(indices){settingsMenu.hidden=true;settingsContent.hidden=false;settingGroups.forEach((g,i)=>g.hidden=!indices.includes(i));let b=settingsContent.querySelector('.settingsBack');if(!b){b=button('‹ Einstellungen',settingsHome);b.className='settingsBack';settingsContent.prepend(b)}b.focus()}
function profileStage(){let list=$('profileList');list.replaceChildren();for(let p of profileStore.list){let b=button('',()=>switchProfile(p));b.className='profileTile';let av=node('span',p.name.slice(0,2).toUpperCase());av.className='avatar';b.append(av,node('strong',p.name));b.oncontextmenu=e=>{e.preventDefault();let n=prompt('Profilname',p.name);if(n&&n.trim()){p.name=n.trim();save();profileStage()}};list.append(b)}let add=button('',()=>{$('profileName').hidden=false;$('newProfile').hidden=false;$('profileName').focus()});add.className='profileTile addProfile';add.append(node('span','＋'),node('strong','Profil hinzufügen'));list.append(add);$('profileName').hidden=true;$('newProfile').hidden=true;}
function sportTabs(){if($('sportTabs'))return;let tabs=node('div');tabs.id='sportTabs';tabs.append(button('Ergebnisse',()=>{$('events').hidden=false;$('localSports').hidden=false}),button('Kalender',()=>{$('sportDate').focus()}),button('Ligen',()=>{$('league').focus()}),button('Auf deinen Sendern',()=>{$('localSports').scrollIntoView()}));$('sportPanel').prepend(tabs)}
show(page);
if(page==='profiles')$('profileList').querySelector('button')?.focus();
const stageSelect=select;select=async function(c){let owner=db;await stageSelect(c);if(owner!==db||gate70)return;if(c.seriesId){heroFor(c);return}if(['movies','series'].includes(c.type)&&current&&key(current)===key(c)&&!document.body.classList.contains('fullscreen'))full();};
