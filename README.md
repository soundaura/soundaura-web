# SoundAura 17.0 — Shringaar
More than a player. A place to listen.

## Upgrade (overlay, never a destructive clean install)
1. Back up `E:\SoundAura` and production `public_html/config/config.local.php` privately. Keep the current MySQL database and `.git` directory.
2. Extract the ZIP contents directly into `E:\SoundAura`, merging folders and overwriting matching files. Do not delete existing files or empty directories. The archive contains no local credentials, MP3s, database dumps or handover archives. The input ZIP did not contain the 265 embedded song covers; those remain in the existing GitHub main repository and must be preserved. Do not remove `assets/thumbnails/embedded` on the local or hosting copies. The publishing script excludes that directory from staging and stops if artwork deletions were staged separately.
3. Run `PUBLISH_CODE.cmd` to commit/push to main. Check Hostinger deployment and `https://soundaura.online/data/deploy_version.json` (expected release `v17.0`). Hard-refresh your browser (Ctrl+F5). No database migration is needed.
4. Test `index.php`, all 16 discovery cards, a known playable track, queue and share controls. Audio availability depends on the external GitHub sources. Live browser/backend verification has not been completed in this environment.

## Changes
- 16 dedicated WebP artworks under `assets/categories`, wired to their respective existing filters/actions in `js/app.js`.
- Four daypart heroes, two feature banners, logo and PWA assets use the supplied brand family; morning uses sunrise and afternoon uses sunny tea/headphones scene.
- Sign-in and Connect Music entry points temporarily hidden for guests; existing signed-in users retain My Aura. Owner Studio and backend remain intact. Guest library storage stays local; existing account state behavior unchanged.
- Landscape and portrait site artwork downloadable from Share SoundAura. Song-specific previews retained.
- Category images resized proportionally without cropping; image labels supplied by the UI.

## Source of truth
`E:\SoundAura` → GitHub `soundaura/soundaura-web` main → Hostinger `public_html`.

## Important
Do not publish or share config.local.php. If it was previously published or shared with an untrusted recipient, rotate the credentials. Only distribute audio and artwork you have permission to use.
