/* SoundAura 18 — browser-local presentation preferences only. */
(() => {
 'use strict';
 const KEY='soundaura-nazariya-v1', ACCENT_KEY='soundaura-nazariya-accents-v1';
 const modes=Object.freeze([
  {id:'shringaar',name:'Shringaar',tag:'The original SoundAura',desc:'The familiar cinematic blue interface.'},
  {id:'saadgi',name:'Saadgi',tag:'Less, but enough',desc:'Quiet typography, flat surfaces and clean library rows.'},
  {id:'khamoshi',name:'Khamoshi',tag:'A little room to breathe',desc:'Soft indigo, rounded islands and spacious listening.'},
  {id:'mehfil',name:'Mehfil',tag:'A record collector’s evening',desc:'Warm brass, editorial headings and cover-led song cards.'},
  {id:'shola',name:'Shola',tag:'Turn up the energy',desc:'Electric amber, sharp geometry and a compact console.'}
 ]);
 const valid=id=>modes.some(m=>m.id===id);
 let current='shringaar',custom={};
 try{const saved=localStorage.getItem(KEY);if(valid(saved))current=saved;}catch{}
 try{const raw=JSON.parse(localStorage.getItem(ACCENT_KEY)||'{}');if(raw&&typeof raw==='object'&&!Array.isArray(raw))custom=raw;}catch{}
 function apply(){document.documentElement.dataset.nazariya=current;}
 function select(id){if(!valid(id))return false;current=id;apply();try{localStorage.setItem(KEY,id);}catch{}return true;}
 function accent(){return current==='shringaar'?null:custom[current]||null;}
 function setAccent(value){if(current==='shringaar')return;if(value)custom[current]=value;else delete custom[current];try{localStorage.setItem(ACCENT_KEY,JSON.stringify(custom));}catch{}}
 function sync(colors){const b=document.body;if(!b)return;const override=accent();['--teal','--teal2','--blue'].forEach((prop,i)=>{if(override&&colors[override])b.style.setProperty(prop,colors[override][i]);else b.style.removeProperty(prop);});if(override&&colors[override])b.style.setProperty('--naz-ink','#102028');else b.style.removeProperty('--naz-ink');}
 function reset(){custom={};try{localStorage.removeItem(ACCENT_KEY);}catch{}select('shringaar');}
 function render(){return `<div class="setting-group nazariya-group"><h3>5 Nazariye · Five ways to listen</h3><p class="nazariya-intro">Same music. Same features. A different atmosphere. Changes instantly, without restarting playback.</p><div class="nazariya-grid" role="group" aria-label="Choose your Nazariya">${modes.map(m=>`<button type="button" class="nazariya-option" data-action="nazariya-set" data-name="${m.id}" aria-pressed="${current===m.id}"><span class="naz-preview naz-preview-${m.id}" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span><span class="nazariya-name">${m.name}<span class="nazariya-check" aria-hidden="true">${current===m.id?'✓':''}</span></span><span class="nazariya-tag">${m.tag}</span><span class="nazariya-desc">${m.desc}</span></button>`).join('')}</div><p class="muted-small">Saved on this browser, independently of your account. Color mode, density, panel visibility and playback preferences remain yours.</p></div>`;}
 apply();
 window.SoundAuraNazariya=Object.freeze({get current(){return current;},select,accent,setAccent,sync,reset,render});
})();
