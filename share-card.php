<?php
// SoundAura Song OpenGraph card. Public GET, read-only. Never exposes credentials.
declare(strict_types=1);
header('Content-Type: image/jpeg');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: public, max-age=3600');
$siteRoot=__DIR__;
$background=$siteRoot.'/assets/brand/site-303.jpg';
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
$base=@imagecreatefromjpeg($siteRoot.'/assets/brand/listen-303.jpg');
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
if(!$art) fallback($background);
// The 1200x630 template reserves x=0..674 for branding and x=729..1151 for the frame.
$ink=imagecolorallocate($base,9,19,40);
imagefilledrectangle($base,729,120,1151,510,$ink);
imagefilledrectangle($base,745,104,1135,526,$ink);
foreach([745,1135] as $cx) foreach([120,510] as $cy) imagefilledellipse($base,$cx,$cy,32,32,$ink);
$aw=imagesx($art);$ah=imagesy($art);
$scale=390/max(1,$aw,$ah);
$dw=max(1,(int)round($aw*$scale));$dh=max(1,(int)round($ah*$scale));
imagecopyresampled($base,$art,940-intdiv($dw,2),315-intdiv($dh,2),0,0,$dw,$dh,$aw,$ah);
imagedestroy($art);
imagejpeg($base,null,92);
imagedestroy($base);
