from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage']);p=b.new_page(viewport={'width':1920,'height':1080});err=[];p.on('pageerror',lambda e:err.append(str(e)))
    p.route('https://**/*',lambda r:r.abort())
    p.set_content((root/'index.html').read_text().split('<script src="native199.js">')[0]+'</body></html>')
    for f in ['style.css','stage80.css','stability180.css','poster183.css','vod184.css','leagues186.css','navigation190.css','fields194.css']:p.add_style_tag(content=(root/f).read_text())
    for f in ['storage90.js','core.js','app.js','extra.js','stage.js','playlist.js','sports-core170.js','sportmedia.js','player-core.js','player.js','profiles70.js','glyphs80.js','stage80.js','perf-core90.js','performance90.js','buffer-core110.js','tune181.js','buffer110.js','streaming120.js','advanced160.js','stability-core180.js','stability180.js','fields194.js','back181.js','vod184.js','leagues186.js','pair186.js','navigation190.js']:p.add_script_tag(content=(root/f).read_text())
    p.evaluate("""() => {db.sources=[{id:'p',name:'P',kind:'m3u',items:[{name:'Z',group:'Zulu',type:'live',url:'https://test.invalid/z',channelNumber:99},{name:'A',group:'Alpha',type:'live',url:'https://test.invalid/a',channelNumber:1},{name:'Movie',group:'Other',type:'movies',url:'https://test.invalid/m.mp4'}]}];rebuild();db.favorites=[key(channels[0]),key(channels[2])];show('live')}""")
    assert p.evaluate("Array.from($('groups').options).map(o=>o.textContent)")==['Kategorien','★ Favoriten','Zulu','Alpha']
    assert p.evaluate('liveList190().map(c=>c.name)')==['Z','A']
    p.evaluate("$('groups').value='__illyrian_live_favorites__';render()")
    assert p.evaluate('filtered.map(c=>c.name)')==['Z']
    p.evaluate("show('movies')")
    assert p.evaluate("!Array.from($('groups').options).some(o=>o.value==='__illyrian_live_favorites__')")
    assert not err,err
    print('Provider order and live favorites passed');b.close()
