(()=>{
 const panel=document.getElementById('insightsPanel9');
 if(!panel||window.SOUNDAURA_ADMIN?.user?.role!=='owner'){panel?.remove();return}
 const style=document.createElement('style');
 style.textContent=`#insightsPanel9{padding:18px;margin:14px 0;min-width:0}#insightsPanel9 summary{cursor:pointer;font-size:18px;font-weight:650;color:#71dedc}#report9{font-size:14px;line-height:1.5}#report9 select,#report9 button{border:1px solid #75adba70;color:#e8fafa;background:#102a39;border-radius:10px;padding:9px;margin:6px 4px 6px 0;max-width:100%;cursor:pointer}#report9 .grid9{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(255px,100%),1fr));gap:18px}#report9 article{min-width:0;max-height:310px;overflow:auto;padding-right:8px}#report9 article div{position:relative;overflow-wrap:anywhere;padding:6px 2px;margin-bottom:3px;border-bottom:2px solid #214456}#report9 article div:after{content:"";position:absolute;bottom:-2px;left:0;width:var(--pct);height:2px;background:linear-gradient(90deg,#63dfce,#b99df9)}#report9 small{display:block;color:#b5cadb}`;
 document.head.append(style);
 const by=new Map(window.SOUNDAURA_CATALOG.map(t=>[t.id,t]));
 const el=(tag,text,parent)=>{const n=document.createElement(tag);n.textContent=text;parent.append(n);return n};
 const root=document.getElementById('report9'),range=el('select','',root);
 range.setAttribute('aria-label','Report period');
 for(const n of [1,7,30,90])el('option',n===1?'Today':n+' days',range).value=n;
 range.value='30';
 const button=el('button','Refresh',root),content=el('section','',root);
 async function get(track=''){
   const r=await fetch('api/insights.php?days='+range.value+(track?'&track='+encodeURIComponent(track):''),{cache:'no-store'});
   if(!r.ok)throw Error('Report unavailable. Check owner login and database permissions.');
   return r.json();
 }
 function chart(host,title,rows){
  const a=el('article','',host);el('h3',title,a);
  const max=Math.max(1,...rows.map(x=>+x.seconds));
  for(const x of rows){
   const d=el('div',x.label,a);d.style.setProperty('--pct',100*x.seconds/max+'%');
   el('small',(x.plays===undefined?'':x.plays+' plays · ')+(+x.seconds<60?Math.round(x.seconds)+' sec':(x.seconds/60).toFixed(1)+' min'),d)
  }
 }
 const clock=t=>Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
 let request=0;
 async function load(){
  const serial=++request;content.textContent='Loading…';
  try{
   const {tracks,hours,days}=await get();if(serial!==request)return;
   content.textContent='';
   el('small','Opted-in accounts · Dates in UTC · Hours local to listeners · A play counts after 10s or 55% of a short track. Clip time goes to the original song.',content);
   if(!tracks.length){el('p','No listening data for this period yet. Enable listening totals in My Aura to contribute.',content);return}
   const sum=k=>tracks.reduce((v,x)=>v+Number(x[k]),0);
   el('h2',sum('plays')+' plays · '+(sum('seconds')/3600).toFixed(2)+' hours · '+tracks.length+' tracks',content);
   const grid=el('section','',content),artists=new Map(),moods=new Map();
   function add(map,key,x){const item=map.get(key)||{label:key,seconds:0,plays:0};item.seconds+=+x.seconds;item.plays+=+x.plays;map.set(key,item)}
   for(const x of tracks){
    const song=by.get(x.track);x.label=song?song.title+' · '+song.artist:x.track;
    for(const a of new Set((song?.artist||'Unknown').split(/,\s*/)))add(artists,a,x);
    add(moods,song?.mood||'Unclassified',x);
   }
   const ranked=m=>[...m.values()].sort((a,b)=>b.seconds-a.seconds);
   chart(grid,'Songs by time',tracks);chart(grid,'Artists · shared credits count for each',ranked(artists));chart(grid,'Catalogue moods',ranked(moods));
   chart(grid,'Hours',hours.map(x=>({...x,label:x.local_hour+':00'})));chart(grid,'Days',days.map(x=>({...x,label:x.listened})));
   el('h3','Where listeners spend time',content);
   const select=el('select','',content);select.setAttribute('aria-label','Song breakdown');
   tracks.forEach(x=>el('option',x.label,select).value=x.track);
   const parts=el('section','',content);
   select.onchange=async()=>{
    const id=select.value;parts.textContent='Loading…';
    try{const data=await get(id);if(id!==select.value)return;parts.textContent='';
     chart(parts,'15-second sections',data.segments.map(x=>({label:clock(x.segment*15)+' – '+clock(x.segment*15+15),seconds:x.seconds})))
    }catch(e){parts.textContent=e.message}
   };select.onchange();
  }catch(e){content.textContent=e.message}
 }
 button.onclick=range.onchange=load;panel.ontoggle=()=>{if(panel.open)load()};
})();
