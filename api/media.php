<?php
declare(strict_types=1);
require_once __DIR__.'/recordings.php';
if(!in_array($_SERVER['REQUEST_METHOD'],['GET','HEAD'],true)){http_response_code(405);exit;}
try{
    $cover=$_GET['cover']??null;
    if($cover!==null){
        if(!is_string($cover)||!preg_match('/^[a-f0-9]{64}\.(jpg|png|webp)$/D',$cover,$m)){http_response_code(404);exit;}
        $q=sa_db()->prepare('SELECT cover_file FROM sa_recordings WHERE cover_file=? LIMIT 1');
        $q->execute([$cover]); $file=$q->fetchColumn(); $type='image/'.($m[1]==='jpg'?'jpeg':$m[1]);
    }else{
        $q=sa_db()->prepare('SELECT audio_hash FROM sa_recordings WHERE track_id=?');$q->execute([(string)($_GET['id']??'')]);
        $hash=$q->fetchColumn(); $file=$hash?$hash.'.mp3':null; $type='audio/mpeg';
    }
    if(!$file||!is_readable(fm_dir().'/'.$file)){http_response_code(404);exit;}
    $path=fm_dir().'/'.$file; $size=filesize($path);$start=0;$end=$size-1;
    $range=$_SERVER['HTTP_RANGE']??'';
    if($range!==''){
        if(!preg_match('/^bytes=(\d*)-(\d*)$/D',$range,$m)||($m[1]===''&&$m[2]===''))$start=$size;
        elseif($m[1]==='')$start=max(0,$size-(int)$m[2]);
        else{$start=(int)$m[1];if($m[2]!=='')$end=min($end,(int)$m[2]);}
        if($start>$end){http_response_code(416);header("Content-Range: bytes */$size");exit;}
        http_response_code(206);header("Content-Range: bytes $start-$end/$size");
    }
    $left=$end-$start+1;
    header('Content-Type: '.$type);header('X-Content-Type-Options: nosniff');header('Accept-Ranges: bytes');
    header('Cache-Control: public, max-age=86400');header('Content-Length: '.$left);
    if($_SERVER['REQUEST_METHOD']==='HEAD')exit;
    $fp=fopen($path,'rb');fseek($fp,$start);
    while($left>0&&!feof($fp)&&!connection_aborted()){
        $chunk=fread($fp,min(65536,$left));if($chunk===false||$chunk==='')break;
        echo $chunk;$left-=strlen($chunk);
    }
    fclose($fp);
}catch(Throwable $e){if(!headers_sent())http_response_code(503);}
