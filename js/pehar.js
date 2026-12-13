// The player owns the daypart and mix. Only the artwork responds to panel width.
(() => {
 const hero=document.querySelector('.feature-grid .hero');
 if(!hero)return;
 const labels={
  morning:['Subah','Soft light, fresh air, a gentle start.'],
  afternoon:['Dopahar','A little music between busy hours.'],
  evening:['Shaam','Familiar melodies as the light fades.'],
  night:['Raat','Old favourites for the quiet hours.']
 };
 function paint(){
   const period=hero.dataset.daypart;
   if(!Object.prototype.hasOwnProperty.call(labels,period))return;
   const width=hero.clientWidth;
   if(!width)return;
   const size=width<530?'mobile':width<805?'tablet':'desktop';
   if(hero.dataset.frame!==size||hero.dataset.scene!==period){
     hero.dataset.frame=size;hero.dataset.scene=period;
     hero.style.setProperty('--lake','url("assets/pehar/'+period+'-'+size+'.webp")');
   }
   const [name,description]=labels[period];
   const label=hero.querySelector('#heroEyebrow'),copy=hero.querySelector('#heroCopy');
   if(label)label.textContent=name+'  /  SoundAura';
   if(copy)copy.textContent=description;
 }
 new MutationObserver(paint).observe(hero,{attributes:true,attributeFilter:['data-daypart']});
 if(window.ResizeObserver)new ResizeObserver(paint).observe(hero);
 else window.addEventListener('resize',paint);
 paint();
})();
