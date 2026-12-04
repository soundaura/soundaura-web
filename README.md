# SoundAura — clean master source v0.9.6

**This ZIP is the authoritative website source snapshot**. Extract the *contents* into `E:\SoundAura` (do not delete its `.git` folder). It is ready to be committed to `https://github.com/soundaura/soundaura-web`.

## Single source of truth

- `E:\SoundAura` — edit and test the website code here.
- `soundaura/soundaura-web` (GitHub) — website code repository (`main`).
- Hostinger `soundaura.online/public_html` — deployed PHP/CSS/JS/images. Site URL resolves to this hosting directory.
- Hostinger MySQL — user accounts, saved libraries, account settings; NOT in GitHub.
- Nine `soundaura-volumes-01..09` repositories — public audio files, fetched by the `data/catalog.*` and `data/media_sources.js` resolver; separate from the website deployment.

## Canonical files to edit

- `index.html`: layout, elements, toolbar and player controls
- `index.php`: server authentication bootstrap and social preview tags
- `share-card.php`: public song social-card image endpoint
- `css/app.css`: **one canonical stylesheet for the player** (older CSS layers merged in order)
- `js/app.js`: **one canonical player script** (older `app-v0XX.js` files are superseded)
- `data/catalog.json` and `data/catalog.js`: stable song IDs and public audio mapping
- `data/media_sources.js`: remote GitHub audio URL resolver
- `assets/brand`: branding, splash, PWA icons and four day-part images
- `assets/thumbnails/embedded`: extracted covers, preserved as in the uploaded live snapshot
- `studio.html`, `studio.php`, `js/studio*.js`, `css/studio.css`: Owner Studio
- `api/` and `js/account.js`: PHP/MySQL authentication and account sync
- `config/config.example.php`: non-secret template, **never real credentials**

## Safety and deployment

1. Keep existing **live** `public_html/config/config.local.php` and `.htpasswd` unchanged. These are purposely excluded from the master ZIP and public repository. Do not copy local secrets into Git.
2. For this release, deploy `SoundAura_v096_Hostinger_Update.zip` by extracting its files inside `public_html` and replacing matching files. Keep existing thumbnails and MySQL untouched.
3. To enable automatic deployment in future: Hostinger hPanel → select `soundaura.online` → Advanced → Git → Deploy from GitHub → authorize `soundaura` → choose `soundaura-web`, branch `main`, target `public_html`. Enable Auto Deploy when offered. **This connection is not created by the ZIP.**
4. If your Hostinger dashboard displays a different Git flow, follow the current hPanel prompt. Verify ignored server config remains present after the first deployment, and keep a backup before switching workflows.
5. On your Windows PC, edit `E:\SoundAura`, commit/push with Git (or use `PUBLISH_CODE.cmd`); once Git deployment is active, Hostinger pulls new website commits. The nine audio repositories do not participate.

## Quick local test

- With XAMPP MySQL running and a **private** config in `E:\SoundAura/config/config.local.php` use: `C:\xampp\php\php.exe -S 127.0.0.1:17827 -t E:\SoundAura`
- Browser `http://127.0.0.1:17827/index.php`.

## Smoke test checklist

1. Version at `https://soundaura.online/data/deploy_version.json` = `v0.9.6-clean-source`.
2. Login and user sync, known working tracks, artwork and playlist management still work.
3. 320px portrait and landscape phone player: three nonoverlapping rows; new mode cycles Off → One → All → Shuffle.
4. Website and individual song share dialog → Copy / WhatsApp / Telegram; check link preview on a fresh share URL.
5. Morning/afternoon/evening/night hero changes according to **device local time**, not server time.
6. Recently Played horizontal swipe (open Listening Space in customized layout if collapsed).

Do not publish raw secret configs, private account exports, or unlicensed assets. PHP source is executed by Hostinger and is not supported by GitHub Pages alone.
