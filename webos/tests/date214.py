from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage']);p=b.new_page(viewport={'width':1920,'height':1080});err=[];p.on('pageerror',lambda e:err.append(str(e)))
    p.route('https://**/*',lambda r:r.abort())
    p.set_content((root/'index.html').read_text().split('<script src="native199.js">')[0]+'</body></html>')
    for f in ['style.css','stage80.css','stability180.css','poster183.css','vod184.css','leagues186.css','navigation190.css','fields194.css']:p.add_style_tag(content=(root/f).read_text())
    for f in ['storage90.js','core.js','app.js','extra.js','stage.js','playlist.js','sports-core170.js','sportmedia.js','player-core.js','player.js','profiles70.js','glyphs80.js','stage80.js','perf-core90.js','performance90.js','buffer-core110.js','tune181.js','buffer110.js','streaming120.js','advanced160.js','stability-core180.js','stability180.js','fields194.js','back181.js','vod184.js','leagues186.js','pair186.js','navigation190.js']:p.add_script_tag(content=(root/f).read_text())
    p.evaluate("""() => {boards50=async()=>({fail:0,events:[{id:'one',_league:'soccer/esp.1',name:'Test game',date:new Date().toISOString(),status:{type:{state:'in'}},competitions:[]}]});show('sports')}""")
    p.locator('.match50').first.wait_for();p.locator('.sportDate214').focus();old=p.evaluate('hubDay');p.keyboard.press('ArrowDown');assert p.evaluate("document.activeElement.classList.contains('match50') && hubDay=== "+repr(old))
    p.locator('.sportDate214').focus();p.keyboard.press('Enter');assert p.evaluate('!!selectPanel194');p.keyboard.press('Enter');p.keyboard.press('Escape');assert p.evaluate('!selectPanel194 && hubDay==='+repr(old))
    p.keyboard.press('Enter');p.keyboard.press('ArrowDown');p.keyboard.press('Enter');p.get_by_role('button',name='Übernehmen',exact=True).click();assert p.evaluate('hubDay!=='+repr(old));assert p.evaluate("document.activeElement.classList.contains('sportDate214')")
    assert not err,err
    print('Sport date navigation, cancel, confirmation passed');b.close()
