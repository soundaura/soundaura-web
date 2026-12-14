(() => {
  const audio = document.getElementById('audio');
  const panel = document.getElementById('speedPanel');
  if (!audio || !panel) return;

  const controls = document.createElement('div');
  controls.innerHTML = '<p aria-live="polite">Practice a line · A–B repeat</p><div class="speed-presets"><button type="button">Set A</button><button type="button">Set B</button><button type="button">Clear</button></div>';
  const save=document.createElement('button');
  save.type='button';save.className='button btn-primary sa-save-ab';save.textContent='Save A–B clip';
  controls.append(save);
  panel.append(controls);
  document.addEventListener('sa-practice-settings', () => {
    document.getElementById('modalBody')?.prepend(controls);
  });
  document.addEventListener('sa-practice-panel', () => panel.append(controls));
  for (const button of controls.querySelectorAll('button')) button.style.minHeight = '44px';
  const status = controls.querySelector('p');
  const [start, end, clear] = controls.querySelectorAll('button');
  let a = null;
  let b = null;

  function stamp(time) {
    return Math.floor(time / 60) + ':' + String(Math.floor(time % 60)).padStart(2, '0');
  }

  function reset() {
    a = b = null;
    save.disabled = end.disabled = clear.disabled = true;
    status.textContent = 'Practice a line · A–B repeat';
  }

  start.onclick = () => {
    if (!Number.isFinite(audio.duration)) {
      status.textContent = 'Play a song first.';
      return;
    }
    if(audio.dataset.clip==='yes'){status.textContent='Open the original song to create another clip.';return}
    save.disabled=true;
    a = audio.currentTime;
    b = null;
    end.disabled = clear.disabled = false;
    status.textContent = 'Start ' + stamp(a) + ' · Set B at the end of the line.';
  };
  end.onclick = () => {
    if (a === null) return;
    if (audio.currentTime < a + 0.5) {
      status.textContent = 'Set B at least half a second after A.';
      return;
    }
    b = audio.currentTime;save.disabled=false;
    audio.currentTime = a;
    status.textContent = 'Repeating ' + stamp(a) + ' – ' + stamp(b);
  };
  save.onclick=()=>{
    if(a===null||b===null)return;
    const detail={a,b,saved:false};
    document.dispatchEvent(new CustomEvent('sa-save-clip',{detail}));
    if(detail.saved){save.disabled=true;status.textContent='Saved · Library → A–B Clips'}
  };
  clear.onclick = reset;
  audio.addEventListener('timeupdate', () => {
    if (b !== null && !audio.paused && !audio.seeking && audio.currentTime >= b) audio.currentTime = a;
  });
  audio.addEventListener('seeking', () => {
    if (b !== null && (audio.currentTime < a - 0.05 || audio.currentTime > b + 0.05)) reset();
  });
  audio.addEventListener('ended', event => {
    if (b === null) return;
    event.stopImmediatePropagation();
    audio.currentTime = a;
    audio.play().catch(() => {});
  }, true);
  audio.addEventListener('emptied', reset);
  audio.addEventListener('loadstart', reset);
  reset();
})();
