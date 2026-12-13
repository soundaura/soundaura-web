/* SoundAura Studio v0.8 — research facts separate from editorial listening feel.
   All DOM text is textContent; metadata is never automatically published. */
(()=>{'use strict';
const $=id=>document.getElementById(id);
const search=$('saKundaliSearch'), list=$('saKundaliRows'), stats=$('saKundaliStats'), filter=$('saResearchFilter'), genre=$('saKundaliGenre');
if(!search||!list||!stats)return;
let songs=[];
const tag=(t,c='',text='')=>{let x=document.createElement(t);if(c)x.className=c;x.textContent=text;return x};
function statusName(x){switch(x){case'WORK_LEVEL_SOURCE_FOUND':return 'Underlying song researched';case'POSSIBLE_WORK_MATCH':return 'Possible song match';default:return 'Pending web research';}}
function render(){const q=search.value.trim().toLowerCase();
 const rows=songs.filter(s=>{
   let find=[s.title,s.artist,s.filename,s.genreSuggestion,s.primaryMood,...(s.moods||[]),...(s.mehfilCollections||[])].join(' ').toLowerCase();
   if(q&&!find.includes(q))return false;
   if(filter?.value==='source'&&s.researchStatus!=='WORK_LEVEL_SOURCE_FOUND')return false;
   if(filter?.value==='conflict'&&!s.creditConflict)return false;
   if(filter?.value==='possible'&&s.researchStatus!=='POSSIBLE_WORK_MATCH')return false;
   if(filter?.value==='unresearched'&&s.researchStatus!=='NOT_WEB_RESEARCHED')return false;
   if(genre?.value&&genre.value!=='all'&&s.genreSuggestion!==genre.value)return false;
   return true;
 });
 list.replaceChildren();
 for(const s of rows.slice(0,100)){
   let row=tag('details','sa-kundali-row');
   let sum=tag('summary','sa-kundali-summary');
   let main=tag('b','',s.title+' · '+s.artist);let small=tag('small','',`${s.version} · volume ${s.volume} · ${s.genreSuggestion} · ${s.primaryMood}`);
   sum.append(main,small);
   let badge=tag('span','sa-research-badge',statusName(s.researchStatus));sum.append(badge);row.append(sum);
   let content=tag('div','sa-kundali-expand');
   content.append(tag('p','',s.mahaul||'Listening feel not researched.'));
   if(s.moods?.length)content.append(tag('p','',`Moods (suggested): ${s.moods.join(', ')}`));
   if(s.activities?.length)content.append(tag('p','',`Activities: ${s.activities.join(', ')}`));
   if(s.mehfilCollections?.length)content.append(tag('p','',`Mehfil suggestions: ${s.mehfilCollections.join(', ')}`));
   if(s.workAlbum)content.append(tag('p','',`Work-level reference: ${s.workTitle||s.title} · ${s.workArtist||'artist not specified'} · ${s.workAlbum} · ${s.workYear||'year unknown'}`));
   if(s.creditConflict)content.append(tag('p','sa-conflict','Review: '+s.creditConflict));
   if(s.evidenceUrl && /^https:\/\//.test(s.evidenceUrl)){
    let link=tag('a','','Open music catalog reference');link.target='_blank';link.rel='noopener noreferrer';link.href=s.evidenceUrl;content.append(link);
   }
   content.append(tag('small','',`Tag confidence: ${s.tagConfidence}. No automatic publication; source lists do not prove local MP3 identity.`));
   row.append(content);list.append(row);
 }
 stats.textContent=`${songs.length} recording profiles · ${songs.filter(s=>s.researchStatus==='WORK_LEVEL_SOURCE_FOUND').length} work-referenced recordings · ${songs.filter(s=>s.creditConflict).length} credit flags · ${songs.filter(s=>s.moods?.length).length} with mood suggestions. Showing ${Math.min(rows.length,100)} of ${rows.length}.`;
}
const source=location.protocol==='file:'?new Promise((resolve,reject)=>{
 const script=document.createElement('script');
 script.src='data/intelligence_catalog.js';
 script.onload=()=>resolve({ok:true,json:()=>({tracks:window.SOUNDAURA_INTELLIGENCE_DATA})});
 script.onerror=()=>reject(Error('Local Dhun Diary missing'));
 document.head.append(script);
}):fetch('data/intelligence_catalog.json',{cache:'no-store'});
source.then(r=>{if(!r.ok)throw Error('Intelligence catalog missing');return r.json()}).then(d=>{
 songs=Array.isArray(d.tracks)?d.tracks:[];if(genre){let options=[...new Set(songs.map(s=>s.genreSuggestion||'Unclassified'))].sort();for(const name of options){const op=document.createElement('option');op.value=name;op.textContent=name;genre.append(op)}}render();
}).catch(e=>stats.textContent='Unable to load Dhun Diary: '+e.message);
for(const el of [search,filter,genre])if(el)el.addEventListener(el===search?'input':'change',render);
})();
