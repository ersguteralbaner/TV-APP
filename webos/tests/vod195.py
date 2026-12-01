from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage']);p=b.new_page(viewport={'width':1920,'height':1080});err=[];p.on('pageerror',lambda e:err.append(str(e)))
    p.route('https://image.tmdb.org/**',lambda r:r.fulfill(status=200,content_type='image/svg+xml',body='<svg xmlns="http://www.w3.org/2000/svg" width="1400" height="720"><rect width="1400" height="720" fill="#ac6060"/></svg>'))
    p.route('https://www.youtube.com/**',lambda r:r.fulfill(status=200,content_type='text/html',body='<html><body>Mock trailer</body></html>'))
    p.route('https://example.test/**',lambda r:r.abort())
    p.set_content((root/'index.html').read_text().split('<script src="storage90.js">')[0]+'</body></html>')
    for f in ['style.css','stage80.css','stability180.css','poster183.css','vod184.css','leagues186.css','navigation190.css','fields194.css']:p.add_style_tag(content=(root/f).read_text())
    for f in ['storage90.js','core.js','app.js','extra.js','stage.js','playlist.js','sports-core170.js','sportmedia.js','player-core.js','player.js','profiles70.js','glyphs80.js','stage80.js','perf-core90.js','performance90.js','buffer-core110.js','tune181.js','buffer110.js','streaming120.js','advanced160.js','stability-core180.js','stability180.js','fields194.js','back181.js','vod184.js','leagues186.js','pair186.js','navigation190.js']:p.add_script_tag(content=(root/f).read_text())
    p.evaluate('''() => {window.meta195Calls=[];json50=async url=>{let u=new URL(url);if(!u.host.includes('themoviedb'))return {events:[]};meta195Calls.push(u.pathname);if(u.pathname.includes('/search/')){let q=u.searchParams.get('query');return {results:[{id:q==='Jigsaw'?1:q==='Dark'?2:3,title:q,name:q,original_title:q,release_date:'2017-01-01'}]}}let id=Number(u.pathname.split('/').pop());return {id,backdrop_path:'/back'+id+'.jpg',overview:'Inhaltsbeschreibung '+id,genres:[{name:'Thriller'}],images:{logos:[{file_path:'/en.png',iso_639_1:'en',width:1000},{file_path:'/de.png',iso_639_1:'de',width:500}]},credits:{cast:Array.from({length:8},(_,i)=>({name:'Actor '+id+' '+i,profile_path:'/p'+i+'.jpg'}))},videos:{results:[{site:'YouTube',type:'Trailer',official:false,iso_639_1:'de',key:'bbbbbbbbbbb'},{site:'YouTube',type:'Trailer',official:true,iso_639_1:'en',key:'aaaaaaaaaaa'},{site:'YouTube',type:'Trailer',official:true,iso_639_1:'de',key:'ccccccccccc'}]}}};db.sources=[{id:'sample',name:'Test',kind:'xtream',url:'https://example.test',user:'u',pass:'p',items:[{name:'[MULTI] Jigsaw (2017)',type:'movies',group:'A',url:'https://example.test/movie/u/p/1.mp4',logo:'https://image.tmdb.org/t/p/w500/poster1.jpg'},{name:'[MULTI] Another',type:'movies',group:'A',url:'https://example.test/movie/u/p/3.mp4',logo:'https://image.tmdb.org/t/p/w500/poster3.jpg'},{name:'|DE| Dark',type:'series',group:'A',seriesId:2,url:'https://example.test/series/u/p/2.mp4',logo:'https://image.tmdb.org/t/p/w500/poster2.jpg'}]}];rebuild();show('movies');gridFocus190(0)}''')
    assert p.evaluate("normalizeTitle195('[MULTI] Jigsaw (2017)').query")=='Jigsaw'
    assert p.evaluate("normalizeTitle195('EN| 4K| Breaking Bad S05 FR').query")=='Breaking Bad'
    assert p.evaluate("mediaScore195('Jigsaw',2017,{title:'Jigsaw',release_date:'1999-01-01'})")<.7
    p.wait_for_function("backdropShown195.endsWith('/back1.jpg') && document.querySelectorAll('#hero .heroCast195>div').length===6")
    p.wait_for_function("!!document.querySelector('#hero .heroTitleArt195')")
    assert p.locator('#hero .heroTitleArt195').get_attribute('src').endswith('/de.png')
    assert p.locator('#vodBackdrop195').evaluate('(x)=>[x.clientWidth,x.clientHeight]')==[1400,720]
    assert p.locator('#hero .heroCast195>div').first.inner_text().endswith('Actor 1 0')
    p.wait_for_timeout(500)
    p.evaluate('context80(document.activeElement._channel80)');p.get_by_role('button',name='Trailer abspielen').wait_for();p.get_by_role('button',name='Trailer abspielen').click();assert p.evaluate('trailer195.keys.join(",")')=='ccccccccccc,aaaaaaaaaaa,bbbbbbbbbbb'
    assert p.locator('#trailer195 iframe').get_attribute('src').startswith('https://www.youtube.com/embed/ccccccccccc?');p.keyboard.press('Escape');assert p.evaluate('!trailer195 && document.activeElement.classList.contains("vodCard184")')
    p.evaluate('gridFocus190(1)');p.wait_for_function("backdropShown195.endsWith('/back3.jpg') && document.querySelector('#hero .heroCast195').textContent.includes('Actor 3')")
    p.evaluate("show('series');gridFocus190(0)");p.wait_for_function("backdropShown195.endsWith('/back2.jpg') && document.querySelector('#hero .heroCast195').textContent.includes('Actor 2')")
    p.evaluate("show('live')");assert p.locator('#vodBackdrop195').evaluate('(x)=>getComputedStyle(x).display')=='none'
    assert p.evaluate("""async()=>{let oldJ=json50,oldR=request;try{json50=async()=>{throw Error('CORS')};request=async()=>({ok:true,json:async()=>({fallback:true})});return (await tmdbJson195('https://example.test/tmdb-test',new Map())).fallback===true}finally{json50=oldJ;request=oldR}}""")
    assert not err,err
    print('Normalized titles, TMDB backdrop 1400x720, 6 cast, logo language, trailer menu / Back and film/series switching passed');b.close()
