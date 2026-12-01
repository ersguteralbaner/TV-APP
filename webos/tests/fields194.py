from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage']); p=b.new_page(viewport={'width':1920,'height':1080}); errors=[]; p.on('pageerror',lambda e:errors.append(str(e)))
    p.route('https://**/*',lambda r:r.abort())
    p.set_content((root/'index.html').read_text().split('<script src="storage90.js">')[0]+'</body></html>')
    for f in ['style.css','stage80.css','stability180.css','poster183.css','vod184.css','leagues186.css','navigation190.css','fields194.css']:p.add_style_tag(content=(root/f).read_text())
    for f in ['storage90.js','core.js','app.js','extra.js','stage.js','playlist.js','sports-core170.js','sportmedia.js','player-core.js','player.js','profiles70.js','glyphs80.js','stage80.js','perf-core90.js','performance90.js','buffer-core110.js','tune181.js','buffer110.js','streaming120.js','advanced160.js','stability-core180.js','stability180.js','fields194.js','back181.js','vod184.js','leagues186.js','pair186.js','navigation190.js']:p.add_script_tag(content=(root/f).read_text())
    p.evaluate('''() => {db.sources=[{id:'sample',name:'Test',kind:'m3u',items:Array.from({length:25},(_,i)=>({name:'Film '+i,type:'movies',group:i<15?'A':'B',url:'https://example.invalid/'+i+'.mp4'}))},{id:'sample2',name:'Other',kind:'m3u',items:[{name:'Another Film',type:'movies',group:'A',url:'https://example.invalid/another.mp4'}]}];rebuild();show('search');$('search').focus()}''')
    def key(k):p.keyboard.press(k)
    def active():return p.evaluate('document.activeElement.id')
    assert p.evaluate("$('search').readOnly && $('search').getAttribute('inputmode')==='none' && editField194===null")
    key('ArrowRight');assert active()=='groups',active()
    key('ArrowRight');assert active()=='providers',active()
    key('ArrowLeft');assert active()=='groups',active()
    key('ArrowLeft');assert active()=='search',active()
    assert p.evaluate("$('search').readOnly && editField194===null")
    key('Enter');assert p.evaluate("!$('search').readOnly && editField194===$('search') && $('search').getAttribute('inputmode')!=='none'")
    p.keyboard.type('Film');key('ArrowLeft');assert p.evaluate("$('search').selectionStart===3 && editField194===$('search')")
    key('Enter');assert p.evaluate("$('search').readOnly && editField194===null && $('search').value==='Film'")
    key('ArrowRight');key('Enter');assert p.evaluate("!!selectPanel194 && selectOwner194===$('groups')")
    old=p.evaluate("$('groups').value");key('ArrowDown');assert p.evaluate("$('groups').value")==old
    key('Enter');assert p.evaluate("!selectPanel194 && $('groups').value==='A' && document.activeElement===$('groups')")
    key('Enter');key('Escape');assert active()=='groups' and p.evaluate("!selectPanel194 && $('groups').value==='A'")
    key('ArrowDown');assert p.evaluate("document.activeElement!==$('groups')")
    p.evaluate("$('search').focus()");key('ArrowDown');assert active()!='search'
    p.evaluate("$('search').focus()");key('Enter');key('ArrowDown');assert p.evaluate("$('search').readOnly && !editField194 && document.activeElement!==$('search')")
    p.evaluate("$('search').focus()");key('Enter');key('Escape');assert p.evaluate("$('search').readOnly && !editField194 && page==='search' && document.activeElement===$('search')")
    # Top row of a virtual grid must allow returning to toolbar.
    p.evaluate("show('movies');gridFocus190(0)");key('ArrowUp');assert p.evaluate('!list190.contains(document.activeElement)')
    # Dynamically inserted text field is guarded even before observer runs.
    p.evaluate("popup80('Test','Dialog',d=>{let q=node('input');q.id='remoteField194';let s=node('select');s.id='remoteSelect194';opt(s,'one','One');opt(s,'two','Two');d.append(q,s,button('Next',()=>{}));});$('remoteField194').focus()")
    assert p.evaluate("$('remoteField194').readOnly && !editField194")
    key('ArrowRight');assert p.evaluate('modal80.contains(document.activeElement) && document.activeElement.id!=="remoteField194"')
    p.evaluate("$('remoteSelect194').focus()");key('Enter');key('ArrowDown');key('Enter');assert p.evaluate("$('remoteSelect194').value==='two' && !modal80.hidden && !selectPanel194")
    p.evaluate("$('remoteField194').focus()");key('Enter');p.keyboard.type('hello');key('Escape');assert p.evaluate("$('remoteField194').value==='hello' && $('remoteField194').readOnly && !modal80.hidden")
    key('Escape');assert p.evaluate('modal80.hidden')
    # Playlist form: selecting Xtream must invoke the original change handler.
    p.evaluate("show('settings');openSettings([0]);$('kind').focus()")
    if p.evaluate("visible80($('kind'))"):
        key('Enter');key('ArrowDown');key('Enter');assert p.evaluate("$('kind').value==='xtream' && !$('credentials').hidden")
    assert not errors,errors
    print('Four-way navigation, explicit edit, select selection/cancel, virtual grid exit, modal scope: passed')
    b.close()
