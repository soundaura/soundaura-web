/* A presentation layer over the existing catalog and single audio transport. */
(() => {
 'use strict';
 const $=id=>document.getElementById(id), root=document.documentElement;
 const songs=window.SOUNDAURA_CATALOG || [], byId=new Map(songs.map(s=>[s.id,s]));
 const shelf=$('mfShelf'), home=$('mfHome'), artists=$('mfArtists'), more=$('mfNext');
 const fallback='assets/brand/default-cover.webp?v=170';
 const groups=new Map();
 for(const s of songs){
   const name=(s.artist||'').split(',')[0].trim();
   if(!name||/^unknown/i.test(name)) continue;
   if(!groups.has(name))groups.set(name,[]);
   groups.get(name).push(s);
 }
 const names=Array.from(groups.keys()).sort((a,b)=>groups.get(b).length-groups.get(a).length);
 let mode='home',start=0,artist='';
 function picks(){
   const recent=Array.from($('recentGrid').querySelectorAll('[data-id]'),el=>byId.get(el.dataset.id)).filter(Boolean);
   const seen=new Set(),result=[];
   for(const s of [...recent,...songs.filter(t=>t.art),...songs]){
     const key=s.art||s.title;
     if(!seen.has(key)){seen.add(key); result.push(s);}
   }
   return result;
 }
 function render(){
   const list=mode==='home'?picks():mode==='artists'?names:groups.get(artist)||[];
   if(start>=list.length)start=0;
   home.setAttribute('aria-pressed',String(mode==='home'));
   artists.setAttribute('aria-pressed',String(mode!=='home'));
   $('mfTitle').textContent=mode==='home'?'Listen now':mode==='artists'?'Browse artists':artist;
   const size=matchMedia('(max-width:650px)').matches?6:5;
   more.hidden=list.length<=size;
   more.textContent=start+size>=list.length?'First ↺':'More →';
   more.onclick=()=>{start+=size;render()};
   shelf.textContent='';
   for(const item of list.slice(start,start+size)){
     const group=mode==='artists'?groups.get(item):null;
     const s=group?(group.find(t=>t.art)||group[0]):item;
     const b=document.createElement('button'), img=document.createElement('img');
     const title=document.createElement('b'),sub=document.createElement('small');
     img.alt=''; img.onerror=()=>{img.onerror=null;const badge=document.createElement('span');badge.className='mf-missing';badge.setAttribute('aria-hidden','true');badge.textContent=Array.from(title.textContent.trim())[0]||'♪';badge.style.setProperty('--tone',180+String(s.id).split('').reduce((n,c)=>(n*31+c.charCodeAt(0))%100,0));img.replaceWith(badge)};img.src=s.art||fallback;
     title.textContent=group?item:s.title;sub.textContent=group?group.length+' tracks':s.artist;
     b.title=title.textContent+' · '+sub.textContent;b.append(img,title,sub);if(!s.art)img.onerror();
     if(group)b.onclick=()=>{artist=item;change('artist')};
     else {b.dataset.action='play-song';b.dataset.id=s.id;}
     shelf.append(b);
   }
 }
 function change(next){mode=next;start=0;render()}
 home.onclick=()=>change('home');artists.onclick=()=>change('artists');
 const small=matchMedia('(max-width:650px)');
 small.addEventListener('change',render);
 new MutationObserver(()=>{if(mode==='home'&&!start)render()}).observe($('recentGrid'),{childList:true});
 render();
 // Hide the side panels visually on wide screens until requested. Keep saved layout settings.
 function wide(){document.body.classList.toggle('mf-wide',root.dataset.nazariya==='mehfil')}
 wide();new MutationObserver(wide).observe(root,{attributes:true,attributeFilter:['data-nazariya']});
 document.addEventListener('click',e=>{
   if(!document.body.classList.contains('mf-wide')||innerWidth<=1050)return;
   const target=e.target.closest('[data-action],[data-view]');
   if(!target)return;
   const action=target.dataset.action;
   if(!['toggle-sidebar','toggle-inspector','layout-set','focus','queue-tab','now-tab'].includes(action)&&target.dataset.view!=='playlists')return;
   document.body.classList.remove('mf-wide');
   if((action==='toggle-sidebar'&&!document.body.classList.contains('left-hidden'))||
      (action==='toggle-inspector'&&!document.body.classList.contains('right-hidden')))e.stopPropagation();
 },true);
 // No independent playback state. Forward the second seek control to the original.
 const audio=$('audio'),imm=$('immersive');
 function sync(){
   $('ehNow').textContent=$('elapsed').textContent;
   $('ehTotal').textContent=$('duration').textContent;
   $('ehSeek').value=$('seek').value;
   $('ehMode').textContent=$('playbackModeLabel').textContent;
   $('ehMode').title=$('playbackModeBtn').title;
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
