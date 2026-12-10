<?php
declare(strict_types=1);
require_once __DIR__.'/recordings.php';

function fm_text(array $data,string $key,int $max,bool $required=true): string {
    $v=$data[$key]??'';
    if(!is_string($v))sa_error(422,'Invalid '.$key);
    $v=trim($v);
    if(($required&&$v==='') || !preg_match('/^.{0,'.$max.'}$/suD',$v))sa_error(422,'Check '.$key.' (up to '.$max.' characters).');
    return $v;
}
function fm_query(string $sql,array $args=[]): PDOStatement {
    $q=sa_db()->prepare($sql);$q->execute($args);return $q;
}
$stage='ACCOUNT';
try {
    $action=$_GET['action']??'mine';
    $method=$_SERVER['REQUEST_METHOD'];
    $user=sa_current_user(true);$uid=(int)$user['id'];
    if((string)$uid!==($_SERVER['HTTP_X_SOUNDAURA_ACCOUNT']??''))sa_error(403,'Account changed. Reload the page.');
    if($method==='POST')sa_require_csrf();
    if(in_array($action,['queue','publish','edit','status'],true))sa_owner();
    session_write_close();
    $stage='REQUEST';
    if($action==='count'&&$method==='GET'){
        if(($_GET['studio']??'')==='1' && $user['role']==='owner')
            $count=fm_query("SELECT COUNT(*) FROM sa_requests WHERE status='Pending'")->fetchColumn();
        else $count=fm_query('SELECT COUNT(*) FROM sa_request_alerts a JOIN sa_requests r ON r.id=a.request_id WHERE r.user_id=? AND a.is_read=0',[$uid])->fetchColumn();
        sa_json(200,['ok'=>true,'count'=>(int)$count]);
    }
    if($action==='mine'&&$method==='GET'){
        $requests=fm_query('SELECT id,title,artist,rendition,note,status,track_id FROM sa_requests WHERE user_id=? ORDER BY id DESC',[$uid])->fetchAll();
        $stage='INBOX';
        $alerts=fm_query('SELECT a.id,a.is_read,a.status,r.title,r.rendition,r.track_id FROM sa_request_alerts a JOIN sa_requests r ON r.id=a.request_id WHERE r.user_id=? ORDER BY a.id DESC',[$uid])->fetchAll();
        $stage='SETTINGS';$settings=fm_settings($uid);
        $stage='CATALOG';$recordings=fm_extra_tracks();
        sa_json(200,['ok'=>true,'requests'=>$requests,'alerts'=>$alerts,'settings'=>$settings,'recordings'=>$recordings]);
    }
    if($action==='queue'&&$method==='GET'){
        $rows=fm_query('SELECT r.*,u.display_name FROM sa_requests r JOIN users u ON u.id=r.user_id ORDER BY r.id DESC')->fetchAll();
        sa_json(200,['ok'=>true,'rows'=>$rows]);
    }
    if($method!=='POST')sa_error(405,'Use POST for changes.');
    if($action==='submit'){
        $b=sa_body(12000);$token=fm_text($b,'key',36);
        if(!preg_match('/^[a-f0-9-]{36}$/D',$token))sa_error(422,'Invalid submission key.');
        $url=fm_text($b,'reference_url',1000,false);
        if($url!==''&&(!filter_var($url,FILTER_VALIDATE_URL)||!in_array(strtolower((string)parse_url($url,PHP_URL_SCHEME)),['https','http'],true)))sa_error(422,'Use an HTTP or HTTPS reference link.');
        fm_query('INSERT INTO sa_requests(user_id,submission_key,title,artist,rendition,note,reference_url) VALUES(?,?,?,?,?,?,?) ON DUPLICATE KEY UPDATE id=id',[$uid,$token,fm_text($b,'title',180),fm_text($b,'artist',180),fm_text($b,'rendition',180),fm_text($b,'note',800,false),$url]);
        sa_json(200,['ok'=>true]);
    }
    if($action==='settings'){
        $b=sa_body(1024);$opts=[];
        foreach(['request_updates','discovery','greetings'] as $k){
            if(!is_bool($b[$k]??null))sa_error(422,'Select all notification preferences.');
            $opts[]=(int)$b[$k];
        }
        fm_query('INSERT INTO sa_alert_settings(user_id,request_updates,discovery,greetings) VALUES(?,?,?,?) ON DUPLICATE KEY UPDATE request_updates=VALUES(request_updates),discovery=VALUES(discovery),greetings=VALUES(greetings)',[$uid,...$opts]);
        sa_json(200,['ok'=>true]);
    }
    if($action==='read'){
        $b=sa_body(1024);
        if(!is_bool($b['read']??null))sa_error(422,'Invalid read flag.');
        fm_query('UPDATE sa_request_alerts a JOIN sa_requests r ON r.id=a.request_id SET a.is_read=? WHERE a.id=? AND r.user_id=?',[(int)$b['read'],(int)($b['id']??0),$uid]);
        sa_json(200,['ok'=>true]);
    }
    if($action==='status'){
        $b=sa_body(2048);$id=(int)($b['id']??0);$state=$b['status']??'';
        if(!in_array($state,['In Review','Available','Declined'],true))sa_error(422,'Unknown status.');
        $track=$state==='Available'?fm_text($b,'track_id',80):null;
        $previous=fm_query('SELECT status,track_id FROM sa_requests WHERE id=?',[$id])->fetch();
        if($previous && $previous['status']===$state && $previous['track_id']===$track)sa_json(200,['ok'=>true]);
        if($track!==null)fm_verify_media($track);
        $pdo=sa_db();$pdo->beginTransaction();
        $r=fm_query('SELECT * FROM sa_requests WHERE id=? FOR UPDATE',[$id])->fetch();
        if(!$r){$pdo->rollBack();sa_error(404,'Request not found.');}
        if($r['status']===$state&&$r['track_id']===$track){$pdo->commit();sa_json(200,['ok'=>true]);}
        if(in_array($r['status'],['Available','Declined'],true)||(int)$r['revision']!==($b['revision']??null)){
            $pdo->rollBack();sa_error(409,'Request already updated. Refresh the queue.');
        }
        fm_query('UPDATE sa_requests SET status=?,track_id=?,revision=revision+1 WHERE id=?',[$state,$track,$id]);
        if(fm_settings((int)$r['user_id'])['request_updates'])fm_query('INSERT INTO sa_request_alerts(request_id,status) VALUES(?,?)',[$id,$state]);
        $pdo->commit();sa_json(200,['ok'=>true]);
    }
    if(in_array($action,['publish','edit'],true)){
        if(empty($_POST)&&empty($_FILES))sa_error(413,'Upload did not reach PHP. Check post_max_size and upload_max_filesize.');
        $meta=[];foreach(['title','artist','version','genre','mood'] as $key)$meta[$key]=fm_text($_POST,$key,180);
        $existing=fm_static_tracks();
        $new=$action==='publish';
        $audio=null;
        if($new){
            $duration=filter_var($_POST['duration']??null,FILTER_VALIDATE_FLOAT);
            if(!$duration||$duration<=0||$duration>86400)sa_error(422,'Preview a playable MP3 first.');
            $audio=fm_store_upload('audio',true);$hash=substr($audio,0,64);$id='sa_'.$hash;
            foreach($existing as $t)if(($t['sha256']??'')===$hash){$id=$t['id'];break;}
        }else{
            $id=fm_text($_POST,'track_id',80);
            if(!isset($existing[$id])&&!fm_query('SELECT track_id FROM sa_recordings WHERE track_id=?',[$id])->fetchColumn())sa_error(404,'Track not found.');
        }
        $cover=isset($_FILES['cover'])&&$_FILES['cover']['error']!==UPLOAD_ERR_NO_FILE?fm_store_upload('cover',false):null;
        $pdo=sa_db();$pdo->beginTransaction();
        if($new){
            $track=$existing[$id]??['id'=>$id,'file'=>$id.'.mp3','duration'=>(int)round($duration),'volume'=>'Studio','size'=>(int)$_FILES['audio']['size'],'art'=>'assets/brand/default-cover.webp','album'=>'','moods'=>[],'genres'=>[],'activities'=>[],'familyId'=>'','storage'=>[]];
            $track=array_replace($track,$meta);
            // Same bytes have one ID. Preserve later manual edits on publication retries.
            fm_query('INSERT INTO sa_recordings(track_id,audio_hash,cover_file,track_json) VALUES(?,?,?,?) ON DUPLICATE KEY UPDATE audio_hash=VALUES(audio_hash)',[$id,$hash,$cover,json_encode($track,JSON_THROW_ON_ERROR)]);
        }else{
            $row=fm_query('SELECT track_json FROM sa_recordings WHERE track_id=? FOR UPDATE',[$id])->fetchColumn();
            $track=array_replace($row?json_decode($row,true,32,JSON_THROW_ON_ERROR):$existing[$id],$meta);
            fm_query('INSERT INTO sa_recordings(track_id,cover_file,track_json) VALUES(?,?,?) ON DUPLICATE KEY UPDATE cover_file=COALESCE(VALUES(cover_file),cover_file),track_json=VALUES(track_json)',[$id,$cover,json_encode($track,JSON_THROW_ON_ERROR)]);
            $previous=fm_query('SELECT metadata_json FROM song_metadata_overrides WHERE song_id=? FOR UPDATE',[$id])->fetchColumn();
            $fields=array_replace($previous?json_decode($previous,true):[],$meta);
            fm_query('INSERT INTO song_metadata_overrides(song_id,metadata_json,reviewed,updated_by) VALUES(?,?,1,?) ON DUPLICATE KEY UPDATE metadata_json=VALUES(metadata_json),reviewed=1,updated_by=VALUES(updated_by)',[$id,json_encode($fields,JSON_THROW_ON_ERROR),$uid]);
        }
        $pdo->commit();sa_json(200,['ok'=>true,'id'=>$id]);
    }
    sa_error(404,'Unknown Farmaish action.');
}catch(Throwable $e){
    if(isset($pdo)&&$pdo->inTransaction())$pdo->rollBack();
    if($e instanceof PDOException && (int)($e->errorInfo[1]??0)===1146)sa_error(503,'Import phase2_farmaish.sql into the active SoundAura database.');
    $kind=$e instanceof PDOException ? 'DB-'.(int)($e->errorInfo[1]??0) : ($e instanceof JsonException?'JSON':'PHP');
    $code='FM-'.$stage.'-'.$kind;
    error_log('SoundAura Farmaish failure: '.$code.' ('.get_class($e).')');
    sa_error(500,'Farmaish could not complete this request. Setup code: '.$code);
}
