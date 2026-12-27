<?php
declare(strict_types=1);
require_once __DIR__.'/bootstrap.php';
function db24(): PDO {
    $db=sa_db();
    if ($db->query('SELECT DATABASE()')->fetchColumn()!==sa_name25()) throw new RuntimeException('Wrong database');
    return $db;
}
function schema24(PDO $db):void{
    $db->exec("CREATE TABLE IF NOT EXISTS sa24_versions (
        rev BIGINT UNSIGNED PRIMARY KEY, doc MEDIUMTEXT NOT NULL,
        stamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP, label VARCHAR(50) NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
    if(!$db->query("SELECT 1 FROM sa24_versions LIMIT 1")->fetchColumn())$db->exec("INSERT IGNORE INTO sa24_versions(rev,doc,label) VALUES(1,'{\"tracks\":[],\"edits\":[],\"requests\":[]}','Initial')");
}
function state24(PDO $db,bool $lock=false):array{
    $r=$db->query('SELECT rev,doc FROM sa24_versions ORDER BY rev DESC LIMIT 1'.($lock?' FOR UPDATE':''))->fetch();
    if(!$r)throw new RuntimeException('No studio');
    return [(int)$r['rev'],json_decode($r['doc'],true,32,JSON_THROW_ON_ERROR)];
}
function public24():array{
    try{[, $d]=state24(db24());return ['tracks'=>array_values($d['tracks']),'edits'=>$d['edits']];}
    catch(PDOException $e){if($e->getCode()==='42S02')return ['tracks'=>[],'edits'=>[]];throw $e;}
}
function base24():array{
    static $base;
    return $base??=array_column(json_decode(file_get_contents(dirname(__DIR__).'/data/catalog.json'),true,64,JSON_THROW_ON_ERROR)['tracks'],null,'id');
}
function durations24():array{
    return array_column(array_merge(array_values(base24()),public24()['tracks']),'duration','id');
}
function text24($v,int $n=160,bool $required=false):string{
    if(!is_string($v)||strlen($v)>$n||preg_match('/[<>\x00-\x1f]/',$v)||($required&&trim($v)===''))sa_error(422,'Check text fields, length and required values.');
    return trim($v);
}
function metadata24(array $t):array{
    $out=[];
    foreach(['title','artist','album','version','mood','genre','year','composer','lyricist'] as $k)
        $out[$k]=text24($t[$k]??'',240,in_array($k,['title','artist'],true));
    if($out['year']!==''&&!preg_match('/^[0-9]{4}$/D',$out['year']))sa_error(422,'Use a four-digit year.');
    return $out;
}
function track24(array $t):array{
    $hash=$t['hash']??'';$art=$t['coverHash']??'';$ext=$t['ext']??'';
    if(!is_string($hash)||!preg_match('/^[a-f0-9]{64}$/D',$hash)||!is_string($art)||
      ($art!==''&&(!preg_match('/^[a-f0-9]{64}$/D',$art)||!in_array($ext,['jpg','jpeg','webp','png'],true))))sa_error(422,'Invalid media fingerprint.');
    $id=substr($hash,0,14);$size=$t['size']??0;$duration=$t['duration']??0;
    if(!is_int($size)||$size<1||$size>52428800||!is_numeric($duration)||$duration<=0||$duration>86400||isset(base24()[$id]))sa_error(422,'Invalid or existing media.');
    return metadata24($t)+['id'=>$id,'hash'=>$hash,'size'=>$size,'duration'=>(float)$duration,'coverHash'=>$art,'ext'=>$art?$ext:''];
}
