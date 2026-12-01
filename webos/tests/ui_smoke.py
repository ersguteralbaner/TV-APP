from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
import json, time
from pathlib import Path
http=ThreadingHTTPServer(('127.0.0.1',18781),partial(SimpleHTTPRequestHandler,directory=str(Path(__file__).resolve().parents[1])));Thread(target=http.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage']);p=b.new_page(viewport={'width':1920,'height':1080});err=[];p.on('pageerror',lambda e:err.append(str(e)));p.goto('http://127.0.0.1:18781');p.wait_for_timeout(500)
 print('startup',p.evaluate('page'),err)
 p.evaluate("""() => { db.sources=[{id:'sample',name:'Test',kind:'file',items:[{name:'Test Sender',type:'live',group:'News',url:'https://example.invalid/a.m3u8'},{name:'Test Sport',type:'live',group:'Sport',url:'https://example.invalid/b.m3u8'},{name:'Test Film',type:'movies',group:'Filme',url:'https://example.invalid/c.mp4'}]}];save();rebuild();show('live'); }""")
 p.wait_for_timeout(200);assert p.locator('#items .item').count()==2
 p.locator('#items .item').first.focus();p.keyboard.down('Enter');p.wait_for_timeout(750);p.keyboard.up('Enter');assert p.locator('#modal80').is_visible();assert 'Test Sender' in p.locator('#modal80').inner_text();p.locator('#modal80').get_by_role('button',name='Zu Favoriten hinzufügen').click();assert p.evaluate('db.favorites.length')==1
 p.locator('#crumb80').click();p.locator('#modal80').get_by_role('button',name='Sport',exact=True).click();assert p.locator('#items .item').count()==1
 p.locator('#nav [data-page=more]').focus();p.wait_for_timeout(400);assert p.locator('#nav').evaluate('(n)=>n.getBoundingClientRect().width')>=279
 p.locator('#nav [data-page=more]').click();p.locator('#modal80').get_by_role('button',name='Einstellungen').click();p.locator('.settingsCards').get_by_role('button',name='Erscheinungsbild & Layout',exact=False).click()
 p.locator('[data-design-key=theme]').select_option('light');p.locator('[data-design-key=livePreview]').select_option('0');p.locator('[data-design-key=font]').select_option('120');p.locator('[data-design-key=rail]').select_option('docked');p.locator('[data-design-key=railSize]').select_option('340');p.locator('[data-design-key=popupSize]').select_option('80');p.locator('#sample80 button').click();assert p.locator('#modal80').is_visible();p.keyboard.press('Escape');assert not p.locator('#modal80').is_visible();p.evaluate("show('live')");assert not p.locator('#right').is_visible();assert p.evaluate("document.documentElement.dataset.theme80")=='light';p.reload();p.wait_for_timeout(300);assert p.evaluate('config80().font')==120;assert p.evaluate('config80().railSize')==340
 p.evaluate("put80('theme','dark');put80('livePreview',50);put80('font',100);put80('rail','floating');put80('railSize',280);show('live')");p.locator('#items .item').first.focus();p.screenshot(path='live80.png');print('errors',err);assert not err,err
 b.close()
