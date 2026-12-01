from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage']);p=b.new_page(viewport={'width':1920,'height':1080});err=[];p.on('pageerror',lambda e:err.append(str(e)))
    p.set_content((root/'index.html').read_text().split('<script src="storage90.js">')[0]+'</body></html>')
    for f in ['style.css','stage80.css','stability180.css']:p.add_style_tag(content=(root/f).read_text())
    for f in ['storage90.js','core.js','app.js','extra.js','stage.js','playlist.js','sports-core170.js','sportmedia.js','player-core.js','player.js','profiles70.js','glyphs80.js','stage80.js','perf-core90.js','performance90.js','buffer-core110.js','tune181.js','buffer110.js','streaming120.js','advanced160.js','stability-core180.js','stability180.js','back181.js']:p.add_script_tag(content=(root/f).read_text())
    def back():
        assert p.evaluate("!window.dispatchEvent(new KeyboardEvent('keydown',{key:'GoBack',keyCode:461,bubbles:true,cancelable:true}))")
    p.evaluate("show('home');show('settings');openSettings([0])")
    back();assert p.evaluate('!settingsMenu.hidden && settingsContent.hidden && page===\'settings\'')
    back();assert p.evaluate("page==='home'")
    p.evaluate("show('live');categories80()")
    back();assert p.evaluate("modal80.hidden && page==='live'")
    back();assert p.evaluate("page==='home'")
    back();assert p.evaluate("page==='home'")
    p.evaluate("""() => { db.sources=[{id:'sample',name:'Test',kind:'xtream',items:[{name:'Test',type:'live',group:'Test',url:'http://example.test/live/u/p/42.m3u8'}]}];rebuild();show('live');window.mpegts={getFeatureList:()=>({mseLivePlayback:true}),Events:{ERROR:'error'},createPlayer:(o,c)=>{window.testMedia=o;return {attachMediaElement(){},on(){},load(){},destroy(){}}}};video.play=()=>Promise.resolve();select(channels[0]); }""")
    p.wait_for_function("window.testMedia && testMedia.url.endsWith('/42.ts')")
    assert p.evaluate("bufferSession110.engine==='MPEGTS.js'")
    p.evaluate('full()');back();assert p.evaluate("!document.body.classList.contains('fullscreen') && page==='live'")
    print('Back (461): settings, categories, home, fullscreen; TS engine selection with mock passed; errors:',err);assert not err,err
    b.close()
