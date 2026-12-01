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
 for f in ['native199.js','storage90.js','core.js','app.js','extra.js','stage.js','playlist.js','sports-core170.js','sportmedia.js','player-core.js','player.js','profiles70.js','glyphs80.js','stage80.js','perf-core90.js','performance90.js','buffer-core110.js','tune181.js','buffer110.js','streaming120.js','advanced160.js','stability-core180.js','stability180.js','fields194.js','back181.js','vod184.js','leagues186.js','pair186.js','navigation190.js','home-worker-source220.js','home210.js','categories216.js','perf220.js','epg-worker-source221.js','epg-worker221.js','epg221.js']:p.add_script_tag(content=(root/f).read_text())
 p.evaluate("window.ownBoot220=false;render()")
 p.evaluate("epgInfo221()")
 assert p.locator('text=EPG Zukunft').count()==1
 assert p.evaluate("epgPrefs221().epgPast")==0.5
 assert not err,err
 print('Full module initialization and EPG settings passed');b.close()
