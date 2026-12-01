from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage']); p=b.new_page(viewport={'width':1920,'height':1080}); errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
    p.route('https://example.test/**',lambda r:r.fulfill(status=200,content_type='image/svg+xml',body='<svg xmlns="http://www.w3.org/2000/svg" width="200" height="300"><rect width="200" height="300" fill="blue"/></svg>'))
    p.set_content((root/'index.html').read_text().split('<script src="storage90.js">')[0]+'</body></html>')
    for f in ['style.css','stage80.css','stability180.css','poster183.css','vod184.css']:p.add_style_tag(content=(root/f).read_text())
    p.add_style_tag(content='* {aspect-ratio:auto !important}')
    for f in ['storage90.js','core.js','app.js','extra.js','stage.js','playlist.js','sports-core170.js','sportmedia.js','player-core.js','player.js','profiles70.js','glyphs80.js','stage80.js','perf-core90.js','performance90.js','buffer-core110.js','tune181.js','buffer110.js','streaming120.js','advanced160.js','stability-core180.js','stability180.js','back181.js','vod184.js']:p.add_script_tag(content=(root/f).read_text())
    p.evaluate('''() => {db.sources=[{id:'sample',name:'Test',kind:'xtream',url:'https://example.invalid',user:'u',pass:'p',items:[...Array.from({length:25},(_,i)=>({name:'Film '+i,type:'movies',group:'Test',url:'https://example.invalid/movie/u/p/'+i+'.mp4',logo:i%3===0?'':'https://example.test/cover.svg',rating:i/3})),{name:'Series A',type:'series',group:'Test',seriesId:123,url:'https://example.invalid/series/u/p/123.mp4',logo:'https://example.test/cover.svg'}]}];rebuild();show('movies');window.mockEpisode184={info:{plot:'Series plot'},episodes:{0:[{id:9,title:'Special',episode_num:1}],2:[{id:7,title:'Series A - S02E03 - Hello',episode_num:3},{id:8,title:'Series A - S02E01 - First',episode_num:1}],1:[{id:6,title:'Series A - S01E01 - Pilot',episode_num:1}]}};request=async()=>({json:async()=>mockEpisode184});}''')
    assert p.locator('#items .vodCard184').count()==25
    frames=p.locator('#items .posterArt183').evaluate_all('(xs)=>xs.map(x=>({w:x.clientWidth,h:x.clientHeight}))')
    assert all(x['w']==196 and x['h']==294 for x in frames),frames[:5]
    assert p.evaluate("title184('Lost Souls','Lost')==='Lost Souls' && title184('Series A - S02E03 - Hello','Series A')==='Hello'")
    p.evaluate("mediaPage50(channels[1])"); assert p.evaluate("!overlay50.hidden && overlay50.classList.contains('vodDetails184')"); assert p.locator('#detail50 button:visible').count()==0; p.evaluate('back181()'); assert p.evaluate('overlay50.hidden')
    # Use a player stub; check normal OK enters fullscreen instead of opening details.
    p.evaluate('startBuffer110=()=>{}');p.locator('#items .vodCard184').first.click();assert p.evaluate('fullscreen182() && overlay50.hidden');p.evaluate('back181()');assert not p.evaluate('fullscreen182()')
    p.evaluate("show('series')");p.locator('#items .vodCard184').first.click();p.wait_for_function("episodeView100 && !ep184.loading")
    assert p.locator('#episodeTabs184 button').first.inner_text().startswith('Staffel 1')
    assert p.locator('#items .episodeCard184').count()==1
    assert p.locator('#items').inner_text().find('Pilot')>=0
    assert p.evaluate('pref184().episodeMode')=='list'
    p.locator('#episodeTabs184 button').filter(has_text='Staffel 2').click();assert p.locator('#items .episodeCard184').count()==2
    assert p.locator('#items .episodeCard184').first.inner_text().find('First')>=0
    p.locator('#episodeTabs184 button').filter(has_text='Raster').click();frames=p.locator('#items .episodeArt184').evaluate_all('(xs)=>xs.map(x=>({w:x.clientWidth,h:x.clientHeight}))');assert all(x['w']==336 and x['h']==189 for x in frames),frames
    p.locator('#items .episodeCard184').first.click();assert p.evaluate('fullscreen182() && current.url.endsWith("/8.mp4")');p.evaluate('back181()');assert p.evaluate('episodeView100 && !fullscreen182()');p.evaluate('back181()');assert p.locator('#items .vodCard184').count()==1
    # delayed response must not overwrite live view
    p.evaluate("request=()=>new Promise(ok=>window.release184=()=>ok({json:async()=>mockEpisode184}));window.pending184=select(channels.find(c=>c.type==='series'));show('live');release184()")
    p.evaluate('pending184');assert p.evaluate("page==='live' && !episodeView100")
    assert not errors,errors
    print('Original-style 196×294 posters, movie OK/fullscreen, season tabs, 336×189 stills, episode sorting, back focus, delayed response: passed; JS errors:',errors)
    b.close()
