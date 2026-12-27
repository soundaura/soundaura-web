(()=>{
const $=id=>document.getElementById(id),boot=window.SOUNDAURA_BOOTSTRAP;
const add=(parent,tag,text,cl='')=>{const el=document.createElement(tag);el.textContent=text;el.className=cl;parent.append(el);return el};
const nav=document.createElement('div');nav.id='nav24';$('stats10').before(nav);
const fm=add(nav,'button','♫　Farmaish','side-link');fm.id='fmOpen';
if(boot?.user?.role==='owner'){const a=add(nav,'a','◈　Owner Studio ↗','side-link');a.href='studio24.php';a.target='_blank';a.rel='noopener'}
const dlg=add(document.body,'dialog','');dlg.id='fm24';
const close=add(dlg,'button','Close');close.style.float='right';close.onclick=()=>dlg.close();
add(dlg,'h2','Farmaish');const form=add(dlg,'form','');
function field(name,required){const el=add(form,'input','');el.placeholder=name;el.setAttribute('aria-label',name);el.maxLength=50;el.required=required;return el}
const title=field('Song title',true),artist=field('Artist or film',false),send=add(form,'button','Send to owner'),status=add(dlg,'p',''),list=add(dlg,'div','');
async function call(op,body){
 const r=await fetch('api/studio24.php?op='+op,{cache:'no-store',method:body?'POST':'GET',headers:{'Content-Type':'application/json','X-CSRF-Token':boot.csrf},body:body?JSON.stringify(body):undefined});
 const data=await r.json();if(!r.ok)throw Error(data.error||'Please sign in again.');return data
}
async function load(){
 list.replaceChildren();const {items}=await call('mine');
 for(const t of items.reverse()){
 const box=add(list,'article','');add(box,'b',t.title+' · '+t.status);add(box,'p',[t.artist,t.reply].filter(Boolean).join(' — '))}
}
fm.onclick=async()=>{
 dlg.showModal();form.hidden=!boot?.user;list.replaceChildren();status.textContent=boot?.user?'Your requests':'Sign in to send a request.';
 if(boot?.user)try{await load()}catch(e){status.textContent=e.message}
};
dlg.onkeydown=e=>e.stopPropagation();
form.onsubmit=async e=>{
 e.preventDefault();send.disabled=true;
 try{await call('request',{title:title.value,artist:artist.value});form.reset();status.textContent='Sent · Check replies here';await load()}
 catch(e){status.textContent=e.message}finally{send.disabled=false}
};
const bar=document.createElement('nav');bar.id='quick24';bar.setAttribute('aria-label','Listening shortcuts');
$('mehfilHome').after(bar);
for(const [label,id] of [['Stations','stations15'],['Chaar Pehar','hero'],['Apni Dhun','sa8'],['Songs','songsSection']]){
 const target=$(id)||document.querySelector('[data-module="'+id+'"]');if(!target)continue;
 const b=add(bar,'button',label);b.onclick=()=>{
 if(!target.getClientRects().length)layout(false);
 const expand=target.querySelector('.module-toggle[aria-expanded=false]');if(expand)expand.click();
 target.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'})
 }}
const compact=add(bar,'button','Compact');
const key='sa24-compact-'+(boot?.user?.id||'guest');
function layout(v){
 document.body.classList.toggle('compact24',v);
 compact.setAttribute('aria-pressed',String(v));compact.textContent=v?'Full home':'Compact home';
 try{localStorage.setItem(key,v?'1':'0')}catch{}
}
compact.onclick=()=>layout(!document.body.classList.contains('compact24'));
try{layout(localStorage.getItem(key)==='1')}catch{layout(false)}
const local=$('local14');
if(local){
 const fold=add(local,'button','Folder settings');fold.id='fold24';fold.hidden=true;
 function set(compact){local.classList.toggle('fold24',compact);fold.setAttribute('aria-expanded',String(!compact));fold.textContent=compact?'Folder settings':'Minimise'}
 fold.onclick=()=>set(!local.classList.contains('fold24'));
 document.addEventListener('media15',()=>{fold.hidden=false;set(true)});
 if(!$('songs14').hidden){fold.hidden=false;set(true)}
}
})();
