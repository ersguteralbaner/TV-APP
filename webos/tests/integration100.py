"""Synthetic Chromium UI integration; no real streams, network or browser persistence."""
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
    p=b.new_page(viewport={'width':1920,'height':1080}); errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
    p.set_content((root/'index.html').read_text().split('<script src="storage90.js">')[0]+'</body></html>')
    for f in ['style.css','stage80.css']:p.add_style_tag(content=(root/f).read_text())
    for f in ['storage90.js','core.js','app.js','extra.js','stage.js','playlist.js','sportmedia.js','player-core.js','player.js','profiles70.js','glyphs80.js','stage80.js','perf-core90.js','performance90.js']:p.add_script_tag(content=(root/f).read_text())
    p.evaluate('''() => { db.sources=[{id:'sample',name:'Test',kind:'xtream',url:'https://example.invalid',user:'u',pass:'p',items:[{name:'Series A',type:'series',group:'Series',seriesId:123,url:'https://example.invalid/series/u/p/123.mp4'},{name:'Das Erste HD',type:'live',group:'News',tvg:'missing',url:'https://example.invalid/1.m3u8'},{name:'Film',type:'movies',group:'Movies',url:'https://example.invalid/movie/u/p/2.mp4'}]}];rebuild();show('series');window.oldRequest100=request;window.mockEpisode100={episodes:{1:[{id:7,title:'Episode A'}]}};request=()=>new Promise(ok=>window.release100=()=>ok({json:async()=>mockEpisode100}));window.inflight100=select(channels[0]);}''')
    p.evaluate("show('live'); release100()")
    p.evaluate('inflight100')
    assert p.locator('#items').inner_text().find('Das Erste HD')>=0
    assert 'Episode A' not in p.locator('#items').inner_text()
    p.evaluate("show('series'); request=async()=>({json:async()=>mockEpisode100});")
    p.evaluate('select(channels[0])')
    assert 'Episode A' in p.locator('#items').inner_text()
    p.evaluate('render()')
    assert 'Episode A' in p.locator('#items').inner_text()
    p.locator('#items').get_by_role('button',name='‹ Zurück zu Serien').click()
    assert 'Series A' in p.locator('#items').inner_text()
    p.evaluate('''() => { let n=Date.now();guide.sample={one:[{title:'Spiel',start:n-60000,end:n+60000}]};guideNames100.set('sample',{owner:db,aliases:OwnCore.guideAliases([{id:'one',names:['Das Erste HD']}])}); }''')
    assert p.evaluate("now(channels.find(c=>c.type==='live')).title")=='Spiel'
    p.evaluate('''() => { let s=db.sources[0];window.oldItems100=s.items;request=async u=>({json:async()=>{if(u.includes('get_vod'))throw Error('offline');if(u.includes('get_live_categories'))return [{category_id:1,category_name:'News'}];if(u.includes('get_live_streams'))return [{stream_id:1,name:'Sender',category_id:1}];return {user_info:{auth:1}}}}); }''')
    assert p.evaluate('refreshSource(db.sources[0],true)') is False
    assert p.evaluate('db.sources[0].items===oldItems100') is True
    p.evaluate('''() => { let next={id:'p-test',name:'P2',data:{sources:[],favorites:[],history:[],offset:0}};profileStore.list.push(next);window.next100=next; }''')
    p.evaluate('switchProfile(next100)')
    assert p.evaluate("activeProfile.id")=='p-test'
    assert p.evaluate('current===null && Object.keys(guide).length===0')
    assert not errors,errors
    print('Episode race, episode list stability, XMLTV aliases, partial Xtream refresh rollback, profile switch passed; JS errors:',errors)
    b.close()
