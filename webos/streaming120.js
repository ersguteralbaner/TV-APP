'use strict';
// Keep the helper subscribed for the app lifetime (TiviBro's net.js/start pattern).
let relayBase120='',relayPending120=null,relayBridge120=null,relayGeneration120=0;
function relayURL120(url,base=relayBase120){if(!base)return url;let u=new URL(url);if(!/^https?:$/.test(u.protocol)||u.username||u.password)return url;return base+u.protocol.slice(0,-1)+'/'+u.host+u.pathname+u.search}
function resetRelay193(expected){if(expected!==undefined&&expected!==relayBase120)return;relayGeneration120++;let b=relayBridge120;relayBridge120=null;relayPending120=null;relayBase120='';if(b)try{b.cancel()}catch(e){}}
function relayInit120(){if(!window.PalmServiceBridge||bufferPrefs110().relay===false)return Promise.resolve('');if(relayBase120)return Promise.resolve(relayBase120);if(relayPending120)return relayPending120;let gen=++relayGeneration120;
 let job=new Promise(ok=>{let b,t,settled=false;function finish(base){if(settled)return;settled=true;clearTimeout(t);ok(base)}function fail(){if(gen===relayGeneration120)resetRelay193();finish('')}
 try{b=new PalmServiceBridge();relayBridge120=b;t=setTimeout(fail,6000);b.onservicecallback=raw=>{if(gen!==relayGeneration120){finish('');return}try{let r=JSON.parse(raw);if(!r.returnValue||!r.subscribed||!/^http:\/\/127\.0\.0\.1:\d+\/[a-f0-9]{48}\/$/.test(r.base||''))return fail();relayBase120=r.base;finish(r.base)}catch(e){fail()}};b.call('luna://tv.own.owntv.webos.community.service/relaySession',JSON.stringify({subscribe:true}))}catch(e){fail()}});
 relayPending120=job;job.then(()=>{if(relayPending120===job)relayPending120=null});return job;
}
async function relayHealthy193(base){try{let r=await fetch90(base+'ping',{cache:'no-store'},3000,0);let j=await r.json();return r.ok&&j.ok===true}catch(e){return false}}
const oldRequest120=request;
request=async function(url,catalog=false){let u=new URL(url);if(!/^https?:$/.test(u.protocol)||u.username||u.password)throw Error('Ungültige HTTP(S)-Adresse');if(bufferPrefs110().relay===false)return oldRequest120(u.href);let reason='Lokaler Netzwerkdienst nicht erreichbar';
 for(let attempt=0;attempt<2;attempt++){let base=await relayInit120();if(!base)continue;let r;try{r=await fetch90(relayURL120(u.href,catalog?base+'catalog/':base),{},catalog?180000:60000,0)}catch(e){reason='Proxy: '+e.message;if(attempt===0){resetRelay193(base);continue}break}
 if(r.ok)return r;
 let code=r.status;if(r.body)try{await r.body.cancel()}catch(e){};
 // A stale token may yield 404. Distinguish that from a real provider error.
 if(!await relayHealthy193(base)){reason='Lokaler Netzwerkdienst nicht erreichbar';resetRelay193(base);continue}
 if([502,503,504].includes(code)){reason='Proxy/Anbieter: HTTP '+code;break}
 throw Error('Anbieter: HTTP '+code);
 }
 try{return await oldRequest120(u.href)}catch(e){throw Error(reason+'; Direktverbindung: '+e.message)}
};
const oldSettings120=bufferSettings110;bufferSettings110=function(){oldSettings120();let l=node('label','Lokaler Streaming-Proxy (CORS)'),c=node('input');c.type='checkbox';c.checked=bufferPrefs110().relay!==false;c.onchange=()=>{bufferPrefs110().relay=c.checked;save();if(c.checked)relayInit120()};l.append(c);group110.append(l,node('p',relayBase120?'Lokaler Proxy bereit':'Proxy wird beim nächsten Abruf gestartet.'))};
window.addEventListener('pagehide',()=>resetRelay193());
// Wake the helper again after a resume, but never interrupt a healthy stream.
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!relayBase120)relayInit120()});
relayInit120();
