<?php
declare(strict_types=1);
require __DIR__.'/bootstrap.php';
require_once __DIR__.'/device10.php';
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');
header('Referrer-Policy: strict-origin-when-cross-origin');
try {
    $action=(string)($_GET['action']??'me');
    $method=$_SERVER['REQUEST_METHOD']??'GET';
    sa_session();
    if($method!=='GET')sa_require_csrf();
    if(isset($_SERVER['HTTP_X_SOUNDAURA_ACCOUNT'])){
        $expected=sa_current_user(true);
        if((string)$expected['id']!==(string)$_SERVER['HTTP_X_SOUNDAURA_ACCOUNT'])sa_error(403,'Account changed. Reload to continue.');
    }
    if($action==='me'&&$method==='GET'){
        $configured=is_file(sa_config_path());
        $user=$configured?sa_current_user(false):null;
        sa_json(200,['ok'=>true,'configured'=>$configured,'csrf'=>sa_csrf(),'user'=>$user?sa_public_user($user):null]);
    }
    if($action==='register'&&$method==='POST'){
        // Public sign-up always creates a listener. The INSERT fixes the role on the server.
        $b=sa_body(4096);$email=sa_valid_email((string)($b['email']??''));$password=(string)($b['password']??'');sa_valid_password($password);
        $name=trim((string)($b['display_name']??''));if(strlen($name)<2||strlen($name)>80)sa_error(422,'Display name must be 2–80 characters');
        $bucket=sa_auth_bucket($email);if(sa_login_limited($bucket))sa_error(429,'Try again later');
        try{$q=sa_db()->prepare('INSERT INTO users(display_name,email,password_hash,role) VALUES(?,?,?,?)');$q->execute([$name,$email,password_hash($password,PASSWORD_DEFAULT),'member']);}
        catch(PDOException $e){sa_record_failure($bucket);if($e->getCode()==='23000')sa_error(409,'Email already registered');throw $e;}
        session_regenerate_id(true);$_SESSION['csrf']=bin2hex(random_bytes(32));$_SESSION['uid']=(int)sa_db()->lastInsertId();$_SESSION['auth_version']=1;
        $user=sa_current_user(true);sa_json(201,['ok'=>true,'user'=>sa_public_user($user)]);
    }
    if($action==='login'&&$method==='POST'){
        $b=sa_body(4096);$email=sa_valid_email((string)($b['email']??''));$password=(string)($b['password']??'');
        $bucket=sa_auth_bucket($email);if(sa_login_limited($bucket))sa_error(429,'Too many attempts; try again in 15 minutes');
        $q=sa_db()->prepare('SELECT * FROM users WHERE email=? LIMIT 1');$q->execute([$email]);$u=$q->fetch();
        if(!$u||!$u['is_active']||!password_verify($password,$u['password_hash'])){sa_record_failure($bucket);sa_error(401,'Invalid email or password');}
        if(password_needs_rehash($u['password_hash'],PASSWORD_DEFAULT))sa_db()->prepare('UPDATE users SET password_hash=? WHERE id=? AND password_hash=?')->execute([password_hash($password,PASSWORD_DEFAULT),$u['id'],$u['password_hash']]);
        session_regenerate_id(true);$_SESSION['csrf']=bin2hex(random_bytes(32));$_SESSION['uid']=(int)$u['id'];$_SESSION['auth_version']=(int)$u['auth_version'];
        sa10_issue(($b['remember']??false)===true);
        sa_json(200,['ok'=>true,'user'=>sa_public_user($u)]);
    }
    if($action==='logout'&&$method==='POST'){
        sa10_forget();$_SESSION=[];session_regenerate_id(true);$_SESSION['csrf']=bin2hex(random_bytes(32));sa_json(200,['ok'=>true,'csrf'=>$_SESSION['csrf']]);
    }
    if($action==='state'&&$method==='GET'){
        $u=sa_current_user(true);
        $q=sa_db()->prepare('SELECT state_json,revision,updated_at FROM sa25_library WHERE user_id=?');$q->execute([$u['id']]);$r=$q->fetch();
        sa_json(200,['ok'=>true,'state'=>$r?json_decode($r['state_json']):null,'revision'=>$r?(int)$r['revision']:0,'updated_at'=>$r['updated_at']??null]);
    }
    if($action==='state'&&$method==='POST'){
        $u=sa_current_user(true);$b=sa_body(195000);if(!isset($b['state'])||!is_array($b['state'])||array_is_list($b['state']))sa_error(422,'Invalid library state');$state=sa_state_validate($b['state']);$revision=$b['revision']??null;
        if(($state['catalogue10']??null)!==1)sa_error(409,'Reload this player before saving.');
        if(!is_int($revision)||$revision<0)sa_error(422,'Missing valid revision');
        $pdo=sa_db();$pdo->beginTransaction();
        try {
          $pdo->prepare('SELECT id FROM users WHERE id=? FOR UPDATE')->execute([$u['id']]);
          $q=$pdo->prepare('SELECT revision FROM sa25_library WHERE user_id=? FOR UPDATE');$q->execute([$u['id']]);$old=$q->fetchColumn();
          $current=$old===false?0:(int)$old;
          if($current!==$revision){$pdo->rollBack();sa_json(409,['ok'=>false,'code'=>'REVISION_CONFLICT','error'=>'A newer library snapshot exists. Review before replacing it.','current_revision'=>$current]);}
          if($old!==false)$pdo->prepare('INSERT INTO sa10_library_backup(user_id,revision,state_json) SELECT user_id,revision,state_json FROM sa25_library WHERE user_id=? ON DUPLICATE KEY UPDATE saved_at=sa10_library_backup.saved_at')->execute([$u['id']]);
          $json=json_encode($state,JSON_UNESCAPED_UNICODE|JSON_INVALID_UTF8_SUBSTITUTE);
          if($old===false){$pdo->prepare('INSERT INTO sa25_library(user_id,state_json,revision) VALUES(?,?,1)')->execute([$u['id'],$json]);$next=1;}
          else {$next=$current+1;$pdo->prepare('UPDATE sa25_library SET state_json=?,revision=? WHERE user_id=?')->execute([$json,$next,$u['id']]);}
          $pdo->commit();sa_json(200,['ok'=>true,'revision'=>$next]);
        }catch(Throwable $e){if($pdo->inTransaction())$pdo->rollBack();throw $e;}
    }
    if($action==='change_password'&&$method==='POST'){
      $u=sa_current_user(true);$b=sa_body(2048);$old=(string)($b['current_password']??'');$new=(string)($b['new_password']??'');sa_valid_password($new);
      $q=sa_db()->prepare('SELECT password_hash FROM users WHERE id=?');$q->execute([$u['id']]);$hash=$q->fetchColumn();
      if(!$hash||!password_verify($old,(string)$hash))sa_error(403,'Current password is incorrect');
      $update=sa_db()->prepare('UPDATE users SET password_hash=?,auth_version=auth_version+1 WHERE id=? AND password_hash=?');
      $update->execute([password_hash($new,PASSWORD_DEFAULT),$u['id'],$hash]);
      if(!$update->rowCount())sa_error(409,'Password changed. Sign in again.');
      $_SESSION['auth_version']=(int)$u['auth_version']+1;sa10_forget();
      session_regenerate_id(true);sa_json(200,['ok'=>true,'message'=>'Password updated']);
    }
    // Owner-approved account creation. No self-registration is required.
    if($action==='admin_members'&&$method==='GET'){
      sa_owner();$rows=sa_db()->query('SELECT id,display_name,email,role,is_active,created_at FROM users ORDER BY created_at DESC,id DESC LIMIT 500')->fetchAll();
      $result=[];foreach($rows as $r)$result[]=['id'=>(int)$r['id'],'display_name'=>$r['display_name'],'email'=>$r['email'],'role'=>$r['role'],'is_active'=>(bool)$r['is_active'],'created_at'=>$r['created_at']];
      sa_json(200,['ok'=>true,'members'=>$result]);
    }
    if($action==='admin_member_create'&&$method==='POST'){
      sa_owner();$b=sa_body(4096);$email=sa_valid_email((string)($b['email']??''));$pass=(string)($b['password']??'');sa_valid_password($pass);
      $name=trim((string)($b['display_name']??''));if(strlen($name)<2||strlen($name)>80)sa_error(422,'Display name must be 2–80 characters');
      try{$q=sa_db()->prepare('INSERT INTO users(display_name,email,password_hash,role) VALUES(?,?,?,?)');$q->execute([$name,$email,password_hash($pass,PASSWORD_DEFAULT),'member']);}
      catch(PDOException $e){if($e->getCode()==='23000')sa_error(409,'This email already has an account');throw $e;}
      sa_json(201,['ok'=>true,'message'=>'Member account created']);
    }
    if($action==='admin_member_status'&&$method==='POST'){
      $owner=sa_owner();$b=sa_body(1024);$id=$b['id']??null;$active=$b['is_active']??null;
      if(!is_int($id)||$id<1||!is_bool($active))sa_error(422,'Invalid account update');
      if($id===(int)$owner['id'])sa_error(422,'You cannot disable your own owner account');
      $q=sa_db()->prepare("UPDATE users SET is_active=?,auth_version=auth_version+1 WHERE id=? AND role='member'");
      $q->execute([$active?1:0,$id]);if($q->rowCount()!==1)sa_error(404,'Member not found or status unchanged');
      sa_json(200,['ok'=>true]);
    }
    if($action==='admin_stats'&&$method==='GET'){
      sa_owner();$pdo=sa_db();
      $users=(int)$pdo->query('SELECT COUNT(*) FROM users')->fetchColumn();
      $overrides=(int)$pdo->query('SELECT COUNT(*) FROM song_metadata_overrides')->fetchColumn();
      $stateUsers=(int)$pdo->query('SELECT COUNT(*) FROM sa25_library')->fetchColumn();
      sa_json(200,['ok'=>true,'stats'=>['users'=>$users,'synced_accounts'=>$stateUsers,'reviewed_tracks'=>$overrides]]);
    }
    if($action==='admin_overrides'&&$method==='GET'){
       sa_owner();$rows=sa_db()->query('SELECT song_id,metadata_json,reviewed,updated_at FROM song_metadata_overrides')->fetchAll();
       $out=[];foreach($rows as $r){$info=json_decode($r['metadata_json'],true)??[];$info['reviewed']=(bool)$r['reviewed'];$out[$r['song_id']]=$info;}
       sa_json(200,['ok'=>true,'overrides'=>$out]);
    }
    if($action==='admin_override'&&$method==='POST'){
       $u=sa_owner();$b=sa_body(4096);$id=(string)($b['song_id']??'');
       if(strlen($id)>80||!preg_match('/^[A-Za-z0-9_-]{4,80}$/',$id))sa_error(422,'Invalid song ID');
       // Never allow arbitrary IDs to create fake recordings.
       $raw=file_get_contents(dirname(__DIR__).'/data/catalog.json');$catalog=json_decode($raw,true);
       $found=false;foreach(($catalog['tracks']??[]) as $song){if(is_array($song)&&($song['id']??null)===$id){$found=true;break;}}
       if(!$found && str_starts_with($id,'sa_')){
         $lookup=sa_db()->prepare('SELECT track_id FROM sa_recordings WHERE track_id=?');$lookup->execute([$id]);$found=(bool)$lookup->fetchColumn();
       }
       if(!$found)sa_error(404,'Song not in the catalog');
       $info=$b['metadata']??[];if(!is_array($info))sa_error(422,'Invalid metadata');
       $fields=['title','artist','album','genre','mood','version'];$approved=[];
       foreach($fields as $field){if(isset($info[$field])){if(!is_string($info[$field])||strlen(trim($info[$field]))>180)sa_error(422,'Invalid '.$field);$approved[$field]=trim($info[$field]);}}
       $reviewed=($info['reviewed']??false)===true;
       $q=sa_db()->prepare('INSERT INTO song_metadata_overrides(song_id,metadata_json,reviewed,updated_by) VALUES(?,?,?,?) ON DUPLICATE KEY UPDATE metadata_json=VALUES(metadata_json),reviewed=VALUES(reviewed),updated_by=VALUES(updated_by)');
       $q->execute([$id,json_encode($approved,JSON_UNESCAPED_UNICODE),(int)$reviewed,$u['id']]);
       sa_json(200,['ok'=>true]);
    }
    sa_error(404,'Unknown API route');
} catch(Throwable $e) {
    error_log('SoundAura API request failed ('.get_class($e).')');
    if ($e instanceof RuntimeException && in_array($e->getMessage(),['NOT_CONFIGURED','BAD_CONFIGURATION'],true))sa_error(503,'Database setup is not complete');
    sa_error(500,'Server error. Check private server logs.');
}
