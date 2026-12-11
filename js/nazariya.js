/* SoundAura 18 — browser-local presentation preferences only. */
(() => {
 'use strict';
 const KEY='soundaura-nazariya-v1';
 const modes=Object.freeze([
  {id:'shringaar',name:'Shringaar',tag:'The original SoundAura',desc:'The familiar cinematic blue interface.'},
  {id:'saadgi',name:'Saadgi',tag:'Less, but enough',desc:'Quiet typography, flat surfaces and clean library rows.'},
  {id:'khamoshi',name:'Khamoshi',tag:'A little room to breathe',desc:'Soft indigo, rounded islands and spacious listening.'},
  {id:'mehfil',name:'Mehfil',tag:'A record collector’s evening',desc:'Warm brass, editorial headings and cover-led song cards.'},
  {id:'shola',name:'Angaara',tag:'Turn up the energy',desc:'Electric amber, sharp geometry and a compact console.'}
 ]);
 const valid=id=>modes.some(m=>m.id===id);
 let current='shringaar';
 try{const saved=localStorage.getItem(KEY);if(valid(saved))current=saved;}catch{}
 function apply(){document.documentElement.dataset.nazariya=current;}
 function select(id){if(!valid(id))return false;current=id;apply();try{localStorage.setItem(KEY,id);}catch{}return true;}
 function reset(){select('shringaar');}
 function render(){return `<div class="setting-group nazariya-group"><h3>5 Nazariye · Five ways to listen</h3><p class="nazariya-intro">Same music. Same features. A different atmosphere. Changes instantly, without restarting playback.</p><div class="nazariya-grid" role="group" aria-label="Choose your Nazariya">${modes.map(m=>`<button type="button" class="nazariya-option" data-action="nazariya-set" data-name="${m.id}" aria-pressed="${current===m.id}"><span class="naz-preview naz-preview-${m.id}" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span><span class="nazariya-name">${m.name}<span class="nazariya-check" aria-hidden="true">${current===m.id?'✓':''}</span></span><span class="nazariya-tag">${m.tag}</span><span class="nazariya-desc">${m.desc}</span></button>`).join('')}</div><p class="muted-small">Saved on this browser, independently of your account.</p></div>`;}
 apply();
 window.SoundAuraNazariya=Object.freeze({get current(){return current;},select,reset,render});
})();
