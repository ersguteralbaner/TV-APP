const assert=require('assert'),s=require('../sports-core170.js');
const teams=[{displayName:'Bayern Munich',abbreviation:'BAY'},{displayName:'FC Cologne',abbreviation:'KOE'}];
const start=Date.UTC(2026,0,1,18);const channels=['DE: Sky Sport 1','Bayern München vs 1. FC Köln','Sky Bundesliga','##### Bundesliga #####','Other','Apple TV+ SERIES 1','Sky Sport 2'].map((name,i)=>({name,i}));
const options={teams,names:['Bundesliga'],all:['Bundesliga','2. Bundesliga'],broadcasts:['Apple TV','Sky Sport'],start,offset:0,channels,remember:c=>c.i===4,programmes:c=>c.i===0?[{start:start-3600000,end:start+3600000,title:'FC Bayern München',desc:'gegen 1. FC Köln'}]:c.i===6?[{start:start-3600000,end:start-1,title:'Bayern München gegen Köln'}]:[]};
assert.deepStrictEqual(s.rank(options).map(r=>[r.c.i,r.tier]),[[0,0],[1,1],[4,2],[2,3],[6,3]]);
assert(!s.phrase(['Bundesliga'],['Bundesliga','2. Bundesliga'],'2. Bundesliga',false));
assert(s.phrase(['Formula 1'],['Formula 1','Formula E'],'Formula 1',false));assert(!s.broadcaster('Apple TV','Apple TV+ SERIES 1'));assert(s.broadcaster('Peacock','DE: PEACOCK EVENT 3'));assert(s.found(s.variants(teams[0]),new Set(s.tokens('FC Bayern München'))));assert(!s.found(s.variants({displayName:'Manchester City',location:'Manchester'}),new Set(s.tokens('City'))));
console.log('7 sports assertions passed');
