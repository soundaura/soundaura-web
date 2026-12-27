(()=>{
'use strict';
const audio=document.getElementById('audio'),box=document.createElement('dialog');
box.id='moonLyrics';box.setAttribute('aria-labelledby','moonTitle');
box.innerHTML=`<header><img src="assets/brand/moon10.webp" alt=""><div><small>SOUNDAURA　 /　 LYRICS</small><h2 id="moonTitle"></h2><small id="moonArtist"></small></div><button id="moonClose" aria-label="Close lyrics">×</button></header>
<div class="moonBar"><select id="moonScript" aria-label="Display script"><option value="orig">Original</option><option value="rom">Hinglish</option><option value="hi">हिन्दी</option><option value="both">Both</option></select><button id="moonKeep">Save locally</button><button id="moonDelete">Forget</button></div><p id="moonNote"  role="status"></p><div id="moonText" tabindex="0"></div>
<div class="moonBar"><button id="moonPlay">Play</button><span id="moonClock"></span><button id="moonFollow">Follow</button><button id="moonEarly" aria-label="Show lyrics earlier">−0.5s</button><button id="moonLate" aria-label="Show lyrics later">+0.5s</button><output id="moonOffset"></output></div>
<details id="moonTools"><summary>Lyrics tools · Import, sync &amp; search</summary>
<div class="moonBar"><button id="moonImport">Open .lrc / .txt</button><input type="file" accept=".txt,.lrc" hidden id="moonFile"><button id="moonRetime" hidden>Re-time draft</button><button id="moonTap" hidden>Time lines</button><button id="moonUndo" hidden>Undo</button><button id="moonExport" hidden>Save LRC</button></div>
<textarea id="moonPaste22" placeholder="Paste your text or LRC. Optional paired lines: हिन्दी || Hinglish" maxlength="200000"></textarea><button id="moonLoad22">Load text</button><small>Auto script is approximate. Save locally to include in search.</small><br><small id="moonID"></small><button id="moonMap">Download ID list</button><label>Bulk import · ID.txt or ID.lrc · skips saved tracks<input type="file" multiple id="moonBatch" accept=".lrc,.txt"></label><br><label>Words or phrase<input id="moonQuery" type="search" maxlength="150"></label>
<button id="moonFind">Find in saved lyrics</button><small> Searches saved lyrics on this device.</small><div id="moonMatches"></div></details>`;
document.body.append(box);
const $=id=>box.querySelector('#moon'+id);
let song,serial=0,ctrl,active=-1,follow=true,lines=[],times=[],delta=0,record='',source='',sync=false,local=false;
const current=()=>window.saMoonTrack?.(),same=()=>song&&current()?.id===song.id;
const fmt=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
const stamp=t=>{let n=Math.round(t*100);return '['+String(Math.floor(n/6000)).padStart(2,'0')+':'+String(Math.floor(n/100)%60).padStart(2,'0')+'.'+String(n%100).padStart(2,'0')+']'};
const ns='sa16:'+String(window.SOUNDAURA_BOOTSTRAP?.user?.id||'guest')+':';
function roman16(txt){
 const alphabet='क ख ग घ ङ च छ ज झ ञ ट ठ ड ढ ण त थ द ध न प फ ब भ म य र ल व श ष स ह क़ ख़ ग़ ज़ ड़ ढ़ फ़'.split(' ');
 const sounds='k kh g gh ng ch chh j jh ny t th d dh n t th d dh n p ph b bh m y r l v sh sh s h q kh gh z r rh f'.split(' ');
 const vowel={'अ':'a','आ':'aa','इ':'i','ई':'ee','उ':'u','ऊ':'oo','ए':'e','ऐ':'ai','ओ':'o','औ':'au','ऋ':'ri','ा':'aa','ि':'i','ी':'ee','ु':'u','ू':'oo','े':'e','ै':'ai','ो':'o','ौ':'au','ृ':'ri','ं':'n','ँ':'n','ः':'h','्':'','़':'','।':'.'};
 return txt.replace(/[\u0900-\u097f]+/g,w=>{
  const common={'आसमान':'aasman','नीला':'neela','रात':'raat','चाँद':'chaand','दिल':'dil','प्यार':'pyaar','मेरा':'mera','तेरा':'tera','मैं':'main','में':'mein','है':'hai','हैं':'hain','और':'aur','यह':'yeh','एक':'ek','तुम':'tum','हूँ':'hoon','नहीं':'nahin','साथ':'saath'};
  if(common[w])return common[w];
  const chars=[...w.replace(/क़/g,'क़').replace(/ज़/g,'ज़').replace(/फ़/g,'फ़').replace(/ड़/g,'ड़')];
  return chars.map((c,i)=>{let j=alphabet.indexOf(c);return j<0?vowel[c]??c:sounds[j]+(alphabet.includes(chars[i+1])||['ं','ँ'].includes(chars[i+1])?'a':'')}).join('')
 })
}
function switch16(){
 for(const [i,row] of Array.from($('Text').children).entries()){
  const src=lines[i]?.txt||'',[hi,alt]=forms22(src),mode=$('Script').value;
  row.textContent=mode==='rom'?alt:mode==='hi'?hi:mode==='both'&&hi!==alt?hi+'\n'+alt:src.split('||')[0].trim();
 }
}
function serial16(){
 return lines.map((l,i)=>{
  const t=sync?l.t+delta:times[i];
  return (Number.isFinite(t)?stamp(Math.max(0,t)):'')+l.txt
 }).join('\n')
}
const dict22={aasmaan:'आसमान',main:'मैं',mein:'में',mai:'मैं',hai:'है',hain:'हैं',hoon:'हूँ',hun:'हूँ',aur:'और',nahi:'नहीं',nahin:'नहीं',mera:'मेरा',meri:'मेरी',tera:'तेरा',teri:'तेरी',tu:'तू',tum:'तुम',dil:'दिल',ye:'ये',yeh:'यह',kya:'क्या',ki:'की',ka:'का',ke:'के',se:'से',mujhe:'मुझे',raat:'रात',baarish:'बारिश',barish:'बारिश',pyar:'प्यार',pyaar:'प्यार',chand:'चाँद',chaand:'चाँद',zindagi:'ज़िंदगी',ek:'एक',kabhi:'कभी',bhi:'भी',koi:'कोई',woh:'वो',wo:'वो',phir:'फिर',yaad:'याद',dhun:'धुन',aasman:'आसमान',neela:'नीला'};
function hindi22(src){
 const vowels={aa:'आा',ee:'ईी',ii:'ईी',oo:'ऊू',uu:'ऊू',ai:'ऐै',au:'औौ',a:'अ',i:'इि',u:'उु',e:'एे',o:'ओो'};
 const cons={chh:'छ',kh:'ख',gh:'घ',ch:'च',jh:'झ',th:'थ',dh:'ध',ph:'फ',bh:'भ',sh:'श',k:'क',g:'ग',c:'क',j:'ज',t:'त',d:'द',n:'न',p:'प',b:'ब',m:'म',y:'य',r:'र',l:'ल',w:'व',v:'व',s:'स',h:'ह',f:'फ़',z:'ज़',q:'क़',x:'क्स'};
 return src.replace(/[a-z]+/gi,word=>{
  let w=word.toLowerCase(),out='',prev=false;
  if(Object.hasOwn(dict22,w))return dict22[w];
  while(w){
   let part=[w.slice(0,3),w.slice(0,2),w[0]].find(k=>vowels[k]||cons[k])||w[0];
   w=w.slice(part.length);
   if(vowels[part]){out+=prev?(part==='a'&&!w?'ा':vowels[part].slice(1)):vowels[part][0];prev=false}
   else{out+=(prev&&w?'्':'')+(cons[part]||part);prev=true}
  }return out
 })
}
function forms22(txt){
 const [a,b]=txt.split(/\s*\|\|\s*/,2);
 return b?[a,b]:[/[\u0900-\u097f]/.test(a)?a:hindi22(a),roman16(a)]
}
const cache22=new Map(),index22=new Map();
const clean22=x=>x.normalize('NFKD').toLowerCase().replace(/[^a-z0-9\u0900-\u097f]/g,'').replace(/aa/g,'a').replace(/ee/g,'i').replace(/oo/g,'u');
function put22(id,raw){
 if(!raw){cache22.delete(id);index22.delete(id);return}
 cache22.set(id,raw);
 index22.set(id,raw.split(/\r?\n/).map(x=>x.replace(/\[\d{1,3}:\d\d(?:[.:]\d{1,3})?\]|<\d+:\d+(?:\.\d+)?>/g,'').trim()).filter(x=>x&&!/^\[[a-z]+:/i.test(x)).slice(0,2500).map(txt=>({txt,keys:forms22(txt).map(clean22)})));
}
window.saLines22=(id,q)=>{const lines=index22.get(id);if(!lines)return;const term=clean22(q);return lines.find(x=>x.keys.some(k=>k.includes(term)))};
window.saCount22=()=>index22.size;
const notify22=()=>window.dispatchEvent(new Event('sa-lyrics22'));
let db22;
const ready22=(async()=>{
 const ids=new Set((window.SOUNDAURA_CATALOG||[]).map(s=>s.id));
 for(const id of ids){try{const raw=localStorage.getItem(ns+id);if(raw)put22(id,raw)}catch{}}
 try{
 db22=await new Promise((resolve,reject)=>{const r=indexedDB.open('SoundAuraWords22',1);r.onupgradeneeded=()=>r.result.createObjectStore('texts');r.onsuccess=()=>resolve(r.result);r.onerror=r.onblocked=reject});
 await new Promise((resolve,reject)=>{const r=db22.transaction('texts').objectStore('texts').openCursor(IDBKeyRange.bound(ns,ns+'\uffff'));r.onerror=reject;r.onsuccess=()=>{const c=r.result;if(!c)return resolve();const id=c.key.slice(ns.length);if(ids.has(id))put22(id,c.value);c.continue()}});
 }catch{}notify22()
})();
async function write22(id,raw){
 await ready22;
 if(db22){
  await new Promise((resolve,reject)=>{const t=db22.transaction('texts','readwrite'),store=t.objectStore('texts');t.oncomplete=resolve;t.onabort=reject;if(raw)store.put(raw,ns+id);else store.delete(ns+id)});
  if(!raw)localStorage.removeItem(ns+id)
 }else if(raw)localStorage.setItem(ns+id,raw);else localStorage.removeItem(ns+id);
 put22(id,raw)
}
function saved16(id){return cache22.get(id)}
$('Load22').onclick=()=>{if($('Paste22').value.trim()){render($('Paste22').value,'Pasted text',true);$('Paste22').value=''}};

$('Script').onchange=switch16;
$('Keep').onclick=async()=>{
 if(!local||!lines.length)return hint('Open your own TXT or LRC first.');
 if(times.length&&times.length!==lines.length)return hint('Finish timing all lines before saving.');
 try{
  const raw=serial16();
  if(raw.length>200000)return hint('File too large.');
  const key=record;await write22(key,raw);notify22();if(record!==key)return;
  localStorage.removeItem(ns+'offset:'+record+':Saved file');
  render(raw,'Saved file',true);hint('Saved on this browser for this recording.')
 }catch{hint('Cannot save here. Check browser storage.')}
};
$('Delete').onclick=async()=>{
 if(!saved16(record))return hint('No saved file here.');
 if(!confirm('Remove the local lyrics for this recording?'))return;
 try{await write22(record,null);notify22()}catch{return hint("Storage unavailable")}localStorage.removeItem(ns+'offset:'+record+':Saved file');render('','')
};
$('Batch').onchange=async()=>{
 const files=Array.from($('Batch').files),turn=serial;
 $('Batch').value='';
 const ids=new Set(window.SOUNDAURA_CATALOG.map(s=>s.id)),seen=new Map();
 for(const f of files){
  const m=f.name.match(/^([a-f0-9]{14})\.(txt|lrc)$/i);
  if(m&&ids.has(m[1].toLowerCase())){const id=m[1].toLowerCase();seen.set(id,seen.has(id)?null:f)}
 }
 let n=0,updated=false;
 for(const [id,f] of seen){
  if(turn!==serial){notify22();return;}
  if(!f||f.size>200000||saved16(id))continue;
  try{
   const raw=await f.text();
   if(turn!==serial){notify22();return;}
   if(!raw.trim()||/[\x00\uFFFD]/.test(raw)||saved16(id))continue;
   await write22(id,raw);n++;if(id===record)updated=true
  }catch{break}
 }
 notify22();if(updated&&!lines.length)render(saved16(record),'Saved file',true);
 hint(n+' saved · '+(files.length-n)+' skipped (name, existing, duplicate, size or storage).')
};
$('Map').onclick=()=>{
 const records=window.SOUNDAURA_CATALOG.filter(s=>/^[a-f0-9]{14}$/.test(s.id));
 const csv=v=>{let text=String(v??'');if(/^\s*[=+@-]/.test(text))text="'"+text;return '"'+text.replace(/"/g,'""')+'"'};
 const rows=[['LRC filename','Title','Artist','Version','Duration','Saved here'],...records.map(s=>[s.id+'.lrc',s.title,s.artist,s.version,fmt(s.duration),saved16(s.id)?'Yes':'No'])];
 const link=document.createElement('a');
 link.href=URL.createObjectURL(new Blob(['\uFEFF'+rows.map(r=>r.map(csv).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
 link.download='SoundAura-Recording-IDs.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000)
};

function frame(){
 if(!box.open||!song)return;
 const on=same(),t=audio.currentTime;
 $('Play').disabled=!on;$('Play').textContent=audio.paused?'Play':'Pause';
 $('Clock').textContent=on?fmt(t):'Preview';
 if(sync&&local)$('Retime').hidden=!on;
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
 $('Retime').hidden=!sync||!local||!same();
 $('Tap').hidden=!local||sync||!same()||!lines.length||times.length===lines.length;
 $('Tap').textContent=times.length?'Stamp '+(times.length+1)+' / '+lines.length:'Time first line';
 $('Undo').hidden=!times.length;$('Export').hidden=!local||(!sync&&(!times.length||times.length!==lines.length));
}
function render(raw,origin,own=false){
 if(typeof raw!=='string'||raw.length>200000)return hint('Choose a smaller UTF-8 text or LRC file.');
 const timed=[],plain=[];let offset=0;
 for(let row of raw.split(/\r?\n/)){
  const tag=row.match(/^\[offset:([+-]?\d+)\]/i);if(tag)offset=+tag[1]/1000;
  const re=/\[(\d{1,3}):(\d{2})(?:[.:](\d{1,3}))?\]/g;
  const tags=[...row.matchAll(re)],txt=row.replace(re,'').replace(/<\d+:\d+(?:\.\d+)?>/g,'').trim();
  if(!txt||/^\[[a-z]+:/i.test(txt))continue;
  plain.push({txt,tagged:tags.length>0});
  for(const m of tags)timed.push({txt,t:+m[1]*60+Number(m[2])+Number('0.'+(m[3]||0))});
 }
 sync=timed.length>0&&plain.every(l=>l.tagged);local=own;times=[];active=-1;follow=true;source=origin;
 lines=(sync?timed.sort((a,b)=>a.t-b.t):plain).slice(0,2500);
 if(sync)lines.forEach(v=>v.t=Math.max(0,v.t-offset));
 delta=0;try{delta=Math.max(-30,Math.min(30,+localStorage.getItem(ns+'offset:'+record+':'+origin)||0))}catch{}
 $('Text').replaceChildren();$('Text').scrollTop=0;
 const frag=document.createDocumentFragment();
 lines.slice(0,2500).forEach(({txt,t})=>{
  const row=document.createElement(sync?'button':'p');row.textContent=txt;
  if(sync)row.onclick=()=>{
   const now=current(),to=Math.max(0,t+delta);
   if(!same()){follow=true;return window.saPlay22?.(record,to)}if(!Number.isFinite(audio.duration))return hint('Start this recording before seeking.');
   if(now.clip&&(to<now.clip.a||to>=now.clip.b))return hint('Outside the selected A–B clip.');
   audio.currentTime=Math.min(audio.duration,to);follow=true;$('Text').children[active]?.classList.remove('sung');active=-1;frame();
  };
  frag.append(row);
 });
 $('Text').append(frag);switch16();$('Keep').hidden=!local||!lines.length;$('Delete').hidden=!saved16(record);$('Tools').open=!lines.length;
 if(!sync&&local&&lines.length){$('Tools').open=true;mark(0)}
 hint(lines.length?origin+(sync?' · Synced · Tap a line to seek':' · Plain text'):'No lyrics here yet. Open a file or find a matching recording.');
 tools();frame();
}
function cancel(){serial++;ctrl?.abort()}
async function open(s,hit){await ready22;
 if(!s)return;
 cancel();$('Paste22').value='';song=s;record=s.clip?.source||s.id;
 const base=window.SOUNDAURA_CATALOG.find(t=>t.id===record)||s;
 $('Title').textContent=s.title;$('Artist').textContent=base.artist+' · '+base.version+' · '+fmt(+base.duration||0);
 $('Query').value='';
 $('Matches').replaceChildren();if(!box.open)box.showModal();render('','');
 $('ID').textContent='Recording ID · '+record;
 box.querySelector('header img').src=window.saArt15?.(base)||'assets/brand/moon10.webp';
 const saved=saved16(record);if(saved){render(saved,'Saved file',true);if(hit){const row=$('Text').children[lines.findIndex(l=>l.txt===hit.txt)];if(row){follow=false;row.classList.add('found22');$('Tools').open=false;requestAnimationFrame(()=>row.scrollIntoView({block:'center'}));hint(sync?'Match · Tap the highlighted line to cue it':'Matching line · plain text')}}return}
 const url=window.SA_LYRIC_FILES?.[record];if(!url)return;
 const turn=serial;ctrl=new AbortController();
 try{
  const r=await fetch(url,{signal:ctrl.signal});if(!r.ok)throw Error();
  const txt=await r.text();if(turn===serial)render(txt,'SoundAura',true)
 }catch{if(turn===serial)hint('Lyric file unavailable. Try another source.')}
}
$('Find').onclick=()=>{
 const list=$('Matches'),q=$('Query').value.trim();list.replaceChildren();if(!clean22(q))return;
 for(const item of window.SOUNDAURA_CATALOG){
  const hit=window.saLines22(item.id,q);if(!hit)continue;
  const b=document.createElement('button');b.type='button';b.textContent=item.title+' · '+hit.txt.slice(0,72);
  b.onclick=()=>open(item,hit);list.append(b);if(list.children.length===30)break
 }
 if(!list.children.length)list.textContent='No saved match yet.'
};
$('Query').onkeydown=e=>{if(e.key==='Enter')$('Find').click()};
$('Import').onclick=()=>$('File').click();
$('File').onchange=async()=>{const f=$('File').files[0];if(!f)return;cancel();const n=serial;$('File').value='';if(f.size>200000)return hint('File too large.');const txt=await f.text();if(n===serial)render(txt,'Local file',true)};
$('Retime').onclick=()=>{
 if(!local||!sync||!same())return;
 const raw=lines.map(x=>x.txt).join('\n');
 render(raw,'Timing draft',true);hint('Play and stamp each line. The last saved copy is unchanged until you save.')
};
$('Tap').onclick=()=>{
 if(!local||sync||times.length>=lines.length||!same()||audio.paused||audio.currentTime<=(times.at(-1)??-1))return hint('Play the song and tap as each line begins.');
 times.push(audio.currentTime);mark(times.length);tools();hint(times.length===lines.length?'Ready to save your timed LRC.':'Tap as the highlighted line begins.');
};
$('Undo').onclick=()=>{times.pop();mark(times.length);tools()};
$('Export').onclick=()=>{const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([serial16()],{type:'text/plain;charset=utf-8'}));link.download=record+'.lrc';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000)};
$('Close').onclick=()=>box.close();box.onclose=()=>{cancel();song=null;lines=[];$('Text').replaceChildren();$('Matches').replaceChildren()};
$('Play').onclick=()=>document.querySelector('.player [data-action="playpause"]')?.click();
$('Follow').onclick=()=>{follow=true;const i=active;active=-1;mark(i)};
for(const ev of ['wheel','touchstart','pointerdown'])$('Text').addEventListener(ev,()=>follow=false,{passive:true});
for(const [id,d] of [['Early',-.5],['Late',.5]])$(id).onclick=()=>{delta=Math.max(-30,Math.min(30,delta+d));try{localStorage.setItem(ns+'offset:'+record+':'+source,String(delta))}catch{}tools();frame()};
for(const ev of ['timeupdate','seeked','pause','play','ratechange'])audio.addEventListener(ev,frame);
audio.addEventListener('loadstart',()=>{if(box.open&&current()&&!same())open(current())});
window.saMoonOpen=open;
})();
