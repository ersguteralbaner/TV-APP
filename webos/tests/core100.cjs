const assert=require('node:assert/strict');
const {parseM3U,guideAliases,resolveGuide,validProfileData}=require('../core.js');
const {archive}=require('../player-core.js');
let r=parseM3U('#EXTM3U url-tvg="../guide.xml"\n#EXTINF:-1 tvg-name="Das Erste HD",Erste\nlive/a.m3u8\n#EXTINF:-1,Bad\nfile:///tmp/x\nhttps://example.invalid/stray\n#EXTINF:-1,Good\nhttps://example.invalid/good', 'https://example.invalid/iptv/list.m3u');
assert.equal(r.guide,'https://example.invalid/guide.xml');assert.equal(r.items.length,2);assert.equal(r.items[0].url,'https://example.invalid/iptv/live/a.m3u8');assert.equal(r.items[0].tvgName,'Das Erste HD');
let a=guideAliases([{id:'one',names:['Das Erste HD','Erste']},{id:'two',names:['Sport','Erste']},{id:'three',names:['ZDF HD']}]);let data={one:[1],two:[2],three:[3]};assert.deepEqual(resolveGuide(data,a,{tvg:'two',name:'Das Erste HD'}),[2]);assert.deepEqual(resolveGuide(data,a,{tvg:'missing',tvgName:'Das Erste HD',name:'Erste'}),[1]);assert.deepEqual(resolveGuide(data,a,{name:'Erste'}),[]);assert.deepEqual(resolveGuide(data,a,{name:'ZDF HD',tvgName:'Sport'}),[]);
let p={sources:[{id:'a',kind:'m3u',name:'Test',items:r.items}],favorites:[],history:[]};assert(validProfileData(p));assert(!validProfileData({...p,sources:[p.sources[0],p.sources[0]]}));assert(!validProfileData({...p,sources:[{...p.sources[0],items:[{...r.items[0],url:'javascript:alert(1)'}]}]}));
let now=Date.UTC(2026,0,1,12),start=now-3600000;assert.equal(archive({catchupDays:2,streamId:1},{kind:'xtream',url:'https://example.invalid',user:'u',pass:'p'},{start,end:now-1800000},now),'https://example.invalid/timeshift/u/p/30/2026-01-01:11-00/1.ts');
console.log('Relative M3U, invalid URL isolation, XMLTV unique alias / ambiguity, backup validation, archive URL passed');
