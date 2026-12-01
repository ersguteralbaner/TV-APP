'use strict';
// TS-first for known Xtream live paths only; generic HLS manifests must stay HLS.
const OwnTune181=(()=>{
 function variant(url,format){try{let u=new URL(url);if(!/^https?:$/.test(u.protocol)||!/^\/live\/[^/]+\/[^/]+\/[^/]+\.(ts|m3u8)$/i.test(u.pathname))return url;u.pathname=u.pathname.replace(/\.(ts|m3u8)$/i,'.'+format);return u.href}catch(e){return url}}
 function plan(c,engine,cap,relay){let live=c.type==='live'&&!c.archive60,raw=c.url,ts=live?variant(raw,'ts'):raw,hls=live?variant(raw,'m3u8'):raw,known=ts!==hls,ext=/\.m3u8(?:[?#]|$)/i.test(raw),file=/\.(mp4|mkv|avi|mov|webm)(?:[?#]|$)/i.test(raw),a=[];function add(e,u){for(let r of relay?[true,false]:[false])if(!a.some(x=>x.engine===e&&x.url===u&&x.relay===r))a.push({engine:e,url:u,relay:r})}if(engine==='native'){add('native',ts);return a}if(engine==='hls'&&cap.hls&&(known||ext))add('hls',hls);if(engine==='ts'&&cap.ts&&!(!known&&ext))add('ts',ts);if(known){if(cap.ts)add('ts',ts);add('native',ts);if(engine!=='ts'){if(cap.hls)add('hls',hls);add('native',hls)}}else if(ext){if(cap.hls)add('hls',raw);add('native',raw)}else if(live&&!file||/\.ts(?:[?#]|$)/i.test(raw)){if(cap.ts)add('ts',raw);add('native',raw)}else add('native',raw);return a}
 function backKey(e,tag){return e.keyCode===461||e.which===461||e.key==='GoBack'||e.key==='BrowserBack'||e.key==='Back'||e.key==='Escape'||e.keyCode===10009||e.key==='Backspace'&&!['INPUT','TEXTAREA'].includes(tag)}
 return {variant,plan,backKey};})();
if(typeof module!=='undefined')module.exports=OwnTune181;
