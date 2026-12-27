<?php
declare(strict_types=1);
require_once __DIR__.'/api/store24.php';
require_once __DIR__.'/api/device10.php';
header('Cache-Control: no-store');
header('X-Frame-Options: DENY');
header("Content-Security-Policy: default-src 'self'; img-src 'self' blob:; media-src blob: 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
sa_session();sa10_restore();$user24=sa_current_user(false);
if(!$user24||$user24['role']!=='owner'){
 http_response_code($user24?403:401);
 echo '<meta charset="utf-8"><link rel="stylesheet" href="css/owner24.css"><main><h1>Owner Studio</h1><p>';
 echo $user24?'Owner access required. Your user ID is '.(int)$user24['id'].'.':'Sign in to the player first.';
 exit('</p><a href="index.php">Open player →</a></main>');
}
?>
<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="csrf" content="<?=htmlspecialchars(sa_csrf(),ENT_QUOTES,'UTF-8')?>">
<title>SoundAura · Owner Studio</title><link rel="stylesheet" href="css/owner24.css?v=24"></head>
<body><header><strong>◖)))　SoundAura</strong><small>OWNER STUDIO　 /　 25</small><a href="index.php" target="_blank" rel="noopener">Open player ↗</a></header>
<main>
<nav><button data-page="home">Overview</button><button data-page="collection">Catalogue</button><button data-page="importer">Import</button><button data-page="inbox">Farmaish</button><button data-page="vault">Recovery</button><button id="reload">Refresh ↻</button></nav>
<p id="notice" role="status">Loading your library…</p>
<section id="home"><div class="hero"><small>THE LISTENING ROOM</small><h1>Mehfil ka haal</h1><div id="metrics"></div></div>
<div class="row"><h2>Listening activity</h2><select id="days" aria-label="Date range"><option value="1">Today</option><option value="7">7 days</option><option selected value="30">30 days</option><option value="90">90 days</option></select><button id="csv">Export CSV</button></div>
<p id="summary"></p><div class="split"><article><div class="row"><h3>Popular recordings</h3><select id="sort" aria-label="Rank by"><option value="seconds">Time</option><option value="plays">Plays</option></select></div><div id="top"></div></article>
<div><article><h3>Latest 7 active days · UTC</h3><div id="daily"></div></article><article><h3>Peak hours · listener local time</h3><div id="hours"></div></article></div></div>
<p>Only shared listening totals appear here. Activity can include earlier activity. Member count includes owner accounts.</p></section>
<section id="collection" hidden><h1>Catalogue</h1><div class="row"><input type="search" id="search" placeholder="Title, ID, artist, album or credits" aria-label="Search catalogue"><select id="filter" aria-label="Show"><option value="">All recordings</option><option value="added">New imports</option><option value="edited">Edited</option><option value="missing">Missing artist or album</option></select></div><p id="count"></p><div id="results"></div><button id="more">Show more ↓</button></section>
<section id="importer" hidden><h1>Bring in new songs</h1><article><h3>01　Select your files</h3>
<p>Select up to 100 MP3s at once, each up to 50 MiB. Use Artist - Title.mp3 for automatic naming. Include matching JPG, PNG or WebP files with the same name before the extension. Covers are optional.</p>
<input type="file" id="files" multiple accept=".mp3,.png,.jpg,.jpeg,.webp">
<h3>02　Review and copy</h3><p>Use desktop Chrome or Edge. Choose the existing 9C Player folder when prompted. Only new copies are written inside audio and covers. The server receives metadata and fingerprints. Each device needs its own media.</p>
<details><summary>Optional batch credits</summary>
<div class="fields"><label>Artist for blank rows<input id="batchArtist" maxlength="60"></label><label>Album or film<input id="batchAlbum" maxlength="60"></label><label>Genre<input id="batchGenre" maxlength="60"></label><label>Mood<input id="batchMood" maxlength="60"></label></div><p>Applies to this import. Edit individual albums and other credits later in Catalogue.</p></details>
<p id="progress" role="status"></p><div id="staged"></div><button class="primary" disabled id="commit">Choose Player folder & import</button>
<p id="report"></p></article></section>
<section id="inbox" hidden><h1>Farmaish</h1><select id="status" aria-label="Request status"><option value="">All statuses</option></select><div id="requests"></div></section>
<section id="vault" hidden><h1>Recovery</h1><article><h3>Installation checks</h3><div id="checks"></div></article><article><h3>Catalogue backup</h3><p>Download imported metadata and edits before making changes. Restore replaces these two sets only. Removed entries may disappear from playlists. Keep a separate copy of your 9C folder, SQL database and Lyrics Studio data.</p>
<button class="primary" id="backup">Download JSON</button><input type="file" id="restore" accept=".json"><button id="apply">Preview restore</button></article>
<article><h3>Recent revisions</h3><p>Up to 20 previous revisions. Restoring the catalogue keeps current requests, member libraries and listening totals.</p><div id="history"></div></article></section>
<dialog id="editor"><form id="edit"><div class="row"><h2>Edit credits</h2><button type="button" id="cancel">Close</button></div><p id="identity"></p><div class="fields" id="fields"></div><p id="error"></p><button class="primary">Save changes</button></form></dialog>
</main><script src="data/catalog.js?v=phase10"></script><script src="js/owner24.js?v=24"></script></body></html>
