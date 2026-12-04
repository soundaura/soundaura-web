/* SoundAura public GitHub source resolver — source maps only, never credentials.
   This is not a guaranteed streaming/CDN service: external availability can change.
   Publish and use only media that you have rights to distribute. */
(() => {
  'use strict';
  const OWNER = 'soundaura';
  const BRANCH = 'main';
  const VOLUME_RE = /^(?:0[1-9])$/;
  const allowedFile = name => typeof name === 'string' && /^[^\/\\]+\.mp3$/i.test(name) && name !== '.' && name !== '..';
  function resolve(track) {
    if (!track || typeof track !== 'object') return null;
    const volume = String(track.storage?.volume || track.volume || '');
    const v = volume.startsWith('soundaura-volumes-') ? volume.slice(-2) : volume.padStart(2,'0');
    const filename = track.storage?.path || track.file;
    if (!VOLUME_RE.test(v) || !allowedFile(filename)) return null;
    const repo = `soundaura-volumes-${v}`;
    return `https://raw.githubusercontent.com/${OWNER}/${repo}/${BRANCH}/${encodeURIComponent(filename)}`;
  }
  window.SOUNDAURA_MEDIA = Object.freeze({resolve, mode: 'public-github', owner: OWNER, branch: BRANCH});
  // Per-track override for a verified/authorised alternative, if necessary.
  window.SOUNDAURA_APPROVED_SOURCES = Object.create(null);
})();
