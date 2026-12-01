from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage']);p=b.new_page();err=[];p.on('pageerror',lambda e:err.append(str(e)));p.set_content('<html><body></body></html>')
 src=(root/'epg-worker221.js').read_text();p.evaluate('''src=>{window.epgSrc=src;window.runEpg=async(force=false)=>{let url=URL.createObjectURL(new Blob([epgSrc],{type:'text/javascript'})),w=new Worker(url);URL.revokeObjectURL(url);let now=Date.now(),ts=t=>new Date(t).toISOString().replace(/[-:T]/g,'').slice(0,14)+' +0000',xml='<tv><channel id="one"><display-name>One</display-name></channel><programme channel="one" start="'+ts(now-3600000)+'" stop="'+ts(now+3600000)+'"><title>Match A vs B</title></programme></tv>';return new Promise((ok,no)=>{let m=[],net=0;w.onerror=e=>{w.terminate();no(Error(e.message))};w.onmessage=e=>{let x=e.data;m.push(x);if(x.type==='network'){net++;w.postMessage({type:'go'})}if(x.type==='error'){w.terminate();no(Error(x.message))}if(x.type==='done'){w.terminate();ok({m,net})}};w.postMessage({type:'load',data:{channels:[{id:'one',names:['One']}],past:.5,ahead:3,catchup:true,budget:4000000,now,urls:['data:application/xml,'+encodeURIComponent(xml)],url:'test',key:'testsource',force}})})}}''',src)
 first=p.evaluate('runEpg()');assert first['net']==1,first;assert any(x['type']=='guide' and x['value']['count']==1 for x in first['m']),first
 assert not err,err
 print('Actual Web Worker and XMLTV result passed (opaque test origin; IndexedDB not tested)');b.close()
