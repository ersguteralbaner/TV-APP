from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox']);p=b.new_page(viewport={'width':1920,'height':1080});errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.route('https://**/*',lambda r:r.abort());p.set_content((root/'index.html').read_text().split('<script src="native199.js">')[0]+'</body></html>')
 for f in ['style.css','stage80.css','stability180.css','poster183.css','vod184.css','leagues186.css','navigation190.css','fields194.css','categories216.css']:p.add_style_tag(content=(root/f).read_text())
 for f in ['native199.js','storage90.js','core.js','app.js','extra.js','stage.js','playlist.js','sports-core170.js','sportmedia.js','player-core.js','player.js','profiles70.js','glyphs80.js','stage80.js','perf-core90.js','performance90.js','buffer-core110.js','tune181.js','buffer110.js','streaming120.js','advanced160.js','stability-core180.js','stability180.js','fields194.js','back181.js','vod184.js','leagues186.js','pair186.js','navigation190.js','home210.js','categories216.js']:p.add_script_tag(content=(root/f).read_text())
 p.evaluate("db.sources=[{id:'s',name:'Test',items:['live','movies','series'].flatMap(type=>Array.from({length:40},(_,i)=>({name:type+i,type,group:'G'+i,url:'https://example.invalid/'+type+i})))}];rebuild();show('live');categories80()")
 p.evaluate("close80();db.sources.push({id:'s2',name:'Second',items:[{name:'other',type:'live',group:'G0',url:'https://example.invalid/other'}]});rebuild();show('home');show('live');catPanel216()")
 assert p.evaluate("document.querySelector('[data-cat216=G0]').querySelectorAll('.playlistBadge223').length===2")
 assert p.evaluate("document.querySelector('.sheet80').scrollTop===0")
 assert p.evaluate("document.querySelector('#items .playlistBadge223').textContent==='Test'")
 for page in ['live','movies','series']:
  p.evaluate(f"close80();show('{page}');catPanel216('G2')")
  p.keyboard.down('Enter');p.wait_for_timeout(750);p.keyboard.up('Enter');p.get_by_role('button',name='Verschieben',exact=True).click();p.keyboard.press('ArrowDown');p.keyboard.press('ArrowDown');p.keyboard.press('Enter');assert p.evaluate("catConfig216().order.indexOf('G2')===4")
  p.evaluate("catStartMove216('G2')");p.keyboard.press('ArrowUp');p.keyboard.press('Escape');assert p.evaluate("catConfig216().order.indexOf('G2')===4")
  p.evaluate("catContext216('G2')");p.get_by_role('button',name='Ausblenden',exact=True).click();assert p.evaluate("!base().some(c=>c.group==='G2')");p.evaluate('catHidden216()');p.get_by_role('button',name='G2',exact=True).click();assert p.evaluate("base().some(c=>c.group==='G2')")
 print('Move, commit, cancel and hide/restore across live/movies/series passed; page errors:',errors)
 b.close()
