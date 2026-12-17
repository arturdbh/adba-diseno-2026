<?php
declare(strict_types=1);
require_once __DIR__ . '/_auth_lib.php';

adba_json_response([
    'ok' => true,
    'worldState' => [
        'id' => 1,
        'worldMode' => 'NORMAL',
        'activeTheme' => 'creator',
        'activeStory' => 'cafeteria',
        'spotlightHero' => 'dtf_uv',
        'season' => 'normal',
        'dreamEventActive' => false,
        'maintenanceMode' => false,
    ],
]);
