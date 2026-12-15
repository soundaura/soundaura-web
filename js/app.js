/* SoundAura player with local-first and public-GitHub media resolver.
   Media availability and permitted distribution remain external constraints. */
(() => {
'use strict';
const songs = Array.isArray(window.SOUNDAURA_CATALOG) ? window.SOUNDAURA_CATALOG : [];
// Local metadata corrections from SoundAura Studio are applied before search/indexing.
const META_KEY='soundaura-metadata-overrides-v1';
const serverBoot=window.SOUNDAURA_BOOTSTRAP||null;
const published=window.SOUNDAURA_PUBLISHED_OVERRIDES||{};
for(const track of songs){const c=published[track.id];if(!c)continue;
  for(const field of ['title','artist','genre','mood','version','album'])if(typeof c[field]==='string'&&c[field].trim())track[field]=c[field].trim();
  if(c.reviewed===true)track.metadataReview='reviewed-server';
}
// Public media URLs are optional and only for content with distribution permissions.
const approvedSources=window.SOUNDAURA_APPROVED_SOURCES||{};
try { const corrections=serverBoot?.user ? {} : JSON.parse(localStorage.getItem(META_KEY)||'{}');
  for(const track of songs){ const c=corrections[track.id];if(!c)continue;
    for(const field of ['title','artist','genre','mood','version','album']) {
      if(typeof c[field]==='string' && c[field].trim())track[field]=c[field].trim();
    }
    if(c.reviewed===true)track.metadataReview='reviewed-local';
  }
} catch(e){console.warn('Metadata corrections unavailable',e)}
const byId = new Map(songs.map(x=>[x.id,x]));
const aura=window.SoundAuraIntelligence||null;
const getKundali=s=>aura?.metadataFor(s?.clip?.source||s?.id)||null;
let auraMode='For You',auraRefreshNumber=0;
function auraContext(extra={}){return {mode:auraMode,limit:15,favorites:[...st.favorites],history:st.history,counts:st.counts,currentId:st.currentId,hour:new Date().getHours(),refresh:auraRefreshNumber,...extra};}
function auraPicks(mode=auraMode,limit=15,extra={}){return aura?.recommend(songs,auraContext({mode,limit,personal9:affinity9(),...extra}))||[];}
window.saForYou9=()=>auraPicks('For You',48,{refresh:++auraRefreshNumber}).map(p=>byId.get(p.id)).filter(Boolean);
function renderAura(){const cards=$('auraCards');if(!cards||!aura)return;
 shown9=auraPicks(auraMode,15);const picks=shown9.slice(0,6),desc=aura.MODES[auraMode]?.subtitle||'A music discovery mix';
 $('auraSubline').textContent=auraMode+' · '+desc;
 $('auraCoverage').textContent='Only source-backed release details are marked researched.';
 cards.innerHTML=picks.map(p=>{const s=byId.get(p.id),meta=getKundali(s)||{};
  return `<div class="aura-pick"><button class="aura-pick-main" data-action="play-song" data-id="${esc(s.id)}" title="Play ${esc(s.title)}"><img ${imgAttr(s)} alt=""><span><b>${esc(s.title)}</b><small>${esc(s.artist)} · ${esc(s.version)}</small><em>${esc(p.reason)}</em></span></button><button class="aura-more" data-action="details" data-id="${esc(s.id)}" title="Open Dhun Diary">ⓘ</button></div>`
 }).join('')||'<p class="empty-hint">This mood has no confident matches yet; try For You or Surprise.</p>';
}
function startAura(mode=auraMode){const picks=mode===auraMode&&shown9.length?shown9:auraPicks(mode,15);if(!picks.length){toast('No matching songs for this mood. Try For You.');return;}
 const ids=picks.map(x=>x.id);playingMix9={mode,ids};prepareQueue(ids,ids[0]);playSong(ids[0],{fromQueue:true,queueIndex:0});toast(`${mode}: ${ids.length} unique song families queued.`,'success');}

const families=new Map();for(const x of songs)if(x.familyId){if(!families.has(x.familyId))families.set(x.familyId,[]);families.get(x.familyId).push(x)}

const DEFAULT='assets/brand/default-cover.webp';
const KEY='soundaura-preview-v1';

const $ = (id)=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icons={
 audio:'<path d="M3 10v4m4-8v12m4-15v18m4-13v8m4-11v14m4-10v6"/>',music:'<path d="M9 18V5l12-2v13"/><ellipse cx="6" cy="18" rx="3" ry="2"/><ellipse cx="18" cy="16" rx="3" ry="2"/>',play:'<path d="m8 5 11 7-11 7z"/>',pause:'<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',next:'<path d="m5 5 10 7-10 7zM18 5v14"/>',prev:'<path d="m19 5-10 7 10 7zM6 5v14"/>',shuffle:'<path d="m18 14 4 4-4 4M18 2l4 4-4 4M2 18h3c6 0 7-12 13-12h4M2 6h3c3 0 4 3 6 6m3 5c2 1 3 1 4 1h4"/>',repeat:'<path d="m17 2 4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4m14-1v2a3 3 0 0 1-3 3H3"/>',heart:'<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>',plus:'<path d="M12 5v14M5 12h14"/>',x:'<path d="M18 6 6 18M6 6l12 12"/>',menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',folder:'<path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10H3z"/>',history:'<path d="M3 12a9 9 0 1 0 2-6M3 3v5h5M12 7v6l4 2"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',download:'<path d="M12 3v13m-5-5 5 5 5-5M4 17v4h16v-4"/>',list:'<path d="M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1"/>','list-plus':'<path d="M8 6h12M8 12h8M8 18h5M3 6h1M3 12h1M3 18h1M19 16v6m-3-3h6"/>',book:'<path d="M4 4h15v17H5a2 2 0 0 1 0-4h14M5 4a2 2 0 0 0-2 2v13"/>',hourglass:'<path d="M6 3h12M6 21h12M7 3c0 6 10 6 10 9s-10 3-10 9M17 3c0 6-10 6-10 9s10 3 10 9"/>',radio:'<circle cx="12" cy="12" r="2"/><path d="M5 5a10 10 0 0 0 0 14M19 5a10 10 0 0 1 0 14M9 9a4 4 0 0 0 0 6m6-6a4 4 0 0 1 0 6"/>',import:'<path d="M12 2v13m-4-4 4 4 4-4M4 19h16"/>',share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m9 11 6-5m-6 8 6 4"/>',palette:'<path d="M12 3a9 9 0 1 0 0 18h2a2 2 0 0 0 2-2c0-1.6-1-2.2-1-3 0-1 1-2 2-2h2a3 3 0 0 0 3-3 9 9 0 0 0-10-8Z"/><circle cx="7" cy="10" r="1"/><circle cx="10" cy="6" r="1"/><circle cx="16" cy="7" r="1"/>',settings:'<circle cx="12" cy="12" r="3"/><path d="m10 2 1 3m3-3-1 3m8 5-3 1m3 3-3-1m-8 9 1-3m3 3-1-3M2 10l3 1m-3 3 3-1"/>','chevron-down':'<path d="m6 9 6 6 6-6"/>','chevron-right':'<path d="m9 6 6 6-6 6"/>',layers:'<path d="m12 3 9 5-9 5-9-5zm-9 9 9 5 9-5m-18 5 9 5 9-5"/>',compass:'<circle cx="12" cy="12" r="9"/><path d="m15 9-2 5-4 1 2-5z"/>',leaf:'<path d="M20 4C8 4 4 9 4 16c0 3 2 4 5 4 7 0 11-7 11-16ZM5 19c2-5 6-9 11-11"/>',activity:'<path d="M2 12h5l3-8 4 16 3-8h5"/>',sparkles:'<path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z"/>',users:'<circle cx="9" cy="8" r="3"/><path d="M3 21v-4a6 6 0 0 1 12 0v4M17 5a4 4 0 0 1 0 7m1 3a5 5 0 0 1 3 5"/>',headphones:'<path d="M3 14v-3a9 9 0 0 1 18 0v3M3 14h4v8H5a2 2 0 0 1-2-2zm18 0h-4v8h2a2 2 0 0 0 2-2z"/>',more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',sliders:'<path d="M4 21V14M4 10V3m8 18v-9m0-4V3m8 18v-5m0-4V3M1 14h6m2-6h6m2 8h6"/>',maximize:'<path d="M8 3H3v5m0-5 7 7M16 21h5v-5m0 5-7-7"/>',volume:'<path d="M4 9h4l5-5v16l-5-5H4zM17 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>','arrow-right':'<path d="M4 12h16m-6-6 6 6-6 6"/>',bookmark:'<path d="M5 4h14v18l-7-5-7 5z"/>',dice:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8" cy="8" r="1"/><circle cx="16" cy="16" r="1"/><circle cx="12" cy="12" r="1"/>',refresh:'<path d="M20 8a8 8 0 0 0-14-3L3 8m0-5v5h5m-4 8a8 8 0 0 0 14 3l3-3m0 5v-5h-5"/>'};
icons.menu='<path d="M4 7h16M4 12h16M4 17h16"/>';
icons.edit='<path d="M12 20h9M16 4l4 4L8 20H4v-4z"/>';icons.trash='<path d="M3 6h18M8 6V4h8v2m3 0-1 15H6L5 6M10 10v7m4-7v7"/>';
const icon = (name)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true">${icons[name]||icons.music}</svg>`;
const decorate = node => node.querySelectorAll('[data-i]').forEach(el=>{el.innerHTML=icon(el.dataset.i);delete el.dataset.i;});
const defaultLists={};
const legacyStarterNames=new Set(['Chandan Daas 🌙','Driving 🚙','Ishq 💕','Rain 🌧️','Reverb 🎧','Sham-E-Ghazal 💗','Talat Mahmood 🌹']);
function personalLists(value){
 const out=Object.create(null);if(!value||typeof value!=='object'||Array.isArray(value))return out;
 for(const [name,ids] of Object.entries(value)){
  if(typeof name!=='string'||name.length>80||!Array.isArray(ids))continue;
  // Remove empty demo starters only; never discard a list containing the owner's tracks.
  const clean=ids.filter(id=>byId.has(id)).slice(0,1500);
  if(legacyStarterNames.has(name)&&clean.length===0)continue;
  out[name]=clean;
 }return out;
}
function loadSaved(){
  if(serverBoot?.user){
    const base='soundaura-account-'+serverBoot.user.id;
    if(sessionStorage.getItem(base+'-pending')==='1'){try{return JSON.parse(sessionStorage.getItem(base+'-cache')||'{}')}catch{}}
    if(serverBoot.state && typeof serverBoot.state==='object')return serverBoot.state;
    try{return JSON.parse(sessionStorage.getItem(base+'-cache')||'{}')}catch{return {}}
  }
  try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch{return {}}
}
const stored=loadSaved();
// A clip carries catalog coordinates only. Resolve all media and metadata locally.
const clipNames={...stored.clipNames};const savedClips=new Set();
function makeClip(id){
 if(typeof id!=='string'||id.length>80)return null;
 const m=/^ab_([A-Za-z0-9_-]+)_(\d{1,9})_(\d{1,9})$/.exec(id);
 if(!m)return null;
 const src=byId.get(m[1]), a=+m[2]/1000,b=+m[3]/1000;
 if(!src||src.clip||+m[3]-m[2]<500||b>86400||(src.duration>0&&b>Number(src.duration)+2))return null;
 const clock=t=>fmt(t)+(t%1?'.'+String(Math.round(t*1000)%1000).padStart(3,'0').replace(/0+$/,''):'');
 return {...src,id,clip:{source:src.id,a,b},duration:b-a,title:clipNames[id]||src.title+' · '+clock(a)+'–'+clock(b),version:'A–B clip'};
}
function registerClip(id,persist){
 const s=byId.get(id)?.clip?byId.get(id):makeClip(id);if(!s)return false;
 if(!byId.has(id))byId.set(id,s);
 if(persist&&!savedClips.has(id)){
  savedClips.add(id);songs.push(s);
  if(readyIndex){findFields.set(id,indexSong(s));document.dispatchEvent(new CustomEvent('sa-clip-added',{detail:s}))}
 }
 return true;
}
let readyIndex=false;
for(const id of Array.isArray(stored.clips)?stored.clips:[])registerClip(id,true);
for(const id of [stored.last?.id,...(Array.isArray(stored.history)?stored.history:[]),...(Array.isArray(stored.queue)?stored.queue:[])])
 if(!byId.has(id))registerClip(id,false);

const EQ_FREQS=[32,64,125,250,500,1000,2000,4000,6000,8000,12000,16000];
const EQ_PRESETS={
 'Flat':[0,0,0,0,0,0,0,0,0,0,0,0],
 'Warm':[2.5,2,1.5,1,0.5,0,-0.5,0,0,0.5,1,1],
 'Bass Boost':[4.5,4,3,2,1,0,0,0,0,0,0,0],
 'Vocal Clarity':[-2,-1.5,-1,-.5,0,1,2.5,3,1.5,0.5,0,0],
 'Soft Ghazal':[1.5,1,0.5,0,0,0.5,1.5,2,1.5,0.5,0,0],
 'Live Mehfil':[1,1.5,0.5,0,0.5,1,1,1.5,1,0.5,0,0],
 'Treble Lift':[-1,-1,0,0,0,0,0.5,1.5,2,2.5,3,3],
 'Night Listening':[1,1.5,1,0.5,0,0,-1,-1.5,-2,-2.5,-3,-3]
};
function normalizeEQ(arr){return EQ_FREQS.map((_,i)=>Math.max(-12,Math.min(12,Number(arr?.[i])||0)));}
const ACCENTS={cyan:['#37d6e5','#0b839b','#30a1ca'],mint:['#62e9ae','#198d72','#45bba6'],violet:['#c5a1ff','#8055bf','#977bec'],rose:['#ff92bb','#b84979','#e775ae'],amber:['#efc87b','#ac7c30','#deab4c'],blue:['#77baff','#336fbc','#528fea']};
const defaultSections={hero:true,discover:true,songs:true,extras:true};
const defaults={layout:'balanced',accent:'cyan',fontScale:100,density:'normal',theme:'dark',leftOpen:true,rightOpen:true,leftWidth:232,rightWidth:303,sections:defaultSections,cards:{queue:true,now:true}};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,Number(x)||a));

const st={view:'all',playlist:'',search:'',mood:'',genre:'',limit:30,theme:['light','dark','auto'].includes(stored.theme)?stored.theme:'dark',favorites:new Set((stored.favorites||[]).filter(id=>byId.has(id))),lists:personalLists(stored.lists),history:(stored.history||[]).filter(id=>byId.has(id)),counts:stored.counts||{},currentId:'',queue:[],index:-1,repeat:0,shuffle:false,volume:stored.volume??.8,muted:false,playing:false,playbackError:false,local:new Map(),pendingId:null,objectUrl:null,speed:clamp(stored.speed??1,.5,2),resume:stored.resume!==false,last:stored.last||{},eq:normalizeEQ(stored.eq),eqPreset:stored.eqPreset||'Flat',eqCustom:stored.eqCustom&&typeof stored.eqCustom==='object'?stored.eqCustom:{},layout:'balanced',accent:'cyan',fontScale:100,density:'normal',tableHeight:375,leftOpen:stored.leftOpen!==false,rightOpen:stored.rightOpen!==false,leftWidth:clamp(stored.leftWidth||232,180,380),rightWidth:clamp(stored.rightWidth||303,235,440),sections:{...defaultSections},cards:{...defaults.cards},context:null,filters:[],analyser:null,drawHandle:0,visualizerOn:true,
 shuffleBag:[],shuffleTrail:[],previousTrail:[],positions:stored.positions&&typeof stored.positions==='object'?stored.positions:{},
 playOnce:false,playedInSession:[],playlistSource:'',localStatus:'unconnected',queueShowLimit:60,popup:null,sleepTimer:null};
const audio=$('audio');
// All player surfaces use time relative to A. The native element uses source time.
function playLength(){return current()?.clip?current().duration:audio.duration}
function playTime(){
 const c=current()?.clip;
 return c?Math.max(0,Math.min(c.b,audio.currentTime)-c.a):audio.currentTime;
}
function seekPlay(t){
 const c=current()?.clip;
 audio.currentTime=c?c.a+Math.max(0,Math.min(t,c.b-c.a)):t;
}
let clipTimer=0,finishing=false;
function clipBoundary(){
 clearTimeout(clipTimer);
 const c=current()?.clip;
 if(!c||audio.paused||audio.seeking||finishing||audio.ended)return;
 const left=c.b-audio.currentTime;
 if(left<=0.006){
   finishing=true;
   audio.pause();
   seekPlay(0);
   finishTrack();
   finishing=false;
   return;
 }
 clipTimer=setTimeout(clipBoundary,Math.max(12,Math.min(1000,left*1000/audio.playbackRate)));
}
for(const ev of ['playing','seeked','ratechange','timeupdate'])audio.addEventListener(ev,clipBoundary);
audio.addEventListener('pause',()=>clearTimeout(clipTimer));
document.addEventListener('sa-save-clip',ev=>{
 const {a,b}=ev.detail,s=current();
 if(!s||s.clip||!Number.isFinite(audio.duration)||b>audio.duration||a<0)return;
 const id='ab_'+s.id+'_'+Math.round(a*1000)+'_'+Math.round(b*1000);
 if(!savedClips.has(id)&&savedClips.size>=1500){toast('Clip limit reached.');return}
 const newTitle=prompt('Name your A–B clip',byId.get(id)?.title||makeClip(id)?.title||s.title);if(newTitle===null)return;
 if(!registerClip(id,true)){toast('Check the A and B points.','error');return}
 if(newTitle.trim()){const clip=byId.get(id);clip.title=clipNames[id]=newTitle.trim().slice(0,90);findFields.set(id,indexSong(clip));}
 save();renderTable();ev.detail.saved=true;toast('Saved in A–B Clips','success');
});

const GUEST_HABITS_KEY='soundaura-guest-listening-v1';
const guestHabits=serverBoot?.user?null:(()=>{try{const r=JSON.parse(localStorage.getItem(GUEST_HABITS_KEY)||'{}');return r&&typeof r==='object'&&!Array.isArray(r)?r:{}}catch{return {}}})();
let guestLastPos=0,guestLastId='',guestUnsavedSeconds=0;
function persistGuestHabits(){if(!guestHabits)return;try{localStorage.setItem(GUEST_HABITS_KEY,JSON.stringify(guestHabits))}catch{}}
function guestPlaybackStart(){if(!guestHabits||!st.currentId)return;guestLastId=st.currentId;guestLastPos=playTime()||0;const rec=guestHabits[st.currentId]||{plays:0,seconds:0};rec.plays=(rec.plays||0)+1;rec.lastPlayedAt=new Date().toISOString();guestHabits[st.currentId]=rec;persistGuestHabits();}
function guestListeningTick(){if(!guestHabits||!st.currentId||audio.paused)return;const n=playTime()||0;if(guestLastId!==st.currentId){guestLastId=st.currentId;guestLastPos=n;return;}const diff=n-guestLastPos;guestLastPos=n;if(diff>0&&diff<3){const rec=guestHabits[st.currentId]||{plays:0,seconds:0};rec.seconds=Math.round(((rec.seconds||0)+diff)*10)/10;rec.lastPlayedAt=new Date().toISOString();guestHabits[st.currentId]=rec;guestUnsavedSeconds+=diff;if(guestUnsavedSeconds>=5){persistGuestHabits();guestUnsavedSeconds=0;}}}
const seed=s=>{const t=String(s);let h=2166136261;for(let i=0;i<t.length;i++)h=Math.imul(h^t.charCodeAt(i),16777619);return Math.abs(h)};
let isBooting=true;
function save(){
  if(isBooting || window.saSwitchingLibrary)return;
  const snapshot={clipNames,clips:[...savedClips],theme:st.theme,favorites:[...st.favorites],lists:st.lists,history:st.history.slice(0,80),counts:st.counts,volume:st.volume,resume:st.resume,last:st.last,eq:st.eq,eqPreset:st.eqPreset,eqCustom:st.eqCustom,layout:st.layout,accent:st.accent,fontScale:st.fontScale,density:st.density,tableHeight:st.tableHeight,leftOpen:st.leftOpen,rightOpen:st.rightOpen,leftWidth:st.leftWidth,rightWidth:st.rightWidth,sections:st.sections,cards:st.cards,speed:st.speed,positions:st.positions,queue:st.queue.slice(0,1500),queueIndex:st.index,playOnce:st.playOnce,repeat:st.repeat,shuffle:st.shuffle};
  try{(serverBoot?.user?sessionStorage:localStorage).setItem(serverBoot?.user?'soundaura-account-'+serverBoot.user.id+'-cache':KEY,JSON.stringify(snapshot));if(serverBoot?.user)sessionStorage.setItem('soundaura-account-'+serverBoot.user.id+'-pending','1');window.dispatchEvent(new CustomEvent('soundaura:local-save',{detail:snapshot}));}
  catch{toast('Browser storage is full or unavailable.','error')}
}
function fmt(n){n=Math.max(0,Math.floor(Number(n)||0));return `${Math.floor(n/60)}:${String(n%60).padStart(2,'0')}`}
function cover(song){return song?.art||DEFAULT}
function imgAttr(song){return `src="${esc(cover(song))}" onerror="this.onerror=null;this.src='${DEFAULT}'"`}
function toast(msg,kind=''){while($('toasts').childElementCount>=3)$('toasts').firstElementChild.remove();const node=document.createElement('div');node.className='toast '+kind;node.textContent=msg;$('toasts').append(node);setTimeout(()=>node.remove(),4100)}
function showModal(title,body,footer=''){if(!title.startsWith('Share'))delete $('modalBody').dataset.song9; if(queueOpen && title!=='Your Queue')leaveQueue(); $('modalShade').classList.remove('settings-modal');$('modalTitle').textContent=title;$('modalBody').innerHTML=body;$('modalFooter').innerHTML=footer;$('modalShade').classList.add('open');$('modalShade').setAttribute('aria-hidden','false');decorate($('modalShade')) }
function closeModal(){ if(queueOpen)leaveQueue(); $('modalShade').classList.remove('open','settings-modal');$('modalShade').setAttribute('aria-hidden','true') }
function current(){return byId.get(st.currentId)}
function mobileMode(){return window.matchMedia('(max-width:750px), (max-height:600px) and (orientation:landscape) and (pointer:coarse)').matches;}
let saScrollTicket=0;
function revealSongs(){
 if(st.sections.songs===false){st.sections.songs=true;applyInterface();}
 const target=$('songsSection');if(!target)return;
 clearTimeout(saScrollTicket);
 saScrollTicket=setTimeout(()=>{const host=$('mainContent');const hostRect=host.getBoundingClientRect();const rect=target.getBoundingClientRect();if(rect.top>=hostRect.top && rect.top+100<=hostRect.bottom)return;const next=host.scrollTop+(rect.top-hostRect.top)-7;host.scrollTo({top:Math.max(0,next),behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});},85);
}
function setView(view){if(mobileMode()){ $('sidebar').classList.remove('open');$('drawerBackdrop').classList.remove('show');}st.view=view;st.limit=30;st.search='';$('search').value='';st.playlist='';st.genre='';st.mood='';document.querySelectorAll('[data-view]').forEach(x=>x.classList.toggle('selected',x.dataset.view===view));document.querySelectorAll('.top-nav .nav-pill').forEach(x=>x.classList.toggle('active',x.dataset.view===view));renderTable();}
const norm=s=>String(s??'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9\u0900-\u097f]+/g,' ').trim();
const compact=s=>norm(s).replace(/\s+/g,'');
function phonetic(word){return word.replace(/aa/g,'a').replace(/ee/g,'i').replace(/oo/g,'u').replace(/ph/g,'f').replace(/v/g,'w').replace(/q/g,'k').replace(/z/g,'j').replace(/([a-z])\1+/g,'$1');}
function roman9(word){
 if(!/[अ-ह]/.test(word))return word;
 const common={'मैं':'main','में':'mein','है':'hai','हैं':'hain','ये':'ye','तेरी':'teri','साथ':'saath','अरिजीत':'arijit','सिंह':'singh','मेरी':'meri','हूँ':'hoon','तू':'tu','प्यार':'pyaar','ख़ुदा':'khuda','आँख':'aankh','आंख':'aankh'};
 if(common[word])return common[word];
 const consonants='कखगघङचछजझञटठडढणतथदधनपफबभमयरलवशषसह',sounds='k kh g gh n ch chh j jh n t th d dh n t th d dh n p ph b bh m y r l v sh sh s h'.split(' ');
 const vowels={'अ':'a','आ':'aa','इ':'i','ई':'ee','उ':'u','ऊ':'oo','ए':'e','ऐ':'ai','ओ':'o','औ':'au','ा':'aa','ि':'i','ी':'i','ु':'u','ू':'u','े':'e','ै':'ai','ो':'o','ौ':'au','ं':'n','ँ':'n','्':'','़':''};
 const chars=[...word.replace(/़/g,'')];
 return chars.map((c,i)=>{const j=consonants.indexOf(c);return j<0?vowels[c]??c:sounds[j]+(i+1<chars.length&&consonants.includes(chars[i+1])?'a':'')}).join('');
}
const indexSong=s=>{
 const k=getKundali(s)||{},base=byId.get(s.clip?.source);
 const title=norm(s.title),artist=norm(s.artist),tags=norm([s.album,s.version,s.genre,s.mood,s.moods,s.genres,s.activities,k.moods,k.genreTags,k.primaryMood,k.activities,k.mehfilCollections,k.genreSuggestion,k.composer,k.lyricist,k.film,base?.title].flat().join(' ').replace(/Unclassified|Unknown Artist/gi,''));
 const words=[title,artist,tags,norm(s.file.replace(/\.mp3$/i,''))].map(v=>[...new Set(v.split(' ').filter(Boolean).flatMap(w=>[w,roman9(w)]))]);
 return {title,artist,tags,words,full:[title,artist,tags,words[3].join(' ')].join(' ')};
};
const findFields=new Map(songs.map(x=>[x.id,indexSong(x)]));readyIndex=true;
const memo9=new Map();
function token9(t,w){
 if(w===t)return 100;
 if(w.startsWith(t))return 87;
 if(t.length<2)return 0;
 if(w.includes(t))return 68;
 if(t.length<3||Math.abs(t.length-w.length)>4)return 0;
 const key=t+'|'+w;
 if(memo9.has(key))return memo9.get(key);
 const a=phonetic(t),b=phonetic(w),limit=t.length>=7?2:1;
 const val=a===b?88:b.startsWith(a)?75:editDist(a,b,limit)<=limit?55:0;
 if(memo9.size>45000)memo9.clear();memo9.set(key,val);return val;
}
function searchScore(s,terms){
 const f=findFields.get(s.id);if(!f)return -1;
 let hits=0,sum=0;
 for(const t of terms.slice(0,12)){
  const roman=roman9(t);let best=0;
  f.words.forEach((group,i)=>{for(const w of group){
   best=Math.max(best,Math.max(token9(t,w),roman===t?0:token9(roman,w)*.99)*[1.2,1.1,1,.78][i]);if(best>=120)break;
  }});
  if(best){sum+=best;hits++}
 }
 if(!hits)return -1;
 const phrase=terms.join(' ');
 return hits*2000+sum+(f.title===phrase?250:f.title.startsWith(phrase)?70:f.artist===phrase?60:0)+(f.title.replaceAll(' ','')===phrase.replaceAll(' ','')?50:0);
}
function search9(list,q){
 const phrase=norm(q).slice(0,120),terms=[...new Set(phrase.split(' ').filter(Boolean))].slice(0,12);
 if(!terms.length)return list;
 const flat=phrase.replaceAll(' ','');
 const ranked=list.map(s=>{
  const f=findFields.get(s.id);let score=searchScore(s,terms);
  if(f&&flat.length>2&&[f.title,f.artist].some(v=>v.replaceAll(' ','').includes(flat)))score=Math.max(score,terms.length*2000+100);
  return [s,score]
 }).filter(x=>x[1]>=0).sort((a,b)=>b[1]-a[1]);
 if(ranked.length)return ranked.filter(x=>x[1]>=Math.floor(ranked[0][1]/2000)*2000).map(x=>x[0]);
 // Rank near misses using overlapping letter pairs, without inventing results.
 const pairs=new Set(Array.from(flat,(_,i)=>flat.slice(i,i+2)).slice(0,-1));
 return list.map(s=>[s,[...pairs].filter(p=>findFields.get(s.id)?.full.includes(p)).length]).filter(x=>x[1]>=Math.max(1,pairs.size*.22)).sort((a,b)=>b[1]-a[1]).slice(0,12).map(x=>x[0]);
}
// Phase 9. All ranking signals are scoped to the current browser and account.
const profileKey='sa9-local-'+(serverBoot?.user?.id||'guest');
let habits={},session9=null,telemetry=[],lastFlush=Date.now(),prevSong='',previousTime=0;
try{habits=JSON.parse(localStorage.getItem(profileKey))||{}}catch{}
function record9(id){
 return habits[id]??={sec:0,slots:{},after:{},parts:{},loops:0,search:0,share:0,lists:{},skip:0};
}
function persist9(){try{localStorage.setItem(profileKey,JSON.stringify(habits))}catch{}}
function consent9(){try{return serverBoot?.user&&localStorage.getItem('sa9-insights-'+serverBoot.user.id)==='yes'}catch{return false}}
function flush9(){
 persist9();
 if(!consent9()){telemetry=[];return}
 if(!telemetry.length)return;
 if(Date.now()-lastFlush<2300&&!document.hidden){setTimeout(flush9,2500);return}
 lastFlush=Date.now();
 const rows=telemetry.splice(0,60);
 fetch('api/insights.php',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json','X-CSRF-Token':serverBoot.csrf},body:JSON.stringify({consent:true,rows})}).then(r=>{if(!r.ok)console.warn('Insights unavailable',r.status)}).catch(()=>{});
}
function begin9(id){
 const s=byId.get(id),key=s.clip?.source||id;
 if(session9&&session9.elapsed>0&&session9.elapsed<8&&session9.key!==key)record9(session9.key).skip++;
 const rec=record9(key);
 if(st.search&&filterList().slice(0,40).some(x=>x.id===id))rec.search++;
 const playlist=st.lists[st.playlist]?.includes(id)&&st.view==='playlist'?st.playlist:
 (session9?.playlist&&st.lists[session9.playlist]?.includes(id)&&st.queue.includes(id)?session9.playlist:'');
 session9={key,id,playlist,last:audio.currentTime,at:performance.now(),elapsed:0,counted:false};
}
function tick9(){
 const a=session9;if(!a||a.id!==st.currentId||audio.seeking)return;
 const t=audio.currentTime,now=performance.now(),wall=(now-a.at)/1000,d=(t-a.last)/audio.playbackRate;
 a.last=t;a.at=now;
 if(!(d>0&&d<=wall+0.5&&d<65))return;
 const r=record9(a.key),slot=daypartInfo().key,part=Math.floor(t/15);
 r.sec+=d;r.last=Date.now();a.elapsed+=d;
 r.slots[slot]=(r.slots[slot]||0)+d;r.parts[part]=(r.parts[part]||0)+d;
 if(a.playlist){const k='p:'+a.playlist;r.lists[k]=(r.lists[k]||0)+d}
 let play=0;
 if(!a.counted&&a.elapsed>=Math.min(10,(playLength()||30)*.55/audio.playbackRate)){
   play=1;a.counted=true;
   if(prevSong&&Date.now()-previousTime<1800000){
     if(prevSong===a.key)r.loops++;
     else r.after[prevSong]=(r.after[prevSong]||0)+1;
   }
   prevSong=a.key;previousTime=Date.now();
 }
 if(consent9()&&/^[a-f0-9]{14}$/.test(a.key)){
  const hour=new Date().getHours();
  let row=telemetry.find(x=>x[0]===a.key&&x[1]===hour&&x[2]===part);
  if(!row){row=[a.key,hour,part,0,0];telemetry.push(row)}
  row[3]+=d;row[4]+=play;
 }else telemetry=[];
 if(Date.now()-lastFlush>30000){flush9();lastFlush=Date.now()}
}
audio.addEventListener('timeupdate',tick9);
audio.addEventListener('seeked',()=>{if(session9){if(session9.last-audio.currentTime>.4&&session9.last-audio.currentTime<180)record9(session9.key).loops++;session9.last=audio.currentTime;session9.at=performance.now()}});
audio.addEventListener('pause',flush9);
addEventListener('pagehide',flush9);
document.addEventListener('visibilitychange',()=>{if(document.hidden)flush9()});
document.addEventListener('sa9-stop',()=>telemetry=[]);
function mood9(s){return [s.mood,...(getKundali(s)?.moods||[])].filter(m=>m&&m!=='Unclassified')}
function affinity9(){
 const cur=current()?.clip?.source||st.currentId,slot=daypartInfo().key,artist=new Map(),mood=new Map(),links=new Map(),cuts=new Set(),listening=new Map();
 for(const id of savedClips)cuts.add(byId.get(id)?.clip?.source);
 for(const [id,r] of Object.entries(habits)){
  const s=byId.get(id);if(!s)continue;
  const secs=r.slots[slot]||0;
  for(const a of s.artist.split(/,\s*/))if(!/unknown/i.test(a))artist.set(a,(artist.get(a)||0)+r.sec+secs*2);
  for(const m of mood9(s))mood.set(m,(mood.get(m)||0)+secs);
  for(const [name,d] of Object.entries(r.lists))listening.set(name,(listening.get(name)||0)+d);
 }
 for(const [name,ids] of Object.entries(st.lists)){
  const i=ids.indexOf(st.currentId),duration=listening.get('p:'+name)||0;
  if(i<0&&!duration)continue;
  ids.forEach((id,j)=>links.set(id,Math.max(links.get(id)||0,Math.min(6,Math.log1p(duration/50))+(i<0?0:j===i+1?16:Math.abs(i-j)<=2?10:4))));
 }
 return (s,reasons)=>{
  const key=s.clip?.source||s.id,r=habits[key],following=r?.after[cur]||0;
  let score=Math.min(12,Math.log1p(Math.max(...s.artist.split(/,\s*/).map(a=>artist.get(a)||0))/50)*3);
  score+=Math.min(10,Math.log1p(Math.max(0,...mood9(s).map(m=>mood.get(m)||0))/45)*2);
  if(links.has(s.id))score+=links.get(s.id);
  if(cuts.has(key))score+=6;
  if(r){
   score+=Math.min(10,Math.log1p(r.sec/30)*2)+Math.min(10,r.search*2+r.share*3+r.loops*2)+Math.min(6,Math.max(0,...Object.values(r.parts))/20)-Math.min(20,r.skip*5);
   score+=Math.min(12,(r.slots[slot]||0)/25);
   if(r.last&&Date.now()-r.last>21*86400000&&r.sec>90){score+=13;reasons.unshift('Worth revisiting')}
   if(following){score+=Math.min(24,following*8);reasons.unshift('Played next before')}
   else if(r.slots[slot]>100)reasons.unshift('A favourite at this hour');
  }
  return Math.min(48,score);
 };
}
let shown9=[],pehar9=null,playingMix9=null;
function getPehar9(){
 const pack=st.heroMoodPack||daypartInfo();
 if(pehar9?.name===pack.mix)return pehar9;
 const weight=affinity9(),pool=songs.filter(s=>mood9(s).some(m=>pack.moods.includes(m)));
 const ranked=(pool.length?pool:songs).map(s=>[s.id,weight(s,[])+Math.random()*24]).sort((a,b)=>b[1]-a[1]);
 return pehar9={name:pack.mix,ids:ranked.slice(0,15).map(x=>x[0])};
}
function editMix9(name,source){
 const ids=[...new Set(source)].filter(id=>byId.has(id));
 if(!ids.length)return toast('No matching tracks yet.');
 let title=name,i=2;while(title in st.lists)title=name+' ('+(i++)+')';
 showModal('Edit mix','<label>Playlist name<input id="mixTitle9" class="form-input" maxlength="80" value="'+esc(title)+'"></label><input class="form-input" type="search" id="mixSearch9" placeholder="Add a song or artist" aria-label="Add a song or artist"><div id="mixResults9"></div><h3 id="mixCount9"></h3><div id="mixRows9"></div>','<button class="button btn-outline" data-action="close-modal">Cancel</button><button class="button btn-primary" id="mixCommit9">Save playlist</button>');
 const rows=$('mixRows9'),input=$('mixSearch9'),out=$('mixResults9');
 function draw(){
  $('mixCount9').textContent=ids.length+' tracks';
  rows.replaceChildren();out.replaceChildren();
  function line(s,j,add){
   const box=document.createElement('div');box.className='mixLine9';
   box.innerHTML='<img '+imgAttr(s)+' alt=""><span>'+esc(s.title)+'<small>'+esc(s.artist)+'</small></span>';
   function btn(label,title,fn){const b=document.createElement('button');b.type='button';b.textContent=label;b.setAttribute('aria-label',title+' '+s.title);b.onclick=()=>{fn();draw()};box.append(b)}
   if(add)btn('+','Add',()=>{ids.push(s.id);input.value=''});
   else{if(j)btn('↑','Move up',()=>[ids[j],ids[j-1]]=[ids[j-1],ids[j]]);if(j+1<ids.length)btn('↓','Move down',()=>[ids[j],ids[j+1]]=[ids[j+1],ids[j]]);btn('×','Remove',()=>ids.splice(j,1))}
   (add?out:rows).append(box);
  }
  ids.forEach((id,j)=>line(byId.get(id),j,false));
  if(input.value.trim())search9(songs,input.value).filter(s=>!ids.includes(s.id)).slice(0,5).forEach(s=>line(s,0,true));
 }
 draw();input.oninput=draw;
 $('mixCommit9').onclick=()=>{
  const n=$('mixTitle9').value.trim();
  if(!n||n in Object.prototype||n in st.lists||new TextEncoder().encode(n).length>100||/^\d+$/.test(n))return toast('Choose a short, unique playlist name.');
  if(!ids.length||ids.length>1500||Object.keys(st.lists).length>=120)return toast('Check playlist size and limits.');
  st.lists[n]=ids.slice();save();renderSidebarPlaylists();closeModal();toast('Saved · '+n,'success');
 };
}
function rename9(id){
 const s=byId.get(id);if(!s?.clip)return;
 const n=prompt('Name this A–B clip',s.title)?.trim().slice(0,90);
 if(!n)return;
 clipNames[id]=n;s.title=n;findFields.set(id,indexSong(s));save();renderCurrent();renderTable();renderRecent();renderAura();
 document.dispatchEvent(new CustomEvent('sa-clip-added',{detail:s}));
}
// Derive the artwork palette once per open cover on a tiny canvas.
let tint9='102,224,235',lastCover9='';
const imm9=$('immersive'),cover9=$('immCover');
function palette9(){
 if(!imm9.classList.contains('open')||!cover9.complete||!cover9.naturalWidth||cover9.src===lastCover9)return;
 lastCover9=cover9.src;
 let a=[102,224,235],b=[148,92,202];
 try{
  const cv=document.createElement('canvas');cv.width=cv.height=20;
  const ctx=cv.getContext('2d');ctx.drawImage(cover9,0,0,20,20);
  const pixels=ctx.getImageData(0,0,20,20).data,groups=new Map();
  for(let i=0;i<pixels.length;i+=4){
    const rgb=Array.from(pixels.slice(i,i+3)),hi=Math.max(...rgb),lo=Math.min(...rgb);
    if(hi<42||lo>220||pixels[i+3]<128)continue;
    const k=rgb.map(x=>x>>6).join(''),g=groups.get(k)||{rgb,n:0};g.n+=1+(hi-lo)/45;groups.set(k,g);
  }
  const top=[...groups.values()].sort((x,y)=>y.n-x.n);
  if(top.length){a=top[0].rgb;b=top.find(g=>g.rgb.reduce((v,c,i)=>v+Math.abs(c-a[i]),0)>130)?.rgb||a}
 }catch{}
 tint9=a.map(x=>Math.round(130+x*.49)).join(',');
 imm9.style.setProperty('--a9',a.join(','));imm9.style.setProperty('--b9',b.join(','));imm9.style.setProperty('--t9',tint9);paint9();
}
cover9.addEventListener('load',palette9);
new MutationObserver(palette9).observe(imm9,{attributes:true,attributeFilter:['class']});
if((navigator.deviceMemory||8)>=4&&(navigator.hardwareConcurrency||8)>=4&&!navigator.connection?.saveData)imm9.classList.add('flow9');
let pre9,probe9,limiter9;
function protect9(){
 if(!pre9)return;
 if(st.context.state==='suspended')st.context.resume().catch(()=>{});const at=st.context.currentTime,frequencies=new Float32Array(192),mag=new Float32Array(192),phase=new Float32Array(192),combined=new Float32Array(192).fill(1);
 for(let j=0;j<192;j++)frequencies[j]=Math.min(st.context.sampleRate*.499,15*Math.pow(1500,j/191));
 st.filters.forEach((f,i)=>{
   probe9.type=f.type;probe9.frequency.value=f.frequency.value;probe9.Q.value=f.Q.value;probe9.gain.value=st.eq[i];
   probe9.getFrequencyResponse(frequencies,mag,phase);
   for(let j=0;j<192;j++)combined[j]*=mag[j]||1;
 });
 const peak=Math.max(1,...combined),gain=peak>1.001?.89/peak:1;
 pre9.gain.setTargetAtTime(gain,at,gain<pre9.gain.value?.004:.09);
 st.filters.forEach((f,i)=>f.gain.setTargetAtTime(st.eq[i],at,.018));
}

function editDist(a,b,max=3){if(Math.abs(a.length-b.length)>max)return max+1;let prev=Array.from({length:b.length+1},(_,i)=>i),prev2=null;for(let i=1;i<=a.length;i++){const curr=[i];let low=i;for(let j=1;j<=b.length;j++){let cost=a[i-1]===b[j-1]?0:1;let val=Math.min(curr[j-1]+1,prev[j]+1,prev[j-1]+cost);if(i>1&&j>1&&prev2&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])val=Math.min(val,prev2[j-2]+1);curr[j]=val;low=Math.min(low,val)}if(low>max)return max+1;prev2=prev;prev=curr}return prev[b.length];}
function filterList(){if(st.search)return search9(songs,st.search);let list=songs;if(st.view==='clips')list=[...savedClips].reverse().map(id=>byId.get(id));
 if(st.view==='favorites')list=[...st.favorites].reverse().map(id=>byId.get(id)).filter(Boolean);
 if(st.view==='history')list=st.history.map(id=>byId.get(id)).filter(Boolean);
 if(st.view==='playlist')list=(st.lists[st.playlist]||[]).map(id=>byId.get(id)).filter(Boolean);
 if(st.mood)list=list.filter(x=>x.mood===st.mood||(getKundali(x)?.moods||[]).includes(st.mood));
 if(st.genre)list=list.filter(x=>x.genre===st.genre||(getKundali(x)?.genreTags||[]).includes(st.genre));
 return list;}
function renderTable(){const list=filterList();const head=st.search?'Search Results':st.view==='clips'?'A–B Clips':st.view==='favorites'?'Favorites':st.view==='history'?'Listening History':st.view==='playlist'?st.playlist:st.mood?st.mood+' Mood':st.genre?st.genre+' Genre':st.view==='moods'?'Explore Moods':st.view==='genres'?'Explore Genres':'All Songs';$('listTitle').textContent=head;$('listCount').textContent=list.length.toLocaleString()+(list.length===1?' song':' songs');$('allCount').textContent=songs.length.toLocaleString();$('favCount').textContent=st.favorites.size;
 $('shareList8').hidden=st.view!=='playlist'||!st.playlist;const bulk=$('saPlaylistBulkBtn');if(bulk){bulk.hidden=!(st.view==='playlist'&&st.playlist);bulk.dataset.name=st.playlist||'';}
 $('songRows').innerHTML=list.slice(0,st.limit).map((s,i)=>`<div class="song-row ${st.currentId===s.id&&st.playing&&!st.playbackError?'playing':''}" data-id="${s.id}"><span class="song-index">${st.currentId===s.id?'♫':i+1}</span><button class="song-person" data-action="play-song" data-id="${s.id}" title="Play ${esc(s.title)}"><img class="album-sm" ${imgAttr(s)} alt=""/><span class="song-text"><b>${esc(s.title)}</b><small title="${esc(s.file)}">${esc(s.artist)} · ${esc(s.version)}</small></span></button><span class="artist-cell" title="${esc(s.artist)}">${esc(s.artist)}</span><span class="mood-col"><span class="mood-chip ${s.mood==='Unclassified'?'unknown':''}">${esc(s.mood==='Unclassified'?(getKundali(s)?.primaryMood&&getKundali(s).primaryMood!=='Unclassified'?'≈ '+getKundali(s).primaryMood:'Unclassified'):s.mood)}</span></span><span class="version-cell" title="${esc(s.version)}">${esc(s.version)}</span><span class="time-cell">${fmt(s.duration)}</span><span class="table-actions"><button data-action="fav" data-id="${s.id}" class="${st.favorites.has(s.id)?'active':''}" title="Favorite" aria-label="Favorite">${icon('heart')}</button><button data-action="add" data-id="${s.id}" title="Add to playlist" aria-label="Add to playlist">${icon('plus')}</button><button data-action="queue-add" data-id="${s.id}" title="Add to queue" aria-label="Add to queue">${icon('list-plus')}</button><button data-action="row-menu" data-id="${s.id}" title="Song options" aria-label="Song options">${icon('more')}</button></span></div>`).join('') || `<div class="empty-hint">No matching songs. Try a different search or mood.</div>`;
 $('showingLabel').textContent=`Showing ${Math.min(st.limit,list.length).toLocaleString()} of ${list.length.toLocaleString()} songs`;$('loadMore').disabled=st.limit>=list.length;
 decorate($('songsSection'));renderSidebarPlaylists();return list;}
function renderSidebarPlaylists(){let out='';for(const name of Object.keys(st.lists))out+=`<button class="playlist-link ${st.view==='playlist'&&st.playlist===name?'selected':''}" data-action="open-playlist" data-name="${esc(name)}"><span class="playlist-name">${icon('folder')}<span>${esc(name)}</span></span><small>${(st.lists[name]||[]).length}</small></button>`;$('sidebarPlaylists').innerHTML=out;}
// SoundAura 17.0 — one dedicated, text-free image per discovery card.
function renderTiles(){
 const groups=[
  ['moodTiles','mood',[['Sukoon','mood-sukoon'],['Dreamy','mood-dreamy'],['Mehfil','mood-mehfil'],['Energetic','mood-energetic']]],
  ['genreTiles','genre',[['Ghazal','genre-ghazal'],['Qawwali','genre-qawwali'],['Lo-Fi','genre-lofi'],['Instrumental','genre-instrumental']]],
  ['mehfilTiles','mix',[['Late Night','mehfil-late-night'],['Ghazal Night','mehfil-ghazal-night'],['Rainy','mehfil-rainy'],['Focus','mehfil-focus']]],
  ['spontaneityTiles','random',[['Surprise Me','spontaneity-surprise-me','dice'],['Mood Spinner','spontaneity-mood-spinner','refresh'],['Random Mix','spontaneity-random-mix','shuffle'],['Aura Pick','spontaneity-aura-pick','sparkles']]]
 ];
 for(const [id,kind,items] of groups){
  $(id).innerHTML=items.map(([label,art,glyph])=>`<button type="button" class="tile sa-art-tile" data-action="${kind}" data-name="${esc(label)}" aria-label="${esc(label)}"><img class="sa-tile-art" src="assets/categories/${art}.webp?v=707" alt="" loading="lazy" decoding="async" draggable="false">${glyph?`<i class="sa-tile-glyph" aria-hidden="true">${icon(glyph)}</i>`:''}<span class="sa-tile-label">${esc(label)}</span></button>`).join('');
 }
}
function renderRecent(){const recent=st.history.length?st.history.slice(0,12).map(id=>byId.get(id)).filter(Boolean):songs.filter(s=>s.mood==='Sukoon').slice(0,12);$('recentGrid').innerHTML=recent.map(s=>`<button class="recent-item" data-action="play-song" data-id="${s.id}"><img ${imgAttr(s)} alt=""><span title="${esc(s.title)}">${esc(s.title)}</span></button>`).join('');}
function renderQueue(){if(queueOpen)drawQueueRows();const start=Math.max(0,st.index+1),queued=st.queue.slice(start,start+8);
 $('queueCount').textContent=st.queue.length?`(${Math.max(0,st.queue.length-start)})`:'';
 $('queueRows').innerHTML=queued.length?queued.map((id,j)=>{const s=byId.get(id);return s?`<button class="queue-row" data-action="play-queued" data-id="${s.id}" data-index="${start+j}"><img ${imgAttr(s)} alt=""><span class="queue-details"><b>${esc(s.title)}</b><small>${esc(s.artist)}</small></span><span class="tiny-time">${fmt(s.duration)}</span></button>`:''}).join(''):'<p class="empty-hint">Your upcoming tracks will appear here.</p>';
}
let saInspectorTabInitialized=false;
function setInspectorTab(tab){
 const host=$('inspector'),isNow=tab==='now';
 host.classList.toggle('sa-tab-now',isNow);
 host.querySelector('[data-action="queue-tab"]')?.classList.toggle('active',!isNow);
 host.querySelector('[data-action="now-tab"]')?.classList.toggle('active',isNow);
 host.querySelector('[data-action="queue-tab"]')?.setAttribute('aria-pressed',String(!isNow));
 host.querySelector('[data-action="now-tab"]')?.setAttribute('aria-pressed',String(isNow));
 $('queueNowSummary').hidden=!isNow;renderNowSummary();
 if(saInspectorTabInitialized&&!host.classList.contains('open'))togglePanel('right');
 saInspectorTabInitialized=true;
}
function renderNowSummary(){
 const node=$('queueNowSummary'),s=current();if(!node)return;
 node.innerHTML=s?`<div class="sa-now-preview"><img ${imgAttr(s)} alt=""/><span><b>${esc(s.title)}</b><small>${esc(s.artist)}</small><em>${st.playing?'Playing':st.playbackError?'Source unavailable':'Paused'}</em></span></div><div class="sa-now-actions"><button data-action="playpause" title="Play or pause">${icon(st.playing?'pause':'play')} <span>${st.playing?'Pause':'Play'}</span></button><button data-action="add-current" title="Add to playlist">${icon('plus')} <span>Playlist</span></button><button data-action="details" data-id="${esc(s.id)}" title="Song details">${icon('more')}<span>Details</span></button></div>`:'<div class="empty-hint">Choose a song to begin.</div>';
}
let lastSpinnerMood = '';
function showMobileMore(){
 const opts=[['queue-full','Your queue','list'],['playlist-add-songs','Edit playlists','list-plus'],['artwork-current','View artwork','maximize'],['eq','Equalizer','sliders'],['volume-modal','Volume','volume'],['speed','Speed & A–B','clock'],['sleep','Sleep timer','hourglass'],['visualizer','Visualizer','audio'],['settings','Customize','palette']];
 if(!document.querySelector('.top-actions [data-action="share-site"]')?.offsetWidth)opts.push(['share-site','Share SoundAura','share']);
 if(serverBoot)opts.push(['farmaish','Farmaish & inbox','music']);
 if(serverBoot?.configured)opts.push(['profile',serverBoot.user?'My Aura':'Sign in','users']);
 const buttons=opts.map(([a,label,ic])=>`<button type="button" data-action="mobile-go" data-next="${a}">${icon(ic)}<span>${label}</span></button>`).join('');
 showModal('SoundAura · More',`<div class="sa-more-grid">${buttons}</div><details class="key-help"><summary>Keyboard shortcuts</summary><p><kbd>Space</kbd> Play / pause · <kbd>M</kbd> Mute</p><p><kbd>N</kbd> Next · <kbd>P</kbd> Previous</p><p><kbd>←</kbd> −10s · <kbd>→</kbd> +10s</p><p><kbd>L</kbd> Playback mode · <kbd>Q</kbd> Queue · <kbd>S</kbd> Library</p><p><kbd>Ctrl K</kbd> Search</p></details>`,`<button class="button btn-primary" data-action="close-modal">Close</button>`);
}
let saLastSessionTrack='',saMediaSessionInitialized=false,saPositionLast=0;
function saMediaMetadata(){
 if(!('mediaSession' in navigator)||typeof MediaMetadata==='undefined')return;
 const track=current();if(!track)return;
 const artwork=[...new Set([cover(track),DEFAULT])].map(path=>{
  const src=new URL(path,location.href).href;
  const ext=new URL(src).pathname.toLowerCase();
  const type=ext.endsWith('.png')?'image/png':/\.jpe?g$/.test(ext)?'image/jpeg':ext.endsWith('.svg')?'image/svg+xml':'image/webp';
  return {src,type,sizes:'any'};
 }).filter(x=>!x.src.startsWith('file:'));
 try{navigator.mediaSession.metadata=new MediaMetadata({title:track.title||'SoundAura',artist:track.artist||'',album:track.album||'SoundAura',artwork});saLastSessionTrack=track.id;}catch(err){console.debug('Media metadata unsupported',err);}
}
function saMediaPosition(){if(!('mediaSession' in navigator)||!navigator.mediaSession.setPositionState)return;
 const duration=playLength();if(!Number.isFinite(duration)||duration<=0)return;
 try{navigator.mediaSession.setPositionState({duration,playbackRate:audio.playbackRate||1,position:Math.min(duration,Math.max(0,playTime()||0))});}catch{};
}
// A new selection invalidates delayed retries and late play promises.
let recovery=null,waitingTimer,failedRun=0;
function loading(text=''){
 for(const id of ['playerTitle','immTitle','sideTitle']){
  const el=$(id);
  el.textContent=(text?text+' · ':'')+(current()?.title||'SoundAura');
  el.setAttribute('aria-busy',String(!!text));
 }
}
function cancelRecovery(){
 clearTimeout(waitingTimer);
 clearTimeout(recovery?.timer);
 recovery=null;
}
function pauseIntent(){
 cancelRecovery();mediaAttempt++;audio.pause();loading();
}
function recover(){
 const r=recovery;
 if(!r||r.pending||r.serial!==mediaAttempt)return;
 clearTimeout(waitingTimer);
 if(!/^https?:/i.test(audio.src)||r.tries>=2){
   cancelRecovery();st.playbackError=true;st.playing=false;
   renderCurrent();updateTransport();
   if(r.auto&&navigator.onLine!==false&&st.repeat!==1&&!st.playOnce&&++failedRun<=2&&st.queue.length>1&&(st.index+1<st.queue.length||st.shuffle||st.repeat===2)){
     nextTrack(1,true);return;
   }
   mediaIssue('Audio unavailable · Press Play to retry.');return;
 }
 r.pending=true;r.position=playTime()||r.position;
 loading(navigator.onLine===false?'Offline':'Reconnecting…');
 r.retry=()=>{
   if(recovery!==r||!r.pending||r.serial!==mediaAttempt||navigator.onLine===false)return;
   playSong(st.currentId,{fromQueue:true,queueIndex:st.index,auto:r.auto,tries:r.tries+1,position:r.position,counted:r.counted});
 };
 r.timer=setTimeout(r.retry,r.tries?3500:900);
}
window.addEventListener('online',()=>recovery?.retry?.());
function watchBuffer(){
 if(!recovery||recovery.pending)return;
 loading('Loading…');
 clearTimeout(waitingTimer);
 waitingTimer=setTimeout(()=>{if(!audio.paused&&audio.readyState<3)recover()},20000);
}
audio.addEventListener('waiting',watchBuffer);
audio.addEventListener('stalled',()=>{if(!audio.paused&&audio.readyState<3)watchBuffer()});
audio.addEventListener('playing',()=>{
 clearTimeout(waitingTimer);clearTimeout(recovery?.timer);
 if(recovery)recovery.pending=false;
 failedRun=0;loading();
});
audio.addEventListener('pause',()=>{if(!audio.error&&audio.paused&&!recovery?.pending){clearTimeout(waitingTimer);if(current())loading()}});
audio.addEventListener('error',()=>{if(audio.error&&audio.error.code!==1)recover()});
for (const event of ['seeked','ratechange','loadedmetadata']) {
 audio.addEventListener(event, saMediaPosition);
}
function saInitMediaSession(){if(saMediaSessionInitialized||!('mediaSession' in navigator))return;saMediaSessionInitialized=true;
 const callbacks={play:()=>{if(audio.paused)action('playpause')},pause:pauseIntent,previoustrack:()=>nextTrack(-1),nexttrack:()=>nextTrack(1),seekbackward:e=>seekSeconds(-(e?.seekOffset||10)),seekforward:e=>seekSeconds(e?.seekOffset||10),seekto:e=>{if(Number.isFinite(e?.seekTime)){seekPlay(Math.max(0,Math.min(e.seekTime,playLength()||e.seekTime)));saMediaPosition();}},stop:pauseIntent};
 for(const [name,handler] of Object.entries(callbacks)){try{navigator.mediaSession.setActionHandler(name,handler);}catch{}}
}
let recommendationAnchor=null, previousSuggestions=new Set();
function refreshSimilar(){
 const anchors=[current(),...Array.from(st.favorites).slice(-12).map(id=>byId.get(id)),...st.history.slice(0,8).map(id=>byId.get(id))].filter(Boolean);
 const tagSet=s=>new Set([s.artist,s.genre,s.mood,...(getKundali(s)?.moods||[]),...(getKundali(s)?.genreTags||[])].filter(v=>v&&v!=='Unclassified'&&v!=='Unknown Artist'));
 const weights=new Map();
 anchors.forEach((song,i)=>tagSet(song).forEach(t=>weights.set(t,(weights.get(t)||0)+(i===0?3:1))));
 const personal=affinity9();const ranked=songs.filter(s=>s.id!==st.currentId).map(song=>({song,score:personal(song,[])*.18+[...tagSet(song)].reduce((n,t)=>n+(weights.get(t)||0),0),noise:Math.random()}));
 const relevant=ranked.filter(r=>r.score>0);
 const pool=relevant.length>=3?relevant:ranked;
 pool.sort((a,b)=>Number(previousSuggestions.has(a.song.id))-Number(previousSuggestions.has(b.song.id)) || (b.score+b.noise*5)-(a.score+a.noise*5));
 const artistNames=new Set(),similar=[];
 for(const {song} of pool){
  if(!artistNames.has(song.artist)&&(!previousSuggestions.has(song.id)||pool.length<4)){
   artistNames.add(song.artist);similar.push(song);if(similar.length===3)break;
  }
 }
 for(const {song} of pool){if(similar.length===3)break;if(!similar.includes(song))similar.push(song);}
 if(!similar.length)return;
 recommendationAnchor=st.currentId;previousSuggestions=new Set(similar.map(s=>s.id));
 $('suggestedRows').innerHTML=similar.map(x=>`<div class="suggested-row" data-id="${esc(x.id)}"><button class="sa-suggested-play" data-action="play-song" data-id="${esc(x.id)}" title="Play ${esc(x.title)}"><img ${imgAttr(x)} alt=""><span class="queue-details"><b>${esc(x.title)}</b><small>${esc(x.artist)}</small></span></button><button data-action="queue-add" data-id="${esc(x.id)}" title="Add to queue" aria-label="Add to queue">${icon('plus')}</button></div>`).join('');
}
function renderCurrent(){const s=current();if(s&&saLastSessionTrack!==s.id)saMediaMetadata();$('playerTitle').textContent=s?(st.playbackError?'Unavailable · '+s.title:s.title):'The music is waiting...';$('playerArtist').textContent=s?s.artist:'Choose a song from your library';$('sideTitle').textContent=s?(st.playbackError?'Audio unavailable':s.title):'Nothing playing';$('sideArtist').textContent=s?s.artist:'Choose a song to begin';$('immTitle').textContent=s?s.title:'SoundAura';$('immArtist').textContent=s?s.artist:'A place to listen.';for(const id of ['playerCover','sideCover','immCover']){$(id).src=cover(s);$(id).onerror=()=>{$(id).onerror=null;$(id).src=DEFAULT}}$('duration').textContent=fmt(playLength()||s?.duration||0);let group=s&&s.familyId?(families.get(s.familyId)||[]):[];$('versionButtons').innerHTML=group.length?group.map(x=>`<button data-action="play-song" data-id="${x.id}" class="${x.id===st.currentId?'active':''}">${esc(x.version)}${group.length>1?' · '+esc(x.artist.slice(0,12)):''}</button>`).join(''):'<span class="muted-small">Suggested versions need review.</span>';
 if(recommendationAnchor!==st.currentId || !$('suggestedRows').children.length)refreshSimilar();
 renderNowSummary();document.querySelectorAll('[data-action="favorite-current"]').forEach(el=>el.classList.toggle('active',!!s&&st.favorites.has(s.id)));renderQueue();renderTable();}
function updateTransport(){if('mediaSession' in navigator){try{navigator.mediaSession.playbackState=st.playing?'playing':'paused'}catch{}}const ico=st.playing?'pause':'play';document.querySelectorAll('[data-action="playpause"]').forEach(b=>b.innerHTML=icon(ico));refreshMini();$('shuffleBtn').classList.toggle('active',st.shuffle);$('repeatBtn').classList.toggle('active',st.repeat>0);$('repeatOne').textContent=st.repeat===1?'1':'';$('repeatBtn').title=['Repeat off','Repeat one','Repeat all'][st.repeat];$('speedBtn').textContent=st.speed.toFixed(2)+'×';$('speedValue').textContent=st.speed.toFixed(2)+'×';$('speedSlider').value=st.speed;renderPlaybackMode();renderNowSummary();}

function playbackModeIndex(){if(st.shuffle)return 3;if(st.repeat===1)return 1;if(st.repeat===2)return 2;return 0;}
function renderPlaybackMode(){const button=$('playbackModeBtn'),label=$('playbackModeLabel'),ico=$('playbackModeIcon');if(!button||!label||!ico)return;
 const idx=playbackModeIndex();const names=['Loop off','Loop one','Repeat playlist','Shuffle'],short=['Off','One','All','Mix'];
 button.title='Playback mode: '+names[idx]+' · click for next';button.setAttribute('aria-label',names[idx]+'. Change playback mode');button.setAttribute('data-mode',String(idx));
 label.textContent=short[idx];ico.innerHTML=icon(idx===3?'shuffle':'repeat');}
function cyclePlaybackMode(){const next=(playbackModeIndex()+1)%4;st.shuffle=next===3;st.repeat=next===1?1:(next===2||next===3)?2:0;st.playOnce=false;st.shuffleBag=[];st.shuffleTrail=[];save();updateTransport();toast(['Loop off','Loop one','Repeat playlist','Shuffle'][next]);}

let mediaAttempt=0, lastMediaIssue='', lastMediaIssueAt=0;
function mediaIssue(message){if(message===lastMediaIssue&&Date.now()-lastMediaIssueAt<2400)return;lastMediaIssue=message;lastMediaIssueAt=Date.now();toast(message,'error');}
function seekSeconds(delta){if(!audio.src){toast('Choose a track first.');return;}const duration=playLength();if(!Number.isFinite(duration)||duration<=0)return;seekPlay(Math.max(0,Math.min(Math.max(0,duration-.05),playTime()+delta)));updateProgress();}
function mediaDiagnostic(id){const s=byId.get(id);if(!s)return;const url=window.SOUNDAURA_MEDIA?.resolve(s);showModal('Audio source check',`<div class="hint-box"><strong>${esc(s.title)}</strong><br/>${esc(s.artist)}<br/>Volume ${esc(s.volume)} · ${esc(s.file)}<br/><small>Catalog mapping verified; HTTP playback availability depends on GitHub and the connection.</small></div><p>To run an accurate full-library HTTP check, use <b>CHECK_ALL_SONGS.bat</b> from the Windows toolkit. It produces a CSV of errors.</p>`,`<button class="button btn-outline" data-action="play-song" data-id="${esc(id)}">${icon('refresh')} Retry playback</button><button class="button btn-primary" data-action="close-modal">Close</button>`)}
let lastProgressSave=0;function updateProgress(){const n=playTime()||0;if(Date.now()-saPositionLast>1800){saMediaPosition();saPositionLast=Date.now();}const dur=Number.isFinite(playLength())?playLength():current()?.duration||0;$('elapsed').textContent=fmt(n);$('duration').textContent=fmt(dur);$('seek').value=dur?Math.round((n/dur)*1000):0;refreshMini();if(Date.now()-lastProgressSave>5000&&st.currentId&&audio.currentSrc&&audio.readyState>=1){st.last={id:st.currentId,time:n};st.positions[st.currentId]=n;save();lastProgressSave=Date.now();}}
function onFiles(files){let total=0;for(const f of files){if(f.name.toLowerCase().endsWith('.mp3')){st.local.set(f.name.toLowerCase(),f);total++}}
 const matched=songs.reduce((n,s)=>n+(st.local.has(s.file.toLowerCase())?1:0),0);st.localStatus='connected';closeModal();
 $('modeLabel').textContent=`LOCAL · ${matched}/${songs.length}`;
 toast(`${matched} catalog tracks matched; ${Math.max(0,total-matched)} extra files. Audio stays on this device.`,'success');
 if(st.pendingId){const id=st.pendingId;st.pendingId=null;playSong(id)};}
function initAudioProcessing(){if(st.context)return;try{const Context=window.AudioContext||window.webkitAudioContext;if(!Context)return;st.context=new Context();const source=st.context.createMediaElementSource(audio);let last=source;pre9=st.context.createGain();source.connect(pre9);last=pre9;probe9=st.context.createBiquadFilter();const freqs=EQ_FREQS;freqs.forEach((freq,i)=>{const f=st.context.createBiquadFilter();f.type=i===0?'lowshelf':i===freqs.length-1?'highshelf':'peaking';f.frequency.value=freq;f.Q.value=1.3;f.gain.value=st.eq[i]||0;last.connect(f);last=f;st.filters.push(f)});st.analyser=st.context.createAnalyser();st.analyser.fftSize=256;last.connect(st.analyser);limiter9=st.context.createDynamicsCompressor();limiter9.threshold.value=-1.5;limiter9.knee.value=1;limiter9.ratio.value=18;limiter9.attack.value=.002;limiter9.release.value=.14;st.analyser.connect(limiter9);limiter9.connect(st.context.destination);protect9()}catch(err){console.warn('Audio EQ unavailable',err)}}
// One audio element is the authoritative playback state.
function prepareQueue(ids,chosen){st.queue=ids.filter(id=>byId.has(id));st.index=st.queue.indexOf(chosen);if(st.index<0){st.queue.unshift(chosen);st.index=0}st.shuffleBag=[];st.shuffleTrail=[];save();}
function randomIndex(max){return Math.floor(Math.random()*max)}
function shuffleIndices(exclude=st.index){const order=st.queue.map((_,i)=>i).filter(i=>i!==exclude);
 for(let i=order.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}return order;}
async function playSong(id,{fromQueue=false,queueIndex=null,auto=false,tries=0,position=0,counted=false}={}){
 const s=byId.get(id);if(!s)return;
 const resumeAt=st.positions[id]??(st.last?.id===id?st.last.time:0);
 const f=st.local.get(s.file.toLowerCase());
 const approved=approvedSources[id];
 const explicitlyApproved=approved && approved.rightsConfirmed===true && typeof approved.url==='string' && /^https:\/\//.test(approved.url) ? approved.url : null;
 const remote=s.hostedAudio || explicitlyApproved || window.SOUNDAURA_MEDIA?.resolve(s) || null;
 if(!f&&!remote){toast('This track has no available audio source. Choose another song.','error');return;}
 if(!finishing && !tries && st.currentId && !audio.ended && audio.currentSrc && Number.isFinite(playTime())){st.positions[st.currentId]=playTime();}
 cancelRecovery();
 if(!auto&&!tries)failedRun=0;
 const serial=++mediaAttempt;
 recovery={serial,auto,tries,position,counted};
 lastMediaIssue='';st.playbackError=false;audio.pause();if(st.objectUrl){URL.revokeObjectURL(st.objectUrl);st.objectUrl=null;}
 st.currentId=id;clearTimeout(clipTimer);audio.dataset.clip=s.clip?'yes':'no';
 if(f&&!s.hostedAudio){st.objectUrl=URL.createObjectURL(f);audio.removeAttribute('crossorigin');audio.src=st.objectUrl+(s.clip?'#t='+s.clip.a:'');}
 else {audio.crossOrigin='anonymous';audio.src=s.clip?remote.split('#')[0]+'#t='+s.clip.a:remote;}
 audio.playbackRate=st.speed;
 if(!fromQueue){const ordered=filterList().map(x=>x.id);prepareQueue(ordered.includes(id)?ordered:[id,...ordered],id)}
 else if(Number.isInteger(queueIndex)&&queueIndex>=0&&queueIndex<st.queue.length){st.index=queueIndex;}
 else {const candidate=st.queue.indexOf(id);if(candidate>=0)st.index=candidate;else prepareQueue([id,...st.queue],id);}
 if(st.eq.some(gain=>gain!==0))initAudioProcessing();if(st.context?.state==='suspended'||st.context?.state==='interrupted')st.context.resume().catch(()=>{});
 audio.onloadedmetadata=()=>{const saved=resumeAt;
   if(position>0&&position<playLength()-1)seekPlay(position);else if(st.resume&&saved>0&&saved<(playLength()||0)-5)seekPlay(saved);else if(s.clip)seekPlay(0);updateProgress();};
 renderCurrent();watchBuffer();
 try{await audio.play()}catch(err){
  if(serial!==mediaAttempt)return;
  if(err.name==='NotAllowedError'){cancelRecovery();loading();mediaIssue('Tap Play to allow audio.')}
  else if(err.name!=='AbortError')recover();
  return;
 }
 if(serial!==mediaAttempt||!recovery)return;
 if(!counted){begin9(id);recovery.counted=true;st.history=[id,...st.history.filter(x=>x!==id)].slice(0,80);
   st.counts[id]=(st.counts[id]||0)+1;
   st.playedInSession=[...st.playedInSession.filter(x=>x!==id),id].slice(-100);
   st.previousTrail.push(id);if(st.previousTrail.length>100)st.previousTrail.shift();}
 st.last={id,time:playTime()||0};save();renderCurrent();renderRecent();renderAura();updateTransport();
}
function nextTrack(direction=1,auto=false){
 cancelRecovery();mediaAttempt++;
 if(st.playOnce&&direction===1){audio.pause();seekPlay(0);st.playOnce=false;toast('Play once finished');save();return;}
 if(!st.queue.length){toast('Queue is empty. Choose a song.');return;}
 let next=st.index+direction;
 if(st.shuffle&&direction>0){
  if(st.shuffleBag.length===0)st.shuffleBag=shuffleIndices();
  if(st.shuffleBag.length===0){if(st.repeat!==2){audio.pause();return;}st.shuffleBag=shuffleIndices();}
  next=st.shuffleBag.shift() ?? st.index;
  st.shuffleTrail.push(st.index);
 } else if(st.shuffle&&direction<0&&st.shuffleTrail.length){next=st.shuffleTrail.pop();}
 if(next<0||next>=st.queue.length){if(st.repeat===2)next=(next+st.queue.length)%st.queue.length;else{audio.pause();seekPlay(0);return;}}
 playSong(st.queue[next],{fromQueue:true,queueIndex:next,auto});
}
function randomSong(list=filterList()){if(!list.length){toast('No songs in this selection.');return;}
 // Favor songs not played this session while retaining randomness.
 const fresh=list.filter(x=>!st.playedInSession.slice(-Math.min(35,list.length)).includes(x.id));
 const pool=fresh.length?fresh:list;
 playSong(pool[randomIndex(pool.length)].id);
}
let queueOpen=false, drag=null, queueStamp='', queueReturn=null;
const queueButton=document.querySelector('.sa-player-queue');
function leaveQueue(){
 queueOpen=false;stopQueueDrag();queueStamp='';
 $('modalShade').classList.remove('queue-dialog');
 queueButton.setAttribute('aria-expanded','false');
 queueButton.title=queueButton.ariaLabel=mobileMode()?'Queue & Now Playing':'Show queue';
 if(history.state?.soundAuraQueue)history.back();
 (queueButton.offsetWidth?queueButton:queueReturn)?.focus({preventScroll:true});
}
window.addEventListener('popstate',()=>{if(queueOpen&&!history.state?.soundAuraQueue)closeModal();});
function showQueueModal(){
 if(mobileMode())action('close-drawers');
 if(queueOpen){drawQueueRows();return;}
 queueReturn=document.activeElement;queueOpen=true;
 showModal('Your Queue','<div id="queueEditor" class="selection-list" role="list" aria-label="Playback order"></div>',
 '<button class="button btn-outline" data-action="queue-clear">Clear upcoming</button><button class="button btn-primary" data-action="queue-save">Save as Playlist</button>');
 $('modalShade').classList.add('queue-dialog');
 if(!mobileMode()){queueButton.setAttribute('aria-expanded','true');queueButton.title=queueButton.ariaLabel='Close queue';}
 if(!history.state?.soundAuraQueue)history.pushState({...history.state,soundAuraQueue:true},'');
 const player=document.querySelector('.player');
 $('modalShade').style.setProperty('--queue-player-height',(innerHeight-player.getBoundingClientRect().top)+'px');
 drawQueueRows();
 const box=$('queueEditor'),row=box.children[Math.max(0,st.index)];
 if(row)box.scrollTop=row.offsetTop-box.offsetTop;
 $('modalShade').querySelector('[data-action="close-modal"]').focus({preventScroll:true});
}
function drawQueueRows(){
 const box=$('queueEditor');if(!box)return;
 const stamp=st.index+'|'+st.queue.join('|');if(stamp===queueStamp)return;
 stopQueueDrag();queueStamp=stamp;
 box.innerHTML=st.queue.map((id,i)=>{
  const s=byId.get(id);if(!s)return '';
  const movable=i>st.index;
  function control(action,label,text,disabled=false){return '<button data-index="'+i+'" data-id="'+esc(id)+'" data-action="'+action+'" title="'+label+'" aria-label="'+label+'" '+(disabled?'disabled':'')+'>'+text+'</button>';}
  return '<div role="listitem" class="queue-entry" data-pos="'+i+'">'+(movable?'<span class="drag-grip" title="Drag to reorder" aria-hidden="true">⠿</span>':'<span></span>')+'<img loading="lazy" class="q-art" alt="" '+imgAttr(s)+'><span class="queue-caption"><b>'+esc(s.title)+'</b><small>'+(!movable?(i===st.index?'Current · ':'Played · '):'')+esc(s.artist)+'</small></span>'+control('play-queued','Play','▷')+(movable?'<button class="q-options" data-action="queue-tools" aria-label="Reorder or remove" aria-expanded="false">'+icon('more')+'</button><div class="q-actions">'+control('queue-up','Move up','↑',i===st.index+1)+control('queue-down','Move down','↓',i===st.queue.length-1)+control('queue-remove','Remove','×')+'</div>':'')+'</div>';
 }).join('')||'<p>Your queue is empty.</p>';
}
function moveEntry(from,to){
 if(from<=st.index||to<=st.index||to>=st.queue.length||from===to)return;
 st.queue.splice(to,0,st.queue.splice(from,1)[0]);st.shuffleBag=[];st.shuffleTrail=[];save();renderQueue();
}
function queueModify(kind,index){
 if(index<=st.index||index>=st.queue.length)return;
 if(kind==='remove'){st.queue.splice(index,1);st.shuffleBag=[];st.shuffleTrail=[];save();renderQueue();}
 else{const to=index+(kind==='up'?-1:1);moveEntry(index,to);const row=$('queueEditor').children[to];if(row){row.classList.add('editing');row.querySelector('.q-options')?.setAttribute('aria-expanded','true')}$('queueEditor')?.querySelector('[data-index="'+to+'"][data-action="queue-'+kind+'"]:not(:disabled)')?.focus();}
}
function stopQueueDrag(){
 if(!drag)return;cancelAnimationFrame(drag.frame);drag.row.classList.remove('held');
 drag.marker?.classList.remove('insert-before','insert-after');drag=null;
}
$('modalBody').addEventListener('pointerdown',e=>{
 const grip=e.target.closest('.drag-grip');if(!grip||e.button!==0)return;
 e.preventDefault();const row=grip.closest('.queue-entry'),box=$('queueEditor');
 grip.setPointerCapture(e.pointerId);row.classList.add('held');
 drag={row,from:Number(row.dataset.pos),boundary:Number(row.dataset.pos),y:e.clientY,pointer:e.pointerId,marker:null,frame:0};
 function tick(){
  if(!drag)return;
  const rect=box.getBoundingClientRect(),edge=Math.min(55,rect.height/4);
  const speed=drag.y<rect.top+edge?-Math.min(1,(rect.top+edge-drag.y)/edge):Math.min(1,Math.max(0,(drag.y-rect.bottom+edge)/edge));
  if(speed)box.scrollTop+=speed*15;
  const y=Math.min(rect.bottom-2,Math.max(rect.top+2,drag.y));
  const hit=document.elementFromPoint(rect.left+box.clientWidth/2,y)?.closest('.queue-entry');
  if(hit){
   const bounds=hit.getBoundingClientRect(),boundary=Math.max(st.index+1,Number(hit.dataset.pos)+(y>bounds.top+bounds.height/2?1:0));
   const marker=box.children[Math.min(boundary,box.children.length-1)];
   if(marker!==drag.marker||boundary!==drag.boundary){
    drag.marker?.classList.remove('insert-before','insert-after');
    marker.classList.add(boundary===box.children.length?'insert-after':'insert-before');drag.marker=marker;drag.boundary=boundary;
   }
  }
  drag.frame=requestAnimationFrame(tick);
 }
 tick();
});
$('modalBody').addEventListener('pointermove',e=>{if(drag?.pointer===e.pointerId)drag.y=e.clientY;});
$('modalBody').addEventListener('pointerup',e=>{
 if(drag?.pointer!==e.pointerId)return;
 const {from,boundary}=drag;stopQueueDrag();moveEntry(from,boundary>from?boundary-1:boundary);
});
$('modalBody').addEventListener('lostpointercapture',stopQueueDrag);
function toggleFavorite(id){if(!id){toast('Choose a song first.');return}if(st.favorites.has(id)){st.favorites.delete(id);toast('Removed from Favorites')}else{if(byId.get(id)?.clip)registerClip(id,true);st.favorites.add(id);document.dispatchEvent(new Event('sa-enjoy'));toast('Saved to Favorites','success')}save();renderCurrent();renderAura();}
function openAdd(id){const s=byId.get(id);if(!s){toast('Choose a song first.');return}const names=Object.keys(st.lists);showModal('Add to Playlist',`<p><b>${esc(s.title)}</b> · ${esc(s.artist)}</p><div class="selection-list">${names.map(name=>`<div class="selection-row"><span>${esc(name)}</span><button data-action="${st.lists[name].includes(s.id)?'remove-from-list':'add-to-list'}" data-id="${s.id}" data-name="${esc(name)}">${st.lists[name].includes(s.id)?'− Remove':'+ Add'}</button></div>`).join('')}</div>`,`<button class="button btn-primary" data-action="new-playlist-with" data-id="${id}">${icon('plus')} New Playlist</button>`)}
function addToList(name,id){if(!st.lists[name])return;if(byId.get(id)?.clip)registerClip(id,true);if(!st.lists[name].includes(id))st.lists[name].push(id);save();renderSidebarPlaylists();closeModal();document.dispatchEvent(new Event('sa-enjoy'));toast('Added to '+name,'success');}function removeFromList(name,id){if(!Array.isArray(st.lists[name]))return;st.lists[name]=st.lists[name].filter(x=>x!==id);save();renderSidebarPlaylists();renderTable();closeModal();toast('Removed from '+name,'success');}
function createPlaylist(withId=''){showModal('Create a Playlist','<p>Give your playlist a name.</p><label class="form-label" for="newPlaylistName">Playlist name</label><input class="form-input" id="newPlaylistName" maxlength="60" placeholder="e.g. Raat Ki Chai ☕"/>',`<button class="button btn-outline" data-action="close-modal">Cancel</button><button class="button btn-primary" data-action="save-playlist" data-id="${withId}">Create Playlist</button>`);setTimeout(()=>$('newPlaylistName')?.focus(),40)}
function playlistSave(songId){const input=$('newPlaylistName');const name=input?.value.trim();if(!name){toast('Write a playlist name.');return}if(st.lists[name]){toast('That playlist already exists.');return}if(byId.get(songId)?.clip)registerClip(songId,true);st.lists[name]=songId?[songId]:[];save();closeModal();renderSidebarPlaylists();document.dispatchEvent(new Event('sa-enjoy'));toast('Playlist created!','success')}
function viewArtwork(id){const s=byId.get(id);if(!s)return;const artwork=cover(s);showModal('Cover Artwork',`<div class="sa-artwork-view"><img src="${esc(artwork)}" alt="Artwork for ${esc(s.title)}" draggable="false" onerror="this.onerror=null;this.src='${DEFAULT}'"/><strong>${esc(s.title)}</strong><span>${esc(s.artist)}</span><small>Artwork is for viewing. Images shown here may have separate rights.</small></div>`,`<button class="button btn-primary" data-action="close-modal">Close</button>`)}
async function downloadAuthorised(id){
 const song=byId.get(id);if(!song)return;
 const source=song.hostedAudio||st.local.get(song.file.toLowerCase())||approvedSources[id]?.url||window.SOUNDAURA_MEDIA?.resolve(song);
 toast('Preparing '+song.title+'…');
 try{await window.downloadSoundAuraSong(song,source,DEFAULT);}
 catch(error){toast('Download unavailable · '+error.message,'error');}
}
function showDetails(id){const s=byId.get(id);if(!s)return;showModal('Song Details',`<div style="display:flex;gap:14px;align-items:center"><img ${imgAttr(s)} style="width:76px;height:76px;object-fit:cover;border-radius:12px"/><div><b style="color:var(--text)">${esc(s.title)}</b><div>${esc(s.artist)}</div><div>${esc(s.version)} · ${fmt(s.duration)}</div></div></div><div class="hint-box"><b>Genre:</b> ${esc(s.genre)} &nbsp; <b>Mood:</b> ${esc(s.mood)}<br/><b>Volume:</b> ${esc(s.volume)}<br/><b>Suggested family:</b> ${esc(s.familyId||'Not identified')}<br/><b>Review:</b> ${esc(s.metadataReview||'Unreviewed')}<br/><b>Filename:</b> ${esc(s.file)}<br/><b>Source:</b> ${esc(s.hostedAudio?'Hostinger · Owner Studio':window.SOUNDAURA_MEDIA?.resolve(s)?'Public GitHub URL mapped (availability unverified; local file preferred)':'Local audio')}.</div><p class="muted-small">${esc(getKundali(s)?.mahaul||'Recording mood is awaiting review.')}</p><p class="muted-small">${getKundali(s)?.workAlbum?'Underlying work: '+esc(getKundali(s).workAlbum)+' · '+esc(getKundali(s).workYear||'')+' · '+esc(getKundali(s).workArtist||''):'Work-level release not researched yet.'}</p>${getKundali(s)?.evidenceUrl?'<p><a target="_blank" rel="noopener noreferrer" href="'+esc(getKundali(s).evidenceUrl)+'">View release reference</a> · Not a verified match to this local MP3.</p>':''}`,`<button class="button btn-primary" data-action="play-song" data-id="${id}">${icon('play')} Play song</button><button class="button btn-outline" data-action="artwork" data-id="${id}">${icon('maximize')} Artwork</button><button class="button btn-outline" data-action="download-authorized" data-id="${id}">${icon('download')} Download</button><button class="button btn-outline" data-action="share-song" data-id="${id}">${icon('share')} Share</button><button class="button btn-outline" data-action="queue-next" data-id="${id}">Play Next</button><button class="button btn-outline" data-action="queue-add" data-id="${id}">Add to Queue</button><button class="button btn-primary" data-action="add" data-id="${id}">Add to Playlist</button>`)}

function absoluteUrl(path=''){const origin=window.location.origin;const base=(origin&&origin!=='null'&&/^https?:/i.test(origin)?origin:'https://soundaura.online').replace(/\/$/,'');if(!path)return window.location.href;return /^https?:/i.test(path)?path:`${base}/${String(path).replace(/^\//,'')}`;}
function songShareUrl(id){return absoluteUrl(`index.php?song=${encodeURIComponent(id)}&card=707`)}
async function copyText(text){try{await navigator.clipboard.writeText(text);return true}catch{return false}}
// Immutable snapshots. Fragment contents stay on the receiving device.
let incoming=null;
function snapshotLink(name,ids,kind){
 const usable=ids.filter(id=>byId.has(id)&&/^[A-Za-z0-9_-]{1,80}$/.test(id));
 if(!usable.length||usable.length!==ids.length){toast('Choose available tracks before sharing.');return}
 const url=absoluteUrl('index.php')+'#sa1/'+kind+'/'+encodeURIComponent(name)+'/'+usable.join('.');
 const label=kind==='clip'?'A–B clip':'playlist';
 showModal('Share '+label,'<div class="sa-snapshot"><b>'+esc(name)+'</b><p>'+ids.length+' track'+(ids.length===1?'':'s')+' · Anyone with the link can listen and save a copy.</p><input class="form-input" aria-label="Share URL" readonly value="'+esc(url)+'">'+(url.length>1900?'<p>Long link · copy the entire URL. Some messengers shorten long messages.</p>':'')+'</div>',
 '<button class="button btn-outline" data-action="share-copy" data-share-url="'+esc(url)+'">Copy link</button><button class="button btn-primary" data-action="share-native" data-share-url="'+esc(url)+'" data-share-title="'+esc(name)+'" data-share-text="Listen on SoundAura">Share</button>');
 $('modalBody').querySelector('input').onclick=e=>e.target.select();
}
function readSnapshot(){
 if(!location.hash.startsWith('#sa1/'))return;
 if(location.hash.length>150000){toast('Link too long.');return}
 try{
  const parts=location.hash.slice(1).split('/'),kind=parts[1],name=decodeURIComponent(parts[2]).trim(),raw=parts[3].split('.');
  if(parts.length!==4||!['clip','mix'].includes(kind)||!name||name.length>600||raw.length>1800||(kind==='clip'&&raw.length!==1))throw Error();
  const ids=raw.filter(id=>/^[A-Za-z0-9_-]{1,80}$/.test(id)&&(byId.has(id)||registerClip(id,false)));
  if(!ids.length||(kind==='clip'&&!byId.get(ids[0]).clip))throw Error();
  incoming={name,ids,kind};
  const missing=raw.length-ids.length;
  const rows=ids.map((id,i)=>{
    const s=byId.get(id);
    return '<button data-action="listen-shared" data-index="'+i+'"><img loading="lazy" '+imgAttr(s)+' alt=""><span><b>'+esc(s.title)+'</b><small>'+esc(s.artist)+'</small></span>'+icon('play')+'</button>';
  }).join('');
  showModal(kind==='clip'?'Shared A–B clip':'Shared playlist','<div class="sa-snapshot"><strong>'+esc(name)+'</strong><p>'+ids.length+' available'+(missing?' · '+missing+' unavailable':'')+' · Save only if you like it.</p><div class="sa-shared-list">'+rows+'</div></div>',
  '<button class="button btn-outline" data-action="listen-shared" data-index="0">Play</button><button class="button btn-primary" data-action="save-shared">Save '+(kind==='clip'?'clip':'playlist')+'</button>');
 }catch{incoming=null;toast('This shared link is incomplete or unavailable.','error')}
}
function saveSnapshot(){
 if(!incoming)return;
 const {name,ids,kind}=incoming;
 if(kind==='mix'&&Object.keys(st.lists).length>=120){toast('Playlist limit reached.');return}
 let base=Array.from(name).slice(0,75).join('')||'Shared playlist';while(new TextEncoder().encode(base).length>90||base.length>74)base=Array.from(base).slice(0,-1).join('');
 let title=base,i=2;
 if(kind==='mix'){
  if(ids.length>1500){toast('This playlist exceeds the 1500-track library limit.');return}
  while(Object.prototype.hasOwnProperty.call(st.lists,title))title=base+' ('+(i++)+')';
  st.lists[title]=ids.slice();
 }
 for(const id of ids)if(byId.get(id).clip){
  const s=byId.get(id);
  if(kind==='clip'&&!savedClips.has(id))s.title=clipNames[id]=title;
  registerClip(id,true)
 }
 save();closeModal();renderSidebarPlaylists();
 if(kind==='mix')action('open-playlist',{dataset:{name:title}});
 else {setView('clips');revealSongs()}
 toast(kind==='mix'?'Saved · '+title:'Saved in A–B Clips','success');
}
window.addEventListener('hashchange',readSnapshot);

document.addEventListener('click',e=>{
 const id=$('modalBody').dataset.song9;
 if(id&&e.target.closest('#modalShade [data-action=share-copy],#modalShade a[target=_blank],#modalShade [data-action=share-native]')){record9(id).share++;persist9()}
},true);
function sharePanel(kind,id=''){
 const shared9=byId.get(id);
 if(shared9)$('modalBody').dataset.song9=shared9.clip?.source||id;
 if(kind==='song'&&byId.get(id)?.clip)return snapshotLink(byId.get(id).title,[id],'clip');
 const s=kind==='song'?byId.get(id):null;if(kind==='song'&&!s){toast('Choose a song first.');return;}
 const url=kind==='song'?songShareUrl(id):absoluteUrl('index.php');
 const title=s?`${s.title} — ${s.artist}`:'SoundAura — A place to listen';
 const text=s?`Listen to ${s.title} by ${s.artist} on SoundAura`:'SoundAura — More than a player. A place to listen.';
 const message=url;
 const wa='https://api.whatsapp.com/send?text='+encodeURIComponent(message);
 const tg='https://t.me/share/url?url='+encodeURIComponent(url)+'&text='+encodeURIComponent(text);
 const image=s&&location.protocol!=='file:'?'share-card.php?song='+encodeURIComponent(id)+'&v=707':'assets/brand/site-303.jpg';
 const body=`<div class="sa-share-preview sa-share-site-preview"><img src="${esc(image)}" onerror="this.onerror=null;this.src='assets/brand/site-303.jpg'" alt="Share card preview"/><div><b>${esc(title)}</b><small>${esc(text)}</small><span class="sa-share-domain">soundaura.online</span></div></div><div class="sa-share-url">${esc(url)}</div>`;
 const buttons=`<button class="button btn-primary" data-action="share-copy" data-share-url="${esc(url)}">${icon('share')} Copy link</button><a class="button btn-outline" target="_blank" rel="noopener noreferrer" href="${esc(wa)}">WhatsApp</a><a class="button btn-outline" target="_blank" rel="noopener noreferrer" href="${esc(tg)}">Telegram</a><button class="button btn-outline" data-action="share-native" data-share-url="${esc(url)}" data-share-title="${esc(title)}" data-share-text="${esc(text)}">${icon('share')} More apps</button>`;
 showModal(s?'Share this song':'Share SoundAura',body,buttons);
}
async function shareSite(){sharePanel('site')}
async function shareSong(id){sharePanel('song',id)}
async function copyShareUrl(url){let ok=await copyText(url);if(!ok){const box=document.createElement('textarea');box.value=url;box.style.position='fixed';box.style.opacity='0';document.body.appendChild(box);box.select();try{ok=document.execCommand('copy')}catch{}box.remove();}
 if(ok){toast('Link copied!','success');closeModal();}else{toast('Please select and copy the link.','error');}}
async function nativeShare(url,title,text){if(!navigator.share){await copyShareUrl(url);return;}try{await navigator.share({title,text,url});closeModal();}catch(e){if(e?.name!=='AbortError')await copyShareUrl(url);}}
function daypartInfo(){const h=(new Date()).getHours();if(h>=5&&h<12)return {key:'morning',eyebrow:'☀  MORNING LISTENING',title:'Morning<br/><em>Vibes</em>',copy:'Soft light, fresh air, and songs that wake the day gently.',mix:'Morning Vibes',moods:['Sukoon','Dreamy']};if(h>=12&&h<17)return {key:'afternoon',eyebrow:'☼  AFTERNOON FLOW',title:'Afternoon<br/><em>Vibes</em>',copy:'Warm hours, easy rhythm, and a bright listening space.',mix:'Afternoon Vibes',moods:['Energetic','Dreamy']};if(h>=17&&h<21)return {key:'evening',eyebrow:'✦  EVENING GLOW',title:'Evening<br/><em>Vibes</em>',copy:'Twilight calm, city lights, and the perfect transition into night.',mix:'Evening Vibes',moods:['Dreamy','Mehfil','Sukoon']};return {key:'night',eyebrow:'✦  YOUR MOOD MIX',title:'Late Night<br/><em>Vibes</em>',copy:'A little calm, a little nostalgia.<br/>A whole world of songs worth feeling.',mix:'Late Night Vibes',moods:['Sukoon','Dreamy']};}
function applyDaypartBranding(){const hero=document.querySelector('.hero');if(!hero)return;const info=daypartInfo();hero.classList.remove('daypart-morning','daypart-afternoon','daypart-evening','daypart-night');hero.classList.add(`daypart-${info.key}`);hero.dataset.daypart=info.key;const e=$('heroEyebrow'),t=$('heroTitle'),c=$('heroCopy');if(e)e.innerHTML=info.eyebrow;if(t)t.innerHTML=info.title;if(c)c.innerHTML=info.copy;st.heroMoodPack=info;}
window.SoundAuraFarmaishPlay=(track)=>{
 if(!byId.has(track.id)){songs.push(track);byId.set(track.id,track);}
 playSong(track.id);
};
function openSharedSongIfPresent(){const id=window.SOUNDAURA_SHARED_SONG_ID||'';if(!id||!byId.has(id))return;setTimeout(()=>{showDetails(id);toast('Shared song opened.','success');},320);}

function exportData(){const payload={version:3,clipNames,clips:[...savedClips],exported:new Date().toISOString(),favorites:[...st.favorites],playlists:st.lists,history:st.history,counts:st.counts,last:st.last,positions:st.positions,listeningHabits:guestHabits||{},preferences:{theme:st.theme,accent:st.accent,layout:st.layout,density:st.density,fontScale:st.fontScale,tableHeight:st.tableHeight,sections:st.sections,eq:st.eq,eqPreset:st.eqPreset,eqCustom:st.eqCustom,speed:st.speed,resume:st.resume}};const a=document.createElement('a');const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}));a.href=url;a.download='SoundAura_Playlists_Export.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('Favorites and playlists exported.','success')}
async function importData(f){try{const obj=JSON.parse(await f.text());for(const [id,n] of Object.entries(obj.clipNames||{}))if(makeClip(id)&&typeof n==="string")clipNames[id]=n.slice(0,90);if(Array.isArray(obj.clips))for(const id of obj.clips)registerClip(id,true);if(obj.playlists&&typeof obj.playlists==='object'){for(const [name,ids] of Object.entries(obj.playlists)){if(Array.isArray(ids))st.lists[name]=ids.filter(id=>byId.has(id))}}if(Array.isArray(obj.favorites))st.favorites=new Set(obj.favorites.filter(id=>byId.has(id)));if(Array.isArray(obj.history))st.history=obj.history.filter(id=>byId.has(id)).slice(0,80);if(obj.counts&&typeof obj.counts==='object'&&!Array.isArray(obj.counts)){for(const [id,count] of Object.entries(obj.counts))if(byId.has(id)&&Number.isFinite(Number(count)))st.counts[id]=Math.max(0,Math.min(1e7,Math.round(Number(count))));}if(obj.last&&byId.has(obj.last.id)&&Number.isFinite(Number(obj.last.time)))st.last={id:obj.last.id,time:Math.max(0,Number(obj.last.time))};if(obj.positions&&typeof obj.positions==='object'&&!Array.isArray(obj.positions)){for(const [id,n] of Object.entries(obj.positions))if(byId.has(id)&&Number.isFinite(Number(n)))st.positions[id]=Math.max(0,Number(n));}if(guestHabits&&obj.listeningHabits&&typeof obj.listeningHabits==='object'){for(const [id,rec] of Object.entries(obj.listeningHabits)){if(byId.has(id)&&rec&&typeof rec==='object'){guestHabits[id]={plays:Math.max(0,Number(rec.plays)||0),seconds:Math.max(0,Number(rec.seconds)||0),lastPlayedAt:String(rec.lastPlayedAt||'').slice(0,35)}}}persistGuestHabits();}if(obj.preferences&&typeof obj.preferences==='object'){const pref=obj.preferences;for(const key of ['theme','speed','resume'])if(pref[key]!==undefined)st[key]=pref[key];st.fontScale=clamp(st.fontScale,85,125);st.tableHeight=clamp(st.tableHeight,240,650);st.speed=clamp(st.speed,.5,2);if(!ACCENTS[st.accent])st.accent='cyan';if(!['dark','light','auto'].includes(st.theme))st.theme='dark';if(!['simple','balanced','studio'].includes(st.layout))st.layout='balanced';if(!['normal','compact','relaxed'].includes(st.density))st.density='normal';if(Array.isArray(pref.eq))st.eq=normalizeEQ(pref.eq);if(pref.eqCustom&&typeof pref.eqCustom==='object')st.eqCustom=pref.eqCustom;}audio.playbackRate=st.speed;protect9();applyInterface();save();renderTable();toast('Playlist data imported.','success')}catch{toast('Invalid SoundAura JSON file.','error')}}
function generateMix(kind=''){if(aura){const mode=({'Ghazal Night':'Mehfil','Late Night':'Late Night','Rainy':'Rainy','Focus':'Focus','Random Mix':'Surprise'}[kind]|| (aura.MODES[kind]?kind:'For You'));startAura(mode);return;}let list=songs.filter(s=>s.genre!=='Unclassified');if(kind==='Rainy')list=songs.filter(s=>s.mood==='Dreamy');if(kind==='Ghazal Night')list=songs.filter(s=>s.genre==='Ghazal');if(kind==='Late Night')list=songs.filter(s=>['Sukoon','Dreamy'].includes(s.mood));if(kind==='Focus')list=songs.filter(s=>['Instrumental','Lo-Fi'].includes(s.genre));if(list.length===0)list=songs;const shuffled=[...list];for(let i=shuffled.length-1;i>0;i--){const j=randomIndex(i+1);[shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]];}st.queue=shuffled.slice(0,15).map(x=>x.id);st.index=0;st.shuffleBag=[];save();if(st.queue.length)playSong(st.queue[0],{fromQueue:true,queueIndex:0});}
function eqModal(){
 const builtin=Object.keys(EQ_PRESETS);const custom=Object.keys(st.eqCustom).sort((a,b)=>a.localeCompare(b));const names=[...builtin,...custom];
 const opts=names.map(name=>`<option value="${esc(name)}" ${st.eqPreset===name?'selected':''}>${esc(name)}${custom.includes(name)?' (saved)':''}</option>`).join('');
 const sliders=EQ_FREQS.map((hz,i)=>`<div class="eq-band"><output id="eqOut${i}">${st.eq[i].toFixed(1)}</output><input type="range" class="eq-range" data-eq="${i}" min="-12" max="12" step="0.5" value="${st.eq[i]}" aria-label="${hz} Hertz equalizer gain"/><span>${hz>=1000?((hz/1000).toString()+'k'):hz}</span></div>`).join('');
 showModal('12-Band SoundAura Equalizer',`<div class="eq-intro">Left to right: bass, mids and treble. Raise a band for more presence, lower it for less.</div><div class="eq-toolbar"><label>Preset<select class="form-input" id="eqPresetSelect" data-setting="eq-preset"><option value="custom-unsaved" ${st.eqPreset==='Custom (unsaved)'?'selected':''}>Custom (unsaved)</option>${opts}</select></label><div class="eq-toolbar-actions"><button class="button btn-outline" data-action="eq-save">Save my preset</button><button class="button btn-outline" data-action="eq-delete">Delete selected</button></div></div><div class="eq-graph"><div class="eq-zero"></div>${sliders}</div><div class="eq-note"><span>−12 dB</span><span>0 dB</span><span>+12 dB</span></div><div class="hint-box">Presets stay in this browser. Auto headroom protects peaks when you boost a band.</div>`,`<button class="button btn-outline" data-action="eq-reset">Flat</button><button class="button btn-primary" data-action="close-modal">Done</button>`);
}
function setEQ(values,preset='Custom (unsaved)'){st.eq=normalizeEQ(values);if(st.eq.some(gain=>gain!==0))initAudioProcessing();st.eqPreset=preset;protect9();save();eqModal();}
function saveEQPreset(){const name=prompt('Name your equalizer preset:');if(!name)return;const cleaned=name.trim().slice(0,36);if(!cleaned)return;if(Object.keys(EQ_PRESETS).some(x=>x.toLowerCase()===cleaned.toLowerCase())){toast('Please choose a different name from built-in presets.');return}st.eqCustom[cleaned]=st.eq.slice();st.eqPreset=cleaned;save();eqModal();toast('Preset "'+cleaned+'" saved locally.','success')}
function deleteEQPreset(){if(!Object.prototype.hasOwnProperty.call(st.eqCustom,st.eqPreset)){toast('Built-in presets cannot be deleted.');return}delete st.eqCustom[st.eqPreset];setEQ(EQ_PRESETS.Flat,'Flat');toast('Custom preset deleted.','success')}

let lastFrame9=0,visualBuffer9;
function paint9(){if(imm9.classList.contains('open')){cancelAnimationFrame(st.drawHandle);drawVisual()}}
function drawVisual(now=0){if(now&&now-lastFrame9<32){if(imm9.classList.contains('open'))st.drawHandle=requestAnimationFrame(drawVisual);return}lastFrame9=now;const canvas=$('visualizer'),ctx=canvas.getContext('2d');if(!ctx)return;const W=canvas.width,H=canvas.height;ctx.clearRect(0,0,W,H);if(st.analyser&&st.playing){const vals=visualBuffer9??=new Uint8Array(st.analyser.frequencyBinCount);st.analyser.getByteFrequencyData(vals);const count=70,gap=3,bw=W/count-gap;for(let i=0;i<count;i++){const v=vals[Math.floor(i*vals.length/count)]/255;const h=Math.max(2,v*H*.92);ctx.fillStyle=`rgba(${tint9},${.38+.57*v})`;ctx.fillRect(i*(bw+gap),H-h,bw,h)}}else{for(let i=0;i<70;i++){const h=6+Math.sin(i*.33)**2*14;ctx.fillStyle='rgba('+tint9+',.23)';ctx.fillRect(i*10,H-h,6,h)}}if(st.analyser&&st.playing&&imm9.classList.contains('open'))st.drawHandle=requestAnimationFrame(drawVisual)}
function toggleImmersive(){const opening=!$('immersive').classList.contains('open');$('immersive').classList.toggle('open',opening);$('immersive').setAttribute('aria-hidden',String(!opening));if(opening){cancelAnimationFrame(st.drawHandle);drawVisual()}else cancelAnimationFrame(st.drawHandle)}

function refreshMini(){const w=st.popup;if(!w||w.closed)return;try{const song=current();
 w.document.getElementById('miniTitle').textContent=song?.title||'Nothing playing';
 w.document.getElementById('miniArtist').textContent=song?.artist||'SoundAura';
 w.document.getElementById('miniToggle').textContent=st.playing?'Pause':'Play';
 w.document.getElementById('miniTime').textContent=fmt(playTime())+' / '+fmt(playLength()||song?.duration||0);
}catch(e){console.warn('Pop-out player disconnected',e);}}
function popoutPlayer(){if(st.popup&&!st.popup.closed){st.popup.focus();refreshMini();return;}
 const w=window.open('','SoundAuraPopout','popup=yes,width=410,height=250,resizable=yes');if(!w){toast('Please allow pop-ups for SoundAura.','error');return;}
 st.popup=w;
 const src=`<!doctype html><html><head><meta charset="utf-8"><title>SoundAura Mini Player</title><style>
 body{font:14px system-ui,sans-serif;background:#0b1d2e;color:#eff8fc;margin:0;padding:17px}
 h3{color:#58dcec;margin:0 0 14px}.name{font-size:17px;font-weight:750;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.artist{opacity:.7;margin:6px 0 14px}
 .controls{display:flex;gap:8px;align-items:center}button{background:#164459;border:1px solid #428da0;border-radius:10px;color:white;padding:9px 12px;cursor:pointer}
 #miniToggle{background:#1bc5d7;color:#062231}#miniTime{font-size:11px;opacity:.7;margin-left:auto}
 </style></head><body><h3>♫ SoundAura · Mini Player</h3><div id="miniTitle" class="name">Nothing playing</div><div id="miniArtist" class="artist">SoundAura</div>
 <div class="controls"><button id="miniPrev">◀</button><button id="miniToggle">Play</button><button id="miniNext">▶</button><span id="miniTime"></span></div>
 <script>for(const [id,action] of [['miniPrev','previous'],['miniToggle','playpause'],['miniNext','next']]){document.getElementById(id).onclick=()=>{if(window.opener&&!window.opener.closed)window.opener.postMessage({type:'soundaura-mini',action},'*')}};<\/script></body></html>`;
 w.document.open();w.document.write(src.replace('<\\/script>','</script>'));w.document.close();refreshMini();}
window.addEventListener('message',ev=>{if(ev.source!==st.popup||ev.data?.type!=='soundaura-mini')return;
 if(['playpause','previous','next'].includes(ev.data.action))action(ev.data.action);});
function sleepModal(){showModal('Sleep Timer','<p>Pause music automatically after a chosen interval. Works while this browser tab stays open.</p><div class="selection-list">'+[15,30,45,60].map(x=>`<button class="button btn-outline" data-action="sleep-set" data-minutes="${x}">${x} minutes</button>`).join('')+'</div>',`<button class="button btn-outline" data-action="sleep-cancel">Cancel timer</button><button class="button btn-primary" data-action="close-modal">Close</button>`)}
function applyInterface(){
 const theme=st.theme==='auto'?(window.matchMedia?.('(prefers-color-scheme: light)').matches?'light':'dark'):st.theme;
 document.body.dataset.theme=theme;document.body.dataset.layout=st.layout;document.body.dataset.density=st.density;
 if(!mobileMode()&&innerWidth>=1000)syncPanels();
 document.documentElement.style.setProperty('--sidebar-width',st.leftWidth+'px');document.documentElement.style.setProperty('--inspector-width',st.rightWidth+'px');
 document.documentElement.style.setProperty('--ui-scale',String(st.fontScale/100));document.documentElement.style.setProperty('--song-list-height',st.tableHeight+'px');

 $('themeName').textContent=st.theme==='auto'?'Auto':st.theme==='dark'?'Dark':'Light';$('layoutButton').title='Customize · '+st.layout;
 for(const [name,visible] of Object.entries(st.sections)){const wrap=document.querySelector(`[data-module="${name}"]`);if(wrap)wrap.classList.toggle('module-collapsed',!visible);if(name==='songs')$('songsSection').classList.toggle('module-collapsed',!visible);document.querySelectorAll(`[data-action="toggle-section"][data-section="${name}"]`).forEach(btn=>{btn.setAttribute('aria-expanded',String(!!visible));const label=btn.querySelector('.module-toggle-label');if(label)label.textContent=visible?'Collapse':'Expand';});}
 for(const [name,visible] of Object.entries(st.cards)){const box=document.querySelector(`[data-card="${name}"]`);box?.classList.toggle('card-collapsed',!visible);}
 save();
}
function setLayout(mode){
 st.layout=mode;
 if(mode==='simple'){st.sections={hero:false,discover:false,songs:true,extras:false};st.rightOpen=false;st.leftOpen=false;st.density='relaxed';}
 if(mode==='balanced'){st.sections={hero:true,discover:true,songs:true,extras:false};st.rightOpen=true;st.leftOpen=true;st.density='normal';}
 if(mode==='studio'){st.sections={hero:true,discover:true,songs:true,extras:true};st.rightOpen=true;st.leftOpen=true;st.density='compact';}
 applyInterface();toast(mode[0].toUpperCase()+mode.slice(1)+' layout applied. Tweak any panel individually.','success');settingsModal();
}
function settingsModal(){
 showModal('Make SoundAura Yours',`<div class="settings-subtitle">Your interface, your choice. Every setting saves automatically in this browser.</div>
 
 ${serverBoot?.user?'<div class="setting-group"><h3>Notifications</h3><button class="choice-chip" data-action="fm-settings">Farmaish notification settings</button></div>':''}
 <div class="setting-group"><h3>Appearance</h3><div class="settings-grid"><label>Color mode<select class="form-input" data-setting="theme"><option value="dark" ${st.theme==='dark'?'selected':''}>Dark</option><option value="light" ${st.theme==='light'?'selected':''}>Light</option><option value="auto" ${st.theme==='auto'?'selected':''}>System / Auto</option></select></label></div></div><div class="setting-group"><h3>Playback preferences</h3><label class="setting-check"><input type="checkbox" data-setting-check="resume" ${st.resume?'checked':''}/> Smart Resume</label><label class="setting-range">Playback speed <output id="settingsSpeedLabel">${st.speed.toFixed(2)}×</output><input type="range" min="0.5" max="2" step="0.05" data-setting="speed" value="${st.speed}"/></label></div>
 <button class="choice-chip" data-action="about">About SoundAura</button>`, `<button class="button btn-outline" data-action="settings-reset">Reset interface</button><button class="button btn-primary" data-action="close-modal">Done</button>`);
 $('modalShade').classList.add('settings-modal');
}
function setSpeed(value){st.speed=clamp(Math.round(Number(value)*20)/20,.5,2);audio.playbackRate=st.speed;updateTransport();if($('settingsSpeedLabel'))$('settingsSpeedLabel').textContent=st.speed.toFixed(2)+'×';save();}
function syncPanels(){

 for(const [id,side] of [['sidebar','left'],['inspector','right']]){
   const on=!mobileMode()&&innerWidth>=1000&&st[side+'Open'];
   $(id).classList.toggle('open',on);
   document.body.classList.toggle(side+'-hidden',!on&&!mobileMode());
 }
 $('drawerBackdrop').classList.remove('show');
}
window.addEventListener('sa-panels',syncPanels);matchMedia('(min-width:1000px)').addEventListener('change',syncPanels);
function togglePanel(panel){const mobile=mobileMode();
 if(mobile){const opening=!$(panel==='left'?'sidebar':'inspector').classList.contains('open');$('sidebar').classList.remove('open');$('inspector').classList.remove('open');$(panel==='left'?'sidebar':'inspector').classList.toggle('open',opening);$('drawerBackdrop').classList.toggle('show',opening);}
 else {
   const key=panel==='left'?'leftOpen':'rightOpen';
   if(innerWidth<1000){$(panel==='left'?'sidebar':'inspector').classList.toggle('open');return}
   st[key]=!$(panel==='left'?'sidebar':'inspector').classList.contains('open');syncPanels();save();
 }
}
function initResize(){for(const [id,panel] of [['leftSash','left'],['rightSash','right']]){$(id).addEventListener('pointerdown',ev=>{if(window.innerWidth<1000)return;ev.preventDefault();const el=$(id);el.setPointerCapture(ev.pointerId);const move=e=>{const width=panel==='left'?e.clientX-10:window.innerWidth-e.clientX-10;if(panel==='left')st.leftWidth=clamp(width,180,380);else st.rightWidth=clamp(width,235,440);document.documentElement.style.setProperty(panel==='left'?'--sidebar-width':'--inspector-width',(panel==='left'?st.leftWidth:st.rightWidth)+'px');};const up=()=>{el.removeEventListener('pointermove',move);el.removeEventListener('pointerup',up);applyInterface()};el.addEventListener('pointermove',move);el.addEventListener('pointerup',up,{once:true});});}}


// SoundAura contextual menus: right click on desktop, long press on touch.
let saContext=null,saLongPressTimer=0,saPressStart=null,saSuppressClicksUntil=0,saPickerName='';
function closeContextMenu(){saContext?.remove();saContext=null;}
function contextTarget(el){return el?.closest?.('#mfShelf button,#searchSuggestions button,.queue-entry,[data-action=play-song][data-id],.song-row,.playlist-link,.aura-pick,.suggested-row,.recent-item,.queue-row,.now-main,.player-track,.tile,.mini-feature,#immCover,#immTitle,#immArtist,.hero,.aura-pick-main,#auraIntelligence,[data-view],.sa-player-eq,.sa-player-queue')||null;}
function showContextMenu(target,x,y){
 const playlistName=target?.classList.contains('playlist-link')?target.dataset.name:'';
 const currentTarget=!!target?.matches?.('.now-main,.player-track,#immCover,#immTitle,#immArtist');
 const candidateId=target?.dataset.id||target?.querySelector?.('[data-id]')?.dataset.id||'';
 const songId=byId.has(candidateId)?candidateId:(currentTarget&&st.currentId||'');
 const isSong=!!songId, isPlaylist=!!playlistName;
 closeContextMenu();
 const menu=document.createElement('div');menu.className='sa-context-menu';menu.setAttribute('role','menu');menu.setAttribute('aria-label',isPlaylist?'Playlist actions':isSong?'Song actions':'SoundAura options');
 let entries=isPlaylist ? [
 ['open-playlist','Open playlist','list'],['share-list','Share playlist','share'],['playlist-add-songs','Add songs','plus'],['playlist-rename','Rename','edit'],['playlist-delete','Delete playlist','trash']
 ] : isSong ? [
 ['play-song','Play','play'],['queue-next','Play next','next'],['queue-add','Add to queue','list-plus'],['add','Add to playlist','plus'],['share-song','Share song','share'],['fav',st.favorites.has(songId)?'Remove favorite':'Favorite','heart'],['download-authorized','Download song','download'],['artwork','View cover','maximize'],['details','Song info','more']
 ] : [
 ['ctx-explore','All songs','music'],['ctx-favorites','Favorites','heart'],['ctx-history','History','history'],['new-playlist','New playlist','plus'],['queue-full','Queue','list'],['settings','Appearance & settings','sliders']
 ];
 if(isSong&&byId.get(songId)?.clip)entries.unshift(['rename-clip','Rename clip','edit']);
 const direct=target?.matches('.tile,.mini-feature,[data-artist9]');
 if(direct)entries=[['ctx-direct',target.dataset.artist9?'Browse artist':'Open '+(target.dataset.name||target.innerText.split('\n')[0]),'music']];
 if(target?.dataset.artist9)entries.push(['artist9','Search artist','search']);
 if(target?.matches('.hero'))entries=[['hero-play','Play mix','play'],['hero-save','Edit and save mix','bookmark'],['hero-shuffle','Shuffle','shuffle']];
 if(target?.id==='auraIntelligence')entries=[['aura-start','Play mix','play'],['aura-save','Edit and save mix','bookmark'],['aura-refresh','Refresh picks','shuffle']];
 if(target?.matches('[data-view]'))entries=[['ctx-direct','Open '+target.dataset.view,'list'],['new-playlist','New playlist','plus']];
 if(target?.matches('.sa-player-eq'))entries=[['eq','Equalizer & presets','sliders'],['mute',st.muted?'Unmute':'Mute','audio']];
 if(target?.matches('.sa-player-queue'))entries=[['ctx-direct','Open queue','list'],['queue-save','Save queue','bookmark']];
 if(!target&&!isSong&&!isPlaylist&&serverBoot?.configured)entries.push(['profile',serverBoot.user?'My Aura':'Sign in','users']);
 if(isSong&&st.view==='playlist'&&st.playlist&&Array.isArray(st.lists[st.playlist])&&st.lists[st.playlist].includes(songId))entries.push(['playlist-remove-active','Remove from playlist','trash']);
 const qIndex=Number(target?.dataset.pos??target?.dataset.index);
 if(isSong&&target.matches('.queue-entry,.queue-row')&&st.queue[qIndex]===songId){
   entries[entries.findIndex(x=>x[0]==='play-song')]=['play-queued','Play from queue','play'];
   if(qIndex>st.index)entries.push(['queue-remove','Remove from queue','trash']);
 }
 const heading=target?.matches('.hero')?getPehar9().name:target?.id==='auraIntelligence'?'Aura Intelligence':target?.dataset.artist9||target?.dataset.name||playlistName||byId.get(songId)?.title||'SoundAura';
 menu.innerHTML=`<div class="sa-context-title">${esc(heading)}</div>`+entries.map(([action,label,ico])=>`<button type="button" role="menuitem" data-action="${action}" ${songId?'data-id="'+esc(songId)+'"':''} ${playlistName?'data-name="'+esc(playlistName)+'"':''}>${icon(ico)}<span>${esc(label)}</span></button>`).join('');
 for(const button of menu.querySelectorAll('button')){button.related9=target;if(Number.isInteger(qIndex))button.dataset.index=qIndex}
 document.body.append(menu);saContext=menu;const rect=menu.getBoundingClientRect();
 menu.style.left=Math.round(Math.max(8,Math.min(x,innerWidth-rect.width-8)))+'px';
 menu.style.top=Math.round(Math.max(8,Math.min(y,innerHeight-rect.height-8)))+'px';
 menu.querySelector('button')?.focus({preventScroll:true});
}
let saPickerSelection=new Set();
function showPlaylistPicker(name){
 if(!Object.prototype.hasOwnProperty.call(st.lists,name))return;
 saPickerName=name;saPickerSelection=new Set();
 showModal('Add songs · '+name,`<label class="form-label" for="saPickerSearch">Find songs by title or artist</label><input class="form-input" id="saPickerSearch" placeholder="Search your music…" autocomplete="off"><div class="sa-picker-results" id="saPickerResults"></div>`, `<button class="button btn-outline" data-action="picker-select-visible">Select visible</button><button class="button btn-primary" data-action="picker-commit" id="saPickerApply">Add selected (0)</button>`);
 renderPlaylistPickerResults('');setTimeout(()=>$('saPickerSearch')?.focus(),10);
}
function pickerVisible(){return search9(songs,$('saPickerSearch')?.value||'').slice(0,80)}
function renderPlaylistPickerResults(query){
 const box=$('saPickerResults');if(!box)return;
 const list=pickerVisible();const existing=new Set(st.lists[saPickerName]||[]);
 box.innerHTML=list.map(song=>`<label class="sa-picker-row sa-picker-checkrow"><input type="checkbox" data-sa-pick="${esc(song.id)}" ${saPickerSelection.has(song.id)?'checked':''} ${existing.has(song.id)?'disabled':''} aria-label="Select ${esc(song.title)}"><img ${imgAttr(song)} alt=""><span><strong>${esc(song.title)}</strong><small>${esc(song.artist)}${existing.has(song.id)?' · Already added':''}</small></span></label>`).join('')||'<p class="muted-small">No matching songs</p>';
 const btn=$('saPickerApply');if(btn){btn.textContent='Add selected ('+saPickerSelection.size+')';btn.disabled=saPickerSelection.size===0;}
}
// Make browser default context menu remain elsewhere; it cannot and should not disable Inspect/DevTools.
document.querySelector('.brand').addEventListener('click',e=>{if(e.ctrlKey||e.metaKey)return;e.preventDefault();if(audio.currentSrc&&current()){st.last={id:st.currentId,time:playTime()};st.positions[st.currentId]=playTime();save();}location.reload();});
document.addEventListener('contextmenu',e=>{if(e.target.closest('.brand')){e.preventDefault();action('about');return;}if(e.target.closest('input,textarea,select,[contenteditable=true]'))return; if(e.target.closest('.sa-context-menu')){e.preventDefault();return;}e.preventDefault();showContextMenu(contextTarget(e.target),e.clientX,e.clientY);});
document.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch'&&e.pointerType!=='pen')return;const target=contextTarget(e.target);if(!target||e.target.closest('.brand,#modalShade'))return;if(e.target.closest('input,textarea,select,[contenteditable=true],.sa-context-menu'))return;clearTimeout(saLongPressTimer);saPressStart={x:e.clientX,y:e.clientY,target};saLongPressTimer=setTimeout(()=>{if(!saPressStart)return;showContextMenu(target,saPressStart.x,saPressStart.y);saSuppressClicksUntil=Date.now()+650;saPressStart=null;},560);},{passive:true});
document.addEventListener('pointermove',e=>{if(saPressStart&&Math.hypot(e.clientX-saPressStart.x,e.clientY-saPressStart.y)>13){clearTimeout(saLongPressTimer);saPressStart=null;}},{passive:true});
for(const ev of ['pointerup','pointercancel'])document.addEventListener(ev,()=>{clearTimeout(saLongPressTimer);saPressStart=null;},{passive:true});
document.addEventListener('click',e=>{if(Date.now()<saSuppressClicksUntil&&!e.target.closest('.sa-context-menu')){e.preventDefault();e.stopImmediatePropagation();return;}if(saContext&&!e.target.closest('.sa-context-menu'))closeContextMenu();},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeContextMenu();if((e.key==='ContextMenu'||(e.shiftKey&&e.key==='F10'))){const target=contextTarget(document.activeElement);e.preventDefault();const r=target?.getBoundingClientRect()||{left:innerWidth/2,top:innerHeight/2};showContextMenu(target,r.left+25,r.top+25);}});
// Side-edge gestures use pointer capture without stealing the Recent Songs horizontal scroll.
// Edges: left -> library, right -> queue; swipe backwards to close a drawer.
(function initEdgeDrawers(){
 const left=$('sidebar'),right=$('inspector'),back=$('drawerBackdrop');let gesture=null;
 const widthFor=side=>Math.min(innerWidth*.87,side==='left'?Math.max(255,left.getBoundingClientRect().width):Math.max(275,right.getBoundingClientRect().width));
 const closeAll=()=>{left.classList.remove('open');right.classList.remove('open');back.classList.remove('show');};
 document.addEventListener('pointerdown',e=>{
  if(e.pointerType!=='touch'||!mobileMode()||e.isPrimary===false)return;
  if(e.target.closest?.('input,textarea,select,button,a,[role="slider"],.recent-grid,.tiles,.sa-context-menu,.modal-shade,.player'))return;
  const x=e.clientX,y=e.clientY,sw=innerWidth;
  const openLeft=left.classList.contains('open'),openRight=right.classList.contains('open');
  let side=null;
  if(openLeft&&x<widthFor('left')+16)side='left';
  else if(openRight&&x>sw-widthFor('right')-16)side='right';
  else if(!openLeft&&!openRight&&x<=27)side='left';
  else if(!openLeft&&!openRight&&x>=sw-27)side='right';
  if(!side)return;
  gesture={side,x,y,dx:0,active:false,id:e.pointerId,wasOpen:side==='left'?openLeft:openRight};
 },{passive:true});
 document.addEventListener('pointermove',e=>{
  if(!gesture||gesture.id!==e.pointerId)return;
  const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
  if(!gesture.active){if(Math.abs(dy)>Math.abs(dx)+9){gesture=null;return;}if(Math.abs(dx)<9)return;
   if((gesture.side==='left'&&dx<0&&!gesture.wasOpen)||(gesture.side==='right'&&dx>0&&!gesture.wasOpen)){gesture=null;return;}
   gesture.active=true;
   const node=gesture.side==='left'?left:right;node.classList.add('sa-dragging');
   if(!gesture.wasOpen){closeAll();node.classList.add('open');back.classList.add('show');}
  }
  const w=widthFor(gesture.side);gesture.dx=dx;
  const node=gesture.side==='left'?left:right;
  const t=gesture.side==='left'?(gesture.wasOpen?Math.min(0,Math.max(-w,dx)):Math.min(0,Math.max(-w,dx-w))):(gesture.wasOpen?Math.max(0,Math.min(w,dx)):Math.max(0,Math.min(w,w+dx)));
  node.style.transform=`translateX(${t}px)`;
  back.style.opacity=String(Math.max(0.05,Math.min(1,1-Math.abs(t)/w)));
  e.preventDefault();
 },{passive:false});
 const finish=(e)=>{
  if(!gesture||gesture.id!==e.pointerId)return;
  const g=gesture;gesture=null;if(!g.active)return;
  const node=g.side==='left'?left:right;node.classList.remove('sa-dragging');node.style.removeProperty('transform');back.style.removeProperty('opacity');
  const towardOpen=g.side==='left'?g.dx>0:g.dx<0;
  const shouldOpen=Math.abs(g.dx)<40?g.wasOpen:(Math.abs(g.dx)>=54?towardOpen:g.wasOpen);
  closeAll();if(shouldOpen){node.classList.add('open');back.classList.add('show');}
 };
 document.addEventListener('pointerup',finish,{passive:true});document.addEventListener('pointercancel',finish,{passive:true});
})();

$('modalShade').addEventListener('input',e=>{if(e.target.id==='saPickerSearch')renderPlaylistPickerResults(e.target.value);if(e.target.id==='saVolumeSlider'){st.volume=Number(e.target.value)/100;audio.volume=st.volume;save();}});
$('modalShade').addEventListener('change',e=>{const id=e.target.dataset.saPick;if(!id||!byId.has(id))return;if(e.target.checked)saPickerSelection.add(id);else saPickerSelection.delete(id);const btn=$('saPickerApply');if(btn){btn.textContent='Add selected ('+saPickerSelection.size+')';btn.disabled=!saPickerSelection.size;}});

function action(name,el){const id=el?.dataset.id;const label=el?.dataset.name;if(el?.closest?.('.sa-context-menu'))closeContextMenu();switch(name){
 case 'rename-clip':rename9(id);break;
 case 'ctx-direct':el.related9?.click();break;
 case 'artist9':$('search').value=st.search=el.related9.dataset.artist9;renderTable();submitSearch();break;
 case 'about':showModal('About SoundAura','<article class="about-soundaura"><img src="assets/brand/site-303.jpg" width="1731" height="909" alt="SoundAura beneath a moonlit sky"><div><h3>More than a player. A place to listen.</h3><p>Wahi purani ghazal phir se sunni ho, ya kisi shaam ek nayi dhun mil jaaye. Apni pasand sambhaal kar rakho, aur jis gaane ki kami lage, uski Farmaish bhej do.</p></div></article>');break;
 case 'suggest-refresh':refreshSimilar();toast('Recommendations refreshed');break;
 case 'queue-current':if(current())action('queue-add',{dataset:{id:st.currentId}});else toast('Choose a song first');break;
 case 'row-menu':{const r=el.getBoundingClientRect();showContextMenu(el,r.right,r.bottom);break;}
 case 'sidebar':case 'toggle-sidebar':togglePanel('left');break;case 'toggle-inspector':togglePanel('right');break;case 'close-drawers':$('sidebar').classList.remove('open');$('inspector').classList.remove('open');$('drawerBackdrop').classList.remove('show');break;
 case 'folder':case 'pick-folder':case 'pick-files':break; // Local connection UI paused for v17.0
 case 'share-list':{const name=label||st.playlist;if(st.lists[name])snapshotLink(name,st.lists[name],'mix');break}
 case 'save-shared':saveSnapshot();break;
 case 'listen-shared':if(incoming){const i=Number(el.dataset.index),ids=incoming.ids;if(ids[i]){prepareQueue(ids,ids[i]);playSong(ids[i],{fromQueue:true,queueIndex:i});}}break;
 case 'queue-tools':{const row=el.closest('.queue-entry');el.setAttribute('aria-expanded',String(row.classList.toggle('editing')));break}
 case 'play-song':playSong(id);if(el?.closest('.modal'))closeModal();break;case 'playpause':if(recovery?.pending){pauseIntent();updateTransport();return}if(audio.error&&current()){playSong(st.currentId,{fromQueue:true,queueIndex:st.index});return}if(!audio.src){if(st.last?.id&&byId.has(st.last.id)){playSong(st.last.id,{fromQueue:st.queue.includes(st.last.id),queueIndex:st.queue[st.index]===st.last.id?st.index:null});return;}const first=current()||filterList()[0]||songs[0];if(first)playSong(first.id);else toast('No songs available.');return}if(audio.paused){if(!recovery)recovery={serial:mediaAttempt,tries:0,counted:true};st.context?.resume().catch(()=>{});audio.play().catch(()=>toast('Press Play again.'))}else pauseIntent();break;
 case 'cycle-mode':cyclePlaybackMode();break;case 'queue-panel':
 if(queueOpen){closeModal();break}
 if(mobileMode()&&el===queueButton){
   const opening=!$('inspector').classList.contains('open');
   togglePanel('right');
   if(opening){$('inspector').scrollTop=0;$('inspector').querySelector('.queue-card')?.classList.remove('card-collapsed')}
   break
 }
 showQueueModal();break;case 'player-more':showMobileMore();break;case 'previous':nextTrack(-1);break;case 'next':nextTrack(1);break;case 'seek-back':seekSeconds(-10);break;case 'seek-forward':seekSeconds(10);break;case 'artwork-current':if(st.currentId)viewArtwork(st.currentId);else toast('Select a song first');break;case 'artwork':viewArtwork(id);break;case 'source-check':mediaDiagnostic(id||st.currentId);break;case 'download-authorized':downloadAuthorised(id||st.currentId);break;case 'shuffle':st.shuffle=!st.shuffle;st.shuffleBag=[];st.shuffleTrail=[];toast('Shuffle '+(st.shuffle?'on':'off'));updateTransport();break;
 case 'repeat':st.repeat=(st.repeat+1)%3;st.playOnce=false;toast(['Repeat off','Repeat one','Repeat all'][st.repeat]);updateTransport();break;case 'play-once':st.playOnce=!st.playOnce;toast(st.playOnce?'Play Once enabled':'Play Once disabled');save();break;
 case 'speed':{document.dispatchEvent(new Event('sa-practice-panel'));$('speedPanel').classList.toggle('open');$('speedPanel').setAttribute('aria-hidden',String(!$('speedPanel').classList.contains('open')));$('speedBtn').setAttribute('aria-expanded',String($('speedPanel').classList.contains('open')));break}case 'speed-close':$('speedPanel').classList.remove('open');$('speedPanel').setAttribute('aria-hidden','true');$('speedBtn').setAttribute('aria-expanded','false');break;case 'speed-preset':setSpeed(el.dataset.speed);break;
 case 'mute':st.muted=!st.muted;audio.muted=st.muted;toast(st.muted?'Muted':'Unmuted');break;
 case 'fav':toggleFavorite(id);break;case 'favorite-current':toggleFavorite(st.currentId);break;case 'add':openAdd(id);break;case 'add-current':openAdd(st.currentId);break;case 'share-song':shareSong(id);break;case 'share-current':if(st.currentId)shareSong(st.currentId);else toast('Select a song first.','error');break;case 'share-site':shareSite();break;case 'share-copy':copyShareUrl(el?.dataset.shareUrl||'');break;case 'share-native':nativeShare(el?.dataset.shareUrl||'',el?.dataset.shareTitle||'SoundAura',el?.dataset.shareText||'');break;
 case 'queue-next':if(!id||!byId.has(id))return;st.queue.splice(Math.max(0,st.index+1),0,id);st.shuffleBag=[];save();renderQueue();toast('Added to Play Next');break;
 case 'queue-add':if(!id||!byId.has(id))return;st.queue.push(id);st.shuffleBag=[];save();renderQueue();toast('Added to queue');break;
 case 'play-queued':{const pos=el?.dataset.index!==undefined?Number(el.dataset.index):st.queue.indexOf(id);playSong(id,{fromQueue:true,queueIndex:pos});closeModal();break}case 'queue-up':case 'queue-down':case 'queue-remove':queueModify(name.slice(6),Number(el.dataset.index));break;case 'queue-clear':st.queue=st.queue.slice(0,st.index+1);st.shuffleBag=[];save();showQueueModal();renderQueue();break;case 'details':showDetails(id);break;case 'song-menu':if(st.currentId){const r=el.getBoundingClientRect();showContextMenu(el.closest('.now-main'),r.right,r.bottom);}break;
 case 'playlist-rename':{
  const old=label||st.playlist;if(!Object.prototype.hasOwnProperty.call(st.lists,old))break;
  const proposed=prompt('Rename playlist:',old)?.trim();if(!proposed||proposed===old)break;
  if(proposed.length>60||Object.prototype.hasOwnProperty.call(st.lists,proposed)){toast('Name is too long or already taken.','error');break;}
  const entries=Object.entries(st.lists);st.lists=Object.fromEntries(entries.map(([n,ids])=>[n===old?proposed:n,ids]));if(st.playlist===old)st.playlist=proposed;
  save();renderSidebarPlaylists();renderTable();toast('Playlist renamed','success');break;
 }case 'playlist-delete':{const targetName=label||st.playlist;if(!Object.prototype.hasOwnProperty.call(st.lists,targetName))break;
  if(!confirm('Delete playlist "'+targetName+'"? Songs and favorites will stay in your library.'))break;
  delete st.lists[targetName];if(st.playlist===targetName){st.playlist='';st.view='all';}
  save();renderSidebarPlaylists();renderTable();toast('Playlist deleted');break;
 }case 'playlist-add-songs':if(label||st.playlist)showPlaylistPicker(label||st.playlist);else {const opts=Object.keys(st.lists).map(name=>`<button class="button btn-outline" data-action="playlist-add-songs" data-name="${esc(name)}">${esc(name)}</button>`).join('');showModal('Select a playlist',opts?`<div class="selection-list">${opts}</div>`:'<p>Create a playlist first.</p>',`<button class="button btn-primary" data-action="new-playlist">New playlist</button>`);}break;
 case 'playlist-add-picked':{
  if(!byId.has(id)||!Array.isArray(st.lists[saPickerName]))break;
  if(!st.lists[saPickerName].includes(id))st.lists[saPickerName].push(id);
  save();renderSidebarPlaylists();renderTable();renderPlaylistPickerResults($('saPickerSearch')?.value||'');toast('Song added to playlist','success');break;
 }case 'picker-select-visible':{
 const existing=new Set(st.lists[saPickerName]||[]);for(const song of pickerVisible())if(!existing.has(song.id))saPickerSelection.add(song.id);
 renderPlaylistPickerResults();break;
 }case 'picker-commit':{
 if(!Array.isArray(st.lists[saPickerName]))break;const existing=new Set(st.lists[saPickerName]);let added=0;
 for(const id of saPickerSelection)if(byId.has(id)&&!existing.has(id)){st.lists[saPickerName].push(id);existing.add(id);added++;}
 saPickerSelection.clear();save();renderSidebarPlaylists();renderTable();renderPlaylistPickerResults();toast(added+' songs added to '+saPickerName,'success');break;
 }case 'playlist-remove-active':if(st.view==='playlist'&&st.playlist)removeFromList(st.playlist,id);break;
 case 'new-playlist':createPlaylist();break;case 'new-playlist-with':createPlaylist(id);break;case 'save-playlist':playlistSave(id);break;case 'add-to-list':addToList(label,id);break;case 'remove-from-list':removeFromList(label,id);break;
 case 'open-playlist':st.view='playlist';st.playlist=label;st.mood='';st.genre='';st.search='';$('search').value='';st.limit=30;renderTable();revealSongs();if(mobileMode()){$('sidebar').classList.remove('open');$('drawerBackdrop').classList.remove('show');revealSongs();}break;
 case 'more':st.limit+=30;renderTable();break;case 'mood':$('search').value=st.search='';st.mood=label;st.genre='';st.view='all';st.limit=30;renderTable();revealSongs();break;
 case 'genre':$('search').value=st.search='';st.genre=label;st.mood='';st.view='all';st.limit=30;renderTable();revealSongs();break;
 case 'aura-start':startAura();break;
 case 'aura-refresh':playingMix9=null;auraRefreshNumber++;renderAura();toast('Fresh Aura picks, same musical mood.');break;
 case 'aura-save':editMix9('Aura · '+auraMode,playingMix9?.mode===auraMode&&playingMix9.ids[0]===st.queue[0]?playingMix9.ids:shown9.map(p=>p.id));break;
 case 'aura-open':{$('auraIntelligence').open=true;$('auraIntelligence').scrollIntoView({behavior:'smooth',block:'center'});renderAura();break;}
 case 'mix':generateMix(label);break;case 'random':if(label==='Random Mix')generateMix();else if(label==='Mood Spinner'){const mo=['Late Night','Mehfil','Rainy','Focus','Nostalgia'];const choices=mo.filter(mood=>mood!==lastSpinnerMood);let m=choices[randomIndex(choices.length)];lastSpinnerMood=m;startAura(m);toast('Mood spinner chose '+m)}else if(aura){const picks=auraPicks('Surprise',15,{refresh:++auraRefreshNumber});if(picks.length)playSong(picks[0].id);else randomSong()}else randomSong(songs);break;
 case 'hero-play':{const {ids}=getPehar9();if(ids.length){prepareQueue(ids,ids[0]);playSong(ids[0],{fromQueue:true,queueIndex:0})}break}
 case 'hero-save':{const {name,ids}=getPehar9();editMix9(name,ids);break}
 case 'hero-shuffle':{const heroPack=st.heroMoodPack||daypartInfo();randomSong(songs.filter(s=>heroPack.moods.includes(s.mood)));break}case 'today':{const picks=auraPicks('Surprise',12,{refresh:0});if(picks.length){const n=Number(new Date().toISOString().slice(8,10))%picks.length;playSong(picks[n].id)}else randomSong();break}case 'recommend':auraMode='For You';$('auraMode').value=auraMode;action('aura-open');break
 case 'volume-modal':showModal('Volume',`<label>Volume <input id="saVolumeSlider" type="range" min="0" max="100" value="${Math.round(st.volume*100)}" aria-label="Volume"></label><p class="muted-small">Your phone’s physical volume controls also work.</p>`,`<button class="button btn-primary" data-action="close-modal">Done</button>`);break;case 'eq':eqModal();break;case 'eq-reset':setEQ(EQ_PRESETS.Flat,'Flat');break;case 'eq-save':saveEQPreset();break;case 'eq-delete':deleteEQPreset();break;
 case 'immersive':if(!imm9.classList.contains('open')&&current()&&!mobileMode()&&!navigator.connection?.saveData)initAudioProcessing();toggleImmersive();break;case 'visualizer':initAudioProcessing();toggleImmersive();break;case 'lyrics':showModal('Lyrics','<p>Lyrics will be added only where permission and accurate synchronisation are available.</p><div class="hint-box">No placeholder or inaccurate lyrics are displayed as if they belong to the current song.</div>',`<button class="button btn-primary" data-action="close-modal">OK</button>`);break;
 case 'pop':popoutPlayer();break;case 'sleep':sleepModal();break;case 'sleep-set':{if(st.sleepTimer)clearTimeout(st.sleepTimer);const mins=Number(el.dataset.minutes);if(!Number.isFinite(mins)||mins<1||mins>120)return;st.sleepTimer=setTimeout(()=>{pauseIntent();st.sleepTimer=null;toast('Sleep Timer paused the music.');},mins*60000);closeModal();toast(`Sleep Timer set to ${mins} minutes`);break}case 'sleep-cancel':if(st.sleepTimer)clearTimeout(st.sleepTimer);st.sleepTimer=null;closeModal();toast('Sleep Timer cancelled');break;
 case 'mobile-go':{const next=el?.dataset.next;if(!next)break;closeModal();if(next==='speed'){settingsModal();document.dispatchEvent(new Event('sa-practice-settings'));break;}if(next==='profile'){action('profile');break;}action(next,el);break;}
 case 'ctx-explore':setView('all');revealSongs();break;case 'ctx-favorites':setView('favorites');revealSongs();break;case 'ctx-history':setView('history');revealSongs();break;
 case 'mobile-more':showMobileMore();break;
 case 'fm-settings':closeModal();window.SoundAuraFarmaishSettings?.();break;
 case 'farmaish':document.getElementById('fmOpen')?.click();break;
 case 'profile':if(window.SoundAuraAccount)window.SoundAuraAccount.open();break;
 case 'ai':action('aura-open');break;case 'ai-info':showModal('Aura Intelligence · On-device recommendations','<p>Choose Focus, Mehfil, Rainy, Rediscover or Surprise. Aura gives diverse, non-repetitive mixes using provisional song tags, favorites and recent listens.</p><div class="hint-box">No assistant, no external AI service, no passive tracking. Genres and moods are suggestions until owner review.</div>',`<button class="button btn-primary" data-action="aura-open">Explore Aura Picks</button>`);break;

 case 'queue-full':st.queueShowLimit=60;showQueueModal();break;case 'queue-more':st.queueShowLimit+=60;showQueueModal();break;
 case 'queue-save':{const name='Queue Snapshot '+new Date().toLocaleString();for(const id of st.queue)if(byId.get(id)?.clip)registerClip(id,true);st.lists[name]=st.queue.slice();save();renderSidebarPlaylists();closeModal();toast('Queue saved as playlist');break}
 case 'queue-tab':setInspectorTab('queue');break;case 'now-tab':setInspectorTab('now');break;
 case 'theme':st.theme=st.theme==='dark'?'light':'dark';applyInterface();break;case 'settings':settingsModal();break;case 'layout-set':setLayout(label);break;case 'toggle-section':{const name=el.dataset.section;st.sections[name]=!st.sections[name];applyInterface();break}case 'collapse-card':{const name=el.dataset.card;st.cards[name]=!st.cards[name];applyInterface();break}case 'settings-reset':{Object.assign(st,{layout:'balanced',theme:'dark',accent:'cyan',fontScale:100,density:'normal',leftOpen:true,rightOpen:true,leftWidth:232,rightWidth:303,tableHeight:375,sections:{...defaultSections},cards:{...defaults.cards}});applyInterface();settingsModal();toast('Mehfil settings restored.');break}
 case 'focus':{if(st.layout!=='simple'){st.returnLayout=st.layout;st.returnPanels={left:st.leftOpen,right:st.rightOpen,sections:{...st.sections}};st.layout='simple';st.leftOpen=false;st.rightOpen=false;st.sections={hero:false,discover:false,songs:true,extras:false};}else{st.layout=st.returnLayout||'balanced';if(st.returnPanels){st.leftOpen=st.returnPanels.left;st.rightOpen=st.returnPanels.right;st.sections=st.returnPanels.sections;}}applyInterface();toast(st.layout==='simple'?'Focus mode on':'Full interface restored');break}
 case 'resume':st.resume=!st.resume;$('resumeSwitch').classList.toggle('on',st.resume);save();toast('Smart Resume '+(st.resume?'on':'off'));break;
 case 'import':$('importPicker').click();break;case 'export':exportData();break;
 case 'share':showModal('Share Playlist','<p>Public playlist links require the future account/database service. For now, use <b>Export My Data</b> to transfer your playlists as a JSON file.</p>',`<button class="button btn-outline" data-action="export">Export Data</button><button class="button btn-primary" data-action="close-modal">Close</button>`);break;
 case 'download-info':showModal('Downloads','<p>Downloads will be enabled only for tracks whose files are authorised for download. Local MP3s selected for playback are never duplicated by SoundAura.</p>',`<button class="button btn-primary" data-action="close-modal">OK</button>`);break;
 case 'close-modal':closeModal();break;
}}
document.addEventListener('click',e=>{if(!e.target.closest('.speed-control')&&$('speedPanel').classList.contains('open')){$('speedPanel').classList.remove('open');$('speedBtn').setAttribute('aria-expanded','false');$('speedPanel').setAttribute('aria-hidden','true');}const target=e.target.closest('[data-action]');if(target){if(target.tagName==='A')return;action(target.dataset.action,target);return}const view=e.target.closest('[data-view]');if(view){const key=view.dataset.view;setView(key);const target=({moods:'moodTiles',genres:'genreTiles',activities:'mehfilTiles',playlists:'sidebarPlaylists'})[key];
 if(target){if(key==='playlists'){if(mobileMode()){$('sidebar').classList.add('open');$('drawerBackdrop').classList.add('show');}else if(!$('sidebar').classList.contains('open'))togglePanel('left');}else if(!st.sections.discover){st.sections.discover=true;applyInterface();}$(target)?.parentElement.scrollIntoView({block:'nearest'});}
 else if(view.closest('.top-nav')){$('mainContent').scrollTop=0;}else revealSongs()}});
$('auraMode')?.addEventListener('change',e=>{playingMix9=null;auraMode=e.target.value;renderAura()});
const searchInput=$('search'),suggestions=$('searchSuggestions');
function hideSuggestions(){suggestions.hidden=true;suggestions.textContent='';}
function submitSearch(){
 hideSuggestions();searchInput.blur();if(mobileMode())$('sidebar').classList.remove('open');$('drawerBackdrop').classList.remove('show');
 const table=document.querySelector('.table-scroll');if(table)table.scrollTop=0;
 revealSongs();
}
searchInput.addEventListener('input',()=>{
 st.search=searchInput.value.trim();st.limit=30;
 $('clearSearch').style.display=st.search?'inline':'none';
 const list=renderTable();hideSuggestions();
 if(st.search.length<2)return;
 for(const song of list.slice(0,4)){
  const btn=document.createElement('button');btn.type='button';btn.textContent=song.title+' · '+song.artist;
  btn.dataset.id=song.id;btn.onclick=()=>{record9(song.clip?.source||song.id).search++;searchInput.value=st.search=song.title;renderTable();submitSearch();};suggestions.append(btn);
 }
 suggestions.hidden=!suggestions.children.length;
});
searchInput.addEventListener('keydown',event=>{
 if(event.key==='Enter'){event.preventDefault();submitSearch();}
 if(event.key==='ArrowDown'&&!suggestions.hidden){event.preventDefault();suggestions.firstElementChild.focus();}
});
document.addEventListener('focusin',e=>{if(!e.target.closest('.top-search'))hideSuggestions();});
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.top-search'))hideSuggestions();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!suggestions.hidden){searchInput.focus();hideSuggestions();}});
$('clearSearch').addEventListener('click',()=>{searchInput.value=st.search='';hideSuggestions();$('clearSearch').style.display='none';renderTable();searchInput.focus();});
$('folderPicker').addEventListener('change',e=>onFiles([...e.target.files]));$('filesPicker').addEventListener('change',e=>onFiles([...e.target.files]));$('importPicker').addEventListener('change',async e=>{if(e.target.files[0])await importData(e.target.files[0]);e.target.value=''});
$('speedSlider').addEventListener('input',e=>setSpeed(e.target.value));$('volume').value=Math.round(st.volume*100);audio.volume=st.volume;$('volume').addEventListener('input',e=>{audio.volume=Number(e.target.value)/100;st.volume=audio.volume;save()});$('seek').addEventListener('input',e=>{const dur=playLength();if(Number.isFinite(dur)&&dur>0)seekPlay(dur*Number(e.target.value)/1000);updateProgress()});
$('modalShade').addEventListener('click',e=>{if(e.target===$('modalShade'))closeModal();if(e.target.classList.contains('eq-range'))return});$('modalShade').addEventListener('input',e=>{
 const index=e.target.dataset.eq;
 if(index!==undefined){const i=Number(index);st.eq[i]=Number(e.target.value);initAudioProcessing();st.eqPreset='Custom (unsaved)';protect9();$('eqOut'+i).textContent=st.eq[i].toFixed(1);const sel=$('eqPresetSelect');if(sel)sel.value='custom-unsaved';save();return}
 const setting=e.target.dataset.setting;if(setting==='fontScale'){st.fontScale=clamp(e.target.value,85,125);$('fontScaleOutput').textContent=st.fontScale+'%';applyInterface()}if(setting==='speed'){setSpeed(e.target.value)}if(setting==='tableHeight'){st.tableHeight=clamp(e.target.value,240,650);$('tableHeightOutput').textContent=st.tableHeight+'px';applyInterface()}
});
$('modalShade').addEventListener('change',e=>{
 const el=e.target,section=el.dataset.sectionCheck,flag=el.dataset.settingCheck,setting=el.dataset.setting;
 if(section){st.sections[section]=el.checked;applyInterface()}
 if(flag){st[flag]=el.checked;applyInterface();if(flag==='resume')$('resumeSwitch').classList.toggle('on',st.resume)}
 if(setting==='theme'||setting==='density'){st[setting]=el.value;applyInterface()}
 if(setting==='eq-preset'){const name=el.value;if(name==='custom-unsaved')return;const arr=EQ_PRESETS[name]||st.eqCustom[name];if(arr)setEQ(arr,name)}
});
for(const imageId of ['playerCover','sideCover','immCover']){$(imageId).addEventListener('click',()=>{if(st.currentId)viewArtwork(st.currentId)});$(imageId).setAttribute('title','View artwork');$(imageId).setAttribute('draggable','false');}
$('newPlaylistName')?.addEventListener('keydown',e=>{if(e.key==='Enter')playlistSave('')});
audio.addEventListener('playing',()=>{saMediaMetadata();saMediaPosition();st.playbackError=false;st.playing=true;paint9();guestPlaybackStart();renderTable();updateTransport()});audio.addEventListener('pause',()=>{st.playing=false;paint9();updateTransport();if(st.currentId&&!audio.ended&&audio.readyState>=1&&audio.paused){st.last={id:st.currentId,time:playTime()};st.positions[st.currentId]=playTime();save()}});audio.addEventListener('timeupdate',()=>{updateProgress();guestListeningTick();});
 window.addEventListener('pagehide',()=>{persistGuestHabits();if(st.currentId&&audio.currentSrc&&!st.playbackError){st.last={id:st.currentId,time:playTime()||0};st.positions[st.currentId]=playTime()||0;save();}});audio.addEventListener('ended',finishTrack);function finishTrack(){if(st.currentId)st.positions[st.currentId]=0;if(st.playOnce){st.playOnce=false;audio.pause();save();toast('Play Once complete');return;}if(st.repeat===1){seekPlay(0);audio.play().catch(()=>{})}else nextTrack(1,true)}
document.addEventListener('dragstart',e=>{if(e.target.closest('img'))e.preventDefault()});
let keyboardFocus=false;document.addEventListener('pointerdown',()=>keyboardFocus=false,true);document.addEventListener('keydown',e=>{if(e.key==='Tab')keyboardFocus=true},true);
document.addEventListener('keydown',e=>{const editing=['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName);if(document.querySelector('dialog[open],#soundauraAuth:not([hidden])'))return;if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();$('search').focus();return}if(e.key==='Escape'){if(mobileMode()&&$('drawerBackdrop').classList.contains('show')&&!$('modalShade').classList.contains('open')){action('close-drawers');return}if(!mobileMode()&&!$('modalShade').classList.contains('open')&&!$('immersive').classList.contains('open')){const drawer=$('sidebar').classList.contains('open')?$('sidebar'):$('inspector');if(drawer.classList.contains('open'))togglePanel(drawer.id==='sidebar'?'left':'right');return}closeModal();if($('immersive').classList.contains('open'))toggleImmersive();return}if(editing||e.defaultPrevented||e.isComposing||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||
 e.target.isContentEditable||e.target.closest?.('input,textarea,select,[contenteditable],[role="textbox"],[role="slider"],dialog')||
 document.querySelector('dialog[open],#soundauraAuth:not([hidden]),#modalShade.open,.sa-context-menu.open'))return;
 const key=e.key.toLowerCase();
 if(key===' '&&e.target.closest?.('button,a')&&keyboardFocus)return;
 const cmd=({' ':'playpause',n:'next',p:'previous',m:'mute',l:'cycle-mode',q:'toggle-inspector',s:'toggle-sidebar',arrowleft:'seek-back',arrowright:'seek-forward'})[key];
 if(typeof cmd!=='string')return;
 e.preventDefault();
 if(e.repeat&&!key.startsWith('arrow'))return;
 if($('immersive').classList.contains('open')&&(key==='s'||key==='q'))toggleImmersive();
 action(cmd);
});
// Initialise with useful, truthful demo state: nothing is 'playing' until a real MP3 is selected.
function welcomeBack() {
 if (window.saNoticeSettings?.greetings === false) return;
 const key = 'sa-welcome-' + (serverBoot?.user?.id || 'guest');
 try {
  const previous = Number(localStorage.getItem(key)) || 0;
  if (Date.now() - previous < 6 * 3600000) return;
  localStorage.setItem(key, String(Date.now()));
 } catch {}
 const track = current();
 if (st.resume && track && st.last?.time > 0) {
  toast('Continue listening · ' + track.title + ' · ' + fmt(st.last.time));
  return;
 }
 const pick = window.saNoticeSettings?.discovery && auraPicks('For You',1)[0];
 toast(pick ? 'Aaj ki dhun · ' + byId.get(pick.id).title : 'Mehfil mein swagat hai · '+daypartInfo().mix);
}
function init(){saInitMediaSession();document.querySelectorAll('img').forEach(img=>img.draggable=false);if(Array.isArray(stored.queue)){st.queue=stored.queue.filter(id=>byId.has(id)).slice(0,1500);st.index=Math.max(-1,Math.min(st.queue.length-1,Number(stored.queueIndex)||0))};st.playOnce=!!stored.playOnce;st.repeat=[0,1,2].includes(stored.repeat)?stored.repeat:0;st.shuffle=stored.shuffle===true;
 if(st.resume&&st.last?.id&&byId.has(st.last.id)){st.currentId=st.last.id;}
 $('resumeSwitch').classList.toggle('on',st.resume);document.querySelectorAll('[data-account-only]').forEach(n=>n.hidden=!serverBoot?.user);document.querySelectorAll('[data-owner-only]').forEach(n=>n.hidden=serverBoot?.user?.role!=='owner');decorate(document);applyDaypartBranding();applyInterface();initResize();renderTiles();renderTable();renderRecent();renderCurrent();setInspectorTab('queue');renderAura();updateTransport();updateProgress();openSharedSongIfPresent();if(st.currentId&&st.last?.time){$('elapsed').textContent=fmt(st.last.time);$('playerTitle').title='Last played · Resume from '+fmt(st.last.time);}
 isBooting=false;welcomeBack();}
window.matchMedia?.('(prefers-color-scheme: light)').addEventListener?.('change',()=>{if(st.theme==='auto')applyInterface()});
window.addEventListener('focus',()=>applyDaypartBranding());
document.addEventListener('visibilitychange',()=>{if(!document.hidden)applyDaypartBranding()});
setInterval(()=>{if(!document.hidden)applyDaypartBranding()},60000);
init();readSnapshot();
})();
