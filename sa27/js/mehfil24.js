/* A presentation layer over the existing catalog and single audio transport. */
(() => {
 'use strict';
 const $=id=>document.getElementById(id), root=document.documentElement;
 const songs=window.SOUNDAURA_CATALOG || [], byId=new Map(songs.map(s=>[s.id,s]));
 document.addEventListener('sa-clip-added',e=>byId.set(e.detail.id,e.detail));
 const shelf=$('mfShelf'), home=$('mfHome'), artists=$('mfArtists');
 const fallback='assets/brand/default-cover.webp?v=505';
 const groups=new Map();
 for(const s of songs){
   for(const name of new Set((s.artist||'').split(/,| & /).map(x=>x.trim()))){
   if(!name||/^(unknown|multiple)$/i.test(name)) continue;
   if(!groups.has(name))groups.set(name,[]);
   groups.get(name).push(s);}
 }
 const names=Array.from(groups.keys()).sort((a,b)=>groups.get(b).length-groups.get(a).length);
 let mode='home',start=0,artist='';
 let refreshed=null;
 function picks(){
   if(refreshed)return refreshed;
   const settings15=window.saPrefs15();const recent=settings15.personal===false?[]:Array.from($('recentGrid').querySelectorAll('[data-id]'),el=>byId.get(el.dataset.id)).filter(Boolean);
   const seen=new Set(),result=[];
   for(const s of [...(window.saForYou9?.()||[]),...recent,...songs.filter(t=>t.art),...songs]){
     if(!window.saReady15(s)||settings15.feedback?.[s.id]===-1)continue;
     const key=s.familyId||s.id;
     if(!seen.has(key)){seen.add(key); result.push(s);}
   }
   return result;
 }
 const clean=s=>s.toLowerCase().normalize('NFKC').replace(/[^\p{L}\p{M}\p{N}]/gu,'');
 const tabs=home.parentElement, finder=document.createElement('input'),back=document.createElement('button');
 finder.id='finder23';finder.type='search';finder.placeholder='Find an artist';finder.setAttribute('aria-label','Filter artists');
 finder.oninput=()=>{shelf.scrollLeft=0;render()};
 back.textContent='‹ Artists';back.id='back23';back.onclick=()=>change('artists');
 shelf.before(finder,back);
 function tab23(name,key){
  const b=document.createElement('button');b.dataset.kind=key;b.textContent=name;
  b.onclick=()=>change(key);return b
 }
 const recent23=tab23('Recent','recent'),liked23=tab23('Favourites','liked');
 tabs.querySelector('[data-view="favorites"]').replaceWith(liked23);artists.after(recent23);
 document.addEventListener('fav23',()=>{if(mode==='liked')render()});
 function render(){
   const personal=mode==='recent'||mode==='liked';
   const list=personal?window.saShelf23(mode):mode==='home'?picks():mode==='artists'?names.filter(n=>clean(n).includes(clean(finder.value))):groups.get(artist)||[];
   finder.hidden=mode!=='artists';back.hidden=mode!=='artist';
   for(const b of [recent23,liked23])b.setAttribute('aria-pressed',String(mode===b.dataset.kind));
   shelf.classList.toggle('artist23',mode==='artists');
   shelf.classList.toggle('empty23',!list.length);
   if(start>=list.length)start=0;
   home.setAttribute('aria-pressed',String(mode==='home'));
   artists.setAttribute('aria-pressed',String(mode==='artists'||mode==='artist'));
   $('mfTitle').textContent=mode==='home'?'Listen now':mode==='artists'?'Browse artists':personal?(mode==='recent'?'Recently played':'Your favourites'):artist;
   const oldX=shelf.scrollLeft;
   shelf.textContent='';
   if(!list.length)shelf.textContent=mode==='recent'?'Your listening history will appear here.':mode==='liked'?'Tap the heart on a song to keep it here.':mode==='artists'?'No matching artists. Try a shorter name.':'No songs available.';
   let offset=0;
   function appendBatch(){
   for(const item of list.slice(offset,offset+24)){
     offset++;
     const group=mode==='artists'?groups.get(item):null;
     const s=group?(group.find(t=>window.saReady15(t))||group[0]):item;
     const b=document.createElement('button'), img=document.createElement('img');
     const title=document.createElement('b'),sub=document.createElement('small');
     img.loading='lazy';img.alt='';
     img.onerror=()=>{
       if(img.getAttribute('src')!==fallback){img.src=fallback;return;}
       img.onerror=null;
       const badge=document.createElement('span');
       badge.className='mf-missing';badge.setAttribute('aria-hidden','true');
       badge.textContent=Array.from(title.textContent.trim())[0]||'♪';
       badge.style.setProperty('--tone',205);img.replaceWith(badge);
     };
     img.src=window.saArt15(s)||fallback;
     title.textContent=group?item:s.title;sub.textContent=group?group.length+' tracks':s.artist;
     b.title=title.textContent+' · '+sub.textContent;b.append(img,title,sub);
     if(group)b.dataset.artist9=item;
     if(group)b.onclick=()=>{artist=item;change('artist')};
     else {b.dataset.action='play-song';b.dataset.id=s.id;}
     shelf.append(b);
   }
   }
   appendBatch();
   shelf.onscroll=()=>{if(offset<list.length && shelf.scrollLeft+shelf.clientWidth*2>=shelf.scrollWidth)appendBatch()};
   shelf.scrollLeft=oldX;
 }
 function change(next){mode=next;shelf.scrollLeft=0;render()}
 home.onclick=()=>{
   const old=shelf.firstElementChild?.dataset.id;
   refreshed=null;
   const list=picks();
   // Keep the personalised ranking. Rotate a few leading candidates on refresh.
   if(list.length>4)list.splice(6,0,...list.splice(0,1+Math.floor(Math.random()*3)));
   if(list.length>1&&list[0].id===old)list.push(list.shift());
   refreshed=list;change('home');
 };artists.onclick=()=>change('artists');
 $('sa8')?.addEventListener('change',()=>{refreshed=null;render()});
 $('sa8')?.addEventListener('click',e=>{if(e.target.closest('[data-do="hide"],[data-do="clear"]')){refreshed=null;render()}});
 document.addEventListener('media15',()=>{refreshed=null;render()});
 const small=matchMedia('(max-width:650px)');
 small.addEventListener('change',render);
 new MutationObserver(()=>{if(mode==='recent'||mode==='liked'||mode==='home'&&shelf.scrollLeft<2)render()}).observe($('recentGrid'),{childList:true});
 render();
 for(const nav of document.querySelectorAll('[data-rail]')){
   const rail=$(nav.dataset.rail);
   rail.tabIndex=0;
   for(const dir of [-1,1]){
     const b=document.createElement('button');
     b.setAttribute('aria-label',dir<0?'Scroll left':'Scroll right');
     b.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="'+(dir<0?'M15 5l-7 7 7 7':'M9 5l7 7-7 7')+'"/></svg>';
     b.onclick=()=>rail.scrollBy({left:dir*rail.clientWidth*.84,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
     nav.append(b);
   }
 }
 // Each desktop drawer has its own state, independent of the saved layout.
 for(const [id,selector] of [['sidebar','[data-action="sidebar"],[data-action="toggle-sidebar"]'],['inspector','[data-action="toggle-inspector"]']]){
   const drawer=$(id);
   function reflect(){document.querySelectorAll(selector).forEach(button=>button.setAttribute('aria-expanded',String(drawer.classList.contains('open'))))}
   new MutationObserver(reflect).observe(drawer,{attributes:true,attributeFilter:['class']});reflect();
 }
 const compact=matchMedia('(max-width:750px), (max-height:600px) and (orientation:landscape) and (pointer:coarse)');
 function header(){
   $('search').placeholder=compact.matches?'Search':'Songs, lyrics, cast, films, stations…';
   window.dispatchEvent(new Event('sa-panels'));
   $('drawerBackdrop').classList.remove('show');
 }
 const launch=document.querySelector('.sa-player-queue');
 function syncLaunch(){
   const phone=compact.matches;
   launch.setAttribute('aria-controls','modalShade');
   launch.title='Show queue';
   launch.setAttribute('aria-label',launch.title);
   launch.setAttribute('aria-expanded',String($('modalShade').classList.contains('queue-dialog')));
 }
 new MutationObserver(syncLaunch).observe($('inspector'),{attributes:true,attributeFilter:['class']});
 compact.addEventListener('change',syncLaunch);syncLaunch();
 compact.addEventListener('change',header);header();
 for(const button of document.querySelectorAll('.eh-tools button'))button.title=button.getAttribute('aria-label');
 function loopIcon(){
   const src=$('playbackModeBtn'), btn=$('ehMode');
   btn.replaceChildren ? btn.replaceChildren($('playbackModeIcon').cloneNode(true)) : btn.innerHTML=$('playbackModeIcon').innerHTML;
   btn.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));
   btn.dataset.mode=src.dataset.mode||'Off';
   btn.setAttribute('aria-label',src.getAttribute('aria-label')||'Playback mode');
   btn.title=src.title;
 }
 new MutationObserver(loopIcon).observe($('playbackModeLabel'),{childList:true,subtree:true,characterData:true});
 loopIcon();
 // No independent playback state. Forward the second seek control to the original.
 const audio=$('audio'),imm=$('immersive');
 function sync(){
   $('ehNow').textContent=$('elapsed').textContent;
   $('ehTotal').textContent=$('duration').textContent;
   $('ehSeek').value=$('seek').value;


 }
 $('ehSeek').oninput=()=>{$('seek').value=$('ehSeek').value;$('seek').dispatchEvent(new Event('input',{bubbles:true}));sync()};
 for(const ev of ['timeupdate','durationchange','loadedmetadata','seeked','emptied'])audio.addEventListener(ev,sync);
 new MutationObserver(sync).observe($('playbackModeLabel'),{childList:true,subtree:true,characterData:true});
 let prev;
 new MutationObserver(()=>{
   if(imm.classList.contains('open')){
     prev=document.activeElement;sync();imm.querySelector('.imm-close').focus({preventScroll:true});
   }else if(prev&&prev.isConnected)prev.focus({preventScroll:true});
 }).observe(imm,{attributes:true,attributeFilter:['class']});
 sync();
})();

// Size by the card, including when the lower listening section expands.
(() => {
 const cards=document.querySelectorAll('.mini-feature.sun-card,.mini-feature.aura-card,.recommend-banner,.today-banner');
 function fit(card){
   const width=card.clientWidth;
   if(!width)return;
   const size=width<275?'small':width<390?'compact':'wide';
   if(card.dataset.artSize!==size)card.dataset.artSize=size;
 }
 if(window.ResizeObserver){
   const observer=new ResizeObserver(entries=>requestAnimationFrame(()=>entries.forEach(e=>fit(e.target))));
   cards.forEach(card=>{fit(card);observer.observe(card)});
 }else{
   const refresh=()=>cards.forEach(fit);
   refresh();window.addEventListener('resize',refresh);
 }
})();
