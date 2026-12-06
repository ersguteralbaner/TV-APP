'use strict';
// Cooperative, cached title lookup: no full catalogue scan on each focus event.
let versionsIndex224=null;
function versionTitle224(c){return titleKey210(c.name)}
function versionYear224(c){return String(c.year||normalizeTitle195(c.name).year||'').slice(0,4)}
function versionIndex224(){if(versionsIndex224?.catalogue===channels)return versionsIndex224.promise;let catalogue=channels,index=new Map();let promise=(async()=>{for(let i=0;i<catalogue.length;i+=500){if(channels!==catalogue)return null;for(let c of catalogue.slice(i,i+500)){if(!['movies','series'].includes(c.type))continue;let k=c.type+'|'+versionTitle224(c);let a=index.get(k);if(a)a.push(c);else index.set(k,[c])}await new Promise(r=>setTimeout(r,0))}return index})();versionsIndex224={catalogue,promise};return promise}
function versionMatches224(index,c,d){let keys=new Set([c.name,d?.title,d?.original_title,d?.name,d?.original_name].filter(Boolean).map(name=>versionTitle224({name}))),year=versionYear224(c)||String(d?.release_date||d?.first_air_date||'').slice(0,4),seen=new Set(),out=[];let candidates=[c];for(let k of keys)candidates.push(...(index.get(c.type+'|'+k)||[]));let years=new Set(candidates.map(versionYear224).filter(Boolean));for(let x of candidates){if(restricted70(x)||(db.categories216?.[x.type]?.hidden||[]).includes(x.group))continue;let y=versionYear224(x);if(x!==c&&((year&&y&&year!==y)||(!year&&years.size>1)||(!y&&years.size>1)))continue;let id=JSON.stringify([x.source,x.type,x.streamId??x.seriesId??x.url]);if(seen.has(id))continue;seen.add(id);out.push(x)}return out.sort((a,b)=>(homeLanguage211(b)||-1)-(homeLanguage211(a)||-1))}
function paintVersions224(h,c,d,valid=()=>h.isConnected){let owner=db,catalogue=channels;return versionIndex224().then(index=>{if(!index||owner!==db||catalogue!==channels||!valid()||page!=='home')return;h.querySelector('.heroVersions224')?.remove();let matches=versionMatches224(index,c,d);if(matches.length<2)return;let row=h.querySelector('.heroCast195');if(!row){row=node('div');row.className='heroCast195';h.append(row)}let b=button('',()=>{popup80(c.name,matches.length+' Versionen',p=>{for(let x of matches){let a=action80(x.name,'PLAY',()=>{close80();if(owner===db)openTitle184(x,b)});a.classList.add('versionChoice224');let detail=node('small',x.group||'');a.children[1].append(detail);if(x.provider)a.append(playlistBadge223(x));p.append(a)}})});b.className='heroTrailer195 heroVersions224';let icon=icon80('LAYERS');icon.setAttribute('aria-hidden','true');b.setAttribute('aria-label',matches.length+' Versionen anzeigen');b.append(icon,node('strong','Versionen'),node('small',matches.length+' verfügbar'));row.append(b)}).catch(()=>{})}

// 2.2.9: reuse the existing version index in the long-press VOD menu.
function addVersionsAction229(panel,c){
  const owner=db,catalogue=channels;
  const valid=()=>owner===db&&catalogue===channels&&panel.isConnected&&!modal80.hidden&&modal80.contains(panel);
  const cached=heroMeta195?.owner===owner&&key(heroMeta195.c)===key(c)?heroMeta195.d:null;
  versionIndex224().then(index=>{
    if(!index||!valid())return;
    function update(d){
      if(!valid())return;
      const matches=versionMatches224(index,c,d);
      let a=panel.querySelector('.contextVersions229');
      if(matches.length<2)return;
      if(a)return;
      a=action80('Versionen anzeigen ('+matches.length+')','PLAY',()=>{
        if(!valid())return;
        close80();
        const origin=document.activeElement;
        popup80(c.name,matches.length+' Versionen',p=>{
          for(const x of matches){
            const choice=action80(x.name,'PLAY',()=>{close80();if(owner===db&&catalogue===channels)openTitle184(x,origin)});
            choice.classList.add('versionChoice224');
            choice.children[1].append(node('small',x.group||''));
            if(x.provider)choice.append(playlistBadge223(x));
            p.append(choice);
          }
        });
      });
      a.classList.add('contextVersions229');
      panel.insertBefore(a,panel.querySelector('.popupAction80'));
    }
    update(cached);
    if(!cached&&tmEnabled186()&&!panel.querySelector('.contextVersions229'))mediaData50(c).then(update).catch(()=>{});
  }).catch(()=>{});
}
