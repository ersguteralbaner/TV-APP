'use strict';
(async()=>{let statusElement=document.getElementById('status');window.IllyrianLoader&&IllyrianLoader.show('assets/illyrian_logo.png');let task=window.bootTask227=Tasks227.start('Profile und Playlists werden geladen …');window.ownBoot220=true;await new Promise(resolve=>{let done=false;const finish=()=>{if(!done){done=true;resolve()}};setTimeout(finish,80);requestAnimationFrame(()=>requestAnimationFrame(finish))});window.ownInitial90=await OwnStorage90.init();const scripts=['vendor/hls.min.js','vendor/mpegts.min.js'].concat(['core.js','app.js','extra.js','stage.js','playlist.js','sports-core170.js','sportmedia.js','player-core.js','player.js','profiles70.js','glyphs80.js','stage80.js','perf-core90.js','performance90.js','buffer-core110.js','tune181.js','buffer110.js','streaming120.js','advanced160.js','stability-core180.js','stability180.js','fields194.js','back181.js','vod184.js','leagues186.js','pair186.js','navigation190.js','home-worker-source220.js','home210.js','categories216.js'],['perf220.js','epg-worker-source221.js','epg-worker221.js','epg221.js','versions224.js','categories226.js','hover231.js','bsd238.js']);await Promise.all(scripts.map(src=>new Promise((ok,no)=>{let s=document.createElement('script');s.async=false;s.src=src;s.onload=ok;s.onerror=()=>no(Error(src));document.body.appendChild(s)})));window.ownBoot220=false;
// The overlay remains opaque while the actual Home DOM is rendered behind it.
let finishHome, homeReady=new Promise(resolve=>{finishHome=resolve});
window.illyrianHomeReady319=finishHome;
let heroReady=Promise.resolve();window.illyrianTrackHero319=()=>{let finish;heroReady=new Promise(resolve=>{finish=resolve});return finish};
let timer, failed=null;
const waitBounded=(promise,ms)=>new Promise(resolve=>{let done=false,t=setTimeout(()=>end(),ms);function end(){if(done)return;done=true;clearTimeout(t);resolve()}Promise.resolve(promise).then(end,end)});
const frame=()=>waitBounded(new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))),120);
try{
 render();
 document.body.classList.remove('boot228');
 if(page==='home'&&!gate70){
  task.update('Home-Inhalte werden vorbereitet …');
  failed=await Promise.race([homeReady,new Promise(resolve=>{timer=setTimeout(()=>resolve(Error('Home-Zeitlimit erreicht')),90000)})]);
  clearTimeout(timer);
  if(failed){let list=$('items');if(!list.querySelector('.shelf')){list.replaceChildren(node('p','Home-Inhalte konnten nicht vollständig geladen werden.'),button('Erneut versuchen',()=>render()));}status('Home: '+failed.message)}
  else {
   task.update('Home-Bilder werden geladen …');
   await waitBounded(heroReady,6000);
   await frame();
   // Only the visible shelf artwork, not every poster in the catalogue.
   let list=$('items'),bounds=list.getBoundingClientRect(),images=Array.from(list.querySelectorAll('.shelfCards img')).filter(im=>{let r=im.getBoundingClientRect();return r.width>0&&r.height>0&&r.right>bounds.left&&r.left<bounds.right&&r.bottom>bounds.top&&r.top<bounds.bottom}).slice(0,24);
   let pending=images.map(im=>{im.loading='eager';if(im.complete)return Promise.resolve();return new Promise(resolve=>{im.addEventListener('load',resolve,{once:true});im.addEventListener('error',resolve,{once:true});if(im.complete)resolve()})});
   if(typeof backdropWant195!=='undefined'&&backdropWant195&&typeof backdropShown195!=='undefined'&&backdropShown195!==backdropWant195.split('\n')[0]){pending.push(new Promise(resolve=>{let until=Date.now()+4500;function check(){if(backdropShown195||!backdropWant195||Date.now()>=until)resolve();else setTimeout(check,80)}check()}))}
   await waitBounded(Promise.all(pending),5000);
  }
 }
 await frame();
 task.end(failed?'Home teilweise geladen':'Home bereit',failed?'error':'ok');
}finally{clearTimeout(timer);delete window.illyrianHomeReady319;delete window.illyrianTrackHero319;document.body.classList.remove('boot228');window.IllyrianLoader&&IllyrianLoader.hide()}
OwnStorage90.notify();startGuide220();})().catch(e=>{window.bootTask227?.end('Start fehlgeschlagen','error');window.ownBoot220=false;document.body.classList.remove("boot228");window.IllyrianLoader&&IllyrianLoader.hide();document.getElementById('status').textContent='Start fehlgeschlagen: '+e.message});
