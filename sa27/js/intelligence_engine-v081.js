/* SoundAura Intelligence 0.8 — fully on-device, deterministic with daily variation.
 * Metadata suggestions are not verified audio classifications. No API calls or tracking.
 */
(function(root,factory){
  const engine=factory();
  if(typeof module==='object'&&module.exports) module.exports=engine;
  if(root)root.SoundAuraIntelligence=engine;
})(typeof window!=='undefined'?window:(typeof globalThis!=='undefined'?globalThis:null),()=>{
 'use strict';
 const MODES={
  'For You': {features:[],subtitle:'Familiar favourites + thoughtful discoveries'},
  'Late Night':{features:['Late Night','Dreamy','Sukoon','Reflective'],subtitle:'Narm saath, unhurried listening'},
  'Mehfil':{features:['Ghazal','Qawwali','Mehfil','Sufi'],subtitle:'Ghazal, qawwali aur gehri sunwai'},
  'Rainy':{features:['Rainy','Reflective','Sukoon','Dreamy'],subtitle:'Baarish ke saath soft discoveries'},
  'Focus':{features:['Instrumental','Lo-Fi','Focus','Calm','Sukoon'],subtitle:'Lower-distraction choices for studying'},
  'Nostalgia':{features:['Nostalgic','Retro','Reflective'],subtitle:'Purane pal, rediscovered tracks'},
  'Rediscover':{features:[],subtitle:'Forgotten or rarely played songs'},
  'Surprise':{features:[],subtitle:'Unfamiliar corners of your library'},
  'Instrumental':{features:['Instrumental','Focus'],subtitle:'Instrumental-led selection'},
  'Devotional':{features:['Devotional','Spiritual','Sufi'],subtitle:'Ibadat, bhakti aur roohani mehfil'},
  'Driving':{features:['Driving','Energetic','Punjabi','Happy'],subtitle:'Lively journey mix'},
 };
 const norm=s=>String(s||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
 function seedHash(text){let h=2166136261;for(let i=0;i<text.length;i++)h=Math.imul(h^text.charCodeAt(i),16777619);return h>>>0;}
 function unit(seed){return (seedHash(seed)+.5)/4294967296;}
 function workKey(song){
   if(song.familyId)return 'family-'+song.familyId;
   const title=norm(song.title).replace(/^0[1-9] /,'').replace(/\b(sl(o|a)wed|reverb|lo fi|lyrics|8d audio|remix|instrumental|live|unplugged|official|cover)\b/g,'').trim();
   const artist=norm(song.artist).split(' ').slice(0,2).join(' ');
   return (title||norm(song.file))+'|'+artist;
 }
 const METADATA=new Map((typeof window!=='undefined'&&Array.isArray(window.SOUNDAURA_INTELLIGENCE_DATA)?window.SOUNDAURA_INTELLIGENCE_DATA:[]).map(x=>[x.id,x]));
 function tagsFor(song){let d=METADATA.get(song.id)||{};return {record:d, set:new Set([...(d.moods||[]),...(d.genreTags||[]),...(d.activities||[]),...(d.mehfilCollections||[]), song.genre,song.mood].filter(x=>x&&x!=='Unclassified'))};}
 function modeFeatures(mode){return MODES[mode]?.features||[]}
 function recommend(catalog, context={}){
   if(!Array.isArray(catalog)||catalog.length===0)return [];
   const mode=MODES[context.mode]?context.mode:'For You', features=modeFeatures(mode);
   const favorites=new Set(context.favorites||[]),history=Array.isArray(context.history)?context.history:[],recent=new Set(history.slice(0,Math.max(8,Math.min(22,history.length)))), counts=context.counts||{};
   const byId=new Map(catalog.map(t=>[t.id,t]));
   const anchor=byId.get(context.anchorId);
   const artistAffinity=new Map();for(const id of [...favorites,...history.slice(0,25)]){let a=norm(byId.get(id)?.artist);if(a)artistAffinity.set(a,(artistAffinity.get(a)||0)+1)}
   const today=context.dateKey||new Date().toISOString().slice(0,10),refresh=Number(context.refresh)||0,requested=Math.max(1,Math.min(60,Number(context.limit)||15));
   const older = new Set(history.slice(22));
   const ranked=[];
   for(const t of catalog){
     if(!t||!t.id||t.id===context.excludeId)continue;
     const data=tagsFor(t),tset=data.set, plays=Math.max(0,Math.min(500,Number(counts[t.id])||0)),inRecent=recent.has(t.id);
     const match=features.filter(x=>tset.has(x));
     // Contextual modes must remain honest: don't pass an untagged song as a confident match.
     if(features.length && match.length===0)continue;
     const genre=(data.record.genreTags||[]).find(x=>x!=='Slowed Edit')||t.genre;
     let score=unit(today+'|'+mode+'|'+refresh+'|'+t.id)*21;
     const reasons=[];
     if(match.length){score+=Math.min(60,24*match.length);reasons.push(match.slice(0,2).join(' · '));}
     if(favorites.has(t.id)){score+=mode==='Rediscover'?2:mode==='Surprise'?-10:15;reasons.push('Your favourite');}
     let a=norm(t.artist);const affinity=Math.min(3,artistAffinity.get(a)||0);
     if(affinity&&mode!=='Surprise'&&mode!=='Rediscover'){score+=affinity*6;reasons.push('Familiar artist');}
     if(anchor&&anchor.id!==t.id){const anc=tagsFor(anchor);
       if(genre&&anc.set.has(genre)){score+=10;reasons.push('Similar style');}
       if(a===norm(anchor.artist)){score+=10;reasons.push('Same artist');}
     }
     if(mode==='Rediscover'){
       score+=plays===0?28:plays<3?20:plays<8?8:-13;
       if(older.has(t.id)){score+=32;reasons.unshift('Further back in your history');}
       else if(plays<3)reasons.push('Rarely played');
     }else if(mode==='Surprise'){
       score+=plays===0?32:plays<3?20:plays>12?-20:0;
       if(plays<3)reasons.push('Fresh discovery');
       if(affinity)score-=Math.min(17,affinity*7);
     }else if(mode==='For You'){
       score+=plays===0?14:plays<3?10:plays<9?3:-4;
       if(plays===0)reasons.push('Unheard gem');
     }else{score+=plays===0?9:plays<5?6:0;}
     if(inRecent){score-=mode==='For You'?30:38;}
     if(t.id===context.currentId)score-=80;
     // Tiny time-of-day bias, never assumes feelings or a user's mental state.
     const hour=Number.isInteger(context.hour)?context.hour:null;
     if(hour!==null && mode==='For You'){
       const moods = hour<5 || hour>=21 ? ['Late Night','Sukoon'] : hour<12 ? ['Uplifting','Dreamy'] : hour<17 ? ['Energetic','Focus'] : ['Mehfil','Reflective'];
       if(moods.some(tag=>tset.has(tag)))score+=7;
     }
     // Don't let provisional unknown tracks swamp curated contextual mixes.
     if(tset.size===0&&mode==='For You')score-=4;
     if(context.personal9&&mode!=='Surprise')score+=context.personal9(t,reasons)*(mode==='For You'?1:.45);
     const label=reasons.length?Array.from(new Set(reasons)).slice(0,3).join(' · '):(mode==='Surprise'?'Unexpected library pick':mode==='Rediscover'?'A forgotten corner':'A little variety');
     ranked.push({id:t.id,score,reason:label,workKey:workKey(t),artist:a,genre:genre||'Unclassified',sourceStatus:data.record.researchStatus||'NOT_WEB_RESEARCHED'});
   }
   ranked.sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id));
   const picked=[],usedKeys=new Set(),usedArtist=new Map(),genreCount=new Map();
   const tryPass=(artistLimit,genreLimit)=>{
     for(const t of ranked){if(picked.length>=requested)break;
       if(usedKeys.has(t.workKey)||picked.some(p=>p.id===t.id))continue;
       if((usedArtist.get(t.artist)||0)>=artistLimit)continue;
       if((genreCount.get(t.genre)||0)>=genreLimit)continue;
       usedKeys.add(t.workKey);picked.push(t);
       usedArtist.set(t.artist,(usedArtist.get(t.artist)||0)+1);
       genreCount.set(t.genre,(genreCount.get(t.genre)||0)+1);
     }
   };
   tryPass(2,Math.max(3,Math.ceil(requested*.44)));
   tryPass(3,requested);
   if(picked.length<requested)tryPass(requested,requested);
   return picked;
 }
 return {recommend,MODES,metadataFor:id=>METADATA.get(id)||null,workKey,version:'0.8.0'};
});
