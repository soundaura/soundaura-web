(() => {'use strict';
const catalog=Array.isArray(window.SOUNDAURA_CATALOG)?window.SOUNDAURA_CATALOG:[];
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KEY='soundaura-metadata-overrides-v1';const PREVIEW='soundaura-preview-v1';
let corrections={};try{corrections=JSON.parse(localStorage.getItem(KEY)||'{}')}catch{corrections={}}
const validFields=['title','artist','genre','mood','version','album'];
function combined(t){return {...t,...(corrections[t.id]||{})}}
function toast(msg){$('studioToast').textContent=msg;$('studioToast').style.display='block';setTimeout(()=>$('studioToast').style.display='none',3500)}
function save(){try{localStorage.setItem(KEY,JSON.stringify(corrections))}catch{toast('Unable to save corrections. Export a JSON backup.')}}
function stats(){let counts={};try{counts=JSON.parse(localStorage.getItem(PREVIEW)||'{}').counts||{}}catch{}
 $('statTracks').textContent=catalog.length.toLocaleString();$('statArtwork').textContent=catalog.filter(x=>x.art).length.toLocaleString();
 $('statGenre').textContent=catalog.filter(x=>(combined(x).genre||'Unclassified')==='Unclassified').length.toLocaleString();
 const total=Object.values(counts).reduce((a,b)=>a+(Number(b)||0),0);
 document.getElementById('statPlays').textContent=total.toLocaleString();
}
const genres=[...new Set(catalog.map(x=>x.genre))].sort();$('studioGenre').innerHTML+=[...genres].map(x=>`<option>${esc(x)}</option>`).join('');
function render(){const q=$('studioSearch').value.trim().toLowerCase(),g=$('studioGenre').value,review=$('studioReview').value;
 const rows=catalog.map(combined).filter(x=>(!q||(x.title+' '+x.artist+' '+x.file+' '+x.id).toLowerCase().includes(q))&&(!g||x.genre===g)&&(review==='all'||(review==='reviewed'?x.reviewed===true:x.reviewed!==true)));
 $('studioRows').innerHTML=rows.slice(0,80).map(x=>`<div class="studio-row" data-song-id="${esc(x.id)}" title="${esc(x.file)}"><span>${esc(x.title)} <small>· ${esc(x.version)} ${x.reviewed?'<b class="studio-reviewed">✓ Reviewed</b>':''}</small></span><span>${esc(x.artist)}</span><span>${esc(x.genre)}</span><span>${esc(x.volume)}</span></div>`).join('')||'<p class="empty-hint">No matching songs.</p>';
 $('studioFoot').textContent=`Showing ${Math.min(80,rows.length)} of ${rows.length.toLocaleString()} tracks · ${Object.values(corrections).filter(x=>x.reviewed).length} locally reviewed`;
 stats();}
function openEditor(id){const song=catalog.find(x=>x.id===id);if(!song)return;const t=combined(song);
 $('editorId').value=t.id;$('editorFilename').textContent=`${t.file}  ·  ${t.storage?.volume||t.volume}  ·  ${t.id}`;
 for(const [field,key] of [['Title','title'],['Artist','artist'],['Genre','genre'],['Mood','mood'],['Version','version'],['Album','album']])$('edit'+field).value=t[key]||'';
 $('editReviewed').checked=!!t.reviewed;$('editorShade').hidden=false;$('editTitle').focus();}
function closeEditor(){$('editorShade').hidden=true}
$('editorForm').addEventListener('submit',e=>{e.preventDefault();const id=$('editorId').value;if(!catalog.some(x=>x.id===id))return;
 const next={};for(const [label,field] of [['Title','title'],['Artist','artist'],['Genre','genre'],['Mood','mood'],['Version','version'],['Album','album']]){
  next[field]=$('edit'+label).value.trim().slice(0,180);
 }next.reviewed=$('editReviewed').checked;
 if(!next.title||!next.artist||!next.genre||!next.mood||!next.version){toast('Title, artist, genre, mood, and version are required');return}
 corrections[id]=next;save();closeEditor();render();window.dispatchEvent(new CustomEvent('soundaura:metadata-edit',{detail:{song_id:id,metadata:next}}));toast(window.SOUNDAURA_ADMIN?'Saving to Studio server…':'Saved locally. Refresh player to apply.');});
$('editorCancel').addEventListener('click',closeEditor);$('editorShade').addEventListener('click',e=>{if(e.target===$('editorShade'))closeEditor()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeEditor()});
$('studioRows').addEventListener('click',e=>{let row=e.target.closest('[data-song-id]');if(row)openEditor(row.dataset.songId)});
function exportCorrections(){const blob=new Blob([JSON.stringify({schemaVersion:1,exportedAt:new Date().toISOString(),overrides:corrections},null,2)],{type:'application/json'});
 const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='SoundAura_Metadata_Corrections.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('Exported local corrections');}
$('exportCorrections').addEventListener('click',exportCorrections);
$('studioImport').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;try{
 if(f.size>2_000_000)throw Error('JSON file exceeds 2 MB');let data=JSON.parse(await f.text()),updates=data.overrides;
 if(!updates||typeof updates!=='object'||Array.isArray(updates))throw Error('Invalid corrections format');let n=0;
 const ids=new Set(catalog.map(x=>x.id));for(const [id,obj] of Object.entries(updates)){
 if(!ids.has(id)||!obj||typeof obj!=='object')continue;const c={};for(const key of validFields){if(typeof obj[key]==='string')c[key]=obj[key].slice(0,180)}c.reviewed=obj.reviewed===true;corrections[id]=c;n++;
 }save();render();toast(`Imported ${n} matching corrections`);}catch(error){toast('Import failed: '+error.message)}e.target.value='';});
$('studioSearch').addEventListener('input',render);$('studioGenre').addEventListener('change',render);$('studioReview').addEventListener('change',render);
document.querySelectorAll('[data-panel]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-panel]').forEach(x=>x.classList.remove('active'));b.classList.add('active');const k=b.dataset.panel;
 const top=k==='overview'?document.querySelector('.studio-heading'):k==='accounts'?$('accountsPanel'):k==='kundali'?$('kundaliPanel'):['catalog','artwork','classification','analytics'].includes(k)?$('catalogPanel'):$('uploadPanel');top.scrollIntoView({behavior:'smooth',block:'start'});
 if(!['overview','catalog','upload','accounts','kundali'].includes(k))toast('Planned for Hostinger backend: '+b.textContent.trim());}));
$('uploadDemo').addEventListener('click',()=>toast('Server upload not active. Planned: permitted MP3 → metadata → artwork → review → publish.'));
render();
window.SoundAuraStudio={replaceCorrections(obj){if(!obj||typeof obj!=='object')return;corrections=obj;save();render()},getCorrections(){return corrections},notify:toast};
})();
