(()=>{let issue='';
window.addEventListener('error',e=>{if(!issue)issue=(e.filename||e.target?.src||'').split('/').pop().split('?')[0]+' '+(e.lineno||'')},true);
window.addEventListener('load',()=>{if(window.started27)return;
const div=document.createElement('div');div.style.cssText='position:fixed;z-index:2147483647;top:10%;left:5%;right:5%;background:#102839;color:white;padding:22px;border:1px solid turquoise';
div.textContent='SoundAura could not start. '+issue+' ';
const a=document.createElement('a');a.href='check27.php';a.style.color='turquoise';a.textContent='Check installation';div.append(a);document.body.append(div)})})();
