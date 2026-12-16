(()=>{
'use strict';
const audio=document.getElementById('audio'),box=document.createElement('dialog');
box.id='moonLyrics';box.setAttribute('aria-labelledby','moonTitle');
box.innerHTML=`<header><img src="assets/brand/moon10.webp" alt=""><div><small>SOUNDAURA　 /　 LYRICS</small><h2 id="moonTitle"></h2><small id="moonArtist"></small></div><button id="moonClose" aria-label="Close lyrics">×</button></header>
<p id="moonNote" role="status"></p><div id="moonText" tabindex="0"></div>
<div class="moonBar"><button id="moonPlay">Play</button><span id="moonClock"></span><button id="moonFollow">Follow</button><button id="moonEarly" aria-label="Show lyrics earlier">−0.5s</button><button id="moonLate" aria-label="Show lyrics later">+0.5s</button><output id="moonOffset"></output></div>
<details id="moonTools"><summary>Find lyrics or open a file</summary>
<div class="moonBar"><button id="moonImport">Open .lrc / .txt</button><input type="file" accept=".txt,.lrc" hidden id="moonFile"><button id="moonTap" hidden>Time lines</button><button id="moonUndo" hidden>Undo</button><button id="moonExport" hidden>Save LRC</button></div>
<label>Song title and artist<input id="moonQuery" type="search" maxlength="150"></label>
<button id="moonFind">Search LRCLIB</button><small> Sends this search to LRCLIB. Choose your recording by artist and duration.</small><div id="moonMatches"></div></details>`;
document.body.append(box);
const $=id=>box.querySelector('#moon'+id);
let song,serial=0,ctrl,active=-1,follow=true,lines=[],times=[],delta=0,record='',source='',sync=false,local=false;
const current=()=>window.saMoonTrack?.(),same=()=>song&&current()?.id===song.id;
const fmt=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
const stamp=t=>{let n=Math.round(t*100);return '['+String(Math.floor(n/6000)).padStart(2,'0')+':'+String(Math.floor(n/100)%60).padStart(2,'0')+'.'+String(n%100).padStart(2,'0')+']'};
function frame(){
 if(!box.open||!song)return;
 const on=same(),t=audio.currentTime;
 $('Play').disabled=!on;$('Play').textContent=audio.paused?'Play':'Pause';
 $('Clock').textContent=on?fmt(t):'Preview';
 if(!on||!sync)return;
 let l=0,h=lines.length;
 while(l<h){let m=(l+h)>>1;if(lines[m].t+delta<=t)l=m+1;else h=m}
 mark(l-1);
}
function mark(i){
 if(active===i)return;
 $('Text').children[active]?.classList.remove('sung');active=i;
 const row=$('Text').children[i];if(!row)return;
 row.classList.add('sung');
 if(follow)$('Text').scrollTo({top:row.offsetTop-($('Text').clientHeight-row.clientHeight)/2,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
}
function hint(msg){$('Note').textContent=msg}
function tools(){
 $('Follow').hidden=$('Early').hidden=$('Late').hidden=$('Offset').hidden=!sync;
 $('Offset').textContent=(delta>0?'+':'')+delta.toFixed(1)+'s';
 $('Tap').hidden=!local||sync||!same()||!lines.length||times.length===lines.length;
 $('Tap').textContent=times.length?'Stamp '+(times.length+1)+' / '+lines.length:'Time first line';
 $('Undo').hidden=!times.length;$('Export').hidden=!times.length||times.length!==lines.length;
}
function render(raw,origin,own=false){
 if(typeof raw!=='string'||raw.length>200000)return hint('Choose a smaller UTF-8 text or LRC file.');
 const timed=[],plain=[];let offset=0;
 for(let row of raw.split(/\r?\n/)){
  const tag=row.match(/^\[offset:([+-]?\d+)\]/i);if(tag)offset=+tag[1]/1000;
  const re=/\[(\d{1,3}):(\d{2})(?:[.:](\d{1,3}))?\]/g;
  const tags=[...row.matchAll(re)],txt=row.replace(re,'').replace(/<\d+:\d+(?:\.\d+)?>/g,'').trim();
  if(!txt||/^\[[a-z]+:/i.test(txt))continue;
  plain.push({txt});
  for(const m of tags)timed.push({txt,t:+m[1]*60+Number(m[2])+Number('0.'+(m[3]||0))});
 }
 sync=timed.length>0;local=own;times=[];active=-1;follow=true;source=origin;
 lines=(sync?timed.sort((a,b)=>a.t-b.t):plain).slice(0,2500);
 if(sync)lines.forEach(v=>v.t=Math.max(0,v.t-offset));
 delta=0;try{delta=Math.max(-30,Math.min(30,+localStorage.getItem('moon-offset:'+record+':'+origin)||0))}catch{}
 $('Text').replaceChildren();$('Text').scrollTop=0;
 const frag=document.createDocumentFragment();
 lines.slice(0,2500).forEach(({txt,t})=>{
  const row=document.createElement(sync?'button':'p');row.textContent=txt;
  if(sync)row.onclick=()=>{
   const now=current(),to=Math.max(0,t+delta);
   if(!same()||!Number.isFinite(audio.duration))return hint('Start this recording before seeking.');
   if(now.clip&&(to<now.clip.a||to>=now.clip.b))return hint('Outside the selected A–B clip.');
   audio.currentTime=Math.min(audio.duration,to);follow=true;$('Text').children[active]?.classList.remove('sung');active=-1;frame();
  };
  frag.append(row);
 });
 $('Text').append(frag);$('Tools').open=!lines.length;
 if(!sync&&local&&lines.length){$('Tools').open=true;mark(0)}
 hint(lines.length?origin+(sync?' · Synced · Tap a line to seek':' · Plain text'):'No lyrics here yet. Open a file or find a matching recording.');
 tools();frame();
}
function cancel(){serial++;ctrl?.abort()}
async function open(s){
 if(!s)return;
 cancel();song=s;record=s.clip?.source||s.id;
 const base=window.SOUNDAURA_CATALOG.find(t=>t.id===record)||s;
 $('Title').textContent=s.title;$('Artist').textContent=base.artist+' · '+base.version+' · '+fmt(+base.duration||0);
 $('Query').value=(base.title.replace(/^\d+\s+/,'').split(/[|｜]/)[0]+' '+(base.artist||'').split(',')[0].replace(/unknown artist/i,'')).trim().slice(0,150);
 $('Matches').replaceChildren();if(!box.open)box.showModal();render('','');
 const url=window.SA_LYRIC_FILES?.[record];if(!url)return;
 const turn=serial;ctrl=new AbortController();
 try{
  const r=await fetch(url,{signal:ctrl.signal});if(!r.ok)throw Error();
  const txt=await r.text();if(turn===serial)render(txt,'SoundAura',true)
 }catch{if(turn===serial)hint('Lyric file unavailable. Try another source.')}
}
$('Find').onclick=async()=>{
 const q=$('Query').value.trim();if(!q)return;
 cancel();const turn=serial;ctrl=new AbortController();const c=ctrl,timeout=setTimeout(()=>c.abort(),12000);
 const list=$('Matches');list.textContent='Searching…';
 try{
  const res=await fetch('https://lrclib.net/api/search?'+new URLSearchParams({q}),{signal:c.signal,credentials:'omit',referrerPolicy:'no-referrer'});
  if(!res.ok)throw Error();
  const items=await res.json();if(serial!==turn)return;
  const duration=window.SOUNDAURA_CATALOG.find(t=>t.id===record)?.duration||0;
  const diff=o=>Math.abs(+o.duration-duration);
  list.replaceChildren();
  for(const o of items.filter(o=>o.syncedLyrics||o.plainLyrics).sort((a,b)=>diff(a)-diff(b)).slice(0,12)){
   const pick=document.createElement('button');pick.textContent=[o.trackName,o.artistName,o.albumName,fmt(+o.duration||0),o.syncedLyrics?'Synced':'Text',diff(o)>3?'Different length':''].filter(Boolean).join(' · ');
   pick.onclick=()=>{render(o.syncedLyrics||o.plainLyrics,'LRCLIB #'+Number(o.id));if(diff(o)>3)hint('LRCLIB · Different length. Check timing for this version.')};
   list.append(pick);
  }
  if(!list.children.length)list.textContent='No lyrics found. Try just the title or open a file.';
 }catch{if(turn===serial)list.textContent='Could not reach LRCLIB. Try again or open a local file.'}
 finally{clearTimeout(timeout)}
};
$('Query').onkeydown=e=>{if(e.key==='Enter')$('Find').click()};
$('Import').onclick=()=>$('File').click();
$('File').onchange=async()=>{const f=$('File').files[0];if(!f)return;cancel();const n=serial;$('File').value='';if(f.size>200000)return hint('File too large.');const txt=await f.text();if(n===serial)render(txt,'Local file',true)};
$('Tap').onclick=()=>{
 if(!same()||audio.paused||audio.currentTime<=(times.at(-1)??-1))return hint('Play the song and tap as each line begins.');
 times.push(audio.currentTime);mark(times.length);tools();hint(times.length===lines.length?'Ready to save your timed LRC.':'Tap as the highlighted line begins.');
};
$('Undo').onclick=()=>{times.pop();mark(times.length);tools()};
$('Export').onclick=()=>{const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([lines.map((l,i)=>stamp(times[i])+l.txt).join('\n')],{type:'text/plain;charset=utf-8'}));link.download=record+'.lrc';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000)};
$('Close').onclick=()=>box.close();box.onclose=()=>{cancel();song=null;lines=[];$('Text').replaceChildren();$('Matches').replaceChildren()};
$('Play').onclick=()=>document.querySelector('.player [data-action="playpause"]')?.click();
$('Follow').onclick=()=>{follow=true;const i=active;active=-1;mark(i)};
for(const ev of ['wheel','touchstart','pointerdown'])$('Text').addEventListener(ev,()=>follow=false,{passive:true});
for(const [id,d] of [['Early',-.5],['Late',.5]])$(id).onclick=()=>{delta=Math.max(-30,Math.min(30,delta+d));try{localStorage.setItem('moon-offset:'+record+':'+source,String(delta))}catch{}tools();frame()};
for(const ev of ['timeupdate','seeked','pause','play','ratechange'])audio.addEventListener(ev,frame);
audio.addEventListener('loadstart',()=>{if(box.open&&current()&&!same())open(current())});
window.saMoonOpen=open;
})();
