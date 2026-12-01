"""Chromium smoke test using injected source (no server / URL navigation required).
Opaque about:blank origin cannot persist IndexedDB; persistence tested separately.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
    p=b.new_page(viewport={'width':1920,'height':1080}); errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
    p.set_content((root/'index.html').read_text().split('<script src="storage90.js">')[0]+'</body></html>')
    for f in ['style.css','stage80.css']:p.add_style_tag(content=(root/f).read_text())
    for f in ['storage90.js','core.js','app.js','extra.js','stage.js','playlist.js','sportmedia.js','player-core.js','player.js','profiles70.js','glyphs80.js','stage80.js','perf-core90.js','performance90.js']:p.add_script_tag(content=(root/f).read_text())
    p.evaluate('''() => { db.sources=[{id:'sample',name:'Test',kind:'file',items:Array.from({length:100000},(_,i)=>({name:'Test Sender '+i,type:'live',group:'News',url:'https://example.invalid/'+i+'.m3u8'}))}];rebuild();show('live'); }''')
    assert p.evaluate('filtered.length')==100000
    count=p.locator('#items .item').count();assert 0<count<60,count
    p.locator('#items .item').first.focus();p.keyboard.press('End');assert p.evaluate('document.activeElement.dataset.index')=='99999'
    p.keyboard.press('ArrowUp');assert p.evaluate('document.activeElement.dataset.index')=='99998'
    p.keyboard.press('Home');assert p.evaluate('document.activeElement.dataset.index')=='0'
    p.keyboard.down('Enter');p.wait_for_timeout(750);p.keyboard.up('Enter');assert p.locator('#modal80').is_visible();p.keyboard.press('Escape')
    p.locator('#search').fill('Test Sender 99999');assert p.evaluate('filtered.length')==1
    p.locator('#search').fill('');assert p.evaluate('filtered.length')==100000
    assert p.locator('#items .item').count()<60
    print('100,000 synthetic entries; initial DOM rows:',count,'; navigation, search, context menu passed; errors:',errors)
    assert not errors,errors
    b.close()
