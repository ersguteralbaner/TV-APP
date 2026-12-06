'use strict';
const bsdCache238=new Map();
const bsdKey238='';
let bsdRequestSeq2320=0;
function bsdCancelled2320(token){if(token?.cancelled)throw Error('BSD Vorrangwechsel')}
function bsdInterrupt2320(job){if(!job?.token||job.token.cancelled)return;job.token.cancelled=true;if(job.token.abort)job.token.abort()}
async function bsdGet238(path,token){bsdCancelled2320(token);let hit=bsdCache238.get(path);if(hit&&Date.now()-hit.t<3600000)return hit.v;let v;if(window.PalmServiceBridge){let requestId=String(Date.now())+'-'+(++bsdRequestSeq2320);if(token)token.abort=()=>{luna('bsdCancel2320',{requestId}).catch(()=>{})};try{v=(await luna('bsd238',{path,requestId})).data}finally{if(token)token.abort=null}}else{let ac=typeof AbortController==='function'?new AbortController():null;if(token&&ac)token.abort=()=>ac.abort();try{let r=await fetch90('https://sports.bzzoiro.com/api/v2/'+path,{headers:{Authorization:'Token '+bsdKey238},...(ac?{signal:ac.signal}:{})},12000,0);if(!r.ok)throw Error('BSD HTTP '+r.status);v=await r.json()}finally{if(token)token.abort=null}}bsdCancelled2320(token);if(bsdCache238.size>150)bsdCache238.delete(bsdCache238.keys().next().value);bsdCache238.set(path,{t:Date.now(),v});return v}
async function bsdList238(path,stop,deadline=Infinity,onPartial=null,token=null){
 let out=[],seen=new Set(),pageSignatures=new Set(),base=path+(path.includes('?')?'&':'?')+'limit=200',next=base+'&offset=0';
 while(next){bsdCancelled2320(token);if(Date.now()>=deadline)throw Error('BSD Zeitlimit');if(seen.has(next))throw Error('BSD pagination loop');seen.add(next);let j;
 for(let attempt=0;;attempt++){try{j=await bsdGet238(next,token);bsdCancelled2320(token);break}catch(err){bsdCancelled2320(token);if(attempt>=1||/HTTP (400|401|403|404|429)/.test(String(err)))throw err;await new Promise(ok=>setTimeout(ok,500))}}
 let a=Array.isArray(j)?j:j.results||j.broadcasts||j.events;if(!Array.isArray(a))throw Error('BSD unbekanntes Antwortformat');
 let count=Array.isArray(j)?null:Number(j.count),signature=JSON.stringify(a);if(a.length&&pageSignatures.has(signature))throw Error('BSD unvollständige Liste ('+out.length+'/'+count+'; Offset wiederholt Seite)');pageSignatures.add(signature);
 out.push(...a);if(stop&&stop(out))break;let more=Number.isFinite(count)&&count>out.length;
 if(onPartial&&(j.next||more))onPartial(out.slice());if(Array.isArray(j))break;
 if(!j.next){if(!more)break;if(!a.length)throw Error('BSD unvollständige Liste ('+out.length+'/'+count+'; leere Folgeseite)');next=base+'&offset='+out.length;continue}
 let u=new URL(j.next,'https://sports.bzzoiro.com/api/v2/'+next);if(u.origin!=='https://sports.bzzoiro.com'||u.pathname!=='/api/v2/'+path.split('?')[0])throw Error('BSD ungültige Folgeseite');next=u.pathname.slice(8)+u.search;if(!a.length)throw Error('BSD leere Folgeseite');
 }return out
}
function bsdTeam238(x){return typeof x==='string'?x:x?.name||x?.display_name||x?.short_name||x?.channel_name||''}
function bsdTeamMatch238(t,s){let a=OwnSport170.variants(t),b=new Set(OwnSport170.tokens(s));return OwnSport170.found(a,b)||OwnSport170.variants({name:s}).some(v=>OwnSport170.variants(t).some(w=>w.every(x=>v.includes(x))||v.every(x=>w.includes(x))))}
function bsdEvent238(e,rows){let t=eventTeams(e),time=Date.parse(e.date);if(t.length!==2)return null;let home=eventTeam(t.find(x=>x.homeAway==='home')||t[0]),away=eventTeam(t.find(x=>x.homeAway==='away')||t[1]);let hits=rows.map(r=>({r,d:Math.abs(Date.parse(r.event_date||r.date||r.start_time||r.kickoff)-time)})).filter(({r,d})=>d<=90*60000&&bsdTeamMatch238(home,bsdTeam238(r.home_team)||r.home_team_name||r.home_name)&&bsdTeamMatch238(away,bsdTeam238(r.away_team)||r.away_team_name||r.away_name)).sort((a,b)=>a.d-b.d);return hits.length===1?hits[0].r:null}
function country2310(x){let n=String(typeof x==='object'?(x?.code||x?.country_code||x?.iso2||x?.name||''):x||'').trim().toUpperCase();return ({GER:'DE',DEU:'DE',GERMANY:'DE',DEUTSCHLAND:'DE',UK:'GB',ENG:'GB',GBR:'GB','UNITED KINGDOM':'GB',USA:'US','UNITED STATES':'US',ITA:'IT',ITALY:'IT',ESP:'ES',SPAIN:'ES',FRA:'FR',FRANCE:'FR',BRA:'BR',BRAZIL:'BR',PRT:'PT',PORTUGAL:'PT',IRL:'IE',IRELAND:'IE'})[n]||n}
function bsdChannels238(rows,fallback=''){return rows.map(r=>({name:bsdTeam238(r.channel)||r.channel_name||bsdTeam238(r.tv_channel)||r.name||'',country:country2310(r.country_code||r.country||r.channel?.country_code||r.channel?.country||r.tv_channel?.country_code||fallback)})).filter(r=>r.name)}
function mergeBSD2310(...groups){let out=new Map();for(let r of groups.flat())out.set(r.country+'|'+String(r.name).trim().toLowerCase(),r);return [...out.values()]}

async function bsdFor238(e,onPartial,token){bsdCancelled2320(token);if(!bsdKey238||!e._league.startsWith('soccer/'))return [];let deadline=Date.now()+180000;let date=dayISO(new Date(e.date));let teams=eventTeams(e);let home=eventTeam(teams.find(t=>t.homeAway==='home')||teams[0]||{});let q='date_from='+date+'&date_to='+date;let rows=await bsdList238('events/?'+q+'&team_name='+encodeURIComponent(home.displayName||home.name||''),r=>bsdEvent238(e,r),deadline,null,token);let match=bsdEvent238(e,rows);if(!match){rows=await bsdList238('events/?'+q,r=>bsdEvent238(e,r),deadline,null,token);match=bsdEvent238(e,rows)}if(!match)throw Error("BSD Spiel nicht eindeutig gefunden");let path='events/'+encodeURIComponent(match.id)+'/broadcasts/';try{return mergeBSD2310(bsdChannels238(await bsdList238(path,null,deadline,rows=>{if(onPartial)onPartial(mergeBSD2310(bsdChannels238(rows)))},token)))}catch(err){bsdCancelled2320(token);for(let k of bsdCache238.keys())if(k.startsWith(path))bsdCache238.delete(k);throw err}}
function channelCountry238(c){let n=String(c.rawName||c.name||'');let m=/^\s*(?:\[|\|)?([A-Z]{2,3})\s*(?:\]|\||[:\-])/i.exec(n);let known=country2310(m?.[1]||'');if(known)return known;let g=String(c.group||'');let tag=/^\s*(?:\[|\|)?([A-Z]{2,3})\s*(?:\]|\||[:\-])/i.exec(g);return country2310(tag?.[1]||'')}

function channelName238(s){return OwnSport170.words(String(s).replace(/^\s*(?:\[|\|)?[A-Z]{2,3}\s*(?:\]|\||[:\-])\s*/i,'').replace(/\(nur während[^)]*\)/gi,'').replace(/\b(?:full hd|fhd|uhd|hd|sd|4k|1080p|720p|hevc|raw|backup|vip)\b/gi,'')).join(' ').replace(/\b(sports)\b/g,'sport').replace(/\s+/g,' ').trim()}
function channelAlias2312(s){let n=channelName238(String(s).replace(/\bM\s*[+.]\s*/gi,'Movistar ').replace(/\bM\s+LALIGA/gi,'Movistar LaLiga').replace(/\bM\s+LIGA DE CAMPEONES/gi,'Movistar Liga de Campeones'));return n.replace(/\bmovistar plus\b/g,'movistar').replace(/\bstreaming\b/g,'').replace(/\bmovistar laliga\b/g,'movistar laliga').replace(/\s+/g,' ').trim()}
// Reject playlist section markers and service-only broadcast hints.
function sportPlayable2313(c){let n=String(c.rawName||c.name||'');return !!n.trim()&&!/#{3,}|={4,}|-{4,}|\*{4,}/.test(n)}
function bsdServiceOnly2313(b){return /\b(?:streaming|streaming service|online platform|app)\b/i.test(b.name)&&!/\b(?:sport|laliga|liga de campeones|espn)\s*\d+\b/i.test(b.name)}
function bsdMatchLevel2310(b,c){if(!sportPlayable2313(c)||bsdServiceOnly2313(b))return 0;let a=channelAlias2312(b.name),n=channelAlias2312(c.rawName||c.name),cc=channelCountry238(c),bc=country2310(b.country);if(!a||!n||(bc&&cc&&bc!==cc))return 0;if(a===n)return bc&&cc?2:bc?1:2;if(a==='dazn'&&bc&&bc===cc&&/^dazn(?: (?:[0-9]+|event|events|sport|live|extra|plus|ppv))+(?: [0-9]+)?$/.test(n))return 1;return 0}
// Compare numbered channels only within a narrowly normalized broadcaster family.
const bsdFamilyPattern2315=/(?:^| )((?:laliga|liga de campeones|dazn(?: sport| event| live)?|sky sport(?: bundesliga| news| mix| football)?|arena sport(?: premium)?|bein sport(?: max| premium)?|espn(?: plus)?|tnt sport|sport tv|premier sport|eurosport|canal\+? sport|super sport|supersport|sportdigital|fox sport|eleven sport|polsat sport|nova sport|match sport|movistar deporte))\s*([0-9]+)(?= |$)/g;
function bsdFamilyText2315(s){return channelAlias2312(String(s).replace(/^\s*(?:4K|UHD|FHD|HD)\s*[|:]\s*/i,'').replace(/\bESPN\s*\+/gi,'ESPN PLUS')).replace(/\b(?:movistar )?(?:la liga|laliga)(?= |[0-9]|$)/g,'laliga').replace(/\bmovistar liga de campeones\b/g,'liga de campeones')}
function bsdNumberedFamily2314(s){let n=bsdFamilyText2315(s);bsdFamilyPattern2315.lastIndex=0;let m=bsdFamilyPattern2315.exec(n);return m?{family:m[1],number:Number(m[2])}:null}
function bsdFamilyLevel2314(b,c){if(!sportPlayable2313(c)||bsdServiceOnly2313(b))return 0;let bc=country2310(b.country),cc=channelCountry238(c);if(bc&&cc&&bc!==cc)return 0;let a=bsdNumberedFamily2314(b.name);if(!a)return 0;let n=bsdFamilyText2315(c.rawName||c.name);bsdFamilyPattern2315.lastIndex=0;let m,possible=false;while((m=bsdFamilyPattern2315.exec(n))){if(m[1]!==a.family)continue;if(Number(m[2])===a.number)return bc&&!cc?1:2;possible=true}return possible?1:0}
const bsdIndexCache2322=new WeakMap();
function bsdIndex2322(rows){let index=bsdIndexCache2322.get(rows);if(index)return index;let names=new Map(),families=new Map();function add(map,k,b){if(!k)return;let a=map.get(k);if(!a)map.set(k,a=[]);a.push(b)}for(let b of rows){if(bsdServiceOnly2313(b))continue;add(names,channelAlias2312(b.name),b);let f=bsdNumberedFamily2314(b.name);if(f)add(families,f.family,b)}index={names,families};bsdIndexCache2322.set(rows,index);return index}
const bsdChannelCache2322=new WeakMap();
function bsdCandidates2322(rows,c){if(!rows.length)return [];let index=bsdIndex2322(rows),n=String(c.rawName||c.name||''),cached=bsdChannelCache2322.get(c);if(!cached||cached.raw!==n){let name=channelAlias2312(n),families=[],text=bsdFamilyText2315(n);bsdFamilyPattern2315.lastIndex=0;let m;while((m=bsdFamilyPattern2315.exec(text)))families.push(m[1]);cached={raw:n,name,families};bsdChannelCache2322.set(c,cached)}let candidates=new Set(index.names.get(cached.name)||[]);if(/^dazn(?: (?:[0-9]+|event|events|sport|live|extra|plus|ppv))+(?: [0-9]+)?$/.test(cached.name))for(let b of index.names.get('dazn')||[])candidates.add(b);for(let f of cached.families)for(let b of index.families.get(f)||[])candidates.add(b);let cc=channelCountry238(c);return [...candidates].filter(b=>!cc||!b.country||cc===country2310(b.country))}
function bsdMatch238(b,c){return bsdMatchLevel2310(b,c)>0}
function sportHomeCountries2310(e){let out=new Set();let league=String(e._league||'').split('/')[1]?.split('.')[0];let map={ger:'DE',ita:'IT',esp:'ES',eng:'GB',fra:'FR',por:'PT',ned:'NL',bel:'BE',tur:'TR',bra:'BR',arg:'AR',usa:'US',sco:'GB',aut:'AT',sui:'CH',cro:'HR',nor:'NO',alb:'AL',gre:'GR',pol:'PL',mex:'MX',den:'DK',swe:'SE'};if(map[league])out.add(map[league]);for(let t of eventTeams(e)){let a=eventTeam(t);let cc=country2310(a.country_code||a.country||a.nationality);if(/^[A-Z]{2}$/.test(cc))out.add(cc)}return out}
function sportPriority2310(cc,home){cc=country2310(cc);return cc==='DE'?0:['GB','US','IE','AU','NZ','CA'].includes(cc)?1:home.has(cc)?2:3}


const bsdEvents239=new Map();
const bsdPartial2321=new Map();
function bsdPartialHit2321(e){let h=bsdPartial2321.get(bsdId2311(e));return h&&Date.now()-h.t<3600000?h:null}
const bsdPending2311=new Map();
let bsdQueue2311=[],bsdRunning2311=false,bsdActive2311=null,bsdWanted2311=new Set(),bsdValid2311=()=>false,bsdWake2320=null;
const bsdId2311=e=>e._league+':'+e.id;
function bsdCached2311(e){let h=bsdEvents239.get(bsdId2311(e));return h&&Date.now()-h.t<3600000?h:null}
function bsdDeadline239(e,onPartial,background=false){
 if(!String(e._league).startsWith('soccer/'))return Promise.resolve([]);
 let id=bsdId2311(e),hit=bsdCached2311(e);if(hit){e._bsd238=hit.rows;return Promise.resolve(hit.rows)}
 let job=bsdPending2311.get(id);
 if(!job){let resolve,reject;let promise=new Promise((ok,no)=>{resolve=ok;reject=no});job={id,e,promise,resolve,reject,background,listeners:[],partial:bsdPartialHit2321(e)?.rows||null,token:null,resume:false};bsdPending2311.set(id,job);bsdQueue2311.push(job)}
 if(!background){job.background=false;if(job.partial)e._bsd238=job.partial;if(onPartial)job.listeners.push(rows=>{e._bsd238=rows;onPartial(rows)});if(job!==bsdActive2311){bsdQueue2311=bsdQueue2311.filter(j=>j!==job);bsdQueue2311.unshift(job);if(bsdActive2311&&bsdActive2311!==job){bsdActive2311.resume=bsdActive2311.background;bsdInterrupt2320(bsdActive2311)}if(bsdWake2320)bsdWake2320()}else if(job.token?.cancelled)job.resume=true}
 bsdPump2311();return job.promise;
}
function bsdPrefetch2311(events,valid){
 bsdValid2311=valid;let seen=new Set(),first=[];for(let e of events){let id=bsdId2311(e);if(seen.has(id))continue;seen.add(id);first.push(e);if(first.length===10)break}bsdWanted2311=new Set(first.map(bsdId2311));
 for(let e of first)if(String(e._league).startsWith('soccer/'))bsdDeadline239(e,null,true).catch(()=>{});
}
async function bsdPump2311(){if(bsdRunning2311)return;bsdRunning2311=true;try{while(bsdQueue2311.length){let job=bsdQueue2311.shift();if(job.background&&(!bsdValid2311()||!bsdWanted2311.has(job.id))){bsdPending2311.delete(job.id);job.reject(Error('BSD Vorabladung verworfen'));continue}bsdActive2311=job;job.token={cancelled:false,abort:null};job.resume=false;let requeued=false;
 try{let rows=await bsdFor238(job.e,partial=>{if(job.token.cancelled)return;job.partial=mergeBSD2310(job.partial||[],partial);partial=job.partial;job.e._bsd238=partial;bsdPartial2321.set(job.id,{t:Date.now(),rows:partial});if(bsdPartial2321.size>100)bsdPartial2321.delete(bsdPartial2321.keys().next().value);for(let fn of job.listeners){try{fn(partial)}catch(_){}}},job.token);job.e._bsd238=rows;bsdPartial2321.delete(job.id);bsdEvents239.set(job.id,{t:Date.now(),rows});if(bsdEvents239.size>100)bsdEvents239.delete(bsdEvents239.keys().next().value);job.resolve(rows)}catch(err){if(job.token.cancelled&&job.resume&&(!job.background||(bsdValid2311()&&bsdWanted2311.has(job.id)))){bsdQueue2311.push(job);requeued=true}else {if(job.partial?.length){job.e._bsd238=job.partial;bsdPartial2321.set(job.id,{t:Date.now(),rows:job.partial})}job.reject(err)}}finally{if(!requeued)bsdPending2311.delete(job.id);bsdActive2311=null;job.token=null}
 if(bsdQueue2311.length&&bsdQueue2311[0].background)await new Promise(ok=>{let timer=setTimeout(()=>{bsdWake2320=null;ok()},350);bsdWake2320=()=>{clearTimeout(timer);bsdWake2320=null;ok()}});
 }}finally{bsdRunning2311=false;if(bsdQueue2311.length)bsdPump2311()}}
