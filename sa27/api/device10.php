<?php
declare(strict_types=1);
const SA_DEVICE='__Host-sa25device';
function sa10_https():bool {return !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS']!=='off';}
function sa10_cookie(string $v,int $expires):void{
    setcookie(SA_DEVICE,$v,['expires'=>$expires,'path'=>'/','secure'=>true,'httponly'=>true,'samesite'=>'Lax']);
}
function sa10_forget():void{
    if(!sa10_https())return;
    $cookie=$_COOKIE[SA_DEVICE]??'';
    sa10_cookie('',1);
    if(is_string($cookie)&&preg_match('/^([0-9a-f]{32})\.([0-9a-f]{64})$/D',$cookie,$m)){
        sa_db()->prepare('DELETE FROM sa10_devices WHERE selector=? AND proof=?')->execute([$m[1],hash('sha256',$m[2])]);
    }
}
function sa10_issue(bool $remember):void{
    if(!sa10_https())return;
    sa10_forget();
    if(!$remember)return;
    $s=bin2hex(random_bytes(16));$v=bin2hex(random_bytes(32));
    $db=sa_db();
    $db->exec('DELETE FROM sa10_devices WHERE expires_at<=UTC_TIMESTAMP() LIMIT 100');
    $db->prepare('INSERT INTO sa10_devices(selector,proof,uid,auth_version,expires_at) VALUES(?,?,?,?,DATE_ADD(UTC_TIMESTAMP(),INTERVAL 30 DAY))')->execute([$s,hash('sha256',$v),$_SESSION['uid'],$_SESSION['auth_version']]);
    sa10_cookie($s.'.'.$v,time()+2592000);
}
function sa10_restore():void{
    if(!sa10_https()||isset($_SESSION['uid'])||($_SERVER['REQUEST_METHOD']??'')!=='GET')return;
    $cookie=$_COOKIE[SA_DEVICE]??'';
    if(!is_string($cookie)||!preg_match('/^([0-9a-f]{32})\.([0-9a-f]{64})$/D',$cookie,$m))return;
    $db=sa_db();
    $q=$db->prepare('SELECT d.uid,d.auth_version,d.proof,TIMESTAMPDIFF(SECOND,UTC_TIMESTAMP(),d.expires_at) ttl FROM sa10_devices d JOIN users u ON u.id=d.uid AND u.auth_version=d.auth_version WHERE d.selector=? AND d.expires_at>UTC_TIMESTAMP() AND u.is_active=1');
    $q->execute([$m[1]]);$r=$q->fetch();
    if(!$r||!hash_equals($r['proof'],hash('sha256',$m[2]))||(int)$r['ttl']<1)return;
    $v=bin2hex(random_bytes(32));
    $q=$db->prepare('UPDATE sa10_devices SET proof=? WHERE selector=? AND proof=? AND expires_at>UTC_TIMESTAMP()');
    $q->execute([hash('sha256',$v),$m[1],$r['proof']]);
    if($q->rowCount()!==1||!session_regenerate_id(true))return;
    $_SESSION=['uid'=>(int)$r['uid'],'auth_version'=>(int)$r['auth_version'],'csrf'=>bin2hex(random_bytes(32))];
    sa10_cookie($m[1].'.'.$v,time()+(int)$r['ttl']);
}
