from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']); p=browser.new_page()
    p.set_content('<div id="items"><button class="poster" id="a">Film</button><button class="poster" id="b">Serie</button><button class="item" data-index="0" id="c">Sender</button></div><button id="outside">Outside</button>')
    p.evaluate('''() => {window.buttons80={};window.$=id=>document.getElementById(id);window.page='home';window.db={};window.episodeView100=false;window.block=false;window.fullscreen182=()=>block;window.modal190=()=>false;window.contextFor80=b=>b;window.visible80=b=>true;window.clicks=0;window.preview='';for(const b of $('items').children){b.onclick=()=>clicks++;b.onfocus=()=>preview=b.id}}''')
    p.add_script_tag(content=(root/'hover231.js').read_text())
    p.locator('#a').hover();p.wait_for_timeout(350);assert p.evaluate('preview')=='';p.wait_for_function("preview==='a'")
    p.locator('#b').hover();p.wait_for_function("preview==='b'")
    p.evaluate("page='live'");p.locator('#c').hover();p.wait_for_function("preview==='c'")
    p.evaluate("block=true");p.locator('#a').hover();p.wait_for_timeout(850);assert p.evaluate('preview')=='c'
    p.evaluate("block=false;page='home'");p.locator('#b').hover();p.keyboard.press('ArrowDown');p.wait_for_timeout(850);assert p.evaluate('preview')=='c'
    assert p.evaluate('clicks')==0
    p.set_content('<nav id="nav"><button data-page="live" id="tab">Live</button></nav><main><button id="content">Sender</button></main><div id="items"></div>')
    p.evaluate("""() => {window.$=id=>document.getElementById(id);window.page='home';window.rail80=$('nav');window.buttons80={live:$('tab')};window.contentFocus80=null;window.focusContent80=()=>$('content').focus();window.railState80=()=>rail80.classList.toggle('wide80',rail80.contains(document.activeElement));window.fullscreen182=()=>false;window.modal190=()=>false;$('tab').onclick=()=>{page='live'};$('tab').focus();railState80()}""")
    p.add_script_tag(content=(root/'hover231.js').read_text())
    p.keyboard.press('Enter');assert p.evaluate("page==='live' && document.activeElement.id==='content' && !rail80.classList.contains('wide80')")
    browser.close();print('Pointer focus, preview, fullscreen guard, keyboard cancellation and no click passed')
