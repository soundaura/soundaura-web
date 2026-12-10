(() => {
  const tracks = window.SOUNDAURA_CATALOG;
  if (!Array.isArray(tracks)) return;
  const byId = new Map(tracks.map(track => [track.id, track]));
  for (const update of window.saStudioTracks || []) {
    const existing = byId.get(update.id);
    if (existing) Object.assign(existing, update);
    else tracks.push(update);
  }
})();
