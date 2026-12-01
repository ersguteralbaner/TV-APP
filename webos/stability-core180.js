'use strict';
(function(root){function norm(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/^\s*(?:\[[a-z]{2}\]|[a-z]{2}\s*[:|])\s*/,'').replace(/\b(?:uhd|fhd|hd|sd|4k|hevc|h265|h264|1080p|720p)\b/g,'').replace(/[^a-z0-9]+/g,' ').trim()}
function alternatives(c,list,seen){let n=norm(c.name);if(!n||c.type!=='live'||c.archive60)return [];return list.filter(x=>x.type==='live'&&!x.hidden&&!x.cmd&&x.url!==c.url&&!seen.has(x.url)&&norm(x.name)===n&&/^https?:\/\//i.test(x.url)).sort((a,b)=>Number(b.source===c.source)-Number(a.source===c.source))}
function idle(elapsed,playing,paused,enabled,minutes){return enabled&&!playing&&elapsed>=minutes*60000&&!paused.blocked}
const api={norm,alternatives,idle};if(typeof module!=='undefined')module.exports=api;else root.OwnStability180=api})(typeof window==='undefined'?globalThis:window);
