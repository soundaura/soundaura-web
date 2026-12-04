(()=>{'use strict';
const boot=window.SOUNDAURA_ADMIN;if(!boot)return;
const toast=msg=>window.SoundAuraStudio?.notify(msg);
async function api(action,data){const opt={credentials:'same-origin',headers:{'Accept':'application/json'}};if(data!==undefined){opt.method='POST';opt.headers['Content-Type']='application/json';opt.headers['X-CSRF-Token']=boot.csrf;opt.body=JSON.stringify(data)}const res=await fetch('api/index.php?action='+action,opt);const json=await res.json();if(!res.ok||!json.ok)throw Error(json.error||'Server error');return json}
Promise.all([api('admin_overrides'),api('admin_stats')]).then(([meta,data])=>{
 window.SoundAuraStudio?.replaceCorrections(meta.overrides);
 const stats=data.stats,box=document.createElement('div');box.className='panel';box.style.cssText='padding:16px;margin:12px 0;border:1px solid #37627a;border-radius:16px';
 const heading=document.createElement('h3');heading.textContent='Live Owner Analytics';box.append(heading);
 const p=document.createElement('p');p.textContent=`Registered accounts: ${stats.users} · Synced libraries: ${stats.synced_accounts} · Server metadata overrides: ${stats.reviewed_tracks}`;box.append(p);
 document.querySelector('.studio-heading')?.after(box);
}).catch(e=>toast('Studio database connection: '+e.message));
window.addEventListener('soundaura:metadata-edit',async e=>{
 try{await api('admin_override',e.detail);toast('✓ Metadata published to database. Refresh the player to see changes.')}catch(err){toast('Not published (local copy retained): '+err.message)}
});
})();

/* Owner-controlled member creation and status changes — only inside authenticated studio.php. */
(()=>{'use strict';const boot=window.SOUNDAURA_ADMIN;if(!boot)return;
const root=document.getElementById('saMembersList'),form=document.getElementById('saMemberCreate');if(!root||!form)return;
const notice=s=>window.SoundAuraStudio?.notify(s);
async function api(action,payload){const opt={credentials:'same-origin',headers:{Accept:'application/json'},cache:'no-store'};
 if(payload!==undefined){opt.method='POST';opt.headers['Content-Type']='application/json';opt.headers['X-CSRF-Token']=boot.csrf;opt.body=JSON.stringify(payload)}
 const response=await fetch('api/index.php?action='+encodeURIComponent(action),opt),json=await response.json();
 if(!response.ok||!json.ok)throw Error(json.error||'Request failed');return json;
}
async function refresh(){root.replaceChildren();try{const response=await api('admin_members');const members=response.members;
  if(!members.length){root.textContent='No accounts yet.';return}
  for(const m of members){const row=document.createElement('div');row.className='sa-member-row';const left=document.createElement('div');
   const title=document.createElement('b');title.textContent=m.display_name+' · '+m.role;const small=document.createElement('small');small.textContent=m.email+' · '+(m.is_active?'Active':'Disabled');left.append(title,small);row.append(left);
   if(m.role==='member'){const btn=document.createElement('button');btn.textContent=m.is_active?'Disable account':'Enable account';btn.addEventListener('click',async()=>{
    if(!confirm((m.is_active?'Disable':'Enable')+' this member account?'))return;
    btn.disabled=true;try{await api('admin_member_status',{id:m.id,is_active:!m.is_active});notice('Account updated.');await refresh()}catch(e){btn.disabled=false;notice(e.message)}
   });row.append(btn)}root.append(row)
  }
 }catch(e){root.textContent='Unable to load accounts: '+e.message}}
form.addEventListener('submit',async e=>{e.preventDefault();const btn=form.querySelector('button[type=submit]');btn.disabled=true;
 try{await api('admin_member_create',{display_name:form.elements.display_name.value,email:form.elements.email.value,password:form.elements.password.value});form.reset();notice('Member created. Share credentials privately; member can change password in My Aura.');await refresh()}
 catch(e){notice('Could not create member: '+e.message)}finally{btn.disabled=false}
});refresh();
})();
