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

// An encoded slash or backslash in the path (%2f, %5c, any case) is refused: php -S decodes it before it resolves "..", so it could climb out of a folder.
$requestPath = (string) parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH);
if (preg_match('/%(2f|5c)/i', $requestPath) === 1 || strpos($requestPath, '\\') !== false) {
    http_response_code(400);
    header('Content-Type: text/plain');
    echo "400 dev-serve: encoded slash or backslash in the path\n";
    return true;
}

// The save scripts do what the page's own requests ask: writeData.php takes a POST (the page saves with one); deleteHome.php deletes on a GET,
// so it also needs the header the page's delete request sets (DirectHomeRecorder.deleteHome), which a plain GET (an image, a texture, a link) never carries.
$script = basename($requestPath);
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
if (($script === 'writeData.php' && $method !== 'POST')
    || ($script === 'deleteHome.php' && ($method !== 'GET' || ($_SERVER['HTTP_X_DELETE_HOME'] ?? '') !== '1'))) {
    http_response_code(405);
    header('Content-Type: text/plain');
    echo "405 dev-serve: that request is not the one the page makes to $script\n";
    return true;
}

// Dev-only Content-Security-Policy report collector (the policy's report-uri): a POST appends one small report to a bounded
// file in a private directory, a GET returns what was collected and clears it. The e2e guard reads it: a violation inside a worker
// reaches neither the document's listener nor the console, and the browser sends this report for it at once.
if (($_SERVER['REQUEST_URI'] ?? '') === '/__csp-report') {
    // RENDER_DEV_REPORTS is a private directory made by bin/dev-serve (never a shared temp dir, where another user could pre-create the file)
    $dir = getenv('RENDER_DEV_REPORTS');
    if ($dir === false || $dir === '' || !is_dir($dir) || is_link($dir)) {
        http_response_code(500);
        header('Content-Type: text/plain');
        echo "500 dev-router: RENDER_DEV_REPORTS is not a directory (start it with bin/dev-serve)\n";
        return true;
    }
    $reports = $dir . '/csp-reports.jsonl';
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $body = (string) file_get_contents('php://input', false, null, 0, 4096);
        if ($body !== '' && (!is_file($reports) || filesize($reports) < 65536)) {
            file_put_contents($reports, str_replace(["\r", "\n"], ' ', $body) . "\n", FILE_APPEND | LOCK_EX);
        }
        http_response_code(204);
    } elseif ($_SERVER['REQUEST_METHOD'] === 'GET') {
        header('Content-Type: text/plain; charset=UTF-8');
        header('Cache-Control: no-store');
        if (is_file($reports)) {
            readfile($reports);
            unlink($reports);
        }
    } else {
        http_response_code(405);
    }
    return true;
}

// Every HTML answer carries the page's Content-Security-Policy (the e2e suite runs under it and fails on any violation).
// php -S sends a static file without the headers the router set, so the router serves the HTML pages itself.
// img-src blob: and connect-src blob: are temporary (P1-E1; P5 reviews them with the recorder); the save worker is its own file (worker-src 'self'),
// and a worker loaded from a URL takes its policy from its own response, so the router sends the policy with that script too (carry item 79).
$policy = "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; "
    . "worker-src 'self'; connect-src 'self' blob:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; "
    . "report-uri /__csp-report";
$path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH);
$root = realpath($_SERVER['DOCUMENT_ROOT']);
if (is_string($path) && $root !== false) {
    $path = rawurldecode($path);
    if (preg_match('/[\x00-\x1f\x7f]/', $path) === 1) {
        http_response_code(400);
        header('Content-Type: text/plain');
        echo "400 dev-serve: control character in the path\n";
        return true;
    }
    $real = realpath($root . $path);
    if ($real !== false && is_dir($real) && is_file($real . '/index.html')) {
        $real = realpath($real . '/index.html');
    }
    if ($real === false || strpos($real, $root . DIRECTORY_SEPARATOR) !== 0 || !is_file($real)) {
        // not a file under the root: php -S would fall back to the nearest index.html, the editor page without its policy
        http_response_code(404);
        header('Content-Type: text/plain');
        echo "404 dev-serve: not found\n";
        return true;
    }
    if (strtolower(substr($real, -5)) === '.html') {
        header('Content-Type: text/html; charset=UTF-8');
        header('Content-Security-Policy: ' . $policy);
        readfile($real);
        return true;
    }
    if (basename($real) === 'recorderworker.min.js') {
        header('Content-Type: text/javascript; charset=UTF-8');
        header('Content-Security-Policy: ' . $policy);
        readfile($real);
        return true;
    }
}
return false;
