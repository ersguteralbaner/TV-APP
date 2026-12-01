from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage']);p=b.new_page(viewport={'width':1920,'height':1080});err=[];p.on('pageerror',lambda e:err.append(str(e)));p.route('**/*',lambda r:r.fulfill(status=200,content_type='application/json',body='{"events":[],"results":[]}'))
    p.set_content((root/'index.html').read_text().split('<script src="storage90.js">')[0]+'</body></html>')
    for f in ['style.css','stage80.css','stability180.css','poster183.css','vod184.css','leagues186.css','navigation190.css','fields194.css']:p.add_style_tag(content=(root/f).read_text())
    for f in ['storage90.js','core.js','app.js','extra.js','stage.js','playlist.js','sports-core170.js','sportmedia.js','player-core.js','player.js','profiles70.js','glyphs80.js','stage80.js','perf-core90.js','performance90.js','buffer-core110.js','tune181.js','buffer110.js','streaming120.js','advanced160.js','stability-core180.js','stability180.js','fields194.js','back181.js','vod184.js','leagues186.js','pair186.js','navigation190.js']:p.add_script_tag(content=(root/f).read_text())
    import base64
    pixel=base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jR1sAAAAASUVORK5CYII=')
    p.route('https://example.test/good.png',lambda r:r.fulfill(status=200,content_type='image/png',body=pixel))
    p.route('https://example.test/bad.png',lambda r:r.fulfill(status=404,body=''))
    p.evaluate("""() => {window.tunes196=[];startBuffer110=c=>tunes196.push(c.name);db.sources=[{id:'sample',name:'Test',kind:'xtream',url:'https://example.test',user:'u',pass:'p',items:[...Array.from({length:40},(_,i)=>({name:'Live '+i,channelNumber:100+i,type:'live',group:'News',tvg:'c'+i,logo:i===16?'https://example.test/bad.png':i===17?'':'https://example.test/good.png',url:'https://example.test/live/u/p/'+i+'.ts'})),{name:'Other group',type:'live',group:'Other',url:'https://example.test/live/u/p/999.ts'}]}];rebuild();guide.sample={c15:[{start:Date.now()-60000,end:Date.now()+600000,title:'Test programme'}]};show('live');select(channels[15]);full();hideHud182();db.history=[key(channels[15]),key(channels[4])];db.favorites=[key(channels[15])]}""")
    p.keyboard.press('ArrowLeft');p.wait_for_function("document.activeElement.dataset.quickIndex==='15'")
    drawer=p.locator('#playerDialog60');assert drawer.is_visible();assert drawer.bounding_box()['x']<25 and drawer.bounding_box()['width']==720,drawer.bounding_box()
    assert p.locator('.quickRows190 button').count()==10
    row=p.locator('[data-quick-index="15"]');assert '115' in row.inner_text() and 'Test programme' in row.inner_text() and '★' in row.inner_text();assert row.locator('progress').count()==1
    p.wait_for_function("!!document.querySelector('[data-quick-index=\"15\"] img.loaded196')")
    p.wait_for_function("!document.querySelector('[data-quick-index=\"16\"] img')")
    assert p.locator('[data-quick-index="17"] .quickLogo196 svg').count()==1
    assert 'Other group' not in drawer.inner_text()
    p.evaluate("window.firstLogo196=document.querySelector('[data-quick-index=\"15\"] img')")
    p.evaluate("$('playerDialog60')._quickMove190(20);$('playerDialog60')._quickMove190(-20)")
    assert p.evaluate("firstLogo196===document.querySelector('[data-quick-index=\"15\"] img')")
    p.keyboard.press('ArrowDown');assert p.evaluate('document.activeElement.dataset.quickIndex')=='16'
    p.keyboard.press('Enter');assert p.evaluate('current.name')=='Live 16';assert drawer.count()==0;assert p.locator('#hud60').is_hidden()
    p.keyboard.press('ArrowLeft');p.wait_for_function("document.activeElement.dataset.quickIndex==='16'");p.keyboard.press('ArrowRight');assert drawer.count()==0 and p.locator('#hud60').is_hidden()
    p.keyboard.press('ArrowRight');p.wait_for_function("!!document.querySelector('.quickRight196')");assert drawer.bounding_box()['x']>1000;assert p.evaluate('document.activeElement.dataset.quickIndex')=='1';p.keyboard.press('Escape');assert drawer.count()==0 and p.evaluate('fullscreen182()')
    p.keyboard.press('ArrowLeft');p.wait_for_function("!!document.querySelector('.quickLeft196')");p.evaluate('window.dispatchEvent(new KeyboardEvent("keydown",{key:"ChannelDown",keyCode:428,bubbles:true,cancelable:true}))');assert p.evaluate('document.activeElement.dataset.quickIndex')=='26';p.keyboard.press('Escape');assert drawer.count()==0
    assert not err,err
    print('Drawer: left/right placement, current focus, category scope, channel numbers, EPG, logo and fallback, image reuse, selection, CH paging and Back passed');b.close()
