'use strict';
// OwnTV 5.2.2: GridFocus, FocusTrap, ChNavPaging, ZapTuneDelay, PlayerChannelKeys.
// Fixed-size lazy windows preserve the original poster and episode measurements.
const list190=$('items'), memory190=new WeakMap();
let pageFilters190=new WeakMap(),viewOwner190=db,grid190=null, raf190=0, restoring190=false, preview190=null, zap190=null, lastZap190=null, pendingZap190=null, search190=null, number190='',numberTimer190=null;
const prefs190=()=>db.navigation190||(db.navigation190={previewOnOk:false,swap:false,numbers:true,numberKeys:true,upSkip:10,downSkip:10,seekStep:10});
function memoryMap190(){if(!memory190.has(db))memory190.set(db,new Map());return memory190.get(db)}
function scope190(){return JSON.stringify([page,$('providers').value,$('groups').value,$('search').value,episodeView100&&ep184?key(ep184.c):'',episodeView100&&ep184?ep184.season:''])}
function mediaId190(b){return b?._homeSportId||b?._episode184?.media.url|| (b?._channel80?key(b._channel80):null)}
function remember190(b){let id=mediaId190(b);if(id&&list190.contains(b))memoryMap190().set(scope190(),{id,scroll:list190.scrollTop})}
function navFocus190(b){if(!b)return false;let old=restoring190;restoring190=true;try{b.focus({preventScroll:true})}finally{restoring190=old}return document.activeElement===b}
function cancelPreview190(){clearTimeout(preview190);preview190=null}
function cancelZap190(){hideZap213();clearTimeout(zap190);zap190=null;pendingZap190=null;lastZap190=null;clearTimeout(numberTimer190);number190=''}
function modal190(){return !!$('trailer195')||!modal80.hidden||!overlay50.hidden||!editor.hidden||!!$('playerDialog60')||gate70||!$('oled180').hidden||($('profileEditor70')&&!$('profileEditor70').hidden)}
function resetGrid190(){grid190=null;cancelAnimationFrame(raf190);list190.classList.remove('lazy190')}
function metrics190(mode){let u=innerWidth/1920,w=mode==='vod'?196:mode==='grid'?336:0,gap=mode==='vod'?26:26,step=mode==='vod'?350:mode==='grid'?255:150;let width=list190.clientWidth;
 if(mode==='vod'){
  let style=getComputedStyle(list190);
  width-=(parseFloat(style.paddingLeft)||0)+(parseFloat(style.paddingRight)||0);
  width+=gap*u;
 }
 return {cols:w?Math.max(1,Math.floor((width+0.5)/((w+gap)*u))):1,dx:(w+gap)*u,dy:step*u}}
function makeEpisode190(v,e){let b=button('',()=>playEpisode184(v,e,b));b.className='episodeCard184';b._episode184=e;let text=node('span');text.className='episodeText184';text.append(node('strong',e.title));let info=e.raw.info||{},mins=Number(info.duration_secs)>0?Math.round(info.duration_secs/60)+' Min.':'';text.append(node('small',[info.releasedate||info.release_date,mins].filter(Boolean).join(' · ')));b.append(episodeFrame184(v,e),text);return b}
function gridId190(g,i){let c=g.data[i];return g.mode==='vod'?key(c):c.media.url}
function drawGrid190(){let g=grid190;if(!g||g.owner!==db||g.scope!==scope190())return;let rows=Math.ceil(g.data.length/g.cols),first=Math.max(0,Math.floor(list190.scrollTop/g.dy)-1),last=Math.min(rows,Math.ceil((list190.scrollTop+list190.clientHeight)/g.dy)+1);let lo=first*g.cols,hi=Math.min(g.data.length,last*g.cols);let focused=document.activeElement;
 for(let [i,b] of g.nodes)if((i<lo||i>=hi)&&b!==focused){b.remove();g.nodes.delete(i)}
 for(let i=lo;i<hi;i++){if(g.nodes.has(i))continue;let b=g.mode==='vod'?cardFor(g.data[i]):makeEpisode190(g.view,g.data[i]);b.dataset.lazyIndex=String(i);b.style.top=Math.floor(i/g.cols)*g.dy+'px';b.style.left=(i%g.cols)*g.dx+'px';g.nodes.set(i,b);g.spacer.append(b)}
 if(g.mode==='vod')schedulePoster190(g);
}
function gridFocus190(i,restore=false){let g=grid190;if(!g||!g.data.length)return false;i=Math.max(0,Math.min(g.data.length-1,i));let y=Math.floor(i/g.cols)*g.dy;if(y<list190.scrollTop)list190.scrollTop=y;else if(y+g.dy>list190.scrollTop+list190.clientHeight)list190.scrollTop=y+g.dy-list190.clientHeight;drawGrid190();let b=g.nodes.get(i);if(!b)return false;restore?navFocus190(b):b.focus({preventScroll:true});drawGrid190();return true}
function mountGrid190(mode,data,view,focusId){let before=document.activeElement,was=list190.contains(before),scope=scope190(),mem=memoryMap190().get(scope),same=grid190&&grid190.scope===scope&&grid190.owner===db,scroll=same?list190.scrollTop:(mem?.scroll||0);let id=focusId||(same?mediaId190(before):null)||mem?.id;resetGrid190();list190.classList.remove('virtual90');virtual90=false;list190.classList.add('lazy190');let m=metrics190(mode),spacer=node('div');spacer.className='lazySpacer190';spacer.style.height=Math.ceil(data.length/m.cols)*m.dy+'px';list190.replaceChildren(spacer);grid190={...m,mode,data,view,scope,owner:db,spacer,nodes:new Map()};list190.scrollTop=scroll;if(!data.length){if(mode==='vod')heroFor(null);spacer.append(node('p','Keine Einträge'));return}let i=id?data.findIndex((c,n)=>gridId190(grid190,n)===id):-1;drawGrid190();if(was||focusId){gridFocus190(i<0?0:i,true)}else if(mode==='vod'){heroFor(data[i<0?0:i]);} }
list190.addEventListener('scroll',()=>{if(!grid190)return;cancelAnimationFrame(raf190);raf190=requestAnimationFrame(drawGrid190)});
window.addEventListener('resize',()=>{if(grid190){let g=grid190;mountGrid190(g.mode,g.data,g.view,mediaId190(document.activeElement))}});
function renderVod190(){let q=$('search').value.trim().toLowerCase(),group=$('groups').value,src=$('providers').value;filtered=base().filter(c=>(!q||c.name.toLowerCase().includes(q))&&(!group||c.group===group)&&(!src||c.source===src));let prefs=pref184();if(!prefs.providerOrder215){prefs.sort={...prefs.sort,movies:'provider',series:'provider'};prefs.providerOrder215=true;save()}let s=prefs.sort?.[page]||'provider';if(s==='alpha')filtered.sort((a,b)=>a.name.localeCompare(b.name));if(s==='rating')filtered.sort((a,b)=>(Number(b.rating)||0)-(Number(a.rating)||0));if(s==='added')filtered.sort((a,b)=>(Number(b.added)||0)-(Number(a.added)||0));sort184.textContent='Sortieren: '+sorts184.find(x=>x[0]===s)?.[1];document.body.dataset.page=page;hero.hidden=false;list190.classList.add('posterGrid183');$('title').textContent=names[page]+'  ›  '+(group||'Alle Kategorien')+' · '+filtered.length;mountGrid190('vod',filtered,null)}
function renderEpisodes190(v,es,focusURL){mountGrid190(pref184().episodeMode==='grid'?'grid':'list',es,v,focusURL||es[0]?.media.url)}
function revealHomeShelf190(item){
 const shelf=item?.closest('.shelf');
 if(!shelf||page!=='home'||!list190.contains(shelf)||!list190.clientHeight)return;
 const viewport=list190.getBoundingClientRect(),bounds=shelf.getBoundingClientRect();
 const top=viewport.top+list190.clientTop,bottom=top+list190.clientHeight;
 const leading=bounds.top-top,trailing=bounds.bottom-bottom;
 if(leading<0)list190.scrollTop+=Math.floor(leading);
 else if(trailing>0)list190.scrollTop+=bounds.height>list190.clientHeight?Math.floor(leading):Math.ceil(trailing);
}
function focusHomeShelf190(item){
 item.focus({preventScroll:true});
 revealHomeShelf190(item);
}
if(typeof ResizeObserver==='function'){
 // Film and series previews may reserve different heights above the shelves.
 new ResizeObserver(()=>revealHomeShelf190(document.activeElement)).observe(list190);
}
function restoreContent190(){let mem=memoryMap190().get(scope190());if(page==='home'){let cards=Array.from(list190.querySelectorAll('.shelfCards button')),b=cards.find(x=>mediaId190(x)===mem?.id)||cards[0];if(b){focusHomeShelf190(b);return true}}if(grid190&&grid190.scope===scope190()&&grid190.data.length){let i=mem?grid190.data.findIndex((c,n)=>gridId190(grid190,n)===mem.id):0;if(mem)list190.scrollTop=mem.scroll;return gridFocus190(Math.max(0,i),true)}if(virtual90&&filtered.length){let i=mem?filtered.findIndex(c=>key(c)===mem.id):0;if(mem)list190.scrollTop=mem.scroll;let old=restoring190;restoring190=true;try{return focus90(Math.max(0,i))}finally{restoring190=old}}return false}
const oldFocus190=focusContent80;focusContent80=function(){if(!modal190()&&!fullscreen182()&&restoreContent190())return;oldFocus190()};
const oldShow190=show;show=function(p){cancelPreview190();cancelZap190();clearTimeout(search190);clearTimeout(metaTimer190);clearTimeout(posterTimer190);if(viewOwner190===db){remember190(document.activeElement);if(!pageFilters190.has(db))pageFilters190.set(db,new Map());if(['live','movies','series','guide'].includes(page))pageFilters190.get(db).set(page,{g:$('groups').value,p:$('providers').value,q:$('search').value})}viewOwner190=db;resetGrid190();let result=oldShow190(p),saved=pageFilters190.get(db)?.get(p);if(!saved&&['live','movies','series'].includes(page)&&page===p){$('groups').selectedIndex=0;$('providers').selectedIndex=0;list190.scrollTop=0;render()}if(saved){for(let [id,v] of [['groups',saved.g],['providers',saved.p]])if(Array.from($(id).options).some(o=>o.value===v))$(id).value=v;$('search').value=saved.q;render()}return result};
const oldCloseSeries190=closeSeries184;closeSeries184=function(){oldCloseSeries190();restoreContent190()};
const oldFull190=full;full=function(){cancelPreview190();cancelZap190();let was=fullscreen182();oldFull190();if(was&&!fullscreen182()&&(!list190.contains(document.activeElement)||!visible80(document.activeElement)))restoreContent190()};
const oldClose190=close80;close80=function(){let opener=return80,was=!modal80.hidden;oldClose190();if(was&&opener&&!opener.isConnected)restoreContent190()};
const oldRender190=render;render=function(){let oldScope=scope190(),old=document.activeElement,was=list190.contains(old),id=mediaId190(old);if(was&&id){let known=grid190?grid190.scope:signature90;if(grid190&&known!==oldScope){}else if(!grid190&&signature90!==JSON.stringify([page,$('search').value.toLowerCase(),$('groups').value,$('providers').value,activeProfile.id])){}else remember190(old)}if(!vod184()&&!episodeView100)resetGrid190();let prior=restoring190;restoring190=true;try{oldRender190();if(was&&!modal190()&&!fullscreen182()&&(!list190.contains(document.activeElement)||virtual90&&id&&mediaId190(document.activeElement)!==id))restoreContent190()}finally{restoring190=prior}};
// A focused title gets cached metadata immediately, otherwise waits 700 ms.
let metaTimer190=null, metaStore190=new WeakMap(),posterTimer190=null,posterStore190=new WeakMap(),posterActive190=0;
function posterKey190(c){let cfg=mediaConfig50();return JSON.stringify([key(c),mediaQuery50(c),cfg.language,cfg.region,cfg.adult,db.tmbase,tmKey186()])}
function posterMap190(){if(!posterStore190.has(db))posterStore190.set(db,new Map());return posterStore190.get(db)}
function installPoster190(g,i,url){if(!url||grid190!==g||g.owner!==db)return;let b=g.nodes.get(i);if(!b||b.querySelector('img'))return;let c=g.data[i],f=art184(url,'posterArt183',c.type);if(c.type==='movies')addProgress184(f,c);b.replaceChild(f,b.firstChild)}
function schedulePoster190(g){clearTimeout(posterTimer190);if(!tmEnabled186())return;posterTimer190=setTimeout(()=>pumpPoster190(g),250)}
function pumpPoster190(g){if(grid190!==g||g.owner!==db||fullscreen182()||modal190()||document.hidden)return;let map=posterMap190(),start=Math.floor(list190.scrollTop/g.dy)*g.cols,end=Math.min(g.data.length,Math.ceil((list190.scrollTop+list190.clientHeight)/g.dy)*g.cols);for(let i=start;i<end;i++){let c=g.data[i],b=g.nodes.get(i);if(!b||validArt184(c.logo)||b.querySelector('img'))continue;let id=posterKey190(c),hit=map.get(id);if(hit&&Date.now()-hit.at<3600000){installPoster190(g,i,hit.url);continue}if(posterActive190>=2)return;let owner=db,cfg=mediaConfig50(),kind=c.type==='series'?'tv':'movie',query=mediaQuery50(c),args={query,include_adult:String(cfg.adult)};if(kind==='movie')args.region=cfg.region;map.set(id,{at:Date.now(),url:null});if(map.size>400)map.delete(map.keys().next().value);posterActive190++;tmdbJson195(tmurl50('/search/'+kind,args),mediaCache,600000).then(j=>{let m=pickMedia195(c,query,c.year||normalizeTitle195(c.name).year,j.results),url=m?.poster_path?'https://image.tmdb.org/t/p/w500'+m.poster_path:null;map.set(id,{at:Date.now(),url});if(owner===db)installPoster190(g,i,url)}).catch(()=>{map.set(id,{at:Date.now()-3500000,url:null})}).finally(()=>{posterActive190--;if(grid190===g)pumpPoster190(g);else if(grid190?.mode==='vod')schedulePoster190(grid190)})}}

function scheduleMeta190(c,paint,valid){clearTimeout(metaTimer190);let owner=db,store=metaStore190.get(owner);if(!store){store=new Map();metaStore190.set(owner,store)}let cfg=mediaConfig50(),id=JSON.stringify([key(c),mediaQuery50(c),cfg.language,cfg.region,cfg.adult,db.tmbase,tmKey186()]),hit=store.get(id);if(hit&&hit.value!==undefined&&Date.now()-hit.at<3600000){if(valid())paint(hit.value);return}metaTimer190=setTimeout(()=>{if(!valid())return;let entry=store.get(id);if(entry&&entry.value!==undefined&&Date.now()-entry.at<3600000){if(valid())paint(entry.value);return}if(!entry?.pending){entry={pending:mediaData50(c),at:Date.now()};store.set(id,entry);if(store.size>200)store.delete(store.keys().next().value);entry.pending.then(value=>{entry.value=value;entry.pending=null;entry.at=Date.now()},()=>{if(store.get(id)===entry)store.delete(id)})}entry.pending?.then(value=>{if(valid())paint(value)}).catch(()=>{})},700)}
// Search input capture replaces the old immediate bubble listener, not text entry.
$('search').addEventListener('input',e=>{e.stopImmediatePropagation();clearTimeout(search190);cancelPreview190();let owner=db,p=page;search190=setTimeout(()=>{if(owner!==db||p!==page)return;selectionEpoch100++;episodeView100=false;limit=150;render()},300)},true);
// Focus preview, armed only by a real focus move (not initial layout/restore).
function previewLive190(c){if(!c||restricted70(c)||current&&key(current)===key(c))return;select(c)}
document.addEventListener('focusin',e=>{let b=e.target;if(!restoring190&&list190.contains(b)&&mediaId190(b))remember190(b);cancelPreview190();if(restoring190||page!=='live'||fullscreen182()||modal190()||prefs190().previewOnOk||Number(config80().livePreview)===0||!list190.contains(b)||!b._channel80)return;let c=b._channel80,owner=db;preview190=setTimeout(()=>{if(owner===db&&page==='live'&&!fullscreen182()&&!modal190()&&document.activeElement===b)previewLive190(c)},700)});
// OK opens fullscreen by default, or starts preview first if requested (Original setting).
const makeRowBefore190=makeRow90;makeRow90=function(c,i){let b=makeRowBefore190(c,i);if(page==='live'){b.onclick=()=>{cancelPreview190();if(restricted70(c)||gate70)return;let same=current&&key(current)===key(c)&&!(bufferSession110&&bufferSession110.exhausted);select(c);if(!same&&!prefs190().previewOnOk&&!fullscreen182()&&current&&key(current)===key(c))full()}}return b};
function liveList190(){let list=page==='live'?filtered.filter(c=>c.type==='live'):channels.filter(c=>c.type==='live'&&(!current||c.source===current.source));if(current&&!list.some(c=>key(c)===key(current)))list=channels.filter(c=>c.type==='live'&&c.source===current.source);list=list.filter(c=>!restricted70(c));return list}
// OwnTV PlayerHud/ChannelOsdCard/ZapGuideLines, independent of the playback controls.
// A zap shows the requested channel immediately, even during the 500 ms tune debounce.
const ZAP_OSD_213=2000;
const zapCard213=node('div');zapCard213.id='zapCard213';zapCard213.hidden=true;zapCard213.setAttribute('role','status');$('screen').append(zapCard213);
let zapCardTimer213=null,zapCardTarget213=null,zapCardOwner213=null;
function hideZap213(){clearTimeout(zapCardTimer213);zapCardTimer213=null;zapCardTarget213=null;zapCardOwner213=null;zapCard213.hidden=true;zapCard213.replaceChildren()}
function showZap213(c){
 if(!c||c.type!=='live'||!fullscreen182()||restricted70(c)||$('playerDialog60'))return;
 clearTimeout(zapCardTimer213);
 if(zapCardTarget213!==key(c)||zapCardOwner213!==db||zapCard213.hidden){
  zapCardTarget213=key(c);zapCardOwner213=db;
  let logo=node('span');logo.className='zapLogo213';logo.textContent=(c.name||'?').slice(0,3).toUpperCase();let url=c.logo||c.tvgLogo||c.stream_icon;
  if(typeof url==='string'&&/^https?:\/\//i.test(url)){let img=node('img');img.alt='';img.onerror=()=>img.remove();img.src=url;logo.append(img)}
  let info=node('div');info.className='zapInfo213';let title=node('strong',c.name);title.className='zapTitle213';info.append(title);
  if(Number(c.channelNumber)>0){let number=node('div','#'+c.channelNumber);number.className='zapNumber213';info.append(number)}
  let stamp=Date.now()-(Number(db.offset)||0)*3600000,entries=programmes(c),p=entries.find(x=>x.start<=stamp&&x.end>stamp),next=entries.reduce((best,x)=>x.start>stamp&&(!best||x.start<best.start)?x:best,null);
  function slot(label,entry,isNow){if(!entry||!entry.title)return;let group=node('div');group.className='zapSlot213'+(isNow?' zapNow213':'');let tag=node('div',label);tag.className='zapLabel213';let name=node('div',entry.title);name.className='zapProgramme213';group.append(tag,name);if(Number.isFinite(entry.start)&&Number.isFinite(entry.end)){let remain=Math.floor((entry.end-stamp)/60000),range=time(entry.start)+' – '+time(entry.end);if(isNow&&remain>0&&remain<=600)range+=' · noch '+remain+' Min.';let times=node('div',range);times.className='zapTime213';group.append(times);if(isNow&&entry.end>entry.start){let track=node('div'),fill=node('div');track.className='zapProgress213';fill.style.width=Math.max(0,Math.min(100,(stamp-entry.start)/(entry.end-entry.start)*100))+'%';track.append(fill);group.append(track)}}info.append(group)}
  slot('LIVE JETZT',p,true);slot('LIVE DANACH',next,false);zapCard213.classList.toggle('zapGuide213',!!(p?.title||next?.title));zapCard213.replaceChildren(logo,info);
 }
 zapCard213.hidden=false;zapCardTimer213=setTimeout(hideZap213,ZAP_OSD_213);
}
// Do not retain a stale channel card in menus, profile switches or dialogs.
new MutationObserver(()=>{if(!fullscreen182())hideZap213()}).observe(document.body,{attributes:true,attributeFilter:['class']});
new MutationObserver(()=>{if($('playerDialog60')||!hud60.hidden)hideZap213()}).observe(hud60,{attributes:true,attributeFilter:['hidden'],childList:true});
function tune190(c){if(!c||!fullscreen182()||restricted70(c)||current&&key(current)===key(c))return;select(c);paint60();if(!hud60.hidden){showHud182(true)}else showZap213(c)}
function zapStep190(up){let list=liveList190();if(!list.length)return;let from=pendingZap190||current,i=list.findIndex(c=>from&&key(c)===key(from)),dir=up!==!!prefs190().swap?1:-1;let c=list[(Math.max(0,i)+dir+list.length)%list.length],now=Date.now(),wait=lastZap190===null||now-lastZap190>=1500||now<lastZap190?0:500;lastZap190=now;clearTimeout(zap190);pendingZap190=c;if(hud60.hidden)showZap213(c);let owner=db;function go(){let target=pendingZap190;pendingZap190=null;zap190=null;if(owner===db&&fullscreen182()&&current?.type==='live')tune190(target)}if(wait)zap190=setTimeout(go,wait);else go()}
// The original hidden-HUD left/right actions open channel list/history.
// OwnTV ChannelListOverlay / LiveStageRow: current provider category on the left,
// recently watched on the right. Keep only the visible rows mounted.
const logoFailures196=new Map();
function closeQuick196(d){if(!d||!d.isConnected)return;d.remove();hud60.classList.remove('quickOpen196');hideHud182();video.tabIndex=-1;video.focus()}
function quickLogo196(c){let plate=node('span');plate.className='quickLogo196';let fallback=icon80('LIVE_TV');plate.append(fallback);let url=c.logo||c.tvgLogo||c.stream_icon;if(typeof url!=='string'||!/^https?:\/\//i.test(url))return plate;let failed=logoFailures196.get(url);if(failed&&Date.now()-failed<300000)return plate;let img=node('img');img.alt='';img.decoding='async';img.onload=()=>{fallback.hidden=true;img.classList.add('loaded196');logoFailures196.delete(url)};img.onerror=()=>{img.remove();fallback.hidden=false;logoFailures196.set(url,Date.now());if(logoFailures196.size>128)logoFailures196.delete(logoFailures196.keys().next().value)};plate.append(img);img.src=url;return plate}
function quickCategories196(live,playing){
 const pref=catConfig216('live'),groups=new Map();
 for(const c of live){
  const id=JSON.stringify([c.source,c.group]);
  if(!groups.has(id))groups.set(id,{id,source:c.source,group:c.group,title:catName216(c.group,'live')||'Ohne Kategorie',channels:[]});
  groups.get(id).channels.push(c);
 }
 const rank=new Map(pref.order.map((name,index)=>[name,index]));
 const providerGroups=Array.from(groups.values()).sort((a,b)=>(rank.get(a.group)??Infinity)-(rank.get(b.group)??Infinity));
 const owners=new Map(db.sources.map(source=>[source.id,source.name]));
 const groupCounts=new Map();
 for(const group of providerGroups)groupCounts.set(group.group,(groupCounts.get(group.group)||0)+1);
 for(const group of providerGroups){
  const provider=owners.get(group.source);
  if(provider&&groupCounts.get(group.group)>1)group.title+=' · '+provider;
 }
 const list=[{id:'all',title:'Alle Kategorien',channels:live}];
 const favorites=new Set(db.favorites),favoriteRows=live.filter(c=>favorites.has(key(c)));
 if(favoriteRows.length)list.push({id:'favorites',title:'Favoriten',channels:favoriteRows});
 list.push(...providerGroups);
 const initialId=page==='live'&&$('groups').value===catFav216&&favoriteRows.length
  ?'favorites':JSON.stringify([playing.source,playing.group]);
 return {list,initial:list.findIndex(group=>group.id===initialId)};
}
function quickList190(history){
 if(!current||current.type!=='live'||!fullscreen182())return;
 const playing=current,hidden=new Set(catConfig216('live').hidden);
 const live=channels.filter(c=>c.type==='live'&&!hidden.has(c.group)&&!restricted70(c));
 if(!live.length)return;
 const groups=history?null:quickCategories196(live,playing);
 const historyRows=history?new Map(live.map(c=>[key(c),c])):null;
 let selected=groups?Math.max(0,groups.initial):0;
 let data=history?db.history.map(id=>historyRows.get(id)).filter(Boolean):groups.list[selected].channels;
 if(!data.length)return;
 cancelZap190();showHud182(false);
 panel60(history?'Zuletzt gesehen':groups.list[selected].title,d=>{
 d.dataset.quick190='1';d.classList.add('quickDrawer196',history?'quickRight196':'quickLeft196');hud60.classList.add('quickOpen196');
 d.querySelector('button').remove();
 const pane=node('div');pane.className='quickChannelPane196';
 const heading=d.querySelector('h2'),title=node('span',heading.textContent);
 title.className='quickTitle196';
 const count=node('span',' · '+data.length+' Sender');count.className='quickCount196';
 const label=node('span','Live TV');label.className='quickLive196';
 heading.replaceChildren(title,count,label);pane.append(heading);d.append(pane);
 const sub=node('div',history?'Zuletzt gesehene Sender':'Aktuell · '+(prefs190().numbers&&playing.channelNumber?playing.channelNumber+' · ':'')+playing.name);
 sub.className='quickSub196';pane.append(sub);
 const wrap=node('div');wrap.className='quickRows190';pane.append(wrap);
 const hints=node('div',history?'OK Ansehen · CH± Blättern · Zurück Schließen':'OK Ansehen · ← Kategorien · → / Zurück Schließen');
 hints.className='quickHints196';pane.append(hints);
 const playingKey=key(playing);
 let index=Math.max(0,data.findIndex(c=>key(c)===playingKey));if(history&&index===0&&data.length>1)index=1;
 let rows=new Map(),recentRows=new Map(),from=0,windowSize=10;
 function make(c,i){let b=button('',()=>{closeQuick196(d);tune190(c)});b.className='quickRow196';b.dataset.quickIndex=String(i);if(key(c)===key(playing))b.classList.add('current80','quickPlaying196');if(prefs190().numbers){let n=node('span',Number(c.channelNumber)>0?String(c.channelNumber):'');n.className='quickNum196';b.append(n)}b.append(quickLogo196(c));let info=node('span');info.className='quickInfo196';info.append(node('strong',c.name));let p=now(c);if(p&&p.title){let nowMs=Date.now()-(Number(db.offset)||0)*3600000,mins=Math.max(0,Math.ceil((p.end-nowMs)/60000));info.append(node('small',p.title+(Number.isFinite(mins)?' · '+mins+' Min.':'')));if(p.end>p.start){let progress=node('progress');progress.max=100;progress.value=Math.max(0,Math.min(100,(nowMs-p.start)/(p.end-p.start)*100));info.append(progress)}}b.append(info);if(db.favorites.includes(key(c))){let fav=node('span','★');fav.className='quickFav196';b.append(fav)}appendPlaylist223(b,c);b.addEventListener('focus',()=>{index=i});return b}
 function draw(focus=true){if(!d.isConnected)return;let size=Math.max(1,Math.min(windowSize,data.length));if(index<from)from=index;if(index>=from+size)from=index-size+1;from=Math.max(0,Math.min(from,data.length-size));let end=from+size;for(let [i,b] of rows)if(i<from||i>=end){b.remove();rows.delete(i);recentRows.set(i,b);if(recentRows.size>64)recentRows.delete(recentRows.keys().next().value)}for(let i=from;i<end;i++){if(!rows.has(i)){rows.set(i,recentRows.get(i)||make(data[i],i));recentRows.delete(i)}let b=rows.get(i),at=wrap.children[i-from];if(b!==at)wrap.insertBefore(b,at||null)}if(focus)rows.get(index)?.focus()}
 let rail=null,categoryRows=[],categoryIndex=selected;
 const remembered=new Map();
 function focusCategory(next){
  categoryIndex=Math.max(0,Math.min(categoryRows.length-1,next));
  const row=categoryRows[categoryIndex];
  row.focus({preventScroll:true});
  row.scrollIntoView({block:'nearest'});
 }
 function chooseCategory(next){
  if(selected===next)return;
  remembered.set(groups.list[selected].id,key(data[index]));
  categoryRows[selected].classList.remove('current80');
  selected=next;
  const group=groups.list[selected];
  categoryRows[selected].classList.add('current80');
  data=group.channels;
  title.textContent=group.title;count.textContent=' · '+data.length+' Sender';
  const target=remembered.get(group.id)||playingKey;
  index=Math.max(0,data.findIndex(c=>key(c)===target));
  from=Math.max(0,index-4);
  wrap.replaceChildren();rows.clear();recentRows.clear();draw(false);
 }
 function openCategories(){
  if(!rail){
   rail=node('aside');rail.className='quickCategories196';
   const header=node('h2','Kategorien'),liveLabel=node('span','Live TV');
   liveLabel.className='quickLive196';header.append(liveLabel);rail.append(header);
   const list=node('div');list.className='quickCategoryRows196';rail.append(list);
   categoryRows=groups.list.map((group,i)=>{
    const row=button('',()=>chooseCategory(i));row.className='quickCategory196';
    const name=node('span',group.title),total=node('small',String(group.channels.length));
    row.append(name,total);row.addEventListener('focus',()=>{categoryIndex=i});
    if(i===selected)row.classList.add('current80');
    list.append(row);return row;
   });
   d.insertBefore(rail,pane);
   d.classList.add('quickExpanded196');
  }
  focusCategory(selected);
 }
 from=Math.max(0,index-4);
 d._quickMove190=delta=>{
  if(rail?.contains(document.activeElement)){focusCategory(categoryIndex+delta);return}
  index=Math.max(0,Math.min(data.length-1,index+delta));draw();
 };
 d._quickHorizontal196=left=>{
  if(history){closeQuick196(d);return}
  if(rail?.contains(document.activeElement)){if(!left)draw();return}
  if(left)openCategories();else closeQuick196(d);
 };
 d._quickClose196=()=>closeQuick196(d);
 draw();
 requestAnimationFrame(()=>{if(d.isConnected&&!rail)draw()});
 });
}
// All dismissal paths clear the HUD class, including profile changes/fullscreen exit.
new MutationObserver(()=>{if(!$('playerDialog60')?.classList.contains('quickDrawer196'))hud60.classList.remove('quickOpen196')}).observe(hud60,{childList:true});
// Keep the initial column when an intermediate shelf ends before it.
let homeColumn190=null;
function homeCardCenter190(card){const r=card.getBoundingClientRect();return (r.left+r.right)/2}
function channelKey190(e){return ['ChannelUp','ChannelDown','MediaChannelUp','MediaChannelDown'].includes(e.key)?(/Up$/.test(e.key)?1:-1):e.keyCode===427?1:e.keyCode===428?-1:0}
function consume190(e){e.preventDefault();e.stopImmediatePropagation()}
let paging190=null;
window.addEventListener('keydown',e=>{if(e.isComposing)return;if(e.key!=='ArrowUp'&&e.key!=='ArrowDown'&&e.keyCode!==38&&e.keyCode!==40)homeColumn190=null;if(modal190()){let dialog=$('playerDialog60')||(!editor.hidden?editor:null)||($('profileEditor70')&&!$('profileEditor70').hidden?$('profileEditor70'):null);let a=document.activeElement;if(dialog?._quickMove190){let ch=channelKey190(e);if(ch){consume190(e);dialog._quickMove190(ch>0?-(Number(prefs190().upSkip)||10):Number(prefs190().downSkip)||10);return}if(['ArrowUp','ArrowDown'].includes(e.key)){consume190(e);dialog._quickMove190(e.key==='ArrowUp'?-1:1);return}if(['ArrowLeft','ArrowRight'].includes(e.key)){consume190(e);if(!e.repeat)dialog._quickHorizontal196(e.key==='ArrowLeft');return}}if(dialog&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)&&!['INPUT','SELECT','TEXTAREA'].includes(a.tagName)){let b=nearest80(dialog.querySelectorAll('button,input,textarea,select,[tabindex="0"]'),a,e.key);consume190(e);if(b){b.focus();b.scrollIntoView({block:'nearest',inline:'nearest'})}}return}let a=document.activeElement,k=e.key,ch=channelKey190(e),up=k==='ArrowUp',down=k==='ArrowDown',left=k==='ArrowLeft',right=k==='ArrowRight';if(fullscreen182()){if(current?.type==='live'&&(ch||hud60.hidden&&(up||down))){consume190(e);zapStep190(ch?ch>0:up);return}if(current?.type==='live'&&prefs190().numbers&&prefs190().numberKeys&&/^[0-9]$/.test(k)){consume190(e);number190=(number190+k).slice(-6);clearTimeout(numberTimer190);let owner=db;numberTimer190=setTimeout(()=>{let n=Number(number190);number190='';if(owner===db&&fullscreen182()){let all=channels.filter(c=>c.type==='live'&&!restricted70(c)&&Number(c.channelNumber)===n),target=all.find(c=>c.source===current?.source)||all[0];if(target)tune190(target);else status('Sendernummer nicht gefunden – ggf. Playlist aktualisieren')}},1000);return}if(current?.type==='live'&&hud60.hidden&&(left||right)){consume190(e);if(!e.repeat)quickList190(right);return}if(current?.type!=='live'&&hud60.hidden&&(left||right)){consume190(e);seek60((left?-1:1)*([5,10,15,30,60].includes(Number(prefs190().seekStep))?Number(prefs190().seekStep):10));showHud182(false);if(!bar60.disabled)bar60.focus();else controls60.querySelector('button')?.focus();return}return}
 if(page==='home'&&a.closest('.shelfCards')&&(up||down||left||right)){
  const shelf=a.closest('.shelf'),row=a.closest('.shelfCards');
  let target;
  if(left||right){
   const cards=Array.from(row.querySelectorAll('button')),i=cards.indexOf(a);
   target=cards[i+(left?-1:1)]|| (left?buttons80.home:null);
  }else{
   const next=up?shelf.previousElementSibling:shelf.nextElementSibling;
   if(next?.classList.contains('shelf')){
    const x=homeColumn190?.target===a?homeColumn190.x:homeCardCenter190(a);
    let best=Infinity;
    for(const card of next.querySelectorAll('.shelfCards button')){
     const distance=Math.abs(homeCardCenter190(card)-x);
     if(distance<best){best=distance;target=card}
    }
    homeColumn190=target?{x,target}:null;
   }else if(up){
    homeColumn190=null;
    target=hero.querySelector('.heroTrailer195')||hero.querySelector('button')||buttons80.home;
   }
  }
  consume190(e);
  if(target){
   if(target.closest('.shelfCards'))focusHomeShelf190(target);
   else target.focus();
  }
  return;
 }
 if(page==='home'&&hero.contains(a)&&down){let mem=memoryMap190().get(scope190()),bs=Array.from(list190.querySelectorAll('.shelfCards button')),b=bs.find(x=>mediaId190(x)===mem?.id)||bs[0];if(b){consume190(e);focusHomeShelf190(b);return}}
 if(!list190.contains(a)||textField185(a))return;let g=grid190,i=g?Number(a.dataset.lazyIndex):Number(a.dataset.index),len=g?g.data.length:virtual90?filtered.length:0;if(!Number.isFinite(i)||!len)return;
 if(ch){consume190(e);if(!paging190)paging190={ch,at:Date.now(),owner:db,scope:scope190()};return}
 if(!up&&!down&&!left&&!right)return;
 if(g){if(up&&i<g.cols&&typeof fieldMove194==='function'){consume190(e);fieldMove194(a,k,document);return}let col=i%g.cols,n=up?i-g.cols:down?i+g.cols:left?i-1:i+1;if(left&&col===0){if(g.mode==='vod'){consume190(e);categoriesVod184()}return}if(right&&(col===g.cols-1||n>=len)){consume190(e);return}if(up||down||left||right){consume190(e);if(n>=0&&n<len)gridFocus190(n);return}}
 if(virtual90&&(up||down)){consume190(e);if(up&&i===0&&typeof fieldMove194==='function'){fieldMove194(a,k,document);return}if(i+(up?-1:1)>=0&&i+(up?-1:1)<len)focus90(i+(up?-1:1));return}
 if(virtual90&&page==='live'&&right){consume190(e);$('play').focus();return}
},true);
window.addEventListener('keyup',e=>{let ch=channelKey190(e);if(!ch||!paging190)return;let p=paging190;paging190=null;consume190(e);if(p.owner!==db||p.scope!==scope190()||modal190()||fullscreen182())return;let g=grid190,a=document.activeElement,i=Number(g?a.dataset.lazyIndex:a.dataset.index),len=g?g.data.length:filtered.length;if(!Number.isFinite(i)||!len)return;let hold=Date.now()-p.at>=600,step=ch>0?-(Number(prefs190().upSkip)||10):Number(prefs190().downSkip)||10,n=hold&&$('groups').value?(ch>0?0:len-1):i+step;n=Math.max(0,Math.min(len-1,n));g?gridFocus190(n):focus90(n)},true);
// Reuse existing settings framework; preferences stay in each profile.
let navGroup190=node('div');navGroup190.className='settingGroup';settingGroups.push(navGroup190);settingsContent.append(navGroup190);navGroup190.append(node('h2','Fernbedienung & Navigation'));
function flag190(title,k){let l=node('label',title),i=node('input');i.type='checkbox';i.checked=!!prefs190()[k];i.onchange=()=>{prefs190()[k]=i.checked;save()};l.append(i);navGroup190.append(l);return ()=>i.checked=!!prefs190()[k]}
let sync190=[flag190('OK startet zuerst die Live-Vorschau','previewOnOk'),flag190('Senderwechselrichtung umkehren','swap'),flag190('Direktwahl per Sendernummer aktivieren','numbers'),flag190('Zifferntasten wechseln Sender','numberKeys')];
for(let [k,t] of [['upSkip','CH+ in Listen: Einträge überspringen'],['downSkip','CH− in Listen: Einträge überspringen']]){let l=node('label',t),i=node('input');i.type='number';i.min=1;i.max=500;i.value=prefs190()[k];i.onchange=()=>{prefs190()[k]=Math.max(1,Math.min(500,Number(i.value)||10));i.value=prefs190()[k];save()};l.append(i);navGroup190.append(l);sync190.push(()=>i.value=prefs190()[k])}
let seekLabel190=node('label','Film/Serie: Spulschritt'),seekSelect190=node('select');for(let n of [5,10,15,30,60])opt(seekSelect190,String(n),n+' Sekunden');seekSelect190.value=String(prefs190().seekStep||10);seekSelect190.onchange=()=>{prefs190().seekStep=Number(seekSelect190.value);save()};seekLabel190.append(seekSelect190);navGroup190.append(seekLabel190);sync190.push(()=>seekSelect190.value=String(prefs190().seekStep||10));
const settingsBefore190=settingsHome;settingsHome=function(){settingsBefore190();sync190.forEach(f=>f());let b=button('',()=>openSettings([settingGroups.indexOf(navGroup190)]));b.append(node('strong','Fernbedienung & Navigation'),node('small','Live-Vorschau, Senderwechsel, CH-Tasten'));settingsMenu.querySelector('.settingsCards').append(b)};
if(page==='settings')settingsHome();render();

// Sport playback uses the existing player without changing the selected sport page.
const fullBefore212=full;full=function(){let was=fullscreen182();fullBefore212();if(was&&!fullscreen182()&&sportPlayback212){if(sportPlayback212.preview)returnSport238();else finishSport212()}};
const backBefore212=back181;back181=function(){if(sportPlayback212&&!sportPlayback212.preview&&!fullscreen182()&&modal80.hidden&&!$('playerDialog60')&&$('oled180').hidden){finishSport212();return true}return backBefore212()};
const showBefore212=show;show=function(p){if(sportPlayback212){if(sportPlayback212.owner===db&&fullscreen182())full();if(sportPlayback212)finishSport212(false)}return showBefore212(p)};


// After the remote or the browser scrolls a row, keep the full focus decoration in view.
document.addEventListener('focusin',event=>{
 let item=event.target.closest('button');
 let row=item?.closest('.shelfCards,.sportShelf50');
 if(!row)return;
 requestAnimationFrame(()=>{
  if(document.activeElement!==item||!row.isConnected)return;
  revealHomeShelf190(item);
  let bounds=row.getBoundingClientRect(),card=item.getBoundingClientRect(),style=getComputedStyle(row);
  let left=bounds.left+row.clientLeft+(parseFloat(style.paddingLeft)||0);
  let right=bounds.left+row.clientLeft+row.clientWidth-(parseFloat(style.paddingRight)||0);
  if(card.left<left)row.scrollLeft-=left-card.left;
  else if(card.right>right)row.scrollLeft+=card.right-right;
 });
});
