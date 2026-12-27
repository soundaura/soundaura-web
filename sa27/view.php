<?php if (!defined("SA_VIEW25")) exit; ?><!doctype html>
<html lang="en" data-nazariya="mehfil">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover" />
  <meta name="theme-color" content="#071522" />
  <meta name="mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="SoundAura" />
  <meta property="og:title" content="SoundAura — More than a player. A place to listen." />
  <meta property="og:description" content="A calm, cinematic place to listen to your music." />
  <meta property="og:image" content="assets/brand/site-303.jpg" />
  <meta property="twitter:card" content="summary_large_image" />
  <meta property="twitter:title" content="SoundAura — More than a player. A place to listen." />
  <meta property="twitter:description" content="A calm, cinematic place to listen to your music." />
  <meta property="twitter:image" content="assets/brand/site-303.jpg" />
  <link rel="manifest" href="manifest.webmanifest" />
  <link rel="apple-touch-startup-image" href="assets/brand/lake-tall.webp" />
  <meta name="description" content="SoundAura — a place to listen. Your personal music universe." />
  <meta name="soundaura-build" content="25" /><title>SoundAura — More than a player. A place to listen.</title>
  <link rel="icon" type="image/png" sizes="32x32" href="assets/brand/moon10-32.png" />
  <link rel="icon" type="image/png" sizes="16x16" href="assets/brand/moon10-16.png" />
  <link rel="shortcut icon" href="assets/brand/moon10.ico" />
  <link rel="apple-touch-icon" href="assets/brand/moon10-180.png" />
  <link rel="stylesheet" href="css/app.css?v=505" />
  
  <link rel="stylesheet" href="css/nazariya.css?v=202" />
<link rel="stylesheet" href="css/listening.css?v=191">
<link rel="stylesheet" href="css/mehfil.css?v=808">
<link rel="stylesheet" href="css/pehar.css?v=505">
<link rel="stylesheet" href="css/listen9.css?v=901"><link rel="stylesheet" href="css/moon10.css?v=10"><style>img[src*="covers/wide/"]{object-fit:contain!important;background:#08141d}:root{color-scheme:dark}
[data-action="theme"]{display:none!important}
.sa10stats{padding:10px;color:#d9eeee}
.sa10stats small,.sa10stats b{color:#79e7d5}
.sa10stats h2{font:normal 28px Georgia,serif;margin:12px 0 24px}
.sa10stats h3{font:600 15px system-ui;margin:24px 0 12px}
.sa10row{display:grid;grid-template-columns:1fr auto;gap:8px;padding:6px 0;font-size:13px}
.sa10row span{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.sa10row i{grid-column:1/-1;background:linear-gradient(90deg,#49d7bd,#859dff);height:4px;border-radius:3px}
.sa10stats p{color:#adc0cc;font-size:13px;margin:22px 0}
</style><style>
.sa11{max-height:44vh;overflow:auto;display:grid;gap:8px;color:#ecfcfd}
.sa11 .sa11item{display:flex;align-items:center;gap:12px;padding:13px;border:1px solid #294955;border-radius:12px;background:#102530;text-align:left;font:inherit;color:inherit;cursor:pointer}
.sa11item span{flex:1;overflow-wrap:anywhere}.sa11item small{display:block;color:#95bdc7;margin-top:5px}
.sa11item:has(:checked){border-color:#56dbc9;background:#12383e}
.sa11item input{accent-color:#5ddfc9;width:18px;height:18px;flex:none}
.sa11item button{color:#79e7d5;font:inherit;background:transparent;border:1px solid #36727a;border-radius:8px;padding:8px;cursor:pointer}
.sa11item button[data-revoke]{color:#ffada9}
</style><link rel="stylesheet" href="css/local22.css"><link rel="stylesheet" href="css/phase24.css"></head>
<body data-theme="dark">
  <div id="launchArt" aria-hidden="true"><picture><source media="(orientation: portrait)" srcset="assets/brand/lake-tall.webp"><img src="assets/brand/lake-wide.webp" alt="" fetchpriority="high"></picture></div>
  <header class="topbar">
    <div class="brand-area">
      <button class="icon-btn desktop-menu" data-action="toggle-sidebar" title="Show / hide library" aria-label="Show or hide library" aria-controls="sidebar"><span data-i="menu"></span></button>
      <button class="icon-btn mobile-menu" data-action="sidebar" aria-label="Toggle sidebar" aria-controls="sidebar"><span data-i="menu"></span></button>
      <a class="brand" href="index.php" aria-label="SoundAura home"><picture class="brand-lockup"><img src="assets/brand/moon10.webp" width="42" height="42" alt=""></picture><span class="word9">SoundAura</span></a>
    </div>
    <div class="top-search"><span data-i="search"></span><input id="search" placeholder="Search songs, artists, genres, moods..." autocomplete="off" aria-label="Search songs" /><kbd>Ctrl K</kbd><button class="clear-search" id="clearSearch" title="Clear search" aria-label="Clear search">×</button><div id="searchSuggestions" role="group" aria-label="Suggested songs" hidden></div></div>
    <nav class="top-nav" aria-label="Main navigation">
      <button class="nav-pill active" data-view="all"><span data-i="compass"></span>Explore</button>
      <button class="nav-pill" data-view="moods"><span data-i="leaf"></span>Moods</button>
      <button class="nav-pill" data-view="genres"><span data-i="layers"></span>Genres</button>
      <button class="nav-pill" data-view="activities"><span data-i="activity"></span>Activity</button>
      <button class="nav-pill" data-action="ai"><span data-i="sparkles"></span>AI Corner</button>
    </nav>
    <div class="top-actions"><button class="layout-button" id="layoutButton" data-action="settings" title="Personalize SoundAura"><span data-i="sliders"></span><span class="layout-text">Customize</span></button><button class="icon-btn inspector-launch" data-action="toggle-inspector" title="Show or hide Queue & Now Playing" aria-label="Toggle right panel"><span data-i="layers"></span></button><span class="mode-label" id="modeLabel">GUEST · LOCAL</span><button class="icon-btn" data-action="share-site" title="Share SoundAura" aria-label="Share SoundAura"><span data-i="share"></span></button><button class="icon-btn sa-more-mobile" data-action="mobile-more" title="More options" aria-label="All SoundAura features"><span data-i="more"></span></button><button class="profile-btn" data-action="profile" data-account-only hidden aria-label="My Aura account" title="My Aura account"><span class="avatar">♪</span><span class="sa-profile-name">My Aura</span><span class="sa-mobile-account-label">My Aura</span><span data-i="chevron-down"></span></button></div>
  </header>

  <div class="app-layout">
    <aside class="sidebar" id="sidebar" aria-label="Your library">
      <div class="side-scroll">
        <div class="side-label">LIBRARY</div>
        <button class="side-link selected" data-view="all"><span data-i="music"></span>All Songs <span class="side-count" id="allCount">1,157</span></button>
        <button class="side-link" data-view="favorites"><span data-i="heart"></span>Favorites <span class="side-count" id="favCount">0</span></button>
        <button class="side-link" data-view="clips"><span data-i="audio"></span>A–B Clips <span class="side-count" id="clips9C"></span></button>
        <button type="button" class="side-link" id="stats10"><span data-i="audio"></span>Meri Dhun</button><button class="side-link" data-view="history"><span data-i="history"></span>History</button>
        <button class="side-link" data-view="playlists"><span data-i="list"></span>My Playlists</button>
        <div class="side-separator"></div>
        <button type="button" id="share11" class="side-link"><span data-i="share"></span>Share playlists</button><div class="side-label with-action">MY PLAYLISTS</div>
        <div id="sidebarPlaylists" class="playlist-links"></div>
        <button class="button btn-primary btn-full new-list" data-action="new-playlist"><span data-i="plus"></span>Create Playlist</button>
        <button class="side-link soft" data-action="import"><span data-i="import"></span>Import Playlist</button>
        <button class="side-link soft" data-action="export"><span data-i="share"></span>Export My Data</button>
        <div class="side-separator"></div>
        <button class="side-link" data-action="settings"><span data-i="sliders"></span> Customize SoundAura <span class="side-count">⚙</span></button>
        <button class="side-link" data-action="theme"><span data-i="palette"></span>Theme: <span id="themeName">Dark</span> <span class="side-count"><span data-i="chevron-right"></span></span></button>
        <button class="side-link" data-action="resume"><span data-i="clock"></span>Smart Resume <span id="resumeSwitch" class="switch on"></span></button>
        <button class="side-link" data-action="about">About SoundAura</button>
        <a class="side-link admin-link" data-owner-only hidden href="studio24.php" target="_blank" rel="noopener noreferrer"><span data-i="settings"></span>SoundAura Studio <span class="side-count">↗</span></a>
      </div>
      <div class="sidebar-footer"><span class="tiny-dot"></span> SoundAura <span class="side-sub">25</span></div>
    </aside>

    <main class="main-content" id="mainContent">
      <div class="content-width">
<section id="mehfilHome" aria-label="Mehfil">
 <div class="mf-head"><h1>Mehfil</h1><button data-action="immersive"><span data-i="headphones"></span> Ehsaas</button></div>
 <div class="mf-tabs"><button id="mfHome" aria-pressed="true">For you</button><button id="mfArtists" aria-pressed="false">Artists</button><button data-view="favorites">Favourites</button><button data-view="playlists">Playlists</button><button data-action="ctx-explore">All songs</button></div>
 <div class="mf-head"><h2 id="mfTitle">For you</h2><div class="rail-nav" data-rail="mfShelf"></div></div>
 <div id="mfShelf"></div>
</section>
        <div class="module-wrap" data-module="hero"><div class="module-toolbar"><span><span data-i="sparkles"></span> Chaar Pehar</span><button class="module-toggle" data-action="toggle-section" data-section="hero" aria-expanded="true"><span data-i="chevron-down"></span><span class="module-toggle-label">Collapse</span></button></div>
        <section class="feature-grid" aria-label="Featured music">
          <div class="hero panel">
            <div class="hero-content"><span class="eyebrow" id="heroEyebrow">✦ &nbsp; YOUR MOOD MIX</span><h1 id="heroTitle">Late Night<br/><em>Vibes</em></h1><p id="heroCopy">A little calm, a little nostalgia.<br/>A whole world of songs worth feeling.</p>
              <div class="hero-actions"><button class="button btn-primary" data-action="hero-play"><span data-i="play"></span> Play Mix</button><button class="button btn-glass" data-action="hero-save"><span data-i="bookmark"></span> Save Mix</button><button class="round-btn" data-action="hero-shuffle" title="Surprise me" aria-label="Shuffle this mix"><span data-i="shuffle"></span></button></div>
            </div><div class="hero-moon" aria-hidden="true"></div><div class="hero-dots"><b></b><i></i><i></i></div>
          </div>
          <div class="feature-stack">
            <button class="mini-feature panel sun-card" data-action="today"><span class="feature-icon">☀</span><span class="mini-feature-body"><b>Aaj Ki Dhun</b><small>One song for this moment</small></span><span class="play-round"><span data-i="play"></span></span></button>
            <button class="mini-feature panel aura-card" data-action="recommend"><span class="feature-icon">✦</span><span class="mini-feature-body"><b>Aura Recommendations</b><small>Rediscover something beautiful</small></span><span class="play-round"><span data-i="sparkles"></span></span></button>
          </div>
        </section></div>

        <div class="module-wrap" data-module="discover"><div class="module-toolbar"><span><span data-i="compass"></span> Discover Your Music</span><button class="module-toggle" data-action="toggle-section" data-section="discover" aria-expanded="true"><span data-i="chevron-down"></span><span class="module-toggle-label">Collapse</span></button></div>
        <section class="discover-grid" aria-label="Discover music">
          <div class="discover-panel"><div class="section-head"><h2><span data-i="music"></span>Moods</h2><button data-view="moods" class="text-button">View all <span data-i="chevron-right"></span></button></div><div class="tiles" id="moodTiles"></div></div>
          <div class="discover-panel"><div class="section-head"><h2><span data-i="headphones"></span>Genres</h2><button data-view="genres" class="text-button">View all <span data-i="chevron-right"></span></button></div><div class="tiles" id="genreTiles"></div></div>
          <div class="discover-panel"><div class="section-head"><h2><span data-i="users"></span>One-Tap Mehfil</h2></div><div class="tiles" id="mehfilTiles"></div></div>
          <div class="discover-panel"><div class="section-head"><h2><span class="lightning">ϟ</span>Spontaneity</h2></div><div class="tiles" id="spontaneityTiles"></div></div>
        </section></div>


        <details id="auraIntelligence" class="aura-intelligence panel" open>
          <summary><span class="aura-heading-icon">✧</span><span><strong>Aura Intelligence</strong><small>Thoughtful picks, not random noise · provisional song moods</small></span><span class="aura-disclosure">Fold / Open</span></summary>
          <div class="aura-inner">
            <div class="aura-controls">
              <label class="aura-mode-label" for="auraMode">Listening mood <select id="auraMode" aria-label="Recommendation mood"><option>For You</option><option>Late Night</option><option>Mehfil</option><option>Rainy</option><option>Focus</option><option>Nostalgia</option><option>Rediscover</option><option>Surprise</option><option>Instrumental</option><option>Devotional</option><option>Driving</option></select></label>
              <button class="button btn-outline smaller" data-action="aura-refresh">⤨ Different picks</button>
              <button class="button btn-outline smaller" data-action="aura-save">＋ Save Mix</button>
              <button class="button btn-primary smaller" data-action="aura-start">▶ Play Mix</button>
            </div>
            <p id="auraSubline" class="aura-subline">For You · New discoveries and favourites</p>
            <div class="rail-nav" data-rail="auraCards"></div><div id="auraCards" class="aura-cards" aria-live="polite"><p class="aura-placeholder">Preparing your music suggestions…</p></div>
            <p class="aura-privacy">No paid AI API · no passive scrolling surveillance · listening moods are editorial suggestions, not facts about the audio. <span id="auraCoverage"></span></p>
          </div>
        </details>

        <section class="songs-section panel" id="songsSection">
          <div class="songs-heading"><div class="song-title-heading"><h2><span data-i="music"></span><span id="listTitle">All Songs</span></h2><span class="song-total" id="listCount">1,157 songs</span><span class="auto-tag" title="Genres and moods are preview guesses pending review">PREVIEW TAGS</span></div><div class="song-actions"><button id="shareList8" hidden class="button btn-outline smaller" data-action="share-list"><span data-i="share"></span> Share playlist</button><button id="saPlaylistBulkBtn" hidden class="button btn-outline smaller" data-action="playlist-add-songs" title="Select multiple songs">+ Add songs</button><button class="button btn-outline smaller" data-action="import"><span data-i="import"></span> Import</button><button class="button btn-outline smaller" data-action="new-playlist"><span data-i="plus"></span> Playlist</button><button class="round-btn" data-action="export" title="Export"><span data-i="more"></span></button><button class="round-btn module-toggle songlist-toggle" data-action="toggle-section" data-section="songs" aria-label="Fold song list" aria-expanded="true" title="Fold song list"><span data-i="chevron-down"></span></button></div></div>
          <div class="table-scroll"><div class="table-header"><span>#</span><span>Title</span><span>Artist</span><span>Mood</span><span>Version</span><span>Duration</span><span>Actions</span></div><div class="song-table" id="songRows" aria-live="polite"></div></div>
          <div class="table-footer"><span id="showingLabel">Showing first 30 songs</span><div class="pagination"><button class="button btn-outline" id="loadMore" data-action="more">Show more songs <span data-i="chevron-down"></span></button></div></div>
        </section>

        <div class="module-wrap" data-module="extras"><div class="module-toolbar"><span><span data-i="sparkles"></span> Your Listening Space</span><button class="module-toggle" data-action="toggle-section" data-section="extras" aria-expanded="true"><span data-i="chevron-down"></span><span class="module-toggle-label">Collapse</span></button></div>
        <section class="bottom-panels"><div class="lower-panel panel"><div class="section-head"><h2><span data-i="history"></span>Recently Played</h2><button class="text-button" data-view="history">View all →</button></div><div class="recent-grid" id="recentGrid"></div></div><div class="lower-panel panel"><div class="section-head"><h2><span data-i="sparkles"></span>Aura Recommendations</h2><button class="text-button" data-action="recommend">Surprise me →</button></div><button class="recommend-banner" data-action="recommend"><span class="recommend-art"><span data-i="audio"></span></span><span><small>JUST FOR YOU</small><b>More Like This</b><small>Calm · Melodic · Unexpected</small></span><span class="play-round"><span data-i="play"></span></span></button></div><div class="lower-panel panel"><div class="section-head"><h2><span>☀</span>Aaj Ki Dhun</h2><button class="text-button" data-action="today">Discover →</button></div><button class="today-banner" data-action="today"><b>Today's Special</b><small>A fresh musical surprise</small><span class="play-round"><span data-i="play"></span></span></button></div></section></div>
      </div>
    </main>

    <aside class="inspector" id="inspector"><div class="queue-card panel" data-card="queue"><button class="card-collapse" data-action="collapse-card" data-card="queue" aria-label="Collapse queue" title="Collapse queue"><span data-i="chevron-down"></span></button><div class="right-tabs"><button class="right-tab active" data-action="queue-tab" aria-pressed="true"><span data-i="list"></span> Queue <span id="queueCount">0</span></button><button class="right-tab" data-action="now-tab" aria-pressed="false"><span data-i="music"></span>Now Playing</button></div><div id="queueNowSummary" class="queue-now-summary" hidden></div><div class="queue-list" id="queueRows"><p class="empty-hint">Your queue will appear here.</p></div><button class="view-queue" data-action="queue-full">View full queue <span data-i="arrow-right"></span></button></div>
      <div class="now-card panel" data-card="now"><button class="card-collapse" data-action="collapse-card" data-card="now" aria-label="Collapse now playing" title="Collapse now playing"><span data-i="chevron-down"></span></button><div class="right-title"><span data-i="audio"></span>Now Playing</div><div class="now-main"><img id="sideCover" src="assets/brand/default-cover.webp?v=505" alt="Album art"/><div><strong id="sideTitle">Nothing playing</strong><p id="sideArtist">Choose a song to begin</p><div class="now-actions"><button data-action="favorite-current" title="Favorite" class="icon-btn"><span data-i="heart"></span></button><button data-action="add-current" title="Add to playlist" class="icon-btn"><span data-i="plus"></span></button><button data-action="share-current" title="Share this song" class="icon-btn"><span data-i="share"></span></button><button data-action="song-menu" class="icon-btn" title="More"><span data-i="more"></span></button></div></div></div>
      <div class="inside-sep"></div><div class="small-section-title"><span data-i="layers"></span> Song Versions</div><div id="versionButtons" class="version-buttons"><span class="muted-small">Select a song to find related versions.</span></div>
      <div class="inside-sep"></div><div class="small-section-title"><span data-i="heart"></span>You May Also Like<button class="icon-btn" data-action="suggest-refresh" title="Refresh recommendations" aria-label="Refresh recommendations">↻</button></div><div id="suggestedRows" class="suggested-list"></div></div>
    </aside>
    <div class="panel-sash sash-left" id="leftSash" role="separator" aria-label="Resize library panel" title="Drag to resize library"></div><div class="panel-sash sash-right" id="rightSash" role="separator" aria-label="Resize queue panel" title="Drag to resize queue"></div>
  </div>

  <footer class="player sa-player-v096" aria-label="SoundAura music player">
    <div class="player-track">
      <img id="playerCover" src="assets/brand/default-cover.webp?v=505" alt="Currently playing artwork" draggable="false" />
      <div class="player-track-text"><b id="playerTitle">The music is waiting...</b><small id="playerArtist">Choose a song from your library</small></div>
      <div class="sa-player-track-actions"><button type="button" class="lyr10" data-action="lyrics" aria-label="Open lyrics">Lyrics</button>
        <button class="icon-btn" data-action="favorite-current" title="Favorite song" aria-label="Favorite song"><span data-i="heart"></span></button>
        <button class="icon-btn" data-action="immersive" title="Open Ehsaas" aria-label="Open Ehsaas immersive player"><span data-i="maximize"></span></button>
        <button class="icon-btn" data-action="queue-current" title="Add to queue" aria-label="Add to queue"><span data-i="list-plus"></span></button>
        <button class="icon-btn" data-action="share-current" title="Share song" aria-label="Share song"><span data-i="share"></span></button>
      </div>
    </div>
    <div class="player-center"><div class="progress-wrap">
      <span id="elapsed">0:00</span><input type="range" min="0" max="1000" value="0" id="seek" aria-label="Song progress, seek in song"/><span id="duration">0:00</span>
    </div></div>
    <div class="player-transport">
      <div class="sa-transport-wing sa-transport-left">
        <button class="icon-btn sa-mode-button" id="playbackModeBtn" data-action="cycle-mode" title="Playback mode: Loop off" aria-label="Change playback mode"><span id="playbackModeIcon" data-i="repeat"></span><small id="playbackModeLabel">Off</small></button>
        <button class="icon-btn sa-player-eq" data-action="eq" title="Equalizer" aria-label="Equalizer"><span data-i="sliders"></span></button>
      </div>
      <div class="sa-transport-main">
        <button class="icon-btn" data-action="previous" title="Previous" aria-label="Previous song"><span data-i="prev"></span></button>
        <button class="icon-btn sa-seek-btn" data-action="seek-back" title="Back 10 seconds" aria-label="Back 10 seconds">−10</button>
        <button class="play-main" id="playBtn" data-action="playpause" aria-label="Play or pause"><span data-i="play"></span></button>
        <button class="icon-btn sa-seek-btn" data-action="seek-forward" title="Forward 10 seconds" aria-label="Forward 10 seconds">+10</button>
        <button class="icon-btn" data-action="next" title="Next" aria-label="Next song"><span data-i="next"></span></button>
      </div>
      <div class="sa-transport-wing sa-transport-right">
        <button class="icon-btn sa-player-queue" data-action="queue-panel" title="Show queue" aria-label="Show queue" aria-controls="modalShade" aria-expanded="false"><span data-i="list"></span></button>
        <div class="speed-control"><button id="speedBtn" class="speed-btn" data-action="speed" aria-expanded="false" aria-controls="speedPanel" title="Playback speed">1.00×</button>
          <div class="speed-panel" id="speedPanel" aria-hidden="true"><div class="speed-title"><strong>Playback speed</strong><button class="speed-close" data-action="speed-close" aria-label="Close speed control">×</button></div><div class="speed-value" id="speedValue">1.00×</div><input type="range" id="speedSlider" min="0.5" max="2" value="1" step="0.05" aria-label="Playback speed from half to double"/><div class="speed-ticks"><span>0.50×</span><span>1.00×</span><span>2.00×</span></div><div class="speed-presets"><button data-action="speed-preset" data-speed="0.95">0.95×</button><button data-action="speed-preset" data-speed="1">1.00×</button><button data-action="speed-preset" data-speed="1.05">1.05×</button><button data-action="speed-preset" data-speed="1.10">1.10×</button><button data-action="speed-preset" data-speed="1.25">1.25×</button></div></div>
        </div>
      </div>
    </div>
    <div class="sa-legacy-controls" hidden aria-hidden="true"><button id="shuffleBtn" type="button"></button><button id="repeatBtn" type="button"><span id="repeatOne"></span></button><input id="volume" type="range" min="0" max="100" value="80" /></div>
  </footer>

  <div id="drawerBackdrop" class="drawer-backdrop" data-action="close-drawers"></div>
  <div class="modal-shade" id="modalShade" aria-hidden="true"><div class="modal" role="dialog" aria-modal="true" aria-labelledby="modalTitle"><div class="modal-head"><h2 id="modalTitle">SoundAura</h2><button class="icon-btn" data-action="close-modal" aria-label="Close dialog"><span data-i="x"></span></button></div><div class="modal-body" id="modalBody"></div><div class="modal-footer" id="modalFooter"></div></div></div>
  <div class="immersive" id="immersive" aria-hidden="true"><div class="imm-back"></div><button class="imm-close icon-btn" data-action="immersive" aria-label="Close immersive"><span data-i="x"></span></button><div class="imm-content"><span class="eyebrow">EHSAAS &nbsp; / &nbsp; NOW PLAYING</span><img id="immCover" src="assets/brand/default-cover.webp?v=505" alt="Album art"/><h1 id="immTitle">SoundAura</h1><p id="immArtist">A place to listen.</p><canvas id="visualizer" width="680" height="100"></canvas><div class="eh-time"><span id="ehNow">0:00</span><input id="ehSeek" type="range" min="0" max="1000" value="0" aria-label="Seek in Ehsaas"><span id="ehTotal">0:00</span></div><div class="imm-controls"><button class="icon-btn" data-action="seek-back" aria-label="Back 10 seconds">−10</button><button class="icon-btn" data-action="previous" aria-label="Previous"><span data-i="prev"></span></button><button class="play-main" data-action="playpause" aria-label="Play or pause"><span data-i="play"></span></button><button class="icon-btn" data-action="next" aria-label="Next"><span data-i="next"></span></button><button class="icon-btn" data-action="seek-forward" aria-label="Forward 10 seconds">+10</button></div>
<div class="eh-tools"><button type="button" class="lyr10" data-action="lyrics" aria-label="Open lyrics">Lyrics</button><button data-action="favorite-current" aria-label="Toggle favourite"><span data-i="heart"></span></button><button data-action="share-current" aria-label="Share track"><span data-i="share"></span></button><button data-action="cycle-mode" id="ehMode" aria-label="Playback mode"><span data-i="repeat"></span></button><button data-action="queue-panel" aria-label="Queue"><span data-i="list"></span></button></div></div></div>
  <div class="toast-container" id="toasts" aria-live="polite"></div>
  <input type="file" id="folderPicker" webkitdirectory directory multiple hidden accept="audio/mpeg,.mp3" />
  <input type="file" id="filesPicker" multiple hidden accept="audio/mpeg,.mp3" />
  <input type="file" id="importPicker" hidden accept=".json,application/json" />
  <audio id="audio" preload="metadata"></audio>
  <script src="js/migrate10.js?v=10"></script><script src="data/catalog.js?v=phase10"></script><script src="data/media_sources.js"></script>
  <script src="data/intelligence_catalog-v081.js?v=phase10"></script><script src="js/intelligence_engine-v081.js?v=901"></script><script src="js/download.js?v=808"></script><script src="js/status27.js"></script><script src="js/app24.js?v=27"></script><script src="js/account24.js"></script>
<script src="js/mehfil24.js?v=27"></script>
<script src="js/pehar.js?v=505"></script>
<script src="js/practice-loop.js?v=808"></script><script src="js/words22.js?v=27"></script><script src="js/desk24.js"></script></body>
</html>
