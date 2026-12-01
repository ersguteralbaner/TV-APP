from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage']);p=b.new_page(viewport={'width':1920,'height':1080});err=[];p.on('pageerror',lambda e:err.append(str(e)))
    p.route('https://example.test/**',lambda r:r.fulfill(status=200,content_type='image/svg+xml',body='<svg xmlns="http://www.w3.org/2000/svg" width="200" height="300"><rect width="200" height="300" fill="blue"/></svg>'))
    p.set_content((root/'index.html').read_text().split('<script src="storage90.js">')[0]+'</body></html>')
    for f in ['style.css','stage80.css','stability180.css','poster183.css']:p.add_style_tag(content=(root/f).read_text())
    p.add_style_tag(content='* {aspect-ratio:auto !important}')
    for f in ['storage90.js','core.js','app.js','extra.js','stage.js','playlist.js','sports-core170.js','sportmedia.js','player-core.js','player.js','profiles70.js','glyphs80.js','stage80.js','perf-core90.js','performance90.js','buffer-core110.js','tune181.js','buffer110.js','streaming120.js','advanced160.js','stability-core180.js','stability180.js','back181.js']:p.add_script_tag(content=(root/f).read_text())
    p.evaluate("""db.sources=[{id:'sample',name:'Test',kind:'file',items:['movies','series'].flatMap(type=>Array.from({length:175},(_,i)=>({name:type+' '+i,type,group:'Test',url:'https://example.invalid/'+type+i+'.mp4',logo:i%3===0?'':'https://example.test/cover'+i+'.svg'})))}];rebuild();""")
    def dimensions(ratio):
        frames=p.locator('#items .posterArt183').evaluate_all('(xs)=>xs.map(x=>({w:x.clientWidth,h:x.clientHeight,y:x.getBoundingClientRect().y}))')
        assert len(frames)>=12
        assert all(f['w']>0 and abs(f['h']/f['w']-ratio)<.03 for f in frames),frames[:5]
        return frames
    for page in ['movies','series']:
        p.evaluate(f"show('{page}')")
        for cols in [4,9,12]:
            p.evaluate(f"put80('columns',{cols})")
            frames=dimensions(1.5)
            assert frames[cols]['y']-frames[0]['y']>=frames[0]['h']
            assert p.evaluate("$('items').scrollHeight>$('items').clientHeight")
        p.locator('#items .poster').nth(100).focus();assert p.locator('#items .poster').nth(100).evaluate('(x)=>x===document.activeElement')
        assert p.evaluate("$('items').scrollTop>0")
    p.evaluate("show('home')");dimensions(0.5625)
    p.evaluate("show('series');episodeView100=true;$('items').classList.remove('posterGrid183');$('items').replaceChildren(button('Episode 1',()=>{}));")
    assert p.evaluate("getComputedStyle($('items')).display==='block'")
    print('Poster layout: movies and series 4/9/12 columns, 150 entries, missing images, no aspect-ratio, scrolling, focus, home, episodes; errors:',err);assert not err,err
    b.close()
