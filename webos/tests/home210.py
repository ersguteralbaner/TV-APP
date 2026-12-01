from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage']);p=b.new_page(viewport={'width':1920,'height':1080});err=[];p.on('pageerror',lambda e:err.append(str(e)))
    p.route('https://**/*',lambda r:r.abort())
    p.set_content((root/'index.html').read_text().split('<script src="native199.js">')[0]+'</body></html>')
    for f in ['style.css','stage80.css','stability180.css','poster183.css','vod184.css','leagues186.css','navigation190.css','fields194.css']:p.add_style_tag(content=(root/f).read_text())
    for f in ['storage90.js','core.js','app.js','extra.js','stage.js','playlist.js','sports-core170.js','sportmedia.js','player-core.js','player.js','profiles70.js','glyphs80.js','stage80.js','perf-core90.js','performance90.js','buffer-core110.js','tune181.js','buffer110.js','streaming120.js','advanced160.js','stability-core180.js','stability180.js','fields194.js','back181.js','vod184.js','leagues186.js','pair186.js','navigation190.js']:p.add_script_tag(content=(root/f).read_text())
    p.evaluate('''() => {window.calls210=[];tmdbJson195=async url=>{let u=new URL(url);if(!u.pathname.includes('/trending/'))return {results:[]};calls210.push(u.pathname);let tv=u.pathname.includes('/tv/');return {results:u.searchParams.get('page')==='1'?(tv?[{id:3,name:'Dark',first_air_date:'2017-01-01'},{id:4,name:'Not in catalogue'}]:[{id:1,title:'Jigsaw',release_date:'2017-01-01'},{id:2,title:'Not in catalogue'}]):[]}};let s=Date.now()/1000;db.sources=[{id:'sample',name:'Test',kind:'xtream',items:[{name:'[MULTI] Jigsaw (2017)',type:'movies',group:'A',url:'https://example.test/1.mp4',added:s-100},{name:'Jigsaw (2001)',type:'movies',group:'A',url:'https://example.test/2.mp4',added:s-50},{name:'[DE] New Movie',type:'movies',group:'A',url:'https://example.test/3.mp4',added:s},{name:'|DE| Dark',type:'series',group:'A',url:'https://example.test/4.mp4',added:s-10},{name:'Undated Series',type:'series',group:'A',url:'https://example.test/5.mp4'}]}];rebuild();db.favorites=[key(channels[0]),key(channels[4])];db.history=[];show('home')}''')
    p.add_script_tag(content=(root/'home210.js').read_text())
    p.add_script_tag(content=(root/'categories216.js').read_text())
    p.evaluate("show('home')")
    p.wait_for_function("document.querySelectorAll('.shelf').length===6")
    rows=p.evaluate("Array.from(document.querySelectorAll('.shelf')).map(r=>[r.querySelector('h2').textContent,Array.from(r.querySelectorAll('button')).map(b=>b._channel80.name)])")
    assert rows[0][1]==['[MULTI] Jigsaw (2017)'],rows
    assert rows[1][1]==['|DE| Dark'],rows
    assert rows[2][1][0]=='[DE] New Movie',rows
    assert rows[3][1]==['|DE| Dark'],rows
    assert rows[4][1]==['[MULTI] Jigsaw (2017)'] and rows[5][1]==['Undated Series'],rows
    p.locator('.shelfCards button').first.focus();p.keyboard.press('ArrowDown');assert p.evaluate('document.activeElement._channel80.type')=='series'
    p.evaluate("show('live');show('home')");p.wait_for_function("document.querySelectorAll('.shelf').length===6")
    assert p.evaluate('calls210.length')==6
    assert not err,err
    print('Home 2.1: weekly trends matched by title/year, provider dates sorted, separate favorites, remote navigation and trend cache passed');b.close()
