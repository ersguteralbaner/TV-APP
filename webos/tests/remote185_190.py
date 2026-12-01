from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage']); p=b.new_page(viewport={'width':1920,'height':1080}); errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
    p.route('https://example.test/**',lambda r:r.fulfill(status=200,content_type='image/svg+xml',body='<svg xmlns="http://www.w3.org/2000/svg" width="200" height="300"><rect width="200" height="300" fill="blue"/></svg>'))
    p.set_content((root/'index.html').read_text().split('<script src="storage90.js">')[0]+'</body></html>')
    for f in ['style.css','stage80.css','stability180.css','poster183.css','vod184.css','leagues186.css','navigation190.css']:p.add_style_tag(content=(root/f).read_text())
    p.add_style_tag(content='* {aspect-ratio:auto !important}')
    for f in ['storage90.js','core.js','app.js','extra.js','stage.js','playlist.js','sports-core170.js','sportmedia.js','player-core.js','player.js','profiles70.js','glyphs80.js','stage80.js','perf-core90.js','performance90.js','buffer-core110.js','tune181.js','buffer110.js','streaming120.js','advanced160.js','stability-core180.js','stability180.js','back181.js','vod184.js','leagues186.js','pair186.js','navigation190.js']:p.add_script_tag(content=(root/f).read_text())
    p.evaluate('''() => {db.sources=[{id:'sample',name:'Test',kind:'xtream',url:'https://example.invalid',user:'u',pass:'p',items:[...Array.from({length:25},(_,i)=>({name:'Film '+i,type:'movies',group:'Test',url:'https://example.invalid/movie/u/p/'+i+'.mp4',logo:i%3===0?'':'https://example.test/cover.svg',rating:i/3})),{name:'Series A',type:'series',group:'Test',seriesId:123,url:'https://example.invalid/series/u/p/123.mp4',logo:'https://example.test/cover.svg'}]}];rebuild();show('movies');window.mockEpisode184={info:{plot:'Series plot'},episodes:{0:[{id:9,title:'Special',episode_num:1}],2:[{id:7,title:'Series A - S02E03 - Hello',episode_num:3},{id:8,title:'Series A - S02E01 - First',episode_num:1}],1:[{id:6,title:'Series A - S01E01 - Pilot',episode_num:1}]}};request=async()=>({json:async()=>mockEpisode184});}''')
    # Real remote Back events with a mocked media engine and deterministic media state.
    p.evaluate("""() => {
      window.destroyed185=0;window.paused185=0;window.loaded185=0;
      Object.defineProperty(video,'duration',{configurable:true,get:()=>120});
      Object.defineProperty(video,'currentTime',{configurable:true,get:()=>34,set:()=>{}});
      video.pause=()=>{paused185++};video.load=()=>{loaded185++};
      startBuffer110=c=>{bufferSession110={c};bufferEngine110={destroy(){destroyed185++}};video.setAttribute('src','data:video/mp4,');};
      pref184().resume='auto';
    }""")
    def back():
        p.evaluate("window.dispatchEvent(new KeyboardEvent('keydown',{key:'GoBack',keyCode:461,bubbles:true,cancelable:true}))")
    p.locator('#items .vodCard184').first.click();p.wait_for_function('fullscreen182() && !!playing60')
    p.evaluate('window.movieKey185=key(playing60)');back()
    assert p.evaluate("!fullscreen182() && !playing60 && !current && !bufferEngine110 && !bufferSession110 && !video.hasAttribute('src') && destroyed185===1 && paused185>0 && loaded185>0 && db.positions60[movieKey185].time===34")
    assert p.evaluate("document.activeElement.classList.contains('vodCard184')")
    # Reopen the same movie: a new engine must start, not a stale fullscreen toggle.
    p.locator('#items .vodCard184').first.click();p.wait_for_function('fullscreen182() && !!playing60');back();assert p.evaluate('destroyed185===2')
    p.evaluate("show('series')");p.locator('#items .vodCard184').first.click();p.wait_for_function('episodeView100 && !ep184.loading')
    p.locator('#items .episodeCard184').first.click();p.wait_for_function('fullscreen182() && !!playing60');back()
    assert p.evaluate("episodeView100 && !fullscreen182() && !playing60 && !current && destroyed185===3 && document.activeElement.classList.contains('episodeCard184')")
    back();assert p.locator('#items .vodCard184').count()==1
    # Live preview must survive leaving fullscreen.
    p.evaluate("show('live');select({source:'sample',name:'Live',type:'live',group:'Test',url:'https://example.invalid/live/u/p/42.ts'});full()")
    assert p.evaluate('fullscreen182()');back();assert p.evaluate("!fullscreen182() && playing60.type==='live' && !!bufferEngine110 && !!video.getAttribute('src') && destroyed185===3")
    # Search fields: vertical keys navigate, horizontal keys still edit.
    p.evaluate("show('movies');$('search').focus();$('search').value='Film';$('search').setSelectionRange(4,4)")
    p.keyboard.press('ArrowLeft');assert p.evaluate("document.activeElement===$('search') && $('search').selectionStart===3")
    for key in ['ArrowDown','ArrowUp']:
        p.evaluate("$('search').focus()")
        p.keyboard.press(key);assert p.evaluate("document.activeElement!==$('search') && $('search').value==='Film'")
    # Dialog stays in its own focus scope, even when there is no control above.
    p.evaluate("popup80('Test','Dialog',d=>{let q=node('input');q.id='remoteField185';d.append(q,button('Next',()=>{}));});$('remoteField185').focus()")
    for key in ['ArrowDown','ArrowUp']:
        p.evaluate("$('remoteField185').focus()")
        p.keyboard.press(key);assert p.evaluate("document.activeElement!==$('remoteField185') && modal80.contains(document.activeElement)")
    p.evaluate('close80();show("settings");openSettings([0])')
    # Fullscreen player dialog uses the same text navigation.
    p.evaluate("show('live');full();panel60('Test',d=>{let q=node('input');q.id='playerField185';d.append(q,button('Next',()=>{}));});$('playerField185').focus()")
    p.keyboard.press('ArrowDown');assert p.evaluate("document.activeElement!==$('playerField185') && $('playerDialog60').contains(document.activeElement)")
    assert not errors,errors
    print('VOD Back teardown, progress, replay, episode return, live preview, text navigation and dialog scope: passed')
    b.close()
