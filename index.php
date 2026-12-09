<?php
declare(strict_types=1);
require __DIR__.'/api/bootstrap.php';
sa_session();
$user=null;$state=null;$revision=0;$overrides=[];
$configured=is_file(__DIR__.'/config/config.local.php');
if($configured){
 try{
  $user=sa_current_user(false);
  if($user){$q=sa_db()->prepare('SELECT state_json,revision FROM user_library_state WHERE user_id=?');$q->execute([$user['id']]);$row=$q->fetch();if($row){$state=json_decode($row['state_json'],true);$revision=(int)$row['revision'];}}
  $q=sa_db()->query('SELECT song_id,metadata_json,reviewed FROM song_metadata_overrides');
  foreach($q as $row){$meta=json_decode($row['metadata_json'],true)??[];$meta['reviewed']=(bool)$row['reviewed'];$overrides[$row['song_id']]=$meta;}
 }catch(Throwable $e){error_log('SoundAura page bootstrap: '.$e->getMessage());$configured=false;$user=null;$state=null;}
}
$boot=['configured'=>$configured,'user'=>$user?sa_public_user($user):null,'revision'=>$revision,'state'=>$state,'csrf'=>sa_csrf(),'registrationMode'=>($configured && !empty(sa_config()['allow_registration']))?'open':'owner'];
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

$html=file_get_contents(__DIR__.'/index.html');
$html=str_replace('href="studio.html"','href="studio.php"',$html);
$html=str_replace('href="index.html"','href="index.php"',$html);
$html=str_replace('</head>','<link rel="stylesheet" href="css/account.css?v=170" /></head>',$html);
// Remove static social tags: per-song metadata below becomes the single authoritative set.
$html=preg_replace('/<meta\s+(?:property|name)="(?:og:(?:title|description|image|url)|twitter:(?:title|description|image)|description)"[^>]*>\s*/i','',$html);
if($shareSongMeta){
 $songTitle=(string)($shareSongMeta['title'] ?? 'Shared Song');
 $songArtist=(string)($shareSongMeta['artist'] ?? 'Unknown Artist');
 $songVersion=(string)($shareSongMeta['version'] ?? 'Original');
 $shareTitle='Listen on SoundAura — '.$songTitle.' · '.$songArtist;
 $shareDescription=$songArtist.' · '.$songVersion.'. Open this track in SoundAura.';
 $shareImage=$baseUrl.'/share-card.php?song='.rawurlencode($shareSongId).'&v=171-artwork';
 $shareUrl=$baseUrl.'/index.php?song='.rawurlencode($shareSongId);
}else{
 $shareTitle='SoundAura — More than a player. A place to listen.';
 $shareDescription='A calm, cinematic place to listen to your music.';
 $shareImage=$baseUrl.'/assets/brand/soundaura-share-card.jpg?v=170';
 $shareUrl=$baseUrl.'/index.php';
}
$metaTags='<title>'.htmlspecialchars($shareTitle,ENT_QUOTES,'UTF-8').'</title>'
 . "\n<meta name=\"description\" content=\"".htmlspecialchars($shareDescription,ENT_QUOTES,'UTF-8')."\" />"
 . "\n<link rel=\"canonical\" href=\"".htmlspecialchars($shareUrl,ENT_QUOTES,'UTF-8')."\" />"
 . "\n<meta property=\"og:url\" content=\"".htmlspecialchars($shareUrl,ENT_QUOTES,'UTF-8')."\" />"
 . "\n<meta property=\"og:title\" content=\"".htmlspecialchars($shareTitle,ENT_QUOTES,'UTF-8')."\" />"
 . "\n<meta property=\"og:description\" content=\"".htmlspecialchars($shareDescription,ENT_QUOTES,'UTF-8')."\" />"
 . "\n<meta property=\"og:image\" content=\"".htmlspecialchars($shareImage,ENT_QUOTES,'UTF-8')."\" />"
 . "\n<meta name=\"twitter:title\" content=\"".htmlspecialchars($shareTitle,ENT_QUOTES,'UTF-8')."\" />"
 . "\n<meta name=\"twitter:description\" content=\"".htmlspecialchars($shareDescription,ENT_QUOTES,'UTF-8')."\" />"
 . "\n<meta name=\"twitter:image\" content=\"".htmlspecialchars($shareImage,ENT_QUOTES,'UTF-8')."\" />";
$html=preg_replace('/<title>.*?<\/title>/is',$metaTags,$html,1);
// Canonical title and social tags already injected above.

$script='<script>window.SOUNDAURA_BOOTSTRAP='.json_encode($boot,JSON_HEX_TAG|JSON_HEX_AMP|JSON_HEX_APOS|JSON_HEX_QUOT|JSON_UNESCAPED_UNICODE).';window.SOUNDAURA_PUBLISHED_OVERRIDES='.json_encode($overrides,JSON_HEX_TAG|JSON_HEX_AMP|JSON_HEX_APOS|JSON_HEX_QUOT|JSON_UNESCAPED_UNICODE).';window.SOUNDAURA_SHARED_SONG_ID='.json_encode($shareSongId,JSON_HEX_TAG|JSON_HEX_AMP|JSON_HEX_APOS|JSON_HEX_QUOT|JSON_UNESCAPED_UNICODE).';</script>';
$html=preg_replace_callback('/<script src="data\/catalog\.js(?:\?[^"]*)?"><\/script>/', static fn($m) => $script.$m[0], $html, 1);
$html=str_replace('<script src="js/app.js?v=180-nazariya"></script>','<script src="js/app.js?v=180-nazariya"></script><script src="js/account.js?v=170"></script>',$html);

// Version static resource references after bootstrap script injection.
foreach (['css/account.css','data/catalog.js','data/media_sources.js'] as $asset) {
    $html=str_replace('src="'.$asset.'"','src="'.$asset.'?v=170-clean"',$html);
    $html=str_replace('href="'.$asset.'"','href="'.$asset.'?v=170"',$html);
}
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: same-origin');
header('Cache-Control: no-store');
echo $html;