from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage']);p=b.new_page(viewport={'width':1920,'height':1080});err=[];p.on('pageerror',lambda e:err.append(str(e)));p.route('**/*',lambda r:r.fulfill(status=200,content_type='application/json',body='{"events":[],"results":[]}'))
    p.set_content((root/'index.html').read_text().split('<script src="storage90.js">')[0]+'</body></html>')
    for f in ['style.css','stage80.css','stability180.css','poster183.css','vod184.css','leagues186.css','navigation190.css','fields194.css']:p.add_style_tag(content=(root/f).read_text())
    for f in ['storage90.js','core.js','app.js','extra.js','stage.js','playlist.js','sports-core170.js','sportmedia.js','player-core.js','player.js','profiles70.js','glyphs80.js','stage80.js','perf-core90.js','performance90.js','buffer-core110.js','tune181.js','buffer110.js','streaming120.js','advanced160.js','stability-core180.js','stability180.js','fields194.js','back181.js','vod184.js','leagues186.js','pair186.js','navigation190.js']:p.add_script_tag(content=(root/f).read_text())
    p.evaluate("""() => {window.metaCalls190=[];mediaData50=async c=>{metaCalls190.push(c.name);return {overview:'Test',poster_path:'/poster.jpg'}};window.tunes190=[];startBuffer110=c=>tunes190.push(c.name);db.sources=[{id:'sample',name:'Test',kind:'xtream',url:'https://example.test',user:'u',pass:'p',items:[...Array.from({length:20000},(_,i)=>({name:'Film '+i,type:'movies',group:i<10000?'A':'B',url:'https://example.test/movie/u/p/'+i+'.mp4',logo:'https://example.test/img.jpg'})),...Array.from({length:20},(_,i)=>({name:'Live '+i,channelNumber:100+i,type:'live',group:'News',url:'https://example.test/live/u/p/'+i+'.ts'})),{name:'Series A',type:'series',group:'Test',seriesId:123,url:'https://example.test/series/u/p/123.mp4',logo:'https://example.test/img.jpg'}]}];rebuild();show('movies');}""")
    assert p.evaluate('filtered.length')==20000
    count=p.locator('#items .vodCard184').count();assert 0<count<100,count
    assert p.locator('#items').get_by_text('Weitere laden').count()==0
    assert p.locator('#items .posterArt183').first.evaluate('(x)=>[x.clientWidth,x.clientHeight]')==[196,294]
    p.evaluate('gridFocus190(9000)');assert p.evaluate('document.activeElement.dataset.lazyIndex')=='9000'
    p.keyboard.press('ArrowDown'); assert p.evaluate('Number(document.activeElement.dataset.lazyIndex)===9000+grid190.cols')
    p.evaluate('window.restoreId=mediaId190(document.activeElement);render()');assert p.evaluate('mediaId190(document.activeElement)===restoreId')
    p.evaluate('show("home");show("movies");focusContent80()');assert p.evaluate('mediaId190(document.activeElement)===restoreId')
    p.evaluate('metaCalls190.length=0;gridFocus190(3);gridFocus190(4);gridFocus190(5)');p.wait_for_timeout(800);assert p.evaluate('metaCalls190.includes("Film 5") && !metaCalls190.includes("Film 3") && !metaCalls190.includes("Film 4")')
    p.evaluate("$('groups').value='A';render();gridFocus190(123);$('groups').value='B';render();gridFocus190(456);$('groups').value='A';render();restoreContent190()");assert p.evaluate('document.activeElement.dataset.lazyIndex')=='123';p.evaluate("$('groups').value='';render()")
    p.locator('#search').focus();p.keyboard.press('Enter');p.locator('#search').fill('Film 19999');p.keyboard.press('Enter');p.wait_for_timeout(350);assert p.evaluate('filtered.length===1')
    p.evaluate('show("live");focus90(0)');p.wait_for_timeout(750);assert p.evaluate('current?.name==="Live 0"')
    p.evaluate('full();hideHud182();tunes190.length=0');p.keyboard.press('ArrowUp');p.keyboard.press('ArrowUp');p.keyboard.press('ArrowUp');p.wait_for_timeout(600);assert p.evaluate('tunes190.join(",")==="Live 1,Live 3"'),p.evaluate('tunes190')
    p.keyboard.press('ArrowLeft');p.wait_for_function("!!document.querySelector('[data-quick-index]')");assert p.locator('#playerDialog60 .quickRows190 button').count()==10;p.keyboard.press('ArrowDown');p.keyboard.press('Enter');assert p.evaluate('current.name==="Live 4"');p.evaluate('hideHud182()');p.keyboard.press('1');p.keyboard.press('0');p.keyboard.press('8');p.wait_for_timeout(1100);assert p.evaluate('current.name==="Live 8"');p.keyboard.press('Escape');assert p.evaluate('!fullscreen182() && current.type==="live"')
    p.evaluate('focus90(0);window.dispatchEvent(new KeyboardEvent("keydown",{key:"ChannelDown",keyCode:428,bubbles:true,cancelable:true}));window.dispatchEvent(new KeyboardEvent("keyup",{key:"ChannelDown",keyCode:428,bubbles:true,cancelable:true}))');assert p.evaluate('document.activeElement.dataset.index')=='10'
    p.evaluate("show('series');request=async()=>({json:async()=>({episodes:{1:Array.from({length:1000},(_,i)=>({id:i+1,title:'Episode '+(i+1),episode_num:i+1}))}})});gridFocus190(0);document.activeElement.click()")
    p.wait_for_function('episodeView100 && !ep184.loading');assert p.locator('#items .episodeCard184').count()<30
    p.evaluate('gridFocus190(999)');assert p.evaluate('document.activeElement.dataset.lazyIndex')=='999'
    p.keyboard.press('ArrowDown');assert p.evaluate('document.activeElement.dataset.lazyIndex')=='999'
    p.keyboard.press('Escape');assert p.evaluate('!episodeView100 && document.activeElement.classList.contains("vodCard184")')
    assert not err,err
    print('20,000 films, initial cards:',count,'; lazy episode list, grid focus, restore, debounce, 700ms preview, rapid zap, paging passed');b.close()
