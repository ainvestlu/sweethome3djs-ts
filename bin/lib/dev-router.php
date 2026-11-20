<?php
// Router of bin/dev-serve (php -S): refuses what a web page open in the developer's browser could send to the unauthenticated
// save scripts of dev/ (cross-site requests, DNS rebinding). The port comes from RENDER_DEV_PORT.
$port = getenv('RENDER_DEV_PORT');
$hosts = ["127.0.0.1:$port", "localhost:$port"];
$origins = ["http://127.0.0.1:$port", "http://localhost:$port"];

$deny = !isset($_SERVER['HTTP_HOST']) || !in_array($_SERVER['HTTP_HOST'], $hosts, true);
$site = $_SERVER['HTTP_SEC_FETCH_SITE'] ?? 'none';
if ($site === 'cross-site' || $site === 'same-site') {
    $deny = true;
}
if (isset($_SERVER['HTTP_ORIGIN']) && !in_array($_SERVER['HTTP_ORIGIN'], $origins, true)) {
    $deny = true;
}
if ($deny) {
    http_response_code(403);
    header('Content-Type: text/plain');
    echo "403 dev-serve: cross-site or foreign-host request refused\n";
    return true;
}
return false;
