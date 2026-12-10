<?php
declare(strict_types=1);
require __DIR__.'/api/recordings.php';
try {
  $user=sa_current_user(false);
  if(!$user || $user['role']!=='owner') {http_response_code(403);header('Content-Type: text/html; charset=utf-8');echo '<h2>Owner login required</h2><p><a href="index.php">Sign in to SoundAura</a>, then open Studio again.</p>';exit;}
} catch(Throwable $e){http_response_code(503);echo 'SoundAura database is not configured. See docs/PHASE_B_SETUP.md';exit;}
$boot=['csrf'=>sa_csrf(),'user'=>sa_public_user($user)];
$html=file_get_contents(__DIR__.'/studio.html');
$html=str_replace('href="index.html"','href="index.php"',$html);
$html=str_replace('PHASE A · LOCAL METADATA EDITOR','PHASE B · OWNER STUDIO',$html);
$html=str_replace('No admin login is active. This screen is for planning only.','Authenticated owner session · Server-side authorization enabled.',$html);
$html=str_replace('LOCAL EDITOR · NO DB','DATABASE-BACKED EDITOR',$html);
$html=str_replace('Changes save in this browser and update the player after refresh.','Changes publish to the owner database and appear in the player after refresh.',$html);
$script='<script>window.SOUNDAURA_ADMIN='.json_encode($boot,JSON_HEX_TAG|JSON_HEX_AMP|JSON_HEX_APOS|JSON_HEX_QUOT|JSON_UNESCAPED_UNICODE).';</script>';
$html=str_replace('<script src="data/catalog.js"></script>',$script.'<script src="data/catalog.js"></script>',$html);
$html=str_replace('<script src="js/studio.js"></script>','<script src="js/studio.js"></script><script src="js/studio-cloud.js"></script>',$html);

$html=str_replace('<script src="js/studio.js">',fm_page_data($user).'<script src="js/farmaish-catalog.js?v=201"></script><script src="js/studio.js">',$html);
$html=str_replace('</head>','<link rel="stylesheet" href="css/farmaish.css?v=201"></head>',$html);
$html=str_replace('</body>','<script src="js/farmaish.js?v=201"></script></body>',$html);
$html=str_replace('<button data-panel="upload"','<button type="button" class="studio-link" id="fmOpen">♫ &nbsp; Farmaish <span id="fmBadge"></span></button><button data-panel="upload"',$html);
// Prevent mixed cached Studio assets after deployment.
foreach (['css/studio.css','data/catalog.js','js/studio.js','js/studio-cloud.js','js/kundali.js'] as $asset) {
    $html=str_replace('src="'.$asset.'"','src="'.$asset.'?v=171-artwork"',$html);
    $html=str_replace('href="'.$asset.'"','href="'.$asset.'?v=171-artwork"',$html);
}
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');
echo $html;
