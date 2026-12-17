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
        'featuredProjectId' => 'proj-nocturne-cafe',
        'monthlyOffer' => [
            'id' => 'offer-dic-2026',
            'title' => '¡Aprovecha Descuento Especial en Impresiones y Páginas Web!',
            'subtitle' => 'Col. Obrera, CDMX · WhatsApp 5583938608',
            'type' => 'banner',
            'active' => true,
            'priority' => 100,
            'minInterestScore' => 0,
            'ctaText' => 'Cotizar ahora',
            'ctaTarget' => '#servicios-directos',
            'startsAt' => '2026-12-01T00:00:00Z',
            'endsAt' => '2026-12-31T23:59:59Z',
        ],
        'dreamEventActive' => false,
        'maintenanceMode' => false,
        'updatedAt' => gmdate('c'),
    ],
]);
