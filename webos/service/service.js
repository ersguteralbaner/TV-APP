const Service=require('webos-service'), http=require('http'), https=require('https');
const service=new Service('tv.own.owntv.webos.community.service');
function reply(m,fn){Promise.resolve().then(()=>fn(m.payload||{})).then(x=>m.respond({returnValue:true,...x}),e=>m.respond({returnValue:false,errorText:e.message}))}
// Keep the helper alive while pairing, using the same activity API as TiviBro.
let pairHold=null,pairHoldId=null;
const pairing=require('./pair186').create({onStart(id){pairHoldId=id;try{service.activityManager.create('owntv-pairing',a=>{if(pairHoldId===id)pairHold=a;else service.activityManager.complete(a)})}catch(e){}},onStop(id){if(pairHoldId!==id)return;pairHoldId=null;if(pairHold){try{service.activityManager.complete(pairHold)}catch(e){}pairHold=null}}});
service.register('pairStart',m=>reply(m,()=>pairing.start()));
// Keep the Luna subscription open for the entire LAN setup, as in TiviBro.
const pairSubscriptions=new Map();
service.register('pairSession',function(m){
  const entry={id:null,cancelled:false};pairSubscriptions.set(m.uniqueToken,entry);
  pairing.start().then(r=>{entry.id=r.id;if(entry.cancelled){pairing.stop(r.id);return;}m.respond(Object.assign({returnValue:true,subscribed:!!m.isSubscription},r));},e=>{pairSubscriptions.delete(m.uniqueToken);if(!entry.cancelled)m.respond({returnValue:false,errorText:e.message});});
},function(m){const entry=pairSubscriptions.get(m.uniqueToken);if(entry){entry.cancelled=true;if(entry.id)pairing.stop(entry.id);pairSubscriptions.delete(m.uniqueToken);}});
service.register('pairPoll',m=>reply(m,p=>pairing.poll(p.id)));
service.register('pairStop',m=>reply(m,p=>({stopped:pairing.stop(p.id)})));
function get(url,headers){return new Promise((ok,no)=>{let u=new URL(url);if(!['http:','https:'].includes(u.protocol))return no(Error('HTTP(S) only'));let r=(u.protocol==='https:'?https:http).get(u,{headers},res=>{if(res.statusCode!==200){res.resume();return no(Error('HTTP '+res.statusCode))}let b='';res.on('data',d=>{b+=d;if(b.length>30000000)r.destroy(Error('Response too large'))});res.on('end',()=>{try{ok(JSON.parse(b).js)}catch(e){no(e)}})});r.setTimeout(20000,()=>r.destroy(Error('Timeout')));r.on('error',no)})}
async function portal(p){let root=p.url.replace(/\/+$/,'').replace(/\/(?:c|portal.php|server\/load.php)$/,'');let mac=p.user;if(!/^([0-9a-f]{2}:){5}[0-9a-f]{2}$/i.test(mac))throw Error('MAC-Adresse erforderlich');let headers={'Cookie':'mac='+encodeURIComponent(mac)+'; stb_lang=en; timezone=Europe%2FBerlin','User-Agent':'Mozilla/5.0 (QtEmbedded; U; Linux; C) MAG250','X-User-Agent':'Model: MAG250; Link: Ethernet'};let api,token;async function call(type,action,params={}){return get(api+'?'+new URLSearchParams({type,action,JsHttpRequest:'1-xml',...params}),headers)}for(let suffix of ['/portal.php','/server/load.php','/stalker_portal/server/load.php']){try{api=root+suffix;let j=await call('stb','handshake',{token:''});if(j&&j.token){token=j.token;break}}catch(e){}}if(!token)throw Error('Portal-Anmeldung fehlgeschlagen');headers.Authorization='Bearer '+token;await call('stb','get_profile');if(p.cmd){let j=await call('itv','create_link',{cmd:p.cmd,forced_storage:'0',disable_ad:'0'});let url=(j&&j.cmd||'').match(/https?:\/\/\S+/);if(!url)throw Error('Kein Stream-Link');return {url:url[0]}}let genres=await call('itv','get_genres'),list=await call('itv','get_all_channels'),map={};for(let g of genres||[])map[g.id]=g.title;return {items:(list.data||list).filter(c=>c.cmd).map(c=>({name:c.name,group:map[c.tv_genre_id]||'Sonstige',logo:c.logo||'',tvg:c.xmltv_id||'',type:'live',portalId:String(c.id),cmd:c.cmd,url:'stalker:'+c.id}))}}
service.register('portal',m=>reply(m,portal));
let relay120, relayStart120;
function ensureRelay193(){if(!relayStart120){relay120=require('./relay120').create();relayStart120=relay120.start().catch(e=>{relayStart120=null;throw e})}return relayStart120}
service.register('relayStart',m=>reply(m,ensureRelay193));
// Keep a persistent Luna subscription and an independent activity. Pairing may
// end without releasing this activity, so imports after QR setup keep working.
const relaySubscribers193=new Map();let relayHold193=null,relayHolding193=false;
function holdRelay193(){if(relayHold193||relayHolding193)return;relayHolding193=true;try{service.activityManager.create('owntv-relay',a=>{relayHolding193=false;if(relaySubscribers193.size)relayHold193=a;else try{service.activityManager.complete(a)}catch(e){}})}catch(e){relayHolding193=false}}
function releaseRelay193(){if(!relaySubscribers193.size&&relayHold193){try{service.activityManager.complete(relayHold193)}catch(e){}relayHold193=null}}
service.register('relaySession',function(m){if(!m.isSubscription){m.respond({returnValue:false,errorText:'Subscription required'});return}let token=m.uniqueToken,entry={};relaySubscribers193.set(token,entry);holdRelay193();ensureRelay193().then(r=>{if(relaySubscribers193.get(token)===entry)m.respond(Object.assign({returnValue:true,subscribed:true},r))},e=>{if(relaySubscribers193.get(token)===entry){relaySubscribers193.delete(token);releaseRelay193();m.respond({returnValue:false,errorText:e.message})}})},function(m){relaySubscribers193.delete(m.uniqueToken);releaseRelay193()});
let advanced160;
async function getAdvanced160(){await ensureRelay193();if(!advanced160)advanced160=require('./advanced160').create(relay120);return advanced160}
for(const [cmd,method] of [['advancedStatus','status'],['advancedInstall','install'],['advancedOpen','open'],['advancedStop','stop']])service.register(cmd,m=>reply(m,async p=>(await getAdvanced160())[method](p)));

let storageStart199,storageHold199,storageHolding199=false;const storageSubs199=new Set();
function releaseStorage199(){if(!storageSubs199.size&&storageHold199){try{service.activityManager.complete(storageHold199)}catch(e){}storageHold199=null}}
service.register('storageStart',function(m){if(!m.isSubscription){m.respond({returnValue:false,errorText:'Subscription required'});return}let t=m.uniqueToken;storageSubs199.add(t);if(!storageHold199&&!storageHolding199){storageHolding199=true;try{service.activityManager.create('owntv-storage',a=>{storageHolding199=false;storageHold199=a;releaseStorage199()})}catch(e){storageHolding199=false}}if(!storageStart199)storageStart199=require('./persist199').server().start().catch(e=>{storageStart199=null;throw e});storageStart199.then(r=>{if(storageSubs199.has(t))m.respond(Object.assign({returnValue:true,subscribed:true},r))},e=>{storageSubs199.delete(t);releaseStorage199();m.respond({returnValue:false,errorText:e.message})})},function(m){storageSubs199.delete(m.uniqueToken);releaseStorage199()});
