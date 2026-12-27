<?php
declare(strict_types=1);
require_once __DIR__.'/store24.php';
require_once __DIR__.'/device10.php';
try{
 sa_session();sa10_restore();$u=sa_current_user(true);$uid=(int)$u['id'];
 $post=$_SERVER['REQUEST_METHOD']==='POST';
 if(!$post&&$_SERVER['REQUEST_METHOD']!=='GET')sa_error(405,'GET or POST only');
 if($post)sa_require_csrf();
 $op=$_GET['op']??'dashboard';
 if(!in_array($op,['mine','request'],true))sa_owner();
 $db=db24();
 if(!$post&&$op==='dashboard')schema24($db);
 if(!$post){
    [$rev,$d]=state24($db);
    if($op==='mine')sa_json(200,['items'=>array_values(array_filter($d['requests'],fn($r)=>$r['uid']===$uid))]);
    $versions=$db->query('SELECT rev,stamp,label FROM sa24_versions ORDER BY rev DESC LIMIT 21')->fetchAll();
    $members=(int)$db->query('SELECT COUNT(*) FROM users WHERE is_active=1')->fetchColumn();
    $checks=['Base catalogue'=>count(base24()).' songs','Database'=>'Connected','Revision table'=>'Ready'];
    foreach(['index.php','js/app24.js','js/mehfil24.js','js/desk24.js','js/account24.js','js/words22.js','css/phase24.css','css/local22.css','api/share24.php','api/insights24.php','index.php','data/catalog.js'] as $path)
        if(!is_readable(dirname(__DIR__).'/'.$path))$checks[$path]='Missing';
    sa_json(200,compact('rev','d','versions','members','checks'));
 }
 $b=sa_body(2200000);
 $db->beginTransaction();
 [$rev,$d]=state24($db,true);
 if($op!=='request'&&($b['rev']??null)!==$rev)sa_error(409,'New changes arrived. Refresh Studio and try again.');
 $label='';$statuses=['Open','In progress','Added','Declined'];
 switch($op){
 case 'request':
    $title=text24($b['title']??'',200,true);$artist=text24($b['artist']??'');
    $count=0;
    foreach($d['requests'] as $r)if($r['uid']===$uid){
      if($r['time']>time()-30)sa_error(429,'Wait 30 seconds before sending another request.');
      if($r['time']>time()-86400)$count++;
    }
    if($count>=15||count($d['requests'])>=2000)sa_error(429,'Request limit reached.');
    $d['requests'][]=['id'=>bin2hex(random_bytes(10)),'uid'=>$uid,'name'=>$u['display_name'],'title'=>$title,'artist'=>$artist,'time'=>time(),'status'=>'Open','reply'=>''];
    $label='New farmaish';break;
 case 'respond':
    $index=array_search($b['id']??'',array_column($d['requests'],'id'),true);
    if($index===false||!in_array($b['status']??'', $statuses,true))sa_error(422,'Check status.');
    $d['requests'][$index]['status']=$b['status'];$d['requests'][$index]['reply']=text24($b['reply']??'',400);
    $label='Farmaish update';break;
 case 'edit':
    $id=$b['id']??'';
    if(!isset(base24()[$id])&&!isset($d['tracks'][$id]))sa_error(422,'Unknown recording.');
    $d['edits'][$id]=metadata24($b['meta']);$label='Credit edit';break;
 case 'import':
    if(empty($b['items'])||count($b['items'])>100)sa_error(422,'Choose 1–100 songs.');
    foreach($b['items'] as $row){
      $t=track24($row);$id=$t['id'];
      if(isset($d['tracks'][$id]))sa_error(409,'Recording already catalogued. Reload and review.');
      $d['tracks'][$id]=$t;
    }
    $label='Import '.count($b['items']);break;
 case 'rollback':
    $q=$db->prepare('SELECT doc FROM sa24_versions WHERE rev=?');$q->execute([(int)$b['target']]);$old=$q->fetchColumn();
    if(!$old)sa_error(404,'Snapshot unavailable.');
    $copy=json_decode($old,true,32,JSON_THROW_ON_ERROR);
    $d['tracks']=$copy['tracks'];$d['edits']=$copy['edits'];$label='Catalogue rollback';break;
 case 'restore':
    $backup=$b['backup']??[];
    if(($backup['format']??null)!=='SoundAura24-1'||!is_array($backup['tracks']??null)||!is_array($backup['edits']??null))sa_error(422,'Choose a Studio 24 backup.');
    $tracks=[];$edits=[];
    foreach($backup['tracks'] as $k=>$row){
      $t=track24($row);if((string)$k!==$t['id'])sa_error(422,'Invalid recording ID.');$tracks[$k]=$t;
    }
    foreach($backup['edits'] as $k=>$row){
      if(!isset(base24()[$k])&&!isset($tracks[$k]))sa_error(422,'Unknown recording in backup.');
      $edits[$k]=metadata24($row);
    }
    $d['tracks']=$tracks;$d['edits']=$edits;$label='Catalogue restore';break;
 default:sa_error(400,'Unknown operation');
 }
 $raw=json_encode($d,JSON_THROW_ON_ERROR|JSON_UNESCAPED_UNICODE);
 if(strlen($raw)>2000000)sa_error(413,'Studio metadata limit reached. Export a backup.');
 $db->prepare('INSERT INTO sa24_versions(rev,doc,label) VALUES(?,?,?)')->execute([$rev+1,$raw,$label]);
 $db->prepare('DELETE FROM sa24_versions WHERE rev<?')->execute([max(1,$rev-19)]);
 $db->commit();sa_json(200,['ok'=>true,'rev'=>$rev+1]);
}catch(Throwable $e){
 if(isset($db)&&$db->inTransaction())$db->rollBack();
 error_log('Studio24 '.get_class($e).' '.$e->getCode());
 sa_error(503,'Check connected database and open Owner Studio once to initialise.');
}
