<?php
declare(strict_types=1);
require __DIR__.'/api/recordings.php';
sa_session();
$user=null;$state=null;$revision=0;$overrides=[];
$configured=function_exists('sa_config_path') && is_file(sa_config_path());
$accountIssue=$configured ? '' : (function_exists('sa_config_path') ? 'CONFIG_FILE' : 'API_VERSION');
if($configured){
 try{
  $user=sa_current_user(false);
  if($user){$q=sa_db()->prepare('SELECT state_json,revision FROM user_library_state WHERE user_id=?');$q->execute([$user['id']]);$row=$q->fetch();if($row){$state=json_decode($row['state_json']);$revision=(int)$row['revision'];}}
  $q=sa_db()->query('SELECT song_id,metadata_json,reviewed FROM song_metadata_overrides');
  foreach($q as $row){$meta=json_decode($row['metadata_json'],true)??[];$meta['reviewed']=(bool)$row['reviewed'];$overrides[$row['song_id']]=$meta;}
 }catch(Throwable $e){$accountIssue='ACCOUNT_SETUP';
  if($e instanceof PDOException){
    $driver=(int)($e->errorInfo[1]??0);
    $accountIssue=match($driver){
      1044,1045 => 'DB_ACCESS',
      1049 => 'DB_NAME',
      1054,1146 => 'DB_SCHEMA',
      2002,2003,2005 => 'DB_HOST',
      default => str_contains($e->getMessage(),'could not find driver') ? 'DB_DRIVER' : 'DB_QUERY'
    };
  }
  error_log('SoundAura page bootstrap: '.$accountIssue);$configured=false;$user=null;$state=null;}
}
$boot=['accountIssue'=>$accountIssue,'configured'=>$configured,'user'=>$user?sa_public_user($user):null,'revision'=>$revision,'state'=>$state,'csrf'=>sa_csrf(),'registrationMode'=>$configured?'open':'unavailable'];
$scheme=(!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS']!=='off') ? 'https' : 'http';
$host=$_SERVER['HTTP_HOST'] ?? 'localhost';
$baseUrl=$scheme.'://'.$host;
$shareSongId='';$shareSongMeta=null;
if(isset($_GET['song']) && is_string($_GET['song'])){
 $requested=trim($_GET['song']);
 if($requested!==''){
  $catalogPath=__DIR__.'/data/catalog.json';
  if(is_file($catalogPath)){
   $catalog=json_decode((string)file_get_contents($catalogPath), true);
   if(is_array($catalog['tracks'] ?? null)){
    foreach($catalog['tracks'] as $track){
     if(($track['id'] ?? '') === $requested){$shareSongId=$requested;$shareSongMeta=$track;break;}
    }
   }
  }
 }
}

if(isset($requested) && preg_match('/^[a-zA-Z0-9_-]{4,80}$/D',$requested)){
 try{
  $q=sa_db()->prepare('SELECT track_json FROM sa_recordings WHERE track_id=?');$q->execute([$requested]);
  if($json=$q->fetchColumn()){$shareSongId=$requested;$shareSongMeta=json_decode($json,true);}
  if($shareSongMeta&&isset($overrides[$requested]))$shareSongMeta=array_replace($shareSongMeta,$overrides[$requested]);
 }catch(Throwable $e){ /* Static links also work before Phase 2 migration. */ }
}
$html=file_get_contents(__DIR__.'/index.html');
// On the PHP player the account entry is available to guests, including during setup.
$html=str_replace('data-action="profile" data-account-only hidden','data-action="profile" data-sa-account-entry',$html);
if(!$user){
 $html=str_replace(['class="sa-profile-name">My Aura','class="sa-mobile-account-label">My Aura'],['class="sa-profile-name">Sign in','class="sa-mobile-account-label">Sign in'],$html);
}
$html=str_replace('href="studio.html"','href="studio.php"',$html);
$html=str_replace('href="index.html"','href="index.php"',$html);
$html=str_replace('</head>','<link rel="stylesheet" href="css/account.css?v=182-signin" /></head>',$html);
// Remove static social tags: per-song metadata below becomes the single authoritative set.
$html=preg_replace('/<meta\s+(?:property|name)="(?:og:(?:title|description|image|url)|twitter:(?:title|description|image)|description)"[^>]*>\s*/i','',$html);
if($shareSongMeta){
 $songTitle=(string)($shareSongMeta['title'] ?? 'Shared Song');
 $songArtist=(string)($shareSongMeta['artist'] ?? 'Unknown Artist');
 $songVersion=(string)($shareSongMeta['version'] ?? 'Original');
 $shareTitle=$songTitle.' — '.$songArtist;
 $shareDescription=$songVersion.' · Listen on SoundAura';
 $shareImage=$baseUrl.'/share-card.php?song='.rawurlencode($shareSongId).'&v=707';
 $shareUrl=$baseUrl.'/index.php?song='.rawurlencode($shareSongId).'&card=707';
}else{
 $shareTitle='SoundAura — More than a player. A place to listen.';
 $shareDescription='A calm, cinematic place to listen to your music.';
 $shareImage=$baseUrl.'/assets/brand/site-303.jpg';
 $shareUrl=$baseUrl.'/index.php';
}
$metaTags='<title>'.htmlspecialchars($shareTitle,ENT_QUOTES,'UTF-8').'</title>'
 . "\n<meta name=\"description\" content=\"".htmlspecialchars($shareDescription,ENT_QUOTES,'UTF-8')."\" />"
 . "\n<link rel=\"canonical\" href=\"".htmlspecialchars($shareUrl,ENT_QUOTES,'UTF-8')."\" />"
 . "\n<meta property=\"og:url\" content=\"".htmlspecialchars($shareUrl,ENT_QUOTES,'UTF-8')."\" />"
 . "\n<meta property=\"og:title\" content=\"".htmlspecialchars($shareTitle,ENT_QUOTES,'UTF-8')."\" />"
 . "\n<meta property=\"og:description\" content=\"".htmlspecialchars($shareDescription,ENT_QUOTES,'UTF-8')."\" />"
 . "\n<meta property=\"og:image\" content=\"".htmlspecialchars($shareImage,ENT_QUOTES,'UTF-8')."\" />"
 . '<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:alt" content="SoundAura music preview">'
 . "\n<meta name=\"twitter:title\" content=\"".htmlspecialchars($shareTitle,ENT_QUOTES,'UTF-8')."\" />"
 . "\n<meta name=\"twitter:description\" content=\"".htmlspecialchars($shareDescription,ENT_QUOTES,'UTF-8')."\" />"
 . "\n<meta name=\"twitter:image\" content=\"".htmlspecialchars($shareImage,ENT_QUOTES,'UTF-8')."\" />";
$html=preg_replace('/<title>.*?<\/title>/is',$metaTags,$html,1);
// Canonical title and social tags already injected above.

$script='<script>window.SOUNDAURA_BOOTSTRAP='.json_encode($boot,JSON_HEX_TAG|JSON_HEX_AMP|JSON_HEX_APOS|JSON_HEX_QUOT|JSON_UNESCAPED_UNICODE).';window.SOUNDAURA_PUBLISHED_OVERRIDES='.json_encode($overrides,JSON_HEX_TAG|JSON_HEX_AMP|JSON_HEX_APOS|JSON_HEX_QUOT|JSON_UNESCAPED_UNICODE).';window.SOUNDAURA_SHARED_SONG_ID='.json_encode($shareSongId,JSON_HEX_TAG|JSON_HEX_AMP|JSON_HEX_APOS|JSON_HEX_QUOT|JSON_UNESCAPED_UNICODE).';</script>';
$html=preg_replace_callback('/<script src="data\/catalog\.js(?:\?[^"]*)?"><\/script>/', static fn($m) => $script.$m[0], $html, 1);
$html=str_replace('<script src="js/app.js?v=707"></script>','<script src="js/app.js?v=707"></script><script src="js/account.js?v=190"></script>',$html);

$html=str_replace('<script src="data/media_sources.js">',fm_page_data($user).'<script src="js/farmaish-catalog.js?v=201"></script><script src="data/media_sources.js">',$html);
$html=str_replace('</body>','<script src="js/farmaish.js?v=707"></script><script src="js/practice-loop.js?v=301"></script></body>',$html);
$html=str_replace('</head>','<link rel="stylesheet" href="css/farmaish.css?v=707"></head>',$html);
$html=str_replace('<div class="side-label with-action">MY PLAYLISTS','<button type="button" class="side-link" id="fmOpen">♫ &nbsp; Farmaish <span id="fmBadge" class="side-count"></span></button><div class="side-label with-action">MY PLAYLISTS',$html);

$html=str_replace('js/intelligence_engine-v081.js"', 'js/intelligence_engine-v081.js?v=301"', $html);
// Version static resource references after bootstrap script injection.
foreach (['css/account.css','data/catalog.js','data/media_sources.js'] as $asset) {
    $html=str_replace('src="'.$asset.'"','src="'.$asset.'?v=170-clean"',$html);
    $html=str_replace('href="'.$asset.'"','href="'.$asset.'?v=170"',$html);
}
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: same-origin');
header('Cache-Control: no-store');
echo $html;