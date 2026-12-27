/* SoundAura account sync v0.6: version-aware, non-destructive conflict recovery.
   Guest data remains local; account snapshots are saved in MySQL. */
(()=>{'use strict';
const boot=window.SOUNDAURA_BOOTSTRAP;if(!boot)return;
let csrf=boot.csrf,user=boot.user,rev=Number(boot.revision)||0,dirty=false,pending=false,paused=false,timer=0,conflict=null;
const base=user?'soundaura25-account-'+user.id:'';
const consentKey=user?'sa:analytics-optin:'+user.id:'sa:analytics-optin:guest';
function analyticsConsent(){return localStorage.getItem(consentKey)==='yes'}
function prepareForSync(v){v=window.saMigrate10(v);const s={...normalizedMap(v),analyticsOptIn:analyticsConsent()};if(!s.analyticsOptIn)delete s.counts;return s;}
const cacheKey=base+'-cache',revKey=base+'-revision',pendingKey=base+'-pending';
const $=id=>document.getElementById(id);
const escapeHTML=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ui=document.createElement('div');ui.className='sa-auth-backdrop';ui.id='soundauraAuth';ui.hidden=true;
ui.innerHTML='<section class="sa-auth-panel" role="dialog" aria-modal="true" aria-label="My Aura account"><header><h2 id="saAuthTitle">My Aura</h2><button class="sa-close" type="button" aria-label="Close dialog">×</button></header><div id="saAuthContent"></div><div class="sa-auth-status" id="saAuthStatus" role="status"></div></section>';
document.body.appendChild(ui);
ui.querySelector('.sa-close').addEventListener('click',()=>ui.hidden=true);
ui.addEventListener('click',e=>{if(e.target===ui)ui.hidden=true});
function status(message,bad=false){const node=$('saAuthStatus');node.textContent=message;node.dataset.bad=String(bad)}
function localSnapshot(){try{const value=JSON.parse(sessionStorage.getItem(cacheKey)||JSON.stringify(boot.state||{}));return value&&typeof value==='object'&&!Array.isArray(value)?value:{}}catch{return {}}}
function normalizedMap(value){return value&&typeof value==='object'&&!Array.isArray(value)?value:{}}
function unique(list,limit){return [...new Set((Array.isArray(list)?list:[]).filter(v=>typeof v==='string'))].slice(0,limit)}
function summary(s){const o=normalizedMap(s);return `${unique(o.favorites,3000).length} favorites · ${Object.keys(normalizedMap(o.lists)).length} playlists · ${unique(o.history,200).length} history entries`}
function downloadBackup(){const payload={format:'SoundAura-library-backup',version:1,account_id:user?.id,base_revision:rev,created_at:new Date().toISOString(),state:localSnapshot()};
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}));a.href=url;a.download='SoundAura_Local_Backup_'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
// A conservative union preserves songs in both libraries. Counters use max rather than sum
// (the same play could be counted on both devices); local presentation prefs take precedence.
function mergedState(remote,local){const r=normalizedMap(remote),l=normalizedMap(local),result={...r,...l};
 result.clipNames={...r.clipNames,...l.clipNames};
 result.clips=unique([...unique(l.clips,1500),...unique(r.clips,1500)],1500);
 result.favorites=unique([...unique(l.favorites,2500),...unique(r.favorites,2500)],1800);
 result.history=unique([...unique(l.history,100),...unique(r.history,100)],80);
 const lists=Object.create(null);for(const name of new Set([...Object.keys(normalizedMap(r.lists)),...Object.keys(normalizedMap(l.lists))])){
   lists[name]=unique([...(normalizedMap(l.lists)[name]||[]),...(normalizedMap(r.lists)[name]||[])],1800);
 }result.lists=lists;
 const counts={};for(const k of new Set([...Object.keys(normalizedMap(r.counts)),...Object.keys(normalizedMap(l.counts))])){
   counts[k]=Math.max(0,Number(normalizedMap(r.counts)[k])||0,Number(normalizedMap(l.counts)[k])||0);
 }result.counts=counts;
 result.positions={...normalizedMap(r.positions),...normalizedMap(l.positions)};
 result.eqCustom={...normalizedMap(r.eqCustom),...normalizedMap(l.eqCustom)};
 result.sections={...normalizedMap(r.sections),...normalizedMap(l.sections)};
 result.cards={...normalizedMap(r.cards),...normalizedMap(l.cards)};
 return result;
}
async function request(action,data){const opt={credentials:'same-origin',cache:'no-store',headers:{Accept:'application/json'}};
 if(user)opt.headers['X-SoundAura-Account']=String(user.id);
 if(data!==undefined){opt.method='POST';opt.headers['Content-Type']='application/json';opt.headers['X-CSRF-Token']=csrf;opt.body=JSON.stringify(data)}
 let response;try{response=await fetch('api/index.php?action='+encodeURIComponent(action),opt)}catch{throw Error('Cannot reach PHP server. Check MySQL and SoundAura server.')}
 let json;try{json=await response.json()}catch{throw Error('Server returned non-JSON. Check PHP server log.')}
 if(!response.ok||!json.ok){const err=Error(json.error||'Request failed');err.status=response.status;err.code=json.code;err.current_revision=json.current_revision;throw err}
 if(json.csrf)csrf=json.csrf;return json;
}
function updateTop(){const profile=document.querySelector('.topbar [data-sa-account-entry]');const top=profile?.querySelector('.sa-profile-name');if(top)top.textContent=user?user.display_name:'Sign in';const mobile=profile?.querySelector('.sa-mobile-account-label');if(mobile)mobile.textContent=user?'My Aura':'Sign in';if(profile){profile.hidden=false;profile.setAttribute('aria-label',user?'Open My Aura account':'Sign in to SoundAura');profile.title=user?'My Aura · '+user.display_name:'Sign in';}const badge=$('modeLabel');if(badge)badge.textContent=user?'CLOUD · '+user.role.toUpperCase():'GUEST · LOCAL'}
function applyCloudState(state,revision){window.saSwitchingLibrary=true;sessionStorage.setItem(cacheKey,JSON.stringify(normalizedMap(state)));sessionStorage.setItem(revKey,String(revision));sessionStorage.removeItem(pendingKey);window.saSwitchingLibrary=true;location.reload()}
function render(){status('');$('saAuthTitle').textContent=user?'My Aura — '+user.display_name:'Welcome to SoundAura';
 if(!boot.configured){$('saAuthContent').innerHTML='<p>SoundAura accounts are temporarily unavailable. Guest playback is available.</p>';return}
 if(user){
   if(conflict){$('saAuthContent').innerHTML=`<p><b>${escapeHTML(user.display_name)}</b> · Cloud version conflict</p><p>Your current browser snapshot and the saved cloud copy are different. Nothing has been overwritten.</p><div class="sa-conflict-summaries"><p><b>This browser (revision ${rev}):</b><br>${escapeHTML(summary(localSnapshot()))}</p><p><b>Saved online (revision ${conflict.revision}):</b><br>${escapeHTML(summary(conflict.state))}</p></div><p class="sa-auth-hint">Merging keeps songs from both favorite/playlist lists; previously removed items might reappear. This browser's layout and EQ preferences win. Download a local backup first.</p><div class="sa-auth-actions"><button type="button" data-sa="backup">Download local backup</button><button type="button" data-sa="merge">Merge &amp; save</button><button type="button" data-sa="restore">Use cloud version</button><button type="button" data-sa="refresh-conflict">Refresh comparison</button></div><p class="sa-auth-hint">You can close this dialog and keep listening. No auto-save will overwrite the cloud while this conflict is unresolved.</p>`;return}
   $('saAuthContent').innerHTML=`<p><b>${escapeHTML(user.display_name)}</b><br><small>${escapeHTML(user.email)} · ${escapeHTML(user.role==='owner'?'Owner':'Listener')}</small></p><p>Your account saves favourites, playlists and listening progress.</p>${coverPrefs()}<p id="saSyncState">${paused?'Sync paused; review conflict to continue.':(!navigator.onLine?'Offline · changes will sync when connected.':dirty||pending||sessionStorage.getItem(pendingKey)==='1'?'Changes waiting to sync.':'Saved online · revision '+rev)}</p><div class="sa-auth-actions"><button type="button" data-sa="sync">Sync now</button><button type="button" data-sa="backup">Download local backup</button><button type="button" data-sa="restore">Restore cloud copy</button><button type="button" data-sa="password">Change password</button><button type="button" data-sa="logout">Sign out</button></div>${user.role==='owner'?'<p><a href="studio24.php" target="_blank" rel="noopener noreferrer">Open Owner Studio →</a></p>':''}<p class="sa-auth-hint">MP3 files are not uploaded by account sync.</p>`;return;
 }
 $('saAuthContent').innerHTML='<div class="sa-auth-tabs"><button type="button" data-sa="tab-login" class="active">Sign in</button><button type="button" data-sa="tab-register">Create account</button></div><form id="saAccountForm"><div id="saNameWrap" hidden><label>Display name<input name="display_name" autocomplete="nickname" maxlength="80"></label></div><label>Email<input required type="email" name="email" autocomplete="email" maxlength="190"></label><label>Password<input required type="password" name="password" minlength="12" maxlength="200" autocomplete="current-password"></label><label id="remember10"><input type="checkbox" name="remember" style="width:auto"> Keep me signed in for 30 days on this personal device</label><button type="submit" class="sa-submit">Sign in</button></form><p class="sa-auth-hint">Save your favourites and playlists.</p>';
 const registrationOpen=boot.registrationMode==='open';
 ui.querySelector('[data-sa="tab-register"]').hidden=!registrationOpen;
 ui.querySelector('.sa-auth-hint').textContent='Save your favourites and playlists. Pick up where you left off on another device.'+' Forgotten password? Contact the owner for a private reset.';
 $('remember10').hidden=location.protocol!=='https:';let mode='login',form=$('saAccountForm');ui.querySelectorAll('[data-sa^="tab-"]').forEach(btn=>btn.addEventListener('click',()=>{mode=btn.dataset.sa.slice(4);$('remember10').hidden=mode!=='login'||location.protocol!=='https:';$('saNameWrap').hidden=mode==='login';form.querySelector('.sa-submit').textContent=mode==='login'?'Sign in':'Create account';form.elements.password.autocomplete=mode==='login'?'current-password':'new-password';ui.querySelectorAll('[data-sa^="tab-"]').forEach(x=>x.classList.toggle('active',x===btn));status(mode==='register'?'Choose a display name and password.':'')}));
 form.addEventListener('submit',async e=>{e.preventDefault();if(mode==='register'&&boot.registrationMode==='owner'){status('Please ask the owner to create your account in Studio.',true);return}
  const btn=form.querySelector('.sa-submit');btn.disabled=true;status(mode==='register'?'Creating your account…':'Signing in…');try{const data={email:form.elements.email.value,remember:form.elements.remember.checked,password:form.elements.password.value};if(mode==='register')data.display_name=form.elements.display_name.value;await request(mode,data);sessionStorage.setItem('sa:migratePrompt','1');location.href='index.php';}catch(err){status(err.message,true);btn.disabled=false}});
}
function coverPrefs(){
 const a=localStorage.getItem(consentKey), b=localStorage.getItem('sa9-insights-'+user.id);
 const pending=a===null||b===null;
 return '<div id="artPrefs"><b>Optional listening settings</b>'+
 '<label class="sa-analytics-optin"><input id="saAnalyticsOptIn" type="checkbox" '+(a===null||a==='yes'?'checked':'')+'> Sync listening counts to my account</label>'+
 '<label class="sa-analytics-optin"><input id="insights9" type="checkbox" '+(b===null||b==='yes'?'checked':'')+'> Share totals with the owner (song, local hour, 15-second sections and time listened). No names or search text.</label>'+
 (pending?'<small>New options are suggested only. Save to activate them on this browser.</small><div class="sa-auth-actions"><button type="button" id="saveListening">Save choices</button><button type="button" id="disableListening">Turn both off</button></div>':'<small>Changes apply on this browser. Turn off to stop future reports.</small>')+'</div>';
}
function saveCoverPrefs(off){
 const counts=!off&&$('saAnalyticsOptIn').checked, totals=!off&&$('insights9').checked;
 localStorage.setItem(consentKey,counts?'yes':'no');
 localStorage.setItem('sa9-insights-'+user.id,totals?'yes':'no');
 if(!totals)document.dispatchEvent(new Event('sa9-stop'));
 schedule();$('artPrefs').outerHTML=coverPrefs();status('Listening preferences saved.');
}
ui.addEventListener('click',ev=>{
 if(user&&['saveListening','disableListening'].includes(ev.target.id))saveCoverPrefs(ev.target.id==='disableListening');
});
ui.addEventListener('change',ev=>{
 if(!user||!['saAnalyticsOptIn','insights9'].includes(ev.target.id))return;
 if(!$('saveListening'))return saveCoverPrefs(false);
 if(!ev.target.checked){
  localStorage.setItem(ev.target.id==='insights9'?'sa9-insights-'+user.id:consentKey,'no');
  if(ev.target.id==='insights9')document.dispatchEvent(new Event('sa9-stop'));
  schedule();
 }
});
function open(){render();ui.hidden=false}
async function getConflict(){try{const r=await request('state');conflict={state:normalizedMap(r.state),revision:Number(r.revision)||0};paused=true;clearTimeout(timer);open();status('Choose how to reconcile these versions.',true)}catch(e){paused=true;status('Could not read latest cloud copy: '+e.message,true)}}
async function restoreCloud(){if(!user)return;try{const result=await request('state');if(!result.state){status('No cloud copy has been saved yet.');return}
  if((dirty||sessionStorage.getItem(pendingKey)==='1')&&!confirm('Your browser has unsynced changes. Download a local backup before replacing them. Continue?'))return;
  applyCloudState(result.state,result.revision);
 }catch(e){status('Cannot restore: '+e.message,true)}}
async function mergeConflict(){if(!user||!conflict)return;
 const local=localSnapshot(),proposal=mergedState(window.saMigrate10(conflict.state),window.saMigrate10(local));
 if(!confirm('Merge favorites, playlists and history from both versions, using this browser\'s settings? Download a backup first.'))return;
 try{const response=await request('state',{state:prepareForSync(proposal),revision:conflict.revision});sessionStorage.setItem(cacheKey,JSON.stringify(proposal));rev=response.revision;sessionStorage.setItem(revKey,String(rev));sessionStorage.removeItem(pendingKey);dirty=false;paused=false;conflict=null;window.saSwitchingLibrary=true;location.reload();
 }catch(err){if(err.status===409){await getConflict();status('Someone saved another version. Comparison updated—nothing overwritten.',true)}else status('Merge did not save: '+err.message,true)}
}
async function flush(force=false){clearTimeout(timer);timer=0;if(!user||paused||pending||(!dirty&&!force))return false;
 const snapshot=localSnapshot();pending=true;dirty=false;try{
 const response=await request('state',{state:prepareForSync(snapshot),revision:rev});rev=response.revision;sessionStorage.setItem(revKey,String(rev));if(!dirty)sessionStorage.removeItem(pendingKey);
 const label=$('saSyncState');if(label)label.textContent='Saved to cloud · revision '+rev;return true;
 }catch(e){dirty=true;
 if(e.status===401||e.status===403){paused=true;open();status('Session changed. Download a local backup, then reload and sign in again.',true)}
 else if(e.status===409){paused=true;await getConflict()}
 else{const label=$('saSyncState');if(label)label.textContent='Sync failed: '+e.message;status('Sync failed: '+e.message,true)}
 return false;
 }finally{pending=false;if(dirty&&!paused){clearTimeout(timer);timer=setTimeout(()=>flush(),12000)}}
}
function schedule(){
 if(!user||paused)return;
 sessionStorage.setItem(pendingKey,'1');
 dirty=true;
 if(!timer&&!pending)timer=setTimeout(()=>flush(),2000);
}
window.addEventListener('soundaura:local-save',schedule);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')flush()});
ui.addEventListener('click',async e=>{const btn=e.target.closest('button[data-sa]');if(!btn||!user)return;
 const action=btn.dataset.sa;
 if(action==='password'){const content=$('saAuthContent');let form=content.querySelector('#saPasswordForm');if(form){form.remove();return}
   form=document.createElement('form');form.id='saPasswordForm';form.innerHTML='<p><b>Change account password</b></p><label>Current password<input name="current" type="password" required autocomplete="current-password"></label><label>New password (12+ characters)<input name="next" type="password" required minlength="12" autocomplete="new-password"></label><button class="sa-submit" type="submit">Update password</button>';
   form.addEventListener('submit',async ev=>{ev.preventDefault();const button=form.querySelector('button');button.disabled=true;try{await request('change_password',{current_password:form.elements.current.value,new_password:form.elements.next.value});form.remove();status('Password changed successfully.')}catch(e){button.disabled=false;status(e.message,true)}});
   content.appendChild(form);return;
 }
 if(action==='backup'){downloadBackup();status('Local backup downloaded.');return}
 if(action==='merge'){await mergeConflict();return}
 if(action==='refresh-conflict'){await getConflict();return}
 if(action==='sync'){if(paused){await getConflict();return}const ok=await flush(true);if(ok)status('Saved to cloud · revision '+rev);return}
 if(action==='restore'){await restoreCloud();return}
 if(action==='logout'){
  if(paused||dirty||sessionStorage.getItem(pendingKey)==='1'){
   if(!confirm('There may be unsynced changes. Download a local backup before signing out. Sign out anyway?'))return;
  }else if(pending){status('Saving your library. Try sign out again in a moment.');return}
  try{await request('logout',{});window.saSwitchingLibrary=true;sessionStorage.removeItem('sa:migratePrompt');sessionStorage.removeItem(cacheKey);sessionStorage.removeItem(pendingKey);sessionStorage.removeItem(revKey);location.href='index.php'}catch(err){status(err.message,true)}
 }
});
window.addEventListener('load',updateTop);
window.SoundAuraAccount={open,close:()=>ui.hidden=true};updateTop();
if(new URLSearchParams(location.search).get('account')==='1')open();
if(user){const wasPending=sessionStorage.getItem(pendingKey)==='1';const rawRevision=sessionStorage.getItem(revKey),storedRevision=rawRevision===null?NaN:Number(rawRevision);
 if(wasPending){if(Number.isSafeInteger(storedRevision)&&storedRevision>=0)rev=storedRevision;dirty=true;timer=setTimeout(()=>flush(),1200)}
 else {sessionStorage.setItem(cacheKey,JSON.stringify(boot.state||{}));sessionStorage.setItem(revKey,String(rev));}
}
if(user&&sessionStorage.getItem('sa:migratePrompt')==='1'){
 sessionStorage.removeItem('sa:migratePrompt');
 let guest={};
 try{guest=JSON.parse(localStorage.getItem('soundaura25-preview-v1')||'{}')||{}}catch{}
 if((guest.clips?.length||guest.favorites?.length||Object.keys(guest.lists||{}).length||guest.history?.length)
    &&confirm('Add guest playlists, favorites and history to this account? Your guest library stays on this device.')){
   const account=localSnapshot();
   const combined=mergedState(window.saMigrate10(guest),window.saMigrate10(account));
   // Account playback and preferences win. An empty account inherits guest resume and queue.
   sessionStorage.setItem(cacheKey,JSON.stringify(combined));
   sessionStorage.setItem(pendingKey,'1');
   window.saSwitchingLibrary=true;
   location.reload();
 }
}
})();
