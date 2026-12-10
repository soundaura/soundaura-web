<?php
declare(strict_types=1);
require_once __DIR__.'/bootstrap.php';

function fm_dir(): string {
    return dirname(__DIR__,2).'/soundaura-private/media';
}
function fm_static_tracks(): array {
    static $tracks;
    return $tracks ??= array_column(json_decode(file_get_contents(dirname(__DIR__).'/data/catalog.json'),true,512,JSON_THROW_ON_ERROR)['tracks'], null, 'id');
}
function fm_extra_tracks(): array {
    $result=[];
    foreach(sa_db()->query('SELECT t.*,o.metadata_json FROM sa_recordings t LEFT JOIN song_metadata_overrides o ON o.song_id=t.track_id COLLATE utf8mb4_unicode_ci') as $r){
        $t=json_decode($r['track_json'],true,32,JSON_THROW_ON_ERROR);
        if($r['metadata_json'])$t=array_replace($t,json_decode($r['metadata_json'],true,32,JSON_THROW_ON_ERROR));
        if($r['audio_hash']) $t['hostedAudio']='api/media.php?id='.rawurlencode($r['track_id']);
        if($r['cover_file']) $t['art']='api/media.php?cover='.rawurlencode($r['cover_file']);
        $result[]=$t;
    }
    return $result;
}
function fm_settings(int $uid): array {
    $q=sa_db()->prepare('SELECT request_updates,discovery,greetings FROM sa_alert_settings WHERE user_id=?');
    $q->execute([$uid]);
    return array_map('boolval',$q->fetch() ?: ['request_updates'=>1,'discovery'=>0,'greetings'=>1]);
}
function fm_store_upload(string $field, bool $audio): string {
    $f=$_FILES[$field]??[];
    if(($f['error']??-1)!==UPLOAD_ERR_OK) sa_error(422,'Upload incomplete. Check the file and PHP upload limits.');
    $limit=$audio?64*1024*1024:5*1024*1024;
    if($f['size']<1 || $f['size']>$limit) sa_error(413,$audio?'MP3 limit is 64 MiB.':'Cover limit is 5 MiB.');
    $tmp=$f['tmp_name'];
    if(!is_uploaded_file($tmp)) sa_error(422,'Invalid file upload.');
    if($audio){
        $mime=(new finfo(FILEINFO_MIME_TYPE))->file($tmp);
        if(!in_array($mime,['audio/mpeg','audio/mp3'],true)) sa_error(422,'Choose an MP3 recording.');
        $ext='mp3';
    }else{
        $img=@getimagesize($tmp);
        $ext=['image/jpeg'=>'jpg','image/png'=>'png','image/webp'=>'webp'][$img['mime']??'']??null;
        if(!$ext || $img[0]*$img[1]>40000000) sa_error(422,'Choose a JPG, PNG or WebP cover under 40 megapixels.');
    }
    $dir=fm_dir();
    if(!is_dir($dir) && !@mkdir($dir,0700,true) && !is_dir($dir)) sa_error(503,'Make soundaura-private/media writable by PHP.');
    $file=hash_file('sha256',$tmp).'.'.$ext;
    if(!is_file("$dir/$file")){
        $stage=tempnam($dir,'stage-');
        if(!$stage || !move_uploaded_file($tmp,$stage) || !rename($stage,"$dir/$file")){
            if($stage && is_file($stage)) unlink($stage);
            sa_error(503,'Could not store the upload. Check space and permissions.');
        }
    }
    return $file;
}
// Verify the actual delivery path before linking a request. Only known catalogue
// coordinates are used; the optional listener reference is never fetched.
function fm_verify_media(string $id): void {
    $q=sa_db()->prepare('SELECT audio_hash FROM sa_recordings WHERE track_id=?');
    $q->execute([$id]); $hash=$q->fetchColumn();
    if($hash && is_readable(fm_dir().'/'.$hash.'.mp3') && filesize(fm_dir().'/'.$hash.'.mp3')>0) return;
    $t=fm_static_tracks()[$id]??null;
    if(!$t)sa_error(422,'Choose a published track with playable audio.');
    $v=$t['volume']; $name=$t['file'];
    if(!preg_match('/^0[1-9]$/D',$v) || basename($name)!==$name)sa_error(422,'Invalid catalogue mapping.');
    if(!function_exists('curl_init'))sa_error(503,'Enable PHP curl for GitHub recording checks.');
    $url='https://raw.githubusercontent.com/soundaura/soundaura-volumes-'.$v.'/main/'.rawurlencode($name);
    $c=curl_init($url); $sample='';
    curl_setopt_array($c,[CURLOPT_RANGE=>'0-4095',CURLOPT_CONNECTTIMEOUT=>4,CURLOPT_TIMEOUT=>12,CURLOPT_WRITEFUNCTION=>static function($c,$chunk)use(&$sample){
        $sample.=substr($chunk,0,max(0,4096-strlen($sample)));
        return strlen($sample)>=4096?0:strlen($chunk);
    }]);
    curl_exec($c); $status=curl_getinfo($c,CURLINFO_RESPONSE_CODE); curl_close($c);
    if(!in_array($status,[200,206],true) || !(str_starts_with($sample,'ID3') || preg_match('/\xFF[\xE0-\xFF]/s',$sample)))sa_error(422,'Audio could not be verified. Upload a playable MP3 or choose another recording.');
}

function fm_page_data(?array $user): string {
    $tracks=[];$settings=['greetings'=>true,'request_updates'=>true,'discovery'=>false];
    try {
        $tracks=fm_extra_tracks();
        if($user)$settings=fm_settings((int)$user['id']);
    }catch(Throwable $e){ /* Phase 1 player remains usable before migration. */ }
    $flags=JSON_HEX_TAG|JSON_HEX_AMP|JSON_HEX_APOS|JSON_HEX_QUOT|JSON_INVALID_UTF8_SUBSTITUTE;
    return '<script>window.saStudioTracks='.json_encode($tracks,$flags).';window.saNoticeSettings='.json_encode($settings,$flags).';</script>';
}
