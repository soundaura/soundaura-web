<?php
declare(strict_types=1);
require_once __DIR__.'/bootstrap.php';
try {
    $read=$_SERVER['REQUEST_METHOD']==='GET';
    if($read) sa_owner();
    else {
        if($_SERVER['REQUEST_METHOD']!=='POST') sa_error(405,'Unsupported method');
        sa_current_user(true);
        sa_require_csrf();
        $body=sa_body(10000);
        if(($body['consent']??false)!==true) sa_error(403,'Permission required');
        $rows=$body['rows']??null;
        if(!is_array($rows)||!array_is_list($rows)||!count($rows)||count($rows)>60) sa_error(422,'Invalid batch');
        $catalog=json_decode(file_get_contents(dirname(__DIR__).'/data/catalog.json'),true,64,JSON_THROW_ON_ERROR);
        $known=array_column($catalog['tracks'],'duration','id');
        $total=0;
        foreach($rows as $row){
            if(!is_array($row)||!array_is_list($row)||count($row)!==5)sa_error(422,'Invalid record');
            [$id,$hour,$section,$seconds,$plays]=$row;
            if(!is_string($id)||!preg_match('/^[a-f0-9]{14}$/D',$id)||!array_key_exists($id,$known)
              ||!is_int($hour)||$hour<0||$hour>23||!is_int($section)||$section<0||$section>5760
              ||($known[$id]>0&&$section*15>$known[$id]+2)
              ||(!is_int($seconds)&&!is_float($seconds))||!is_finite((float)$seconds)||$seconds<=0||$seconds>95
              ||!is_int($plays)||$plays<0||$plays>100)sa_error(422,'Invalid values');
            $total+=$seconds;
        }
        $now=time();
        $budget=min(130,($_SESSION['sa9_credit']??130)+max(0,$now-($_SESSION['sa9_time']??$now)));
        if($total>$budget+1||$now-($_SESSION['sa9_time']??0)<2)sa_error(429,'Slow down');
        $_SESSION['sa9_credit']=max(0,$budget-$total);
        $_SESSION['sa9_time']=$now;
    }
    session_write_close();
    $pdo=sa_db();
    $table="CREATE TABLE IF NOT EXISTS sa_listening_daily (
        listened DATE NOT NULL, track CHAR(14) CHARACTER SET ascii NOT NULL,
        local_hour TINYINT UNSIGNED NOT NULL, segment SMALLINT UNSIGNED NOT NULL,
        listens BIGINT UNSIGNED NOT NULL DEFAULT 0, millis BIGINT UNSIGNED NOT NULL DEFAULT 0,
        PRIMARY KEY(listened,track,local_hour,segment), KEY track_day(track,listened)
    ) ENGINE=InnoDB";
    try{$pdo->query("SELECT 1 FROM sa_listening_daily LIMIT 1");}
    catch(PDOException $e){if($e->getCode()!=='42S02')throw $e;$pdo->exec($table);}
    if($read){
        $span=(int)($_GET['days']??30);
        if(!in_array($span,[1,7,30,90],true))sa_error(422,'Invalid range');
        $offset=$span-1;
        $where=" FROM sa_listening_daily WHERE listened>=DATE_SUB(UTC_DATE(),INTERVAL $offset DAY)";
        $sum="SUM(listens) AS plays,ROUND(SUM(millis)/1000,2) AS seconds";
        if(isset($_GET['track'])){
            $id=(string)$_GET['track'];
            if(!preg_match('/^[a-f0-9]{14}$/D',$id))sa_error(422,'Invalid track');
            $q=$pdo->prepare("SELECT segment,$sum $where AND track=? GROUP BY segment ORDER BY segment");
            $q->execute([$id]);sa_json(200,['segments'=>$q->fetchAll()]);
        }
        $tracks=$pdo->query("SELECT track,$sum $where GROUP BY track ORDER BY SUM(millis) DESC")->fetchAll();
        $hours=$pdo->query("SELECT local_hour,$sum $where GROUP BY local_hour ORDER BY local_hour")->fetchAll();
        $days=$pdo->query("SELECT listened,$sum $where GROUP BY listened ORDER BY listened")->fetchAll();
        sa_json(200,compact('tracks','hours','days'));
    }
    $pdo->beginTransaction();
    $q=$pdo->prepare("INSERT INTO sa_listening_daily (listened,track,local_hour,segment,listens,millis)
        VALUES (UTC_DATE(),?,?,?,?,?) ON DUPLICATE KEY UPDATE listens=listens+?, millis=millis+?");
    foreach($rows as [$id,$hour,$section,$seconds,$plays]){
        $ms=(int)round($seconds*1000);
        $q->execute([$id,$hour,$section,$plays,$ms,$plays,$ms]);
    }
    $pdo->commit();
    if(random_int(1,100)===1)$pdo->exec("DELETE FROM sa_listening_daily WHERE listened<DATE_SUB(UTC_DATE(),INTERVAL 89 DAY) LIMIT 5000");
    sa_json(200,['ok'=>true]);
}catch(Throwable $e){
    if(isset($pdo)&&$pdo->inTransaction())$pdo->rollBack();
    sa_error(503,'Insights unavailable. Check the analytics table and permissions.');
}
