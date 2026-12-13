(() => {
'use strict';
function requestKey(){
 if(crypto.randomUUID)return crypto.randomUUID();
 const b=crypto.getRandomValues(new Uint8Array(16));
 b[6]=(b[6]&15)|64;b[8]=(b[8]&63)|128;
 return Array.from(b,(x,i)=>([4,6,8,10].includes(i)?'-':'')+x.toString(16).padStart(2,'0')).join('');
}
const studio=!!window.SOUNDAURA_ADMIN;
const boot=window.SOUNDAURA_ADMIN || window.SOUNDAURA_BOOTSTRAP;
const opener=document.getElementById('fmOpen');
if(!boot||!opener)return;
const user=boot.user;
const tracks=new Map((window.SOUNDAURA_CATALOG||[]).map(t=>[t.id,t]));
const dialog=document.createElement('dialog');
dialog.id='fmDialog';
dialog.setAttribute('aria-labelledby','fmHeading');
dialog.innerHTML='<header><h2 id="fmHeading">Farmaish</h2><button type="button" aria-label="Close">×</button></header><nav aria-label="Farmaish sections"></nav><section class="fm-content"></section><div role="status"></div>';
document.body.append(dialog);
const nav=dialog.querySelector('nav'), body=dialog.querySelector('section'), message=dialog.querySelector('[role=status]');
const badge=document.getElementById('fmBadge');
let tab=studio?'Queue':'Request a song', data={}, selected='', selection=null, objectUrl='',token=requestKey();
let draft={},refreshSerial=0;
const draftKey='sa:farmaish-draft:'+String(user?.id||'guest');
try{
 const saved=JSON.parse(sessionStorage.getItem(draftKey));
 if(saved && typeof saved.key==='string' && saved.fields){token=saved.key;draft=saved.fields;}
}catch{}
const emptySettings={request_updates:true,greetings:true,discovery:false};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const status=(text,error=false)=>{message.textContent=text;message.dataset.error=String(error);};
const label=t=>[t.title,t.artist,t.version].filter(Boolean).join(' · ');
const textField=(key,title,value='',required=true,max=180)=>`<label>${title}<input name="${key}" maxlength="${max}" ${required?'required':''} value="${esc(value)}"></label>`;
const btn=(action,text,value='')=>`<button type="button" data-fm="${action}" data-value="${esc(value)}">${esc(text)}</button>`;
const tabs=studio?['Queue','Publish / edit']:['Request a song','My Requests','Inbox','Settings'];
function navBar(){nav.innerHTML=tabs.map(name=>`<button type="button" data-tab="${name}" aria-current="${name===tab}">${esc(studio?(name==='Queue'?'Listener requests':'Upload or edit a song'):name)}${name==='Inbox'&&unread()?' ('+unread()+')':''}</button>`).join('');}
function unread(){return (data.alerts||[]).filter(a=>!Number(a.is_read)).length;}
function paintBadge(n=studio?(data.rows||[]).filter(r=>r.status==='Pending').length:unread()){badge.textContent=n?String(n):'';opener.setAttribute('aria-label',n?'Farmaish, '+n+(studio?' pending':' unread'):'Farmaish');}
async function api(action,payload){
 const headers={'Accept':'application/json','X-SoundAura-Account':String(user.id)};
 const options={credentials:'same-origin',cache:'no-store',headers};
 if(payload!==undefined){options.method='POST';headers['X-CSRF-Token']=boot.csrf;
   if(payload instanceof FormData)options.body=payload;
   else{headers['Content-Type']='application/json';options.body=JSON.stringify(payload);}
 }
 const res=await fetch('api/farmaish.php?action='+action,options);
 let json;try{json=await res.json();}catch{throw Error(res.status===413?'Upload exceeds the hosting size limit.':'SoundAura could not finish the request. Try again.');}
 if(!res.ok||!json.ok)throw Error(json.error||'Could not save. Please retry.');
 return json;
}
async function refresh(){
 const seq=++refreshSerial;
 const incoming=await api(studio?'queue':'mine');
 if(seq!==refreshSerial)return;
 data=incoming;for(const t of data.recordings||[])if(!tracks.has(t.id))tracks.set(t.id,t);
 paintBadge();
}
function revoke(){if(objectUrl){URL.revokeObjectURL(objectUrl);objectUrl='';}}
function saveDraft(){
 const f=body.querySelector('#fmRequest');
 if(f){
   draft=Object.fromEntries(new FormData(f));
   try{sessionStorage.setItem(draftKey,JSON.stringify({key:token,fields:draft}));}catch{}
 }
}
function search(query,artist='',version=''){
 const words=query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
 if(!words.length)return [];
 const rows=[...tracks.values()].map(t=>{const full=label(t).toLocaleLowerCase();
   if(!words.every(w=>full.includes(w)))return null;
   const score=(artist&&full.includes(artist.toLocaleLowerCase())?2:0)+(version&&full.includes(version.toLocaleLowerCase())?1:0);
   return {t,score};
 }).filter(Boolean);
 return rows.sort((a,b)=>b.score-a.score).slice(0,8).map(r=>r.t);
}
function matches(items,action){
 return items.map(t=>`<button type="button" class="fm-match" data-fm="${action}" data-value="${esc(t.id)}">${esc(label(t))}</button>`).join('');
}
function requestForm(){
 body.innerHTML=`<form id="fmRequest">${textField('title','Song title',draft.title)}${textField('artist','Artist',draft.artist)}${textField('rendition','Which rendition?',draft.rendition)}<small>For example, original studio, instrumental, or a particular live concert.</small><div id="fmMatches"></div><label>Note (optional)<textarea name="note" maxlength="800">${esc(draft.note)}</textarea></label>${textField('reference_url','Reference link (optional)',draft.reference_url,false,1000)}<button type="submit">Send farmaish</button></form>`;
 const f=body.querySelector('form');f.elements.reference_url.type='url';
 const title=f.elements.namedItem('title');
 function update(){const items=search(title.value,f.elements.artist.value,f.elements.rendition.value);f.querySelector('#fmMatches').innerHTML=items.length?'<h3>Already on SoundAura · Play</h3>'+matches(items,'play'):'';}
 f.addEventListener('input',()=>{saveDraft();update();});update();
}
function requestList(){
 body.innerHTML=(data.requests||[]).map(r=>`<article><b>${esc(r.title)}</b><p>${esc(r.artist)} · ${esc(r.rendition)}</p><span class="fm-badge">${esc(r.status)}</span> ${r.status==='Available'?btn('play','Play now',r.track_id):''}</article>`).join('')||'<p>Your first farmaish will appear here.</p>';
}
function inbox(){
 let feed=(data.alerts||[]).map(a=>`<article><b>${a.status==='Available'?'Tumhari farmaish aa gayi ♫':esc(a.status)}</b><p>${esc(a.title)} · ${esc(a.rendition)}</p>${a.status==='Available'?btn('alertPlay','Play now',a.id):''} ${btn('read',Number(a.is_read)?'Mark unread':'Mark read',a.id)}</article>`).join('');
 if(data.settings?.discovery){
   const pick=window.SoundAuraIntelligence?.recommend?.([...tracks.values()],{mode:'Surprise',limit:1,favorites:[],history:[],counts:{},refresh:Math.floor(Date.now()/86400000)})?.[0];
   if(pick&&tracks.has(pick.id))feed+='<article><b>Discovery suggestion</b><p>'+esc(label(tracks.get(pick.id)))+'</p>'+btn('play','Listen',pick.id)+'</article>';
 }
 body.innerHTML=feed||'<p>Your request updates will appear here.</p>';
}
function settings(){
 const prefs=data.settings||emptySettings;
 body.innerHTML='<form id="fmSettings">'+Object.entries({request_updates:'Request updates in my inbox',discovery:'Discovery suggestions in my inbox',greetings:'Welcome and continue-listening toasts'}).map(([k,name])=>`<label><input type="checkbox" name="${k}" ${prefs[k]?'checked':''}> ${name}</label>`).join('')+'<button type="submit">Save preferences</button></form>';
}
function audioUrl(t){return t.hostedAudio||window.SOUNDAURA_MEDIA?.resolve(t)||t.storage?.publicUrl||'';}
function ownerQueue(){
 const rows=data.rows||[];
 body.innerHTML='<label>Status<select id="fmFilter">'+['Open','Pending','In Review','Available','Declined','All'].map(v=>'<option>'+v+'</option>').join('')+'</select></label><div id="fmRows"></div>';
 function draw(){const filter=body.querySelector('#fmFilter').value;
   const visible=rows.filter(r=>filter==='All'||r.status===filter||(filter==='Open'&&['Pending','In Review'].includes(r.status)));
   body.querySelector('#fmRows').innerHTML=visible.map(r=>`<article><b>${esc(r.title)}</b><p>${esc(r.artist)} · ${esc(r.rendition)}</p><small>${esc(r.display_name)} · ${esc(r.status)}</small><p>${esc(r.note)}</p>${/^https?:\/\//i.test(r.reference_url)?'<p><a target="_blank" rel="noopener noreferrer" href="'+esc(r.reference_url)+'">Reference link</a></p>':''}${['Pending','In Review'].includes(r.status)?btn('manage','Review request',r.id):''}</article>`).join('')||'<p>No requests with this status.</p>';
 }body.querySelector('select').onchange=draw;draw();
}
function manage(id){
 const r=data.rows.find(x=>String(x.id)===String(id));if(!r)return;
 selection=r;selected='';
 body.innerHTML=`<h3>${esc(r.title)}</h3><p>${esc(r.artist)} · ${esc(r.rendition)}</p><p>${esc(r.note)}</p>${textField('search','Find the exact recording',r.title,false)}<div id="fmMatches"></div><div id="fmPreview"></div><div class="fm-actions">${r.status==='Pending'?btn('transition','In Review','In Review'):''}${btn('transition','Decline','Declined')}${btn('newForRequest','Upload recording')}${btn('back','Back to queue')}</div>`;
 const f=body.querySelector('input');function update(){selected='';body.querySelector('#fmPreview').replaceChildren();body.querySelector('#fmMatches').innerHTML=matches(search(f.value,r.artist,r.rendition),'select');}f.oninput=update;update();
}
function preview(id){
 const t=tracks.get(id);if(!t)return;selected='';
 const node=body.querySelector('#fmPreview');node.innerHTML='<b>'+esc(label(t))+'</b><audio controls preload="none"></audio><small>Listen to confirm the rendition, then mark it available.</small>'+btn('transition','Mark available','Available');
 const button=node.querySelector('button');button.disabled=true;
 const audio=node.querySelector('audio');audio.src=audioUrl(t);
 audio.onplaying=()=>{selected=id;button.disabled=false;};
 audio.onerror=()=>{selected='';button.disabled=true;status('This source could not play. Choose another or upload the MP3.',true);};
}
function publishForm(t=null){
 revoke();const edit=!!t;const r=selection||{};
 body.innerHTML='<label>Find a recording to edit<input id="fmEditSearch" type="search"></label><div id="fmEditMatches"></div><h3>'+(edit?'Edit recording':'Publish recording')+'</h3><form id="fmPublish">'+
 textField('title','Title',t?.title||r.title)+textField('artist','Artist',t?.artist||r.artist)+textField('version','Rendition / version',t?.version||r.rendition||'Original')+textField('genre','Genre',t?.genre||'Unclassified')+textField('mood','Mood',t?.mood||'Unclassified')+
 (edit?'':'<label>Audio · MP3 (up to 64 MiB)<input type="file" name="audio" accept="audio/mpeg,.mp3" required></label><audio controls preload="metadata"></audio>')+
 '<label>Cover (optional, up to 5 MiB)<input type="file" name="cover" accept="image/jpeg,image/png,image/webp"></label><button type="submit">'+(edit?'Save changes':'Publish recording')+'</button></form>';
 const f=body.querySelector('form');f.dataset.track=t?.id||'';
 const searchBox=body.querySelector('#fmEditSearch');searchBox.oninput=()=>body.querySelector('#fmEditMatches').innerHTML=matches(search(searchBox.value),'edit');
 if(!edit){const a=f.querySelector('audio');const submit=f.querySelector('button');submit.disabled=true;
   f.elements.audio.onchange=()=>{revoke();submit.disabled=true;const file=f.elements.audio.files[0];if(!file)return;
     if(file.size>64*1024*1024){status('MP3 exceeds 64 MiB.',true);return;}
     objectUrl=URL.createObjectURL(file);a.src=objectUrl;a.load();
   };a.oncanplay=()=>{submit.disabled=!(Number.isFinite(a.duration)&&a.duration>0);};
   a.onerror=()=>{submit.disabled=true;status('This file could not be decoded.',true);};
 }
}
function render(){revoke();navBar();
 if(tab==='Queue')ownerQueue();else if(tab==='Publish / edit')publishForm();
 else if(tab==='Request a song')requestForm();else if(tab==='My Requests')requestList();else if(tab==='Inbox')inbox();else settings();
}
async function open(target){
 if(!user){window.SoundAuraAccount?.open();return;}
 if(!dialog.open)dialog.showModal();
 body.replaceChildren();nav.replaceChildren();status('Loading…');
 tab=target||tab;
 try{await refresh();render();status('');}catch(e){status(e.message,true);}
}
dialog.addEventListener('keydown',e=>e.stopPropagation());
dialog.querySelector('header button').onclick=()=>dialog.close();
dialog.addEventListener('close',()=>{saveDraft();revoke();});
opener.onclick=()=>open();
window.SoundAuraFarmaishSettings=()=>open('Settings');
nav.onclick=async e=>{
 const target=e.target.dataset.tab;if(!target)return;
 saveDraft();selection=null;tab=target;status('');render();
 if(['Inbox','My Requests','Queue'].includes(target)){
   try{await refresh();if(tab===target && !selection)render();}catch(err){status(err.message,true);}
 }
};
function play(id){
 const t=tracks.get(id);if(!t){status('Reload the player to load this recording.',true);return;}
 dialog.close();window.SoundAuraFarmaishPlay(t);
}
body.addEventListener('click',async e=>{
 const b=e.target.closest('[data-fm]');if(!b)return;const action=b.dataset.fm,v=b.dataset.value;
 try{
   if(action==='play'){play(v);return;}
   if(action==='manage'){manage(v);return;}
   if(action==='select'){preview(v);return;}
   if(action==='edit'){publishForm(tracks.get(v));return;}
   if(action==='back'){selection=null;ownerQueue();return;}
   if(action==='newForRequest'){tab='Publish / edit';render();return;}
   b.disabled=true;
   if(action==='read'||action==='alertPlay'){
     const a=data.alerts.find(x=>String(x.id)===String(v));
     if(action==='alertPlay'){play(a.track_id);}
     await api('read',{id:Number(v),read:action==='alertPlay'||!Number(a.is_read)});
   }else if(action==='transition'){
     if(v==='Declined'&&!confirm('Decline this rendition request?'))return;
     await api('status',{id:Number(selection.id),revision:Number(selection.revision),status:v,track_id:selected});
     selection=null;
   }
   await refresh();render();status('Updated.');
 }catch(err){status(err.message,true);}finally{b.disabled=false;}
});
body.addEventListener('submit',async e=>{
 e.preventDefault();const f=e.target,button=f.querySelector('[type=submit]');button.disabled=true;status('Saving…');
 try{
   if(f.id==='fmRequest'){
     await api('submit',{...Object.fromEntries(new FormData(f)),key:token});token=requestKey();draft={};sessionStorage.removeItem(draftKey);tab='My Requests';render();
   }else if(f.id==='fmSettings'){
     const prefs={};for(const k of Object.keys(emptySettings))prefs[k]=f.elements[k].checked;
     await api('settings',prefs);window.saNoticeSettings=prefs;
   }else if(f.id==='fmPublish'){
     const payload=new FormData(f),id=f.dataset.track;
     if(id)payload.set('track_id',id);else payload.set('duration',String(f.querySelector('audio').duration));
     const answer=await api(id?'edit':'publish',payload);
     // Refresh server-rendered catalogue before linking this track to a request.
     sessionStorage.setItem('sa:fmPublished',JSON.stringify({id:answer.id,request:selection?.id||null,upload:!id}));
     location.reload();return;
   }
   await refresh();render();status('Saved.');
 }catch(err){status(err.message,true);}finally{button.disabled=false;}
});
// In-app request alerts only. Never request browser permissions automatically.
if(user&&!studio){
 const key='sa:inbox-invite:'+user.id;
 let active=0,events=0,shown=false;
 function offer(){
  if(shown||document.hidden||dialog.open||window.saNoticeSettings?.request_updates!==false||
     !window.saNoticeSettings?.greetings||document.querySelector('#modalShade.open,#immersive.open')||
     (active<300&&events<2)||Math.random()>.35)return;
  const host=document.getElementById('toasts');
  if(!host||host.childElementCount)return;
  try{
   if(Date.now()-Number(localStorage.getItem(key)||0)<30*86400000)return;
   localStorage.setItem(key,String(Date.now()));
  }catch{return}
  shown=true;
  const box=document.createElement('div');box.className='toast invite';
  box.innerHTML='Farmaish ka jawaab Inbox mein paana chahoge? <button>Settings</button> <button aria-label="Dismiss">×</button>';
  box.firstElementChild.onclick=()=>{box.remove();open('Settings')};
  box.lastElementChild.onclick=()=>box.remove();
  host.append(box);setTimeout(()=>box.remove(),14000);
 }
 document.addEventListener('sa-enjoy',()=>{events++;setTimeout(offer,5500)});
 setInterval(()=>{if(!document.hidden&&!document.getElementById('audio')?.paused){active+=30;if(active%120===0)offer()}},30000);
}
if(studio){
 const upload=document.querySelector('#uploadPanel');
 if(upload){upload.innerHTML='<h2>Upload a song</h2><p>Choose an MP3 and optional cover. Published songs appear in All Songs.</p><button id="fmStudioUpload">Upload or edit a song</button>';upload.querySelector('button').onclick=()=>{selection=null;open('Publish / edit');};}
 const saved=sessionStorage.getItem('sa:fmPublished');if(saved){
   sessionStorage.removeItem('sa:fmPublished');try{
     const result=JSON.parse(saved);open('Queue').then(()=>{if(result.request&&data.rows?.some(r=>String(r.id)===String(result.request))){manage(result.request);preview(result.id);}status((result.upload?'MP3 stored on Hostinger. Identical audio uses the same catalogue ID. ':'Recording updated. ')+(result.request?'Preview it to complete the request.':'It is now in the player catalogue.'));});
   }catch{}
 }
}
if(user){
 const update=()=>{if(!document.hidden&&!dialog.open)api(studio?'count&studio=1':'count').then(r=>{if(!dialog.open)paintBadge(r.count);}).catch(()=>{});};
 update();window.addEventListener('focus',update);setInterval(update,60000);
}
})();
