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
      db.sources=[{id:'sample',name:'Test',items:Array.from({length:35},(_,i)=>({name:'Sport '+i,type:'live',group:'Sport',url:'https://example.test/live/'+i+'.ts'}))}];rebuild();
      window.mockGame212={id:'match1',_league:'soccer/esp.1',name:'Espanyol vs Getafe',date:new Date().toISOString(),competitions:[{competitors:[{team:{name:'Espanyol'}},{team:{name:'Getafe'}}]}]};
      json50=async()=>({});window.destroyed212=0;video.pause=()=>{};video.load=()=>{};
      startBuffer110=c=>{bufferSession110={c};bufferEngine110={destroy(){destroyed212++}};video.setAttribute('src','data:video/mp4,')};
      ranked50=()=>channels.map(c=>({c,why:'EPG bestätigt'}));show('sports');matchPage(mockGame212);
    }""")
    p.locator('.watch50').nth(3).click();p.wait_for_function('fullscreen182() && !!sportPlayback212')
    p.evaluate("window.dispatchEvent(new KeyboardEvent('keydown',{key:'GoBack',keyCode:461,bubbles:true,cancelable:true}))")
    assert p.evaluate("page==='sports'&&!overlay50.hidden&&document.activeElement.querySelector('strong').textContent==='Sport 3'&&destroyed212===1")
    p.evaluate('destroyed212=0')
    p.locator('#detail50 input').evaluate("el=>{el.value='Sport';el.dispatchEvent(new Event('input'))}")
    p.locator('.watch50').nth(15).focus();p.evaluate("window.savedRow212=document.activeElement;window.savedScroll212=overlay50.scrollTop;window.savedDetail212=overlay50.firstChild")
    def back():p.evaluate("window.dispatchEvent(new KeyboardEvent('keydown',{key:'GoBack',keyCode:461,bubbles:true,cancelable:true}))")
    p.locator('.watch50').nth(15).click();p.wait_for_function('fullscreen182() && !!sportPlayback212')
    assert p.evaluate("page==='sports'&&overlay50.hidden&&!$('browse').hidden&&$('screen').getBoundingClientRect().width>1800&&current.name==='Sport 15'")
    back();assert p.evaluate("page==='sports'&&!fullscreen182()&&!overlay50.hidden&&$('browse').hidden&&!$('extras').hidden&&overlay50.firstChild===savedDetail212&&document.activeElement===savedRow212&&overlay50.querySelector('input').value==='Sport'&&Math.abs(overlay50.scrollTop-savedScroll212)<3&&!current&&!playing60&&!bufferEngine110&&!video.hasAttribute('src')&&destroyed212===1")
    p.locator('.watch50').nth(16).click();p.wait_for_function('fullscreen182() && !!sportPlayback212');back();assert p.evaluate("document.activeElement.querySelector('strong').textContent==='Sport 16'&&destroyed212===2")
    back();assert p.evaluate("page==='sports'&&overlay50.hidden")
    p.evaluate("show('live');select(channels[0]);full()")
    p.wait_for_function('fullscreen182()');back();assert p.evaluate("page==='live'&&!fullscreen182()&&!!playing60&&!!bufferEngine110&&destroyed212===2")
    assert not err,err
    print('Sport: same game, same row, manual search, scroll, repeated trials, stream teardown, normal live preview passed');b.close()
