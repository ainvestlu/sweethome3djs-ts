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

// The path, as the router judges it: REQUEST_URI up to the first "?" (parse_url answers NULL for a path that starts with "//"), taken apart the way php -S does
// before it runs a script: decoded once. An encoded slash or backslash (%2f, %5c, any case), a backslash, a path starting with "//", a second level of encoding
// (a "%" left after the decoding) and a control character are refused: php -S decodes before it resolves "..", so none of them is a spelling to guess.
// One exception, for the page's own requests: a server home is read as data/<encodeURIComponent(name)>.sh3x (DirectHomeRecorder), and a name may hold a "%" or a
// backslash ("50% casa" is data/50%25%20casa.sh3x), so a path that is one .sh3x file of data/ keeps them (a file php -S serves as it is and never runs: no "/" in its
// name, no "." or ".." between backslashes, no control character). A script's name never ends with .sh3x, so the rules of the save scripts below miss no spelling.
$rawPath = (string) strstr(($_SERVER['REQUEST_URI'] ?? '/') . '?', '?', true);
$decodedPath = rawurldecode($rawPath);
$homeFile = preg_match('#^/data/([^/]+)\.sh3x$#i', $decodedPath, $homeMatch) === 1
    && count(array_intersect(explode('\\', $homeMatch[1] . '.sh3x'), ['', '.', '..'])) === 0;
if (preg_match('/%2f/i', $rawPath) === 1 || strpos($rawPath, '//') === 0
        || (!$homeFile && (preg_match('/%5c/i', $rawPath) === 1 || strpos($rawPath, '\\') !== false))) {
    http_response_code(400);
    header('Content-Type: text/plain');
    echo "400 dev-serve: encoded slash, backslash or empty first segment in the path\n";
    return true;
}
if (preg_match('/[\x00-\x1f\x7f]/', $decodedPath) === 1
        || (!$homeFile && (strpos($decodedPath, '%') !== false || strpos($decodedPath, '\\') !== false))) {
    http_response_code(400);
    header('Content-Type: text/plain');
    echo "400 dev-serve: encoded path refused (control character, backslash or a second level of encoding)\n";
    return true;
}

// The save scripts do what the page's own requests ask: writeData.php takes a POST (the page saves with one); deleteHome.php deletes on a GET,
// so it also needs the header the page's delete request sets (DirectHomeRecorder.deleteHome), which a plain GET (an image, a texture, a link) never carries.
// The rule applies to every spelling that reaches the script: any segment of the decoded path (writeData.php/x runs writeData.php as PATH_INFO; "/./", "/../",
// "//" and the case of the name change nothing) that is the script's name, whatever its case.
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
foreach (explode('/', $decodedPath) as $segment) {
    $writes = strcasecmp($segment, 'writeData.php') === 0;
    $deletes = strcasecmp($segment, 'deleteHome.php') === 0;
    if (($writes && $method !== 'POST') || ($deletes && ($method !== 'GET' || ($_SERVER['HTTP_X_DELETE_HOME'] ?? '') !== '1'))) {
        http_response_code(405);
        header('Content-Type: text/plain');
        echo "405 dev-serve: that request is not the one the page makes to the save scripts\n";
        return true;
    }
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
$path = $decodedPath;
// No "." or ".." segment is accepted anywhere in the path (decoded once, as php -S decodes; a browser removes dot segments before it sends a URL, so the page never
// sends one). Through the linked catalogue the router judges realpath() of the path, which resolves the link first and applies ".." to its target, while php -S applies
// ".." to the URL text: the two can name different files (a ".." that climbs out of the link and goes back in, with or without a "/./" or "/lib/.." before the link), and
// php -S then falls back to index.html without the policy. One rule before any resolving leaves only one resolver to disagree with.
if (count(array_intersect(explode('/', $path), ['.', '..'])) > 0) {
    http_response_code(404);
    header('Content-Type: text/plain');
    echo "404 dev-serve: not found\n";
    return true;
}
// The mock of the backend contract (bin/lib/dev-backend.php): its paths are answered there, the others go on below
require_once __DIR__ . '/dev-backend.php';
if (devBackendHandle($path, $policy)) {
    return true;
}
$root = realpath($_SERVER['DOCUMENT_ROOT']);
if ($root !== false) {
    $real = realpath($root . $path);
    if ($real !== false && is_dir($real) && is_file($real . '/index.html')) {
        $real = realpath($real . '/index.html');
    }
    // $root/assets/polyhaven is a symbolic link to the repository's catalogue (bin/dev-serve): a file reached through it resolves outside $root, so it is
    // judged against that folder, which is the only place outside $root served
    $linked = getenv('RENDER_DEV_POLYHAVEN');
    $linkedRoot = $linked === false || $linked === '' ? false : realpath($linked);
    $under = $real !== false && (strpos($real, $root . DIRECTORY_SEPARATOR) === 0
        || ($linkedRoot !== false && strpos($path, '/assets/polyhaven/') === 0 && realpath($root . '/assets/polyhaven') === $linkedRoot && strpos($real, $linkedRoot . DIRECTORY_SEPARATOR) === 0));
    if (!$under || !is_file($real)) {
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
