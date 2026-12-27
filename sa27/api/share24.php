<?php
declare(strict_types=1);
require_once __DIR__.'/store24.php';
try {
    if($_SERVER['REQUEST_METHOD']!=='POST')sa_error(405,'POST required.');
    $b=sa_body(150000);
    $op=$b['op']??'';
    $key=$b['key']??'';
    if(in_array($op,['read','revoke'],true)&&(!is_string($key)||!preg_match('/^[A-Za-z0-9_-]{22}$/D',$key)))sa_error(400,'Invalid link.');
    $db=sa_db();
    if($op==='read'){
        $q=$db->prepare('SELECT s.payload FROM sa11_shares s JOIN users u ON u.id=s.uid AND u.is_active=1 WHERE s.share_key=? AND s.expires_at>UTC_TIMESTAMP()');
        $q->execute([$key]);$raw=$q->fetchColumn();
        if(!$raw)sa_error(404,'Link expired or removed.');
        sa_json(200,['lists'=>json_decode($raw,true,32,JSON_THROW_ON_ERROR)]);
    }
    sa_require_csrf();$u=sa_current_user(true);$uid=(int)$u['id'];
    if((string)$uid!==($_SERVER['HTTP_X_SOUNDAURA_ACCOUNT']??''))sa_error(403,'Account changed. Reload the page.');
    if($op==='revoke'){
        $q=$db->prepare('DELETE FROM sa11_shares WHERE share_key=? AND uid=?');
        $q->execute([$key,$uid]);if(!$q->rowCount())sa_error(404,'Link unavailable.');
        sa_json(200,['ok'=>true]);
    }
    if($op==='mine'){
        $q=$db->prepare("SELECT share_key AS id,label,expires_at AS until_utc FROM sa11_shares WHERE uid=? AND expires_at>UTC_TIMESTAMP() ORDER BY expires_at DESC LIMIT 50");
        $q->execute([$uid]);sa_json(200,['links'=>$q->fetchAll()]);
    }
    if($op!=='create')sa_error(400,'Invalid action.');
    $lists=$b['lists']??null;
    if(!is_array($lists)||!array_is_list($lists)||count($lists)<1||count($lists)>12)sa_error(422,'Select 1 to 12 playlists.');
    $known=durations24();
    $clean=[];$total=0;
    foreach($lists as $list){
        $name=$list['name']??null;$ids=$list['ids']??null;
        if(!is_string($name)||!trim($name)||strlen($name)>100||!is_array($ids)||!array_is_list($ids)||!count($ids)||count($ids)>1500||($total+=count($ids))>6000)sa_error(422,'Check playlist names and size.');
        foreach($ids as $id){
            if(!is_string($id)||!isset($known[$id]))sa_error(422,'Choose catalogue tracks only. Clips and requests stay private.');
        }
        $clean[]=['name'=>trim($name),'ids'=>$ids];
    }
    $key=rtrim(strtr(base64_encode(random_bytes(16)),'+/','-_'),'=');
    $db->beginTransaction();
    $db->prepare('SELECT id FROM users WHERE id=? FOR UPDATE')->execute([$uid]);
    $db->exec('DELETE FROM sa11_shares WHERE expires_at<=UTC_TIMESTAMP() LIMIT 100');
    $q=$db->prepare('SELECT COUNT(*) FROM sa11_shares WHERE uid=?');$q->execute([$uid]);
    if($q->fetchColumn()>=50){$db->rollBack();sa_error(429,'Revoke an old link first.');}
    $db->prepare('INSERT INTO sa11_shares(share_key,uid,label,payload,expires_at) VALUES(?,?,?,?,DATE_ADD(UTC_TIMESTAMP(),INTERVAL 30 DAY))')->execute([$key,$uid,$clean[0]['name'].(count($clean)>1?' +'.(count($clean)-1):''),json_encode($clean,JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR)]);
    $db->commit();sa_json(201,['key'=>$key]);
}catch(Throwable $e){
    if(isset($db)&&$db->inTransaction())$db->rollBack();
    sa_error(503,'Sharing unavailable. Check the staging database.');
}
