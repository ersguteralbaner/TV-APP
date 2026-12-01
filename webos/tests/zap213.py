from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage']);p=b.new_page(viewport={'width':1920,'height':1080});err=[];p.on('pageerror',lambda e:err.append(str(e)))
    p.route('https://**/*',lambda r:r.abort())
    p.set_content((root/'index.html').read_text().split('<script src="native199.js">')[0]+'</body></html>')
    for f in ['style.css','stage80.css','stability180.css','poster183.css','vod184.css','leagues186.css','navigation190.css','fields194.css']:p.add_style_tag(content=(root/f).read_text())
    for f in ['storage90.js','core.js','app.js','extra.js','stage.js','playlist.js','sports-core170.js','sportmedia.js','player-core.js','player.js','profiles70.js','glyphs80.js','stage80.js','perf-core90.js','performance90.js','buffer-core110.js','tune181.js','buffer110.js','streaming120.js','advanced160.js','stability-core180.js','stability180.js','fields194.js','back181.js','vod184.js','leagues186.js','pair186.js','navigation190.js']:p.add_script_tag(content=(root/f).read_text())
    p.evaluate("""() => {
      db.sources=[{id:'sample',name:'Test',items:Array.from({length:5},(_,i)=>({name:'Live '+i,type:'live',group:'News',channelNumber:100+i,tvg:'c'+i,url:'https://example.test/live/'+i+'.ts',logo:i===1?'https://example.test/logo.png':''}))}];rebuild();
      guide.sample={c1:[{start:Date.now()-60000,end:Date.now()+600000,title:'Aktuelles Programm'},{start:Date.now()+600000,end:Date.now()+3600000,title:'Nächste Sendung'}]};
      window.tunes213=[];startBuffer110=c=>tunes213.push(c.name);show('live');select(channels[0]);full();hideHud182();
    }""")
    card=p.locator('#zapCard213');assert card.is_hidden()
    p.keyboard.press('ArrowUp');assert card.is_visible();assert p.evaluate('current.name')=='Live 1'
    assert 'Live 1' in card.inner_text() and '#101' in card.inner_text() and 'Aktuelles Programm' in card.inner_text() and 'Nächste Sendung' in card.inner_text()
    assert card.locator('img').count()==1 or card.locator('.zapLogo213').inner_text()=='LIV'
    assert card.locator('.zapProgress213').count()==1
    box=card.bounding_box();assert box['x']<60 and box['y']<60,box
    assert p.locator('#hud60').is_hidden();p.wait_for_timeout(1600);assert card.is_visible();p.wait_for_function("$('zapCard213').hidden",timeout=1200)
    p.keyboard.press('ArrowDown');assert 'Live 0' in card.inner_text();assert card.locator('.zapSlot213').count()==0
    p.keyboard.press('ArrowUp');p.keyboard.press('ArrowUp');assert 'Live 2' in card.inner_text();p.wait_for_timeout(650);assert p.evaluate('current.name')=='Live 2';assert card.is_visible()
    p.keyboard.press('ArrowLeft');assert card.is_hidden();assert p.locator('#playerDialog60').is_visible();p.keyboard.press('Escape')
    p.keyboard.press('ArrowDown');assert card.is_visible();p.keyboard.press('Escape');assert card.is_hidden();assert not p.evaluate('fullscreen182()')
    assert not err,err
    print('Zap OSD: top-left, title, logo/fallback, number, now/next, progress, 2s timeout, rapid zap, drawer and Back passed');b.close()
