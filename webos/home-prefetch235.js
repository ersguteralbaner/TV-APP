'use strict';

const HOME_META_DAY235=86400000, HOME_META_LIMIT235=180, HOME_ART_BYTES235=36*1024*1024;
const homeMeta235=new Map(),homeArt235=new Map(),homeArtTried235=new Map(),homeCompleted235=new Map();
let homeCacheLoad235=null,homeArtBytes235=0,homeQueue235=new Map(),homeQueueOwner235=null;
let homePrefetchTimer235=null,homePrefetchRunning235=false,homePrefetchGeneration235=0;

function homeCacheOpen235(){
 if(!homeCacheLoad235)homeCacheLoad235=OwnStorage90.ready?Promise.all([
  OwnStorage90.read('meta','home-metadata235').catch(()=>null),
  OwnStorage90.read('meta','home-art-index235').catch(()=>null)
 ]).then(([metadata,art])=>{
  for(const [id,entry] of Array.isArray(metadata)?metadata:[])homeMeta235.set(id,entry);
  for(const [url,entry] of Array.isArray(art)?art:[]){homeArt235.set(url,entry);homeArtBytes235+=entry.size}
 }):Promise.resolve();
 return homeCacheLoad235;
}
function homeMediaKey235(c){
 const cfg=mediaConfig50(),override=cfg.titles[key(c)],name=mediaTitleQueries242(c.name)[0];
 return JSON.stringify([c.type,override||name.query,c.year||name.year||'',!!override,
  cfg.language,cfg.region,cfg.adult,db.tmbase||'']);
}
function homeTmdbArt235(url){return typeof url==='string'&&url.startsWith('https://image.tmdb.org/t/p/')}
function homePreviewArt235(c,d){
 const logo=logo195(d,String(mediaConfig50().language||'de-DE').split('-')[0]);
 const cast=(d?.credits?.cast||[]).filter(a=>a.name).slice(0,6);
 return [...new Set([d?.poster_path&&'https://image.tmdb.org/t/p/w500'+d.poster_path,
  ...backdropArt195(d,c.backdrop),logo&&'https://image.tmdb.org/t/p/w500'+logo,
  ...cast.map(a=>a.profile_path&&'https://image.tmdb.org/t/p/w185'+a.profile_path)].filter(homeTmdbArt235))];
}
function homeMetadata235(d){
 if(!d)return null;
 const {id,title,name,original_title,original_name,release_date,first_air_date,genres,
  vote_average,overview,runtime,backdrop_path,poster_path,external_ids,images,videos,credits}=d;
 const lang=String(mediaConfig50().language||'de-DE').split('-')[0];
 const logo=logo195(d,lang),trailers=new Set(trailers195(d,lang));
 return {id,title,name,original_title,original_name,release_date,first_air_date,genres,
  vote_average,overview,runtime,backdrop_path,poster_path,external_ids,
  images:{logos:(images?.logos||[]).filter(image=>image.file_path===logo).slice(0,1)},
  videos:{results:(videos?.results||[]).filter(video=>trailers.has(video.key))},
  credits:{cast:(credits?.cast||[]).filter(a=>a.name).slice(0,6).map(({name,profile_path})=>({name,profile_path}))}};
}
function setHomeArt235(im,url){
 if(!homeArt235.has(url)||!OwnStorage90.ready){im.src=url;return}
 OwnStorage90.read('meta','home-art235:'+url).then(blob=>{
  if(!blob){im.src=url;return}
  const objectUrl=URL.createObjectURL(blob);
  function release(){
   URL.revokeObjectURL(objectUrl);
   im.removeEventListener('load',release);
   im.removeEventListener('error',fallback);
  }
  function fallback(){release();im.src=url}
  im.addEventListener('load',release);
  im.addEventListener('error',fallback);
  im.src=objectUrl;
 }).catch(()=>{im.src=url});
}
async function warmHomeArt235(url,generation){
 if(homeArt235.has(url)||Date.now()-(homeArtTried235.get(url)||0)<HOME_META_DAY235)return;
 homeArtTried235.set(url,Date.now());
 if(homeArtTried235.size>1800)homeArtTried235.delete(homeArtTried235.keys().next().value);
 if(OwnStorage90.ready){
  try{
   const response=await fetch90(url,{},4500,0);
   if(!response.ok)throw Error('TMDB-Bild nicht verfügbar');
   const blob=await response.blob();
   if(generation!==homePrefetchGeneration235)return;
   if(blob.size<=0||blob.size>2*1024*1024||!blob.type.startsWith('image/'))return;
   while(homeArtBytes235+blob.size>HOME_ART_BYTES235&&homeArt235.size){
    const oldest=homeArt235.keys().next().value;
    await OwnStorage90.write('meta','home-art235:'+oldest,null);
    homeArtBytes235-=homeArt235.get(oldest).size;
    homeArt235.delete(oldest);
   }
   await OwnStorage90.write('meta','home-art235:'+url,blob);
   if(generation!==homePrefetchGeneration235){
    await OwnStorage90.write('meta','home-art235:'+url,null);
    return;
   }
   homeArt235.set(url,{size:blob.size});
   homeArtBytes235+=blob.size;
   await OwnStorage90.write('meta','home-art-index235',Array.from(homeArt235));
   return;
  }catch(e){}
 }
 if(generation!==homePrefetchGeneration235)return;
 await new Promise(resolve=>{
  const image=new Image(),timer=setTimeout(finish,4500);
  function finish(){clearTimeout(timer);image.onload=image.onerror=null;image.removeAttribute('src');resolve()}
  image.onload=image.onerror=finish;
  image.src=url;
 });
}

function syncHomePrefetch235(){
 if(homeQueueOwner235===db)return;
 homeQueueOwner235=db;
 homeQueue235.clear();
}
function homeWork235(c){
 const id=homeMediaKey235(c);
 let job=homeQueue235.get(id);
 if(!job){job={id,c,owner:db,handlers:[]};homeQueue235.set(id,job)}
 return job;
}
function requestHomePreview235(c,paint,valid){
 syncHomePrefetch235();
 const id=homeMediaKey235(c),hit=homeMeta235.get(id);
 if(hit&&Date.now()-hit.at<HOME_META_DAY235)return;
 const job=homeWork235(c);
 job.handlers=[{paint,valid}];
 scheduleHomePrefetch235(0);
}
function queueHomePrefetch235(list){
 if(!tmEnabled186())return;
 syncHomePrefetch235();
 const view=list.getBoundingClientRect(),near=[],later=[];
 for(const row of list.querySelectorAll('.shelfCards')){
  const bounds=row.getBoundingClientRect();
  for(const card of row.children){
   const c=card._channel80;
   if(!isHomeVod220(c))continue;
   const box=card.getBoundingClientRect();
   const visible=bounds.bottom>view.top&&bounds.top<view.bottom&&box.right>bounds.left&&box.left<Math.min(bounds.right,view.right);
   (visible?near:later).push(c);
  }
 }
 const ordered=new Map(),now=Date.now();
 for(const c of [...near,...later]){
  const id=homeMediaKey235(c);
  if(now-(homeCompleted235.get(id)||0)<HOME_META_DAY235)continue;
  const job=homeWork235(c);
  ordered.set(job.id,job);
  if(ordered.size>=HOME_META_LIMIT235)break;
 }
 for(const job of homeQueue235.values())if(job.handlers.some(h=>h.valid()))ordered.set(job.id,job);
 homeQueue235=ordered;
 scheduleHomePrefetch235(280);
}
function scheduleHomePrefetch235(delay){
 if(homePrefetchRunning235)return;
 clearTimeout(homePrefetchTimer235);
 homePrefetchTimer235=setTimeout(runHomePrefetch235,delay);
}
function homePrefetchAllowed235(){
 return page==='home'&&!window.ownBoot220&&!gate70&&!document.hidden&&!fullscreen182()&&!modal190()&&tmEnabled186()&&!window.illyrianHomeReady319;
}
async function runHomePrefetch235(){
 if(homePrefetchRunning235||page!=='home'||!homeQueue235.size)return;
 if(!homePrefetchAllowed235()){scheduleHomePrefetch235(1000);return}
 syncHomePrefetch235();
 const jobs=Array.from(homeQueue235.values());
 const job=jobs.find(x=>x.handlers.some(h=>h.valid()))||jobs[0];
 if(!job)return;
 const generation=homePrefetchGeneration235;
 const valid=()=>job.owner===db&&generation===homePrefetchGeneration235&&homeMediaKey235(job.c)===job.id;
 homePrefetchRunning235=true;
 try{
  await homeCacheOpen235();
  if(!valid()||!homePrefetchAllowed235())return;
  let hit=homeMeta235.get(job.id);
  if(!hit||Date.now()-hit.at>=HOME_META_DAY235){
   const data=homeMetadata235(await mediaData50(job.c));
   if(!valid())return;
   hit={data,at:Date.now()};
   homeMeta235.delete(job.id);
   homeMeta235.set(job.id,hit);
   while(homeMeta235.size>HOME_META_LIMIT235)homeMeta235.delete(homeMeta235.keys().next().value);
   if(OwnStorage90.ready)OwnStorage90.write('meta','home-metadata235',Array.from(homeMeta235)).catch(()=>{});
  }
  for(const h of job.handlers.splice(0))if(h.valid())h.paint(hit.data);
  if(page==='home'&&hit.data?.poster_path)fillHomePosters235(job,hit.data.poster_path);
  if(!valid()||!homePrefetchAllowed235())return;
  for(const url of homePreviewArt235(job.c,hit.data)){
   if(!valid()||!homePrefetchAllowed235())return;
   if(Array.from(homeQueue235.values()).some(next=>next!==job&&next.handlers.some(h=>h.valid())))return;
   await warmHomeArt235(url,generation);
  }
  homeCompleted235.set(job.id,hit.at);
  if(homeCompleted235.size>HOME_META_LIMIT235*2)homeCompleted235.delete(homeCompleted235.keys().next().value);
  if(homeQueue235.get(job.id)===job)homeQueue235.delete(job.id);
 }catch(e){
  if(valid()&&!homeMeta235.has(job.id))for(const h of job.handlers.splice(0))if(h.valid())h.paint(null);
  if(homeQueue235.get(job.id)===job)homeQueue235.delete(job.id);
 }finally{
  homePrefetchRunning235=false;
  if(page==='home'&&homeQueue235.size)scheduleHomePrefetch235(320);
 }
}

async function clearHomePrefetch235(){
 ++homePrefetchGeneration235;
 homeQueue235.clear();
 await homeCacheOpen235();
 const urls=Array.from(homeArt235.keys());
 homeMeta235.clear();homeArt235.clear();homeArtTried235.clear();homeCompleted235.clear();homeArtBytes235=0;
 if(OwnStorage90.ready){
  for(const url of urls)await OwnStorage90.write('meta','home-art235:'+url,null);
  await OwnStorage90.write('meta','home-art-index235',null);
  await OwnStorage90.write('meta','home-metadata235',null);
 }
}

function homePoster235(c){
 const detail=homeMeta235.get(homeMediaKey235(c))?.data;
 return detail?.poster_path?'https://image.tmdb.org/t/p/w500'+detail.poster_path:'';
}
function fillHomePosters235(job,posterPath){
 const url='https://image.tmdb.org/t/p/w500'+posterPath;
 for(const card of $('items').querySelectorAll('.shelfCards .vodCard184')){
  const c=card._channel80,frame=card.firstElementChild;
  if(!c||!frame||frame.querySelector('img')||homeMediaKey235(c)!==job.id)continue;
  const icon=frame.querySelector('.artPlaceholder184'),image=node('img');
  image.alt='';
  image.loading='lazy';
  image.onload=()=>{if(icon)icon.hidden=true};
  image.onerror=()=>image.remove();
  frame.append(image);
  setHomeArt235(image,url);
 }
}
setInterval(()=>{
 if(homePrefetchAllowed235()&&!homePrefetchRunning235)queueHomePrefetch235($('items'));
},120000);
document.addEventListener('visibilitychange',()=>{
 if(homePrefetchAllowed235())queueHomePrefetch235($('items'));
});
