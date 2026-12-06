'use strict';
let homeHeroTimer230=null,homeWarmTimer230=null;
// Weekly TMDB trends, intersected with the active profile's playable catalogue.
const HOME_LIMIT210=20, HOME_TTL210=6*3600000, HOME_MATCH_TTL220=24*3600000, homeTrendCache210=new Map();
let homeEpoch210=0;
// Use provider labels, not TMDB original_language (which describes the production, not its audio).
const homeGerman211=new Set(['DE','DEU','GER','GERMAN','DEUTSCH','DEUTSCHE','DE-DE','DACH','AT','CH','DE-AT','DE-CH','GERMANY','DEUTSCHLAND']);
const homeMulti211=new Set(['MULTI','MULTILANG','MULTILINGUAL','MULTI AUDIO','MULTI-AUDIO','MULTIAUDIO','MEHRSPRACHIG','DUAL AUDIO','DUAL-AUDIO']);
const homeEnglish211=new Set(['EN','ENG','ENGLISH','ENGLISCH','EN-US','EN-GB','UK','US','GB']);
const homeOther211=new Set(('FR FRA FRE FRENCH FRANCE FRANÇAIS FRANZÖSISCH VF VOSTFR ES ESP SPA SPANISH ESPAÑOL SPANIEN SPANISCH LAT LATINO IT ITA ITALIAN ITALIA ITALIEN ITALIENISCH PT POR PORTUGUESE BR TR TUR TURKISH TÜRKISCH AR ARA ARABIC AL SQ ALB ALBANIAN ALBANISCH XK KOSOVO RU RUS RUSSIAN UKR UA PL POL POLISH NL NLD DUTCH GR EL GRE GREEK RO RON ROMANIAN BG BGR HR CRO SR SRB RS BA BOS BS MK MKD CZ CS CZE SK SL SI HU HUN SE SV SWE NO NOR DK DA DAN FI FIN IS ICE IR FA FAR HI HIN IN INDIA UR PK BN BD TA TE ML KN PA GU MR TH THA VI VIE VN ID IND MS MAY MY PH TL FIL KO KOR KR JA JPN JP ZH CHI CN TW HE HEB IL AF AM HY AZ BE KA KK KY LT LV ET NE MN PS SO SW UZ').split(' '));
function labelRank211(t){t=String(t||'').trim().toUpperCase().replace(/\s+/g,' ');return homeGerman211.has(t)?3:homeMulti211.has(t)?2:homeEnglish211.has(t)?1:homeOther211.has(t)?-1:0}
// Explicit title tags take precedence over group labels, including explicit unsupported languages.
function languagePrefix211(raw,category=false){let s=String(raw||'').trim(),r=0;for(let i=0;i<6;i++){let m=s.match(/^\s*(?:\[([^\]]+)\]|\|([^|]+)\||\(([^)]+)\))\s*/)||s.match(/^\s*([A-Za-zÄÖÜäöü-]+(?:[ ]+(?:AUDIO|audio))?)\s*(?:[|:]|\s[-–—]\s)\s*/);if(!m&&category)m=s.match(/^\s*([A-Za-zÄÖÜäöü-]+)(?:\s+|$)/);if(!m)break;let q=labelRank211(m[1]||m[2]||m[3]);if(q)return q;s=s.slice(m[0].length).trim();}return r}
function homeLanguage211(c){let r=languagePrefix211(c.name);if(r)return r;let suffix=String(c.name||'').match(/(?:\[([^\]]+)\]|\(([^)]+)\)|\|([^|]+)\|?)\s*$/);if(suffix){r=labelRank211(suffix[1]||suffix[2]||suffix[3]);if(r)return r}return languagePrefix211(c.group,true)}
function titleKey210(s){let raw=String(s||'').trim();for(let i=0;i<6;i++){let m=raw.match(/^\s*(?:\[([^\]]+)\]|\|([^|]+)\||\(([^)]+)\)|([A-Za-zÄÖÜäöü-]+(?:[ ]+(?:AUDIO|audio))?)\s*(?:[|:]|\s[-–—]\s))\s*/);if(!m||!labelRank211(m[1]||m[2]||m[3]||m[4]))break;raw=raw.slice(m[0].length)}return normalizeTitle195(raw).query.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/ß/g,'ss').replace(/[^\p{L}\p{N}]+/gu,' ').trim()}
function stamp210(c){let n=Number(c.added);if(!Number.isFinite(n)||n<=0)return 0;if(n<1e12)n*=1000;return n<=Date.now()+86400000?n:0}
function matchTrends210(catalogue,results,type){let index=new Map(),seen=new Set(),out=[];for(let m of results){if(m.adult)continue;for(let name of [m.title,m.name,m.original_title,m.original_name]){let k=titleKey210(name);if(!k)continue;let a=index.get(k)||[];if(!a.includes(m))a.push(m);index.set(k,a)}}let matches=new Map();for(let c of catalogue){if(c.type!==type)continue;let lang=homeLanguage211(c);if(lang<=0)continue;let n=normalizeTitle195(c.name),k=titleKey210(c.name),a=index.get(k);if(!a)continue;let y=String(c.year||n.year||'').slice(0,4);for(let m of a){let my=String(m.release_date||m.first_air_date||'').slice(0,4);if(y&&my&&y!==my)continue;if(!y&&a.length>1)continue;let score=y&&my===y?2:1,prior=matches.get(m.id);if(!prior||lang>prior.lang||lang===prior.lang&&score>prior.score)matches.set(m.id,{c,score,lang})}}for(let m of results){let hit=matches.get(m.id);if(!hit||seen.has(m.id))continue;seen.add(m.id);out.push(hit.c);if(out.length>=HOME_LIMIT210)break}return out}
async function weekly210(kind){let urls=[1,2,3].map(p=>tmurl50('/trending/'+kind+'/week',{page:p})),cacheKey=urls[0],entry=homeTrendCache210.get(cacheKey);if(entry&&Date.now()-entry.at<HOME_TTL210)return entry.promise;if(homeTrendCache210.size>=12)homeTrendCache210.delete(homeTrendCache210.keys().next().value);entry={at:Date.now(),promise:Promise.allSettled(urls.map(url=>tmdbJson195(url,mediaCache,HOME_TTL210))).then(rs=>{let ok=rs.filter(r=>r.status==='fulfilled'&&Array.isArray(r.value?.results));if(!ok.length)throw Error('TMDB-Trends nicht erreichbar');return ok.flatMap(r=>r.value.results)})};homeTrendCache210.set(cacheKey,entry);entry.promise.catch(()=>{if(homeTrendCache210.get(cacheKey)===entry)homeTrendCache210.delete(cacheKey)});return entry.promise}
function recentAdded210(catalogue,type){let groups=new Map();for(let c of catalogue){if(c.type!==type)continue;let lang=homeLanguage211(c);if(lang<=0)continue;let title=titleKey210(c.name);if(!title)continue;let y=String(c.year||normalizeTitle195(c.name).year||'').slice(0,4),id=title+'|'+y,stamp=stamp210(c),prior=groups.get(id);if(!prior){groups.set(id,{c,lang,stamp,bestStamp:stamp});continue}prior.stamp=Math.max(prior.stamp,stamp);if(lang>prior.lang||lang===prior.lang&&stamp>prior.bestStamp){prior.c=c;prior.lang=lang;prior.bestStamp=stamp}}return Array.from(groups.values()).filter(r=>r.stamp>0).sort((a,b)=>b.stamp-a.stamp).slice(0,HOME_LIMIT210).map(r=>r.c)}
let lastHomeVod220=null,homeLiveStart220=null;
function isHomeVod220(c){return c&&(c.type==='movies'||c.type==='series')}
function showHomeHero220(c){
 if(isHomeVod220(c)){
  if(lastHomeVod220?.owner===db&&lastHomeVod220.item===c&&lastHomeVod220.backdropReset===backdropResetEpoch195)return;
  heroFor(c);lastHomeVod220={owner:db,item:c,backdropReset:backdropResetEpoch195};
 }else{heroFor(c);lastHomeVod220=null}
}
function homeInitialHero220(items,focused){
 if(isHomeVod220(focused))return focused;
 let last=lastHomeVod220?.owner===db&&lastHomeVod220.item;
 return (last&&items.find(c=>isHomeVod220(c)&&key(c)===key(last)))||items.find(isHomeVod220)||focused;
}
async function playHomeLive220(c){
 if(page!=='home'||fullscreen182()||gate70||restricted70(c)||homeLiveStart220)return;
 let owner=db,token={};homeLiveStart220=token;
 try{
  await select(c);
  if(owner===db&&page==='home'&&!gate70&&!restricted70(c)&&current&&key(current)===key(c)&&!fullscreen182())full();
 }finally{if(homeLiveStart220===token)homeLiveStart220=null}
}
function homeRow210(list,title,items,anchor){if(!items.length)return null;let row=node('div');row.className='shelf';row.append(node('h2',title));let cards=node('div');cards.className='shelfCards';for(let c of items){let b=cardFor(c);b._channel80=c;b.onfocus=()=>queueHomeHero230(c,b);if(c.type==='live')b.onclick=()=>playHomeLive220(c);cards.append(b)}row.append(cards);list.insertBefore(row,anchor||null);return row}
// Home data preparation is asynchronous; renderer keeps existing rows while a refresh runs.
let homePrepared220=null,homeWorker220=null,homeTask220=null,homeTaskSerial220=0;
const homePause220=()=>new Promise(ok=>setTimeout(ok,0));
function homeHidden220(){let c=db.categories216||{};return JSON.stringify(['live','movies','series'].map(t=>c[t]?.hidden||[]))}
function homeStamp220(){
 let security=security70(activeProfile);
 return JSON.stringify([homeHidden220(),db.sources.map(s=>[s.id,s.kind,s.clean,s.strip,s.edits||null]),security.hash?security.groups||[]:[],tmEnabled186(),db.tmbase||'',mediaConfig50().language]);
}
function homeIdentity220(c){return JSON.stringify([c.source,c.type,c.group,c.name,c.streamId||c.seriesId||null])}
function homeCacheKey220(){return 'home240:'+activeProfile.id}
function homeVisible220(c){return !restricted70(c)&&!(db.categories216?.[c.type]?.hidden||[]).includes(c.group)}
function homeRestore220(catalogue,signature){
 try{
  let saved=JSON.parse(localStorage.getItem(homeCacheKey220())||'null');
  if(!saved||saved.signature!==signature||!Number.isFinite(saved.at))return null;
  let missing=new Set();
  for(let [,entries] of saved.rows)for(let [i,id] of entries){
   if(!catalogue[i]||homeIdentity220(catalogue[i])!==id)missing.add(id);
  }
  // An automatic playlist refresh can move entries without changing the Home cache.
  let moved=new Map();
  if(missing.size)for(let c of catalogue){
   let id=homeIdentity220(c);
   if(missing.delete(id))moved.set(id,c);
   if(!missing.size)break;
  }
  let rows=saved.rows.map(([name,entries])=>[name,entries.map(([i,id])=>{
   let c=catalogue[i];
   return c&&homeIdentity220(c)===id?c:moved.get(id);
  }).filter(c=>c&&homeVisible220(c))]);
  return {at:saved.at,rows};
 }catch(e){return null}
}
function homeSave220(rows,signature,catalogue,at){try{let needed=new Set(rows.flatMap(r=>r[1])),positions=new Map();for(let i=0;i<catalogue.length&&positions.size<needed.size;i++)if(needed.has(catalogue[i]))positions.set(catalogue[i],i);localStorage.setItem(homeCacheKey220(),JSON.stringify({signature,at,rows:rows.map(([t,a])=>[t,a.map(c=>[positions.get(c),homeIdentity220(c)])])}))}catch(e){}}

let homePersonal220=null;
function homeWithPersonal220(rows,catalogue,signature){
 let history=db.history.slice(0,15),stamp=JSON.stringify([history,db.favorites]);
 if(!homePersonal220||homePersonal220.catalogue!==catalogue||homePersonal220.signature!==signature||homePersonal220.stamp!==stamp){
  let historySet=new Set(history),favorites=new Set(db.favorites),recent=new Map(),movies=[],series=[];
  if(historySet.size||favorites.size)for(let c of catalogue){
   let id=key(c),wasWatched=historySet.has(id),isFavorite=favorites.has(id);
   if((!wasWatched&&!isFavorite)||!homeVisible220(c))continue;
   if(wasWatched)recent.set(id,c);
   if(isFavorite&&c.type==='movies')movies.push(c);
   if(isFavorite&&c.type==='series')series.push(c);
  }
  homePersonal220={catalogue,signature,stamp,recent:history.map(id=>recent.get(id)).filter(Boolean),movies,series};
 }
 let {recent,movies,series}=homePersonal220;
 return [['Weiterschauen',recent],...rows,['Favoriten · Filme',movies],['Favoriten · Serien',series]];
}
// Sports updates independently of the daily VOD index.
let homeSportsTimer241;
const homeSportsCache241=new WeakMap();
function homeSportOrder241(events,today){
 return events.filter(e=>Number.isFinite(Date.parse(e.date))&&(eventState(e)==='in'||dayISO(new Date(e.date))===today))
  .sort((a,b)=>Number(eventState(b)==='in')-Number(eventState(a)==='in')||Date.parse(a.date)-Date.parse(b.date));
}
function homeSportShelf241(list,events){
 let shelf=list.querySelector('.homeSports241'),focus=document.activeElement;
 if(!events.length){
  if(shelf?.contains(focus)){
   const next=shelf.nextElementSibling?.querySelector('button')||buttons80.home;
   next.focus({preventScroll:true});
  }
  shelf?.remove();
  return;
 }
 if(!shelf){
  shelf=node('div');shelf.className='shelf homeSports241';
  const cards=node('div');cards.className='shelfCards sportShelf50';
  shelf.append(node('h2','Sport heute'),cards);list.prepend(shelf);
 }
 const cards=shelf.querySelector('.shelfCards');
 const previous=[...cards.children],focusedId=focus?._homeSportId,scroll=cards.scrollLeft;
 const signature=JSON.stringify([sportConfig().spoiler,events]);
 if(shelf._homeSportSignature===signature)return;
 shelf._homeSportSignature=signature;
 const byId=new Map(previous.map(card=>[card._homeSportId,card]));
 events.forEach((event,index)=>{
  const id='home-sport:'+eventID(event),fresh=scoreCard(event),old=byId.get(id);
  const card=old||fresh;card._homeSportId=id;
  if(old){card.onclick=fresh.onclick;card.replaceChildren(...fresh.childNodes);byId.delete(id)}
  if(cards.children[index]!==card)cards.insertBefore(card,cards.children[index]||null);
 });
 for(const card of byId.values())card.remove();
 if(previous.includes(focus)){
  const next=[...cards.children].find(card=>card._homeSportId===focusedId)||cards.firstElementChild;
  cards.scrollLeft=scroll;
  if(next!==document.activeElement&&!modal190()&&!fullscreen182()&&overlay50.hidden)focusHomeShelf190(next);
 }
}
function startHomeSport241(owner,list,valid){
 clearTimeout(homeSportsTimer241);
 const refresh=async()=>{
  if(!valid())return;
  const leagues=enabled186(),today=dayISO(),key=today+'|'+leagues.join(',');
  if(!leagues.length){homeSportShelf241(list,[]);return}
  let entry=homeSportsCache241.get(owner);
  if(!entry||entry.key!==key){entry={key,events:[],at:0};homeSportsCache241.set(owner,entry)}
  homeSportShelf241(list,homeSportOrder241(entry.events,today));
  if(Date.now()-entry.at>=60000){
   if(!entry.job)entry.job=boards50(leagues,today).then(result=>{
    if(result.fail<leagues.length)entry.events=result.events;
    entry.at=Date.now();
   }).finally(()=>{entry.job=null});
   await entry.job;
   if(!valid())return;
   homeSportShelf241(list,homeSportOrder241(entry.events,today));
  }
  homeSportsTimer241=setTimeout(refresh,60000);
 };
 refresh();
}
function homePaint220(rows,epoch,owner,signature){if(epoch!==homeEpoch210||db!==owner||page!=='home'||signature!==homeStamp220())return;let list=$('items'),oldFocus=document.activeElement,wasFocused=list.contains(oldFocus),remembered=mediaId190(oldFocus)||memoryMap190().get(scope190())?.id,scroll=list.scrollTop;
 let sportShelf=list.querySelector('.homeSports241');
 let existing=new Map(Array.from(list.querySelectorAll('.shelf:not(.homeSports241)')).map(r=>[r.querySelector('h2').textContent,r])),kept=new Set(sportShelf?[sportShelf]:[]);for(let [title,items] of rows){if(!items.length)continue;let row=existing.get(title),ids=items.map(key);if(!row||Array.from(row.querySelectorAll('.shelfCards button')).length!==items.length||Array.from(row.querySelectorAll('.shelfCards button')).some((b,i)=>b._channel80!==items[i])){let fresh=homeRow210(list,title,items,row||null);if(row)row.remove();row=fresh}kept.add(row);let pos=Array.from(kept).length-1;if(list.children[pos]!==row)list.insertBefore(row,list.children[pos]||null)}for(let el of Array.from(list.children))if(!kept.has(el))el.remove();let items=rows.flatMap(r=>r[1]),initial=items.find(c=>key(c)===remembered)||items[0];if(wasFocused){let b=Array.from(list.querySelectorAll('.shelfCards button')).find(x=>mediaId190(x)===remembered);if(b){list.scrollTop=scroll;if(document.activeElement!==b)focusHomeShelf190(b);else revealHomeShelf190(b)}}// The hero text can survive navigation even though the backdrop was cleared.
 if(!wasFocused||!list.contains(document.activeElement)||!hero.firstElementChild
    ||(lastHomeVod220&&lastHomeVod220.backdropReset!==backdropResetEpoch195)){showHomeHero220(homeInitialHero220(items,initial))}warmHome230(list);if(!list.children.length)list.append(db.sources.length?node('p','Keine passenden Home-Inhalte.'):button('＋ Playlist hinzufügen',()=>show('settings')))}
// Incremental title index: compute language and normalized title once per eligible item.
function homeIndex220(){let byType={movies:[],series:[]},groups={movies:new Map(),series:new Map()};return {
 add(part){for(let c of part){let lang=homeLanguage211(c);if(lang<0||(lang===0&&c.type!=='series'))continue;let title=titleKey210(c.name);if(!title)continue;let year=String(c.year||normalizeTitle195(c.name).year||'').slice(0,4),record={i:c.i,title,year,lang},g=groups[c.type],stamp=stamp210(c),id=title+'|'+year;byType[c.type].push(record);let prior=g.get(id);if(!prior)g.set(id,{i:c.i,lang,stamp,bestStamp:stamp});else{prior.stamp=Math.max(prior.stamp,stamp);if(lang>prior.lang||lang===prior.lang&&stamp>prior.bestStamp){prior.i=c.i;prior.lang=lang;prior.bestStamp=stamp}}}},
 recent(){let result={};for(let [type,g] of Object.entries(groups)){let top=[];for(let v of g.values()){if(!v.stamp&&type!=='series')continue;if(top.length===HOME_LIMIT210&&v.stamp<=top[top.length-1].stamp)continue;let i=top.findIndex(x=>x.stamp<v.stamp);top.splice(i<0?top.length:i,0,v);if(top.length>HOME_LIMIT210)top.pop()}result[type==='movies'?'newMovies':'newSeries']=top.map(x=>x.i);g.clear()}return result},
 trends(rs){let result={};for(let [type,results] of [['movies',rs[0]],['series',rs[1]]]){let index=new Map(),matches=new Map(),seen=new Set(),out=[];for(let m of results){if(m.adult)continue;for(let n of [m.title,m.name,m.original_title,m.original_name]){let k=titleKey210(n);if(!k)continue;let a=index.get(k)||[];if(!a.includes(m))a.push(m);index.set(k,a)}}for(let c of byType[type]){let a=index.get(c.title);if(!a)continue;for(let m of a){let y=String(m.release_date||m.first_air_date||'').slice(0,4);if(c.year&&y&&c.year!==y||!c.year&&a.length>1)continue;let score=c.year&&c.year===y?2:1,prior=matches.get(m.id);if(!prior||c.lang>prior.lang||c.lang===prior.lang&&score>prior.score)matches.set(m.id,{i:c.i,lang:c.lang,score})}}for(let m of results){let hit=matches.get(m.id);if(!hit||seen.has(m.id))continue;seen.add(m.id);out.push(hit.i);if(out.length>=HOME_LIMIT210)break}result[type]=out}return result}
}}
function stopHomeTask220(){if(homeWorker220){homeWorker220.terminate();homeWorker220=null}if(homeTask220){homeTask220.reject(Error('Home abgebrochen'));homeTask220=null}}
async function homeCompute220(catalogue,valid,trends,progress){let hidden=JSON.parse(homeHidden220()),blocks={movies:new Set(hidden[1]),series:new Set(hidden[2])};let worker=null,index=null,workerError=false;
 if(typeof Worker==='function'){try{let src=window.ownHomeWorkerSource220,url=src?URL.createObjectURL(new Blob([src],{type:'text/javascript'})):'home-worker220.js';try{worker=new Worker(url)}finally{if(src)URL.revokeObjectURL(url)}homeWorker220=worker;worker.onerror=()=>{workerError=true}}catch(e){}}if(!worker)index=homeIndex220();
 function partAt(start){let part=[];for(let i=start;i<Math.min(start+1000,catalogue.length);i++){let c=catalogue[i];if(!blocks[c.type]||blocks[c.type].has(c.group)||restricted70(c))continue;part.push({i,name:c.name,group:c.group,type:c.type,year:c.year,added:c.added})}return part}
 async function fallback(){index=homeIndex220();for(let start=0;start<catalogue.length;start+=1000){if(!valid())throw Error('Home abgebrochen');index.add(partAt(start));await homePause220()}}
 function ask(msg){return new Promise((resolve,reject)=>{let timer=setTimeout(()=>{homeTask220=null;reject(Error('Home Worker Zeitlimit'))},60000);homeTask220={reject:e=>{clearTimeout(timer);reject(e)}};worker.onmessage=e=>{clearTimeout(timer);homeTask220=null;resolve(e.data)};worker.onerror=e=>{clearTimeout(timer);homeTask220=null;workerError=true;reject(Error(e.message||'Worker'))};worker.postMessage(msg)})}
 try{for(let start=0;start<catalogue.length;start+=1000){if(!valid())throw Error('Home abgebrochen');let part=partAt(start);if(worker){if(!workerError)worker.postMessage({part})}else index.add(part);await homePause220()}
 let make=result=>[['Beliebte Filme · diese Woche',(result.movies||[]).map(i=>catalogue[i])],['Beliebte Serien · diese Woche',(result.series||[]).map(i=>catalogue[i])],['Neu hinzugefügte Filme',result.newMovies.map(i=>catalogue[i])],['Neu hinzugefügte Serien',result.newSeries.map(i=>catalogue[i])]];
 let fresh;if(worker&&!workerError){try{fresh=await ask({recent:true})}catch(e){if(!valid())throw e;workerError=true}}if(!fresh){if(!index)await fallback();fresh=index.recent()}if(!valid())throw Error('Home abgebrochen');progress(make(fresh));
 let rs=await trends;if(!valid())throw Error('Home abgebrochen');let popular;if(worker&&!workerError){try{popular=await ask({trends:rs})}catch(e){if(!valid())throw e;workerError=true}}if(!popular){if(!index)await fallback();popular=index.trends(rs)}return make({...fresh,...popular})
 }finally{if(worker){worker.terminate();if(homeWorker220===worker)homeWorker220=null}}}
homeStage=function(){
 if(window.ownBoot220)return;
 let owner=db,catalogue=channels,signature=homeStamp220(),epoch=++homeEpoch210,list=$('items');
 let valid=()=>epoch===homeEpoch210&&page==='home'&&db===owner&&channels===catalogue&&signature===homeStamp220();
 let paint=rows=>homePaint220(homeWithPersonal220(rows,catalogue,signature),epoch,owner,signature);
 let ready=error=>{if(valid()&&window.illyrianHomeReady319)window.illyrianHomeReady319(error)};
 stopHomeTask220();
 if(!db.sources.length){
  list.replaceChildren(button('＋ Playlist hinzufügen',()=>show('settings')));
  heroFor(null);
  startHomeSport241(owner,list,valid);
  ready();
  return;
 }
 let memory=homePrepared220;
 let cached=memory&&memory.owner===owner&&memory.catalogue===catalogue&&memory.signature===signature
  ?memory:homeRestore220(catalogue,signature);
 if(cached){
  homePrepared220={...cached,owner,catalogue,signature};
  paint(cached.rows);
  startHomeSport241(owner,list,valid);
  ready();
  if(Date.now()-cached.at<HOME_MATCH_TTL220)return;
 }else{
  list.replaceChildren(node('p','Home-Inhalte werden vorbereitet …'));
  heroFor(null);
  startHomeSport241(owner,list,valid);
 }
 setTimeout(()=>{
  if(!valid())return;
  let existing=cached?.rows;
  let trends=tmEnabled186()?Promise.all(['movie','tv'].map(kind=>weekly210(kind).catch(()=>null))):Promise.resolve([[],[]]);
  let task=Tasks227.start('Home · Filme und Serien abgleichen …');
  homeCompute220(catalogue,valid,trends.then(results=>results.map(result=>result||[])),rows=>{
   task.update('Home · Beliebte Filme und Serien abgleichen …');
   if(valid()&&!cached)paint(rows);
  }).then(async rows=>{
   let results=await trends;
   if(!valid())return;
   // If TMDB is temporarily unavailable, carry forward its previous shelves.
   for(let i=0;i<results.length;i++)if(results[i]===null&&existing)rows[i]=existing[i];
   let at=Date.now();
   homePrepared220={owner,catalogue,signature,rows,at};
   paint(rows);
   homeSave220(rows,signature,catalogue,at);
   task.end('Home bereit · '+(rows[0][1].length+rows[1][1].length)+' Trend-Treffer');
   if(!cached)ready();
  }).catch(e=>{
   if(valid()){
    task.end('Home · Laden fehlgeschlagen','error');
    status('Home: '+e.message);
    if(!cached)ready(e);
   }
  }).finally(()=>{if(!valid())task.end(null)});
 },40);
};
if(page==='home'&&!window.ownBoot220)render();

// Keep focus responsive: postpone expensive hero DOM changes until navigation settles.
function queueHomeHero230(c,b){clearTimeout(homeHeroTimer230);if(!isHomeVod220(c))return;let owner=db;homeHeroTimer230=setTimeout(()=>{if(page==='home'&&owner===db&&b.isConnected&&document.activeElement===b&&!fullscreen182()&&!modal190())showHomeHero220(c)},120)}
// Preload only a small vertical neighbourhood, in small batches, after Home paint.
function warmHome230(list){clearTimeout(homeWarmTimer230);let owner=db;homeWarmTimer230=setTimeout(()=>{if(page!=='home'||owner!==db||fullscreen182()||modal190())return;if(typeof queueHomePrefetch235==='function')queueHomePrefetch235(list);let rows=Array.from(list.querySelectorAll('.shelf'));let viewport=list.getBoundingClientRect(),images=[];for(let row of rows){let r=row.getBoundingClientRect();if(r.bottom<viewport.top||r.top>viewport.bottom+viewport.height*1.5)continue;let cards=row.querySelector('.shelfCards'),bounds=cards.getBoundingClientRect();for(let b of cards.children){let q=b.getBoundingClientRect();if(q.right<bounds.left||q.left>bounds.right+q.width)continue;let im=b.querySelector('img[loading="lazy"]');if(im)images.push(im);if(images.length>=24)break}if(images.length>=24)break}function batch(){if(page!=='home'||owner!==db||fullscreen182()||modal190())return;for(let im of images.splice(0,2)){if(im.isConnected){im.loading='eager';if(im.decode)im.decode().catch(()=>{})}}if(images.length)homeWarmTimer230=setTimeout(batch,100)}batch()},350)}
$('items').addEventListener('scroll',()=>{if(page==='home')warmHome230($('items'))},{passive:true});
