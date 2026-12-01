from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage']);p=b.new_page(viewport={'width':1920,'height':1080});err=[];p.on('pageerror',lambda e:err.append(str(e)))
    p.set_content((root/'index.html').read_text().split('<script src="storage90.js">')[0]+'</body></html>')
    for f in ['style.css','stage80.css','stability180.css']:p.add_style_tag(content=(root/f).read_text())
    for f in ['storage90.js','core.js','app.js','extra.js','stage.js','playlist.js','sports-core170.js','sportmedia.js','player-core.js','player.js','profiles70.js','glyphs80.js','stage80.js','perf-core90.js','performance90.js','buffer-core110.js','tune181.js','buffer110.js','streaming120.js','advanced160.js','stability-core180.js','stability180.js','back181.js']:p.add_script_tag(content=(root/f).read_text())
    p.evaluate("show('live');current={name:'Test',type:'live',source:'sample',url:'http://example.test/a.ts'};playing60=current;window.calls182=0;video.play=()=>{calls182++;return Promise.resolve()};video.pause=()=>{calls182++};full()")
    hud=p.locator('#hud60')
    assert hud.is_visible();p.wait_for_timeout(1900);p.keyboard.press('ArrowRight');p.wait_for_timeout(1800);assert hud.is_visible();p.wait_for_timeout(1400);assert not hud.is_visible()
    assert p.evaluate("document.body.classList.contains('fullscreen') && !video.controls && calls182===0")
    p.keyboard.press('Enter');assert hud.is_visible();assert p.evaluate('calls182===0')
    p.locator('#hud60').get_by_role('button',name='Audio',exact=True).click();p.wait_for_timeout(3200);assert p.locator('#playerDialog60').is_visible()
    p.keyboard.press('Escape');assert p.locator('#playerDialog60').count()==0;assert hud.is_visible();p.wait_for_timeout(3200);assert not hud.is_visible()
    p.mouse.move(400,200);assert hud.is_visible();p.wait_for_timeout(1800);p.mouse.move(401,201);p.wait_for_timeout(1800);assert hud.is_visible();p.wait_for_timeout(1400);assert not hud.is_visible()
    p.keyboard.press('ArrowUp');assert hud.is_visible();p.keyboard.press('Escape');assert not hud.is_visible();assert not p.evaluate("document.body.classList.contains('fullscreen')")
    print('HUD: 3s inactivity, arrow/OK wake, mouse activity, dialog protection, Back, no play/pause side effects; errors:',err);assert not err,err
    b.close()
