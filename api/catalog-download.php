<?php
declare(strict_types=1);
require_once __DIR__.'/recordings.php';
if ($_SERVER['REQUEST_METHOD'] !== 'GET') { http_response_code(405); exit; }
try {
    $id = $_GET['id'] ?? '';
    $track = is_string($id) ? (fm_static_tracks()[$id] ?? null) : null;
    $volume = $track['volume'] ?? '';
    $file = $track['file'] ?? '';
    if (!preg_match('/^0[1-9]$/D', $volume) || basename($file) !== $file || !preg_match('/\.mp3$/iD', $file)) {
        http_response_code(404); exit;
    }
    $token = sa_config()['github_read_token'] ?? '';
    if (!$token) { http_response_code(404); exit; }
    $url = 'https://api.github.com/repos/soundaura/soundaura-volumes-'.$volume.'/contents/'.rawurlencode($file).'?ref=main';
    $ch = curl_init($url);
    $tmp = tmpfile();
    curl_setopt_array($ch, [
        CURLOPT_FILE => $tmp, CURLOPT_HTTPHEADER => ['Authorization: Bearer '.$token, 'Accept: application/vnd.github.raw+json'],
        CURLOPT_USERAGENT => 'SoundAura', CURLOPT_PROTOCOLS => CURLPROTO_HTTPS, CURLOPT_CONNECTTIMEOUT => 8,
        CURLOPT_TIMEOUT => 120, CURLOPT_FAILONERROR => true,
    ]);
    $ok = curl_exec($ch) && curl_getinfo($ch, CURLINFO_RESPONSE_CODE) === 200;
    if (!$ok || ftell($tmp) !== (int)$track['size']) { http_response_code(502); exit; }
    header('Content-Type: audio/mpeg'); header('X-Content-Type-Options: nosniff');
    header('Content-Length: '.ftell($tmp)); rewind($tmp); fpassthru($tmp);
} catch (Throwable $error) { if (!headers_sent()) http_response_code(503); }
