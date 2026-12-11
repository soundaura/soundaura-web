<?php
/* Copy to config.local.php. NEVER commit config.local.php to Git. */
return [
    'db_host' => '127.0.0.1',
    'db_port' => '3306',
    'db_name' => 'soundaura',
    'db_user' => 'soundaura_user',
    'db_pass' => 'SET_A_UNIQUE_PASSWORD',
    'github_read_token' => '', // Optional read-only access to private music volumes.
    'site_url' => 'http://localhost:8000', // update to https://soundaura.online on Hostinger
];
