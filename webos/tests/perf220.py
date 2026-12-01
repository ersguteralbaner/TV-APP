from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a): pass
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage']);p=b.new_page(viewport={'width':1920,'height':1080});err=[];p.on('pageerror',lambda e:err.append(str(e)));p.route('https://**/*',lambda r:r.abort());workers=[];p.on('worker',lambda w:workers.append(w.url));p.set_content((root/'index.html').read_text().split('<script src="native199.js">')[0]+'</body></html>')
 p.evaluate("""() => {window.ownBoot220=true;let m=new Map();Object.defineProperty(window,'localStorage',{value:{getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}})}""")
 for f in ['native199.js','storage90.js','core.js','app.js','extra.js','stage.js','playlist.js','sports-core170.js','sportmedia.js','player-core.js','player.js','profiles70.js','glyphs80.js','stage80.js','perf-core90.js','performance90.js','buffer-core110.js','tune181.js','buffer110.js','streaming120.js','advanced160.js','stability-core180.js','stability180.js','fields194.js','back181.js','vod184.js','leagues186.js','pair186.js','navigation190.js','home-worker-source220.js','home210.js','categories216.js','perf220.js']:p.add_script_tag(content=(root/f).read_text())
 p.evaluate("window.ownBoot220=false;render()")
 p.evaluate('''() => {window.originalPersist220=OwnStorage90.persist;OwnStorage90.persist=()=>{};window.trendGate220=[];weekly210=kind=>new Promise(resolve=>trendGate220.push(()=>resolve(kind==='movie'?[{id:1,title:'Film 42',release_date:'2020-01-01'}]:[{id:2,name:'Series 43',first_air_date:'2020-01-01'}])));let t=Date.now()/1000;db.sources=Array.from({length:2},(_,s)=>({id:'s'+s,name:'Provider '+s,kind:'file',items:Array.from({length:150000},(_,i)=>({name:(s?'[DE] ':'[EN] ')+(i%2?'Series ':'Film ')+i+' (2020)',year:'2020',type:i%2?'series':'movies',group:'Group '+s,url:'https://example.invalid/'+s+'/'+i,added:t-i+s}))}));db.history=[];db.favorites=[];rebuild();let old=channels[150000];rebuild();if(old!==channels[150000])throw Error('catalogue object not reused');window.t0=performance.now();show('home');window.pulse220=0;setInterval(()=>pulse220++,25); }''')
 p.wait_for_function("Array.from(document.querySelectorAll('.shelf h2')).some(x=>x.textContent==='Neu hinzugefügte Filme')",timeout=90000)
 print('300,000 catalogue rows; first recent rows in',p.evaluate('Math.round(performance.now()-t0)'),'ms; UI interval pulses:',p.evaluate('pulse220'),'worker:',workers)
 assert workers,workers
 assert p.evaluate('pulse220')>5
 p.evaluate('trendGate220.forEach(f=>f())');p.wait_for_function("document.querySelectorAll('.shelf').length===4",timeout=90000)
 assert p.evaluate("Array.from(document.querySelectorAll('.shelf')).slice(0,2).map(x=>x.querySelector('button')._channel80.name)")==['[DE] Film 42 (2020)','[DE] Series 43 (2020)']
 p.evaluate("show('live');show('home')");p.wait_for_function("document.querySelectorAll('.shelf').length===4")
 assert p.evaluate('trendGate220.length')==2
 assert not err,err
 # Test persistent Home locator on a second draw; no worker completion needed to display the cached rows.
 p.evaluate("homePrepared220=null;show('home')");assert p.locator('.shelf').count()==4
 # Reuse unchanged source catalogue and exclude hidden group on refresh.
 p.evaluate("catConfig216('movies').hidden=['Group 1'];show('home');trendGate220.slice(-2).forEach(f=>f())")
 p.wait_for_function("Array.from(document.querySelectorAll('.shelf')).some(x=>x.querySelector('h2').textContent.includes('Beliebte Filme')&&x.querySelector('button')._channel80.name.startsWith('[EN]'))",timeout=90000)
 assert not err,err
 print('Module initialization, actual worker, progressive recent rows, German preference, cache, source reuse and hidden categories passed');b.close()
