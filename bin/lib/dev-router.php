<?php
// Router of bin/dev-serve (php -S): refuses what a web page open in the developer's browser could send to the unauthenticated
// save scripts of dev/ (cross-site requests, DNS rebinding). The port comes from RENDER_DEV_PORT.
$port = getenv('RENDER_DEV_PORT');
if ($port === false || !preg_match('/^[0-9]+$/', $port)) {
    http_response_code(500);
    header('Content-Type: text/plain');
    echo "500 dev-router: RENDER_DEV_PORT is not set (start it with bin/dev-serve)\n";
    return true;
}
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

// Every HTML answer carries the page's Content-Security-Policy (the e2e suite runs under it and fails on any violation).
// php -S sends a static file without the headers the router set, so the router serves the HTML pages itself.
// worker-src blob:, img-src blob: and connect-src blob: are temporary (P1-E1; P5 reviews them with the recorder).
$path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH);
$root = realpath($_SERVER['DOCUMENT_ROOT']);
if (is_string($path) && $root !== false) {
    $path = rawurldecode($path);
    if ($path === '/' || strtolower(substr($path, -5)) === '.html') {
        $file = realpath($root . ($path === '/' ? '/index.html' : $path));
        if ($file !== false && strpos($file, $root . DIRECTORY_SEPARATOR) === 0 && is_file($file)) {
            header('Content-Type: text/html; charset=UTF-8');
            header("Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; "
                . "worker-src 'self' blob:; connect-src 'self' blob:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'");
            readfile($file);
            return true;
        }
    }
}
return false;
