<?php
// SoundAura Song OpenGraph card. Public GET, read-only. Never exposes credentials.
declare(strict_types=1);
header('Content-Type: image/jpeg');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: public, max-age=3600');
$siteRoot=__DIR__;
$background=$siteRoot.'/assets/brand/soundaura-share-card.jpg';
function fallback(string $path): void { if(is_file($path)){readfile($path);} exit; }
if(!function_exists('imagecreatefromjpeg') || !function_exists('imagejpeg')) fallback($background);
$id=$_GET['song']??'';
if(!is_string($id)||!preg_match('/^[a-zA-Z0-9_-]{4,80}$/',$id))fallback($background);
$dataPath=$siteRoot.'/data/catalog.json';
if(!is_file($dataPath))fallback($background);
$catalog=json_decode((string)file_get_contents($dataPath),true);
$song=null;
foreach(($catalog['tracks']??[]) as $item){if(($item['id']??'')===$id){$song=$item;break;}}
$hostedCover=null;
try {
 require_once __DIR__.'/api/recordings.php';
 $q=sa_db()->prepare('SELECT track_json,cover_file FROM sa_recordings WHERE track_id=?');
 $q->execute([$id]);
 if($row=$q->fetch()){
    $song=json_decode($row['track_json'],true);
    if(preg_match('/^[a-f0-9]{64}\.(jpg|png|webp)$/D',(string)$row['cover_file']))$hostedCover=fm_dir().'/'.$row['cover_file'];
 }
} catch(Throwable $e){ /* Use the existing static cover when the database is unavailable. */ }
if(!$song) fallback($background);
$base=@imagecreatefromjpeg($background);
if(!$base) fallback($background);
$coverPath=(string)($song['art']??'');
$coverPath=ltrim(str_replace('\\','/',$coverPath),'/');
$root=realpath($siteRoot.'/assets/thumbnails');
$full=realpath($siteRoot.'/'.$coverPath);
$art=null;
if($hostedCover && is_file($hostedCover)){
  $art=@imagecreatefromstring((string)file_get_contents($hostedCover));
}elseif($root&&$full&&str_starts_with($full,$root.DIRECTORY_SEPARATOR)&&is_file($full)){
  $bytes=@file_get_contents($full);
  if($bytes!==false && strlen($bytes)<8000000) $art=@imagecreatefromstring($bytes);
}
$w=imagesx($base);$h=imagesy($base);
if($art){
 $side=(int)($h*0.65);$x=$w-$side-72;$y=(int)(($h-$side)/2);
 // Dark outer frame and album art on the right; retain branded gradient background.
 $shadow=imagecolorallocatealpha($base,2,10,24,30);
 imagefilledrectangle($base,$x-13,$y-13,$x+$side+13,$y+$side+13,$shadow);
 $aw=imagesx($art);$ah=imagesy($art);$crop=min($aw,$ah);
 imagecopyresampled($base,$art,$x,$y,(int)(($aw-$crop)/2),(int)(($ah-$crop)/2),$side,$side,$crop,$crop);
 imagedestroy($art);
}
imagejpeg($base,null,88);
imagedestroy($base);
