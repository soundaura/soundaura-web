<?php
declare(strict_types=1);
if(!in_array(strtolower($_SERVER['HTTP_HOST']??''),['soundaura.online','test.soundaura.online'],true)||empty($_SERVER['HTTPS'])||$_SERVER['HTTPS']==='off'){http_response_code(404);exit;}
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');
header('X-Robots-Tag: noindex, nofollow');
function test25():bool{return strtolower($_SERVER['HTTP_HOST'])==='test.soundaura.online';}
function sa_name25():string{return test25()?'u160967432_sa11test':'u160967432_pro_sound';}
function sa_config_path(): string {
 $root=dirname(__DIR__,2);
 if(test25())return dirname($root,2).'/soundaura-stage11-private/config.local.php';
 $path=dirname($root).'/soundaura-private/config.local.php';
 return is_file($path)?$path:$root.'/config/config.local.php';
}
function sa_config():array{
 static $config;
 if(isset($config))return $config;
 $path=sa_config_path();
 if(!is_file($path))throw new RuntimeException('Config missing');
 ob_start();try{$candidate=require $path;}finally{ob_end_clean();}
 foreach(['db_host','db_port','db_name','db_user','db_pass','site_url'] as $k)if(!is_string($candidate[$k]??null)&&!($k==='db_port'&&is_int($candidate[$k]??null)))throw new RuntimeException('Config format');
 if($candidate['db_name']!==sa_name25())throw new RuntimeException('Database mismatch');
 return $config=$candidate;
}
function sa_db(): PDO {
    static $pdo = null;
    if ($pdo) return $pdo;
    $cfg = sa_config();
    $dsn = sprintf('mysql:host=%s;port=%s;dbname=%s;charset=utf8mb4', $cfg['db_host'],$cfg['db_port'],$cfg['db_name']);
    $pdo = new PDO($dsn, $cfg['db_user'], $cfg['db_pass'], [
        PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE=>PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES=>false,
    ]);
    return $pdo;
}
function sa_session(): void {
    if (session_status() === PHP_SESSION_ACTIVE) return;
    ini_set('session.use_strict_mode', '1');
    ini_set('session.use_only_cookies', '1');
    ini_set('session.cookie_httponly', '1');
    $secure = !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off';
    session_name('soundaura25');
    session_set_cookie_params(['lifetime'=>0,'path'=>'/','secure'=>$secure,'httponly'=>true,'samesite'=>'Lax']);
    session_start();
    if (!isset($_SESSION['csrf'])) $_SESSION['csrf'] = bin2hex(random_bytes(32));
}
function sa_csrf(): string { sa_session(); return $_SESSION['csrf']; }
function sa_require_csrf(): void {
    sa_session();
    $supplied = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
    if (!is_string($supplied) || !hash_equals($_SESSION['csrf'] ?? '', $supplied)) sa_error(403,'CSRF verification failed');
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if ($origin) {
        // Check scheme, host AND port (matching host alone is insufficient on localhost).
        $https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off');
        $scheme = $https ? 'https' : 'http';
        $authority = strtolower((string)($_SERVER['HTTP_HOST'] ?? ''));
        $expected = $scheme.'://'.$authority;
        $inputScheme = strtolower((string)parse_url($origin,PHP_URL_SCHEME));
        $inputHost = strtolower((string)parse_url($origin,PHP_URL_HOST));
        $inputPort = parse_url($origin,PHP_URL_PORT);
        $inputAuthority = $inputHost.($inputPort!==null?':'.$inputPort:'');
        if (!$inputHost || !hash_equals($expected,$inputScheme.'://'.$inputAuthority)) sa_error(403,'Cross-origin request refused');
    }
}
function sa_json(int $status, array $data): never {
    http_response_code($status);
    header('Content-Type: application/json; charset=UTF-8');
    header('Cache-Control: no-store');
    echo json_encode($data, JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES|JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}
function sa_error(int $status, string $message): never { sa_json($status,['ok'=>false,'error'=>$message]); }
function sa_body(int $max=200000): array {
    $length=(int)($_SERVER['CONTENT_LENGTH']??0);
    if ($length>$max) sa_error(413,'Request too large');
    $raw=file_get_contents('php://input',false,null,0,$max+1);
    if (strlen($raw)>$max) sa_error(413,'Request too large');
    try { $obj=json_decode($raw,true,64,JSON_THROW_ON_ERROR); }
    catch (JsonException $e) { sa_error(400,'Invalid JSON'); }
    if (!is_array($obj) || array_is_list($obj)) sa_error(400,'Expected JSON object');
    return $obj;
}
function sa_current_user(bool $required=false): ?array {
    sa_session();
    $uid=(int)($_SESSION['uid']??0);
    if (!$uid) { if ($required) sa_error(401,'Sign in required'); return null; }
    $q=sa_db()->prepare('SELECT id,display_name,email,role,is_active,auth_version FROM users WHERE id=? LIMIT 1');
    $q->execute([$uid]);$user=$q->fetch();
    if (!$user || !$user['is_active'] || (int)$user['auth_version'] !== (int)($_SESSION['auth_version'] ?? 1)) { unset($_SESSION['uid']); if($required)sa_error(401,'Account unavailable'); return null; }
    return $user;
}
function sa_owner(): array {
    $user=sa_current_user(true);
    if ($user['role']!=='owner') sa_error(403,'Owner access required');
    return $user;
}
function sa_valid_email(string $email): string {
    $email=strtolower(trim($email));
    if (strlen($email)>190 || !filter_var($email,FILTER_VALIDATE_EMAIL)) sa_error(422,'Enter a valid email address');
    return $email;
}
function sa_valid_password(string $pass): void {
    if(strlen($pass)<12 || strlen($pass)>72 || str_contains($pass, "\0")) sa_error(422,'Use a password of 12–72 bytes');
}
function sa_auth_bucket(string $email): string {
    // Privacy: store only a pseudonymous digest, not a raw IP address.
    return hash('sha256', ($email).'|'.($_SERVER['REMOTE_ADDR']??''));
}
function sa_login_limited(string $bucket): bool {
    $q=sa_db()->prepare('SELECT COUNT(*) FROM auth_attempts WHERE bucket=? AND attempted_at>DATE_SUB(UTC_TIMESTAMP(), INTERVAL 15 MINUTE)');
    $q->execute([$bucket]);return (int)$q->fetchColumn()>=8;
}
function sa_record_failure(string $bucket): void {
    sa_db()->prepare('INSERT INTO auth_attempts(bucket) VALUES(?)')->execute([$bucket]);
}
function sa_public_user(array $u): array {
    return ['id'=>(int)$u['id'],'display_name'=>$u['display_name'],'email'=>$u['email'],'role'=>$u['role']];
}
function sa_state_validate(array $state): array {
    // Allowlisted, size-bounded snapshot of user-owned preferences. Never accept client-supplied user_id/role.
    $fields=['catalogue10','clipNames','clips','favorites','lists','history','counts','volume','resume','last','eq','eqPreset','eqCustom','layout','accent','fontScale','density','tableHeight','leftOpen','rightOpen','leftWidth','rightWidth','sections','cards','theme','speed','positions','queue','queueIndex','playOnce','repeat','shuffle','analyticsOptIn'];
    $out=[];
    foreach ($fields as $field) if (array_key_exists($field,$state)) $out[$field]=$state[$field];
    foreach (['clips','favorites','history','queue'] as $key) if (isset($out[$key])) {
        if (!is_array($out[$key])||!array_is_list($out[$key])) sa_error(422,'Invalid '.$key);
        $out[$key]=array_values(array_slice(array_filter($out[$key],fn($v)=>is_string($v)&&strlen($v)<=80),0,$key==='queue'?1500:($key==='history'?80:1800)));
    }
    if(isset($out['clipNames'])){
        $names=[];
        foreach((array)$out['clipNames'] as $key=>$value){
            if(is_string($key)&&strlen($key)<=80&&str_starts_with($key,'ab_')&&is_string($value)&&strlen($value)<=360&&in_array($key,$out['clips']??[],true))$names[$key]=$value;
        }
        $out['clipNames']=(object)$names;
    }
    if(isset($out['lists'])) {
        if (!is_array($out['lists'])||count($out['lists'])>120)sa_error(422,'Invalid playlists');
        $lists=[];
        foreach($out['lists'] as $name=>$ids){
          $name=(string)$name;
          if(strlen($name)>100||!is_array($ids)||!array_is_list($ids))continue;
          $lists[$name]=array_values(array_slice(array_filter($ids,fn($v)=>is_string($v)&&strlen($v)<=80),0,1800));
        }
        $out['lists']=(object)$lists;
    }
    foreach (['counts','positions'] as $key) if(isset($out[$key])){
       if(!is_array($out[$key])||(array_is_list($out[$key]) && $out[$key]!==[])||count($out[$key])>2500)sa_error(422,'Invalid '.$key);
       $clean=[];foreach($out[$key] as $id=>$value)if(strlen((string)$id)<=80&&is_numeric($value))$clean[$id]=max(0,min(10000000,(float)$value));
       $out[$key]=(object)$clean;
    }
    // Listening-count telemetry must be explicitly opted in; essential favorites,
    // playlists and personal resume information remain usable without analytics.
    $consent=($out['analyticsOptIn']??false) === true;
    $out['analyticsOptIn']=$consent;
    if(!$consent) unset($out['counts']);
    $encoded=json_encode($out,JSON_INVALID_UTF8_SUBSTITUTE);
    if ($encoded===false || strlen($encoded)>180000)sa_error(422,'Library snapshot exceeds 180 KB');
    return $out;
}

function ready25():bool {
 try{return (bool)sa_db()->query("SELECT 1 FROM sa25_release WHERE id=1")->fetchColumn();}
 catch(PDOException $e){if($e->getCode()==='42S02')return false;throw $e;}
}
if(basename($_SERVER['SCRIPT_FILENAME']??'')!=='setup.php'){
 try{$active25=ready25();}catch(Throwable $e){$active25=false;}
 if(!$active25){
  if(str_contains($_SERVER['SCRIPT_NAME']??'','/api/'))sa_error(503,'Existing database unavailable.');
  sa_error(503,'Existing SoundAura database is unavailable.');
 }
}
