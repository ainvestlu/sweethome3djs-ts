<?php
declare(strict_types=1);

// A localhost mock of the backend contract the editor speaks (docs/superpowers/specs/2026-12-12-editor-conversion-design.md, section 5;
// docs/REFACTOR.md, "The page-code wave, plan 6", P6-T6-*). bin/lib/dev-router.php calls devBackendHandle() after its own host, origin
// and path rules; the function answers the requests below and returns false for every other path, which the router then serves as before.
// For developers and the e2e suite only: it has two fixed users and no real authentication. NEVER deploy it.
//
//   GET /?design=<id>[&ping=<seconds>]   the editor page with the settings of the design in its config block
//   GET|POST /designs                    the list page; POST (a form with _token) makes a design
//   GET|POST /designs/<id>/file          the design's zip (?version=<file id>); a save (X-Started-From: <file id>|none)
//   POST /designs/<id>/promote           a new design made of the posted zip
//   POST /designs/<id>/lock, .../lock/release
//   POST /resources, HEAD|GET /resources/<sha256>.<ext>
//   GET|POST /preferences
//   GET /login?user=<dev|other>&return=<path>
//   GET /designs/<id>/library?version=<n>  a copy only: version n its library design published
//   POST /designs/<id>/pull              a copy only: a save (X-Started-From) that took changes of version X-Library-Version, its new base
//   test hooks: POST /__mock/session/expire, POST /__mock/designs[?name=][&copy_of=<id>] (a copy following that design), GET /__mock/state
//
// A design some copy was made of is a library design: here each of its saves is a published version (version n is its file n), and a copy that follows it
// gets every new one as its own next file, until the copy's first save.
//
// Every name the mock stores is made by the mock (an integer id or a sha256 it computes), and the data lives in RENDER_DEV_BACKEND, a
// private folder beside the docroot that nothing serves. What a client uploads is only ever stored and sent back under a fixed safe
// Content-Type with nosniff; it is never executed, included or interpreted beyond the checks below.

const DEV_BACKEND_MAX_REQUEST = 33554432;
const DEV_BACKEND_MAX_ENTRY = 16777216;
const DEV_BACKEND_MAX_UNCOMPRESSED = 67108864;
const DEV_BACKEND_MAX_ENTRIES = 256;
const DEV_BACKEND_MAX_PREFERENCES = 1048576;
const DEV_BACKEND_MAX_SESSIONS = 200;
const DEV_BACKEND_RESOURCE_NAME = '/^[0-9a-f]{64}\.(png|jpg|zip|3ds|obj|mtl|dae)\z/';
const DEV_BACKEND_STORED = '#^resources/([0-9a-f]{64}\.(?:png|jpg|zip|3ds|obj|mtl|dae))\z#';
const DEV_BACKEND_STORED_ENTRY = '#^jar:resources/([0-9a-f]{64}\.zip)!/([^\x00-\x1f\x7f\\\\]{1,200})\z#';
/** The two users, and whether each may make new designs ("Save as"). */
const DEV_BACKEND_USERS = ['dev' => true, 'other' => false];
const DEV_BACKEND_RESOURCE_TYPES = [
    'png' => 'image/png', 'jpg' => 'image/jpeg', 'zip' => 'application/zip', '3ds' => 'application/octet-stream',
    'obj' => 'text/plain; charset=UTF-8', 'mtl' => 'text/plain; charset=UTF-8', 'dae' => 'text/plain; charset=UTF-8',
];
const DEV_BACKEND_MODEL_ENTRIES = ['obj', 'mtl', 'dae', '3ds', 'png', 'jpg', 'jpeg', 'jpe', 'gif', 'bmp', 'webp', 'tga', 'tif', 'tiff'];

/** The end of a request: the answer is written. */
final class DevBackendEnd extends Exception
{
}

/** A request the mock refuses: its status and the message of the JSON answer. */
final class DevBackendRefusal extends Exception
{
    public function __construct(public readonly int $status, string $message)
    {
        parent::__construct($message);
    }
}

/**
 * Answers the request when it belongs to the mock; false when it does not (the router goes on).
 * @param string $path the decoded path, already checked by the router
 * @param string $policy the Content-Security-Policy of the page's HTML answers
 */
function devBackendHandle(string $path, string $policy): bool
{
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    $page = ($path === '/');
    $mock = preg_match('#^/(designs(/|$)|resources(/|$)|preferences$|login$|__mock/)#', $path) === 1;
    // Uploaded bytes must never be executed: no .php path is answered by the PHP server (the page has no script of its own any more)
    $php = preg_match('/\.php\z/i', $path) === 1;
    if (!$page && !$mock && !$php) {
        return false;
    }
    // php -S runs one worker, but the read-modify-write of designs.json and sessions.json is made safe anyway: one request at a time holds this lock
    $lock = false;
    try {
        $lock = fopen(devBackendDir() . '/request.lock', 'c');
        if ($lock !== false) {
            flock($lock, LOCK_EX);
        }
        if ($php) {
            devBackendSend(404, 'text/plain; charset=UTF-8', "404 dev-serve: not found\n");
        }
        devBackendRoute($method, $path, $policy);
    } catch (DevBackendEnd $end) {
        // the answer is written
    } catch (DevBackendRefusal $refusal) {
        devBackendClean();
        devBackendAnswer($refusal->status, ['message' => $refusal->getMessage()]);
    } catch (Throwable $failure) {
        devBackendClean();
        error_log('dev-backend: ' . $failure->getMessage() . ' at ' . $failure->getFile() . ':' . $failure->getLine());
        devBackendAnswer(500, ['message' => 'The mock failed.']);
    } finally {
        if ($lock !== false) {
            flock($lock, LOCK_UN);
            fclose($lock);
        }
    }
    return true;
}

/** Discards what a failed request had written before it failed. */
function devBackendClean(): void
{
    if (ob_get_level() > 0) {
        ob_clean();
    }
}

function devBackendAnswer(int $status, array $body, array $headers = []): void
{
    try {
        devBackendSend($status, 'application/json; charset=UTF-8', devBackendEncode($body), $headers);
    } catch (DevBackendEnd $end) {
        // written
    }
}

/** The JSON text of <code>$data</code>: no tag, ampersand or quote is left in it, so no value can close a script element or an attribute. */
function devBackendEncode(mixed $data): string
{
    return json_encode($data, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
}

function devBackendSend(int $status, string $type, string $body, array $headers = []): never
{
    http_response_code($status);
    header('Content-Type: ' . $type);
    header('X-Content-Type-Options: nosniff');
    header('Cache-Control: no-store');
    foreach ($headers as $name => $value) {
        header($name . ': ' . $value);
    }
    echo $body;
    throw new DevBackendEnd();
}

function devBackendJson(int $status, array $body, array $headers = []): never
{
    devBackendSend($status, 'application/json; charset=UTF-8', devBackendEncode($body), $headers);
}

function devBackendRefuse(int $status, string $message): never
{
    throw new DevBackendRefusal($status, $message);
}

/** Refuses any method that is not one of <code>$allowed</code> (405 with the Allow header). */
function devBackendMethods(string $method, array $allowed): void
{
    if (!in_array($method, $allowed, true)) {
        devBackendJson(405, ['message' => 'Method not allowed.'], ['Allow' => implode(', ', $allowed)]);
    }
}

// ---- storage

function devBackendDir(): string
{
    static $dir = null;
    if ($dir === null) {
        $env = getenv('RENDER_DEV_BACKEND');
        if ($env === false || $env === '' || !is_dir($env) || is_link($env)) {
            devBackendRefuse(500, 'RENDER_DEV_BACKEND is not a directory (start the server with bin/dev-serve).');
        }
        $dir = $env;
    }
    return $dir;
}

/** Makes (once) and returns the folder <code>$name</code> of the data directory. */
function devBackendFolder(string $name): string
{
    $folder = devBackendDir() . '/' . $name;
    if (!is_dir($folder) && !mkdir($folder, 0700, true) && !is_dir($folder)) {
        devBackendRefuse(500, 'The mock cannot make its folder.');
    }
    return $folder;
}

function devBackendLoad(string $name, array $default): array
{
    $file = devBackendDir() . '/' . $name;
    $text = is_file($file) ? file_get_contents($file) : false;
    $data = $text === false ? null : json_decode($text, true);
    return is_array($data) ? $data : $default;
}

function devBackendSave(string $name, array $data): void
{
    devBackendWrite(devBackendDir() . '/' . $name, devBackendEncode($data));
}

/** Writes <code>$bytes</code> to <code>$file</code> through a temporary file (a reader never sees half a file); concurrent requests are kept apart by the lock of <code>devBackendHandle</code>. */
function devBackendWrite(string $file, string $bytes): void
{
    $tmp = $file . '.' . bin2hex(random_bytes(4)) . '.tmp';
    if (file_put_contents($tmp, $bytes, LOCK_EX) === false || !chmod($tmp, 0600) || !rename($tmp, $file)) {
        if (is_file($tmp)) {
            unlink($tmp);
        }
        devBackendRefuse(500, 'The mock cannot write its data.');
    }
}

function devBackendState(): array
{
    $state = devBackendLoad('designs.json', []);
    if (!isset($state['designs']) || !is_array($state['designs'])) {
        $state = ['next' => 2, 'designs' => [1 => ['name' => 'Design 1', 'current' => null, 'next' => 1, 'ping' => null]], 'locks' => []];
    }
    $state['locks'] = isset($state['locks']) && is_array($state['locks']) ? $state['locks'] : [];
    return $state;
}

function devBackendIso(int $time): string
{
    return gmdate('Y-m-d\TH:i:s\Z', $time);
}

/** The design <code>$id</code> of <code>$state</code>, else a 404. */
function devBackendDesign(array $state, int $id): array
{
    $design = $state['designs'][$id] ?? null;
    if (!is_array($design)) {
        devBackendRefuse(404, 'No such design.');
    }
    return $design;
}

function devBackendNewDesign(array &$state, string $name, ?int $ping = null): int
{
    $id = (int) $state['next'];
    $state['next'] = $id + 1;
    $state['designs'][$id] = ['name' => $name, 'current' => null, 'next' => 1, 'ping' => $ping];
    return $id;
}

/** The length of <code>$text</code> in UTF-16 code units, which is what the page's <code>String.length</code> counts. */
function devBackendUnits(string $text): int
{
    return intdiv(strlen(mb_convert_encoding($text, 'UTF-16LE', 'UTF-8')), 2);
}

/** The longest start of <code>$text</code> of at most <code>$units</code> UTF-16 code units, cut between characters. */
function devBackendCut(string $text, int $units): string
{
    $cut = '';
    foreach (mb_str_split($text, 1, 'UTF-8') as $character) {
        if (devBackendUnits($cut . $character) > $units) {
            break;
        }
        $cut .= $character;
    }
    return $cut;
}

/** Returns <code>$name</code> if it can be a design's name (1 to 200 UTF-16 code units of valid UTF-8, as BackendSettings.ts counts; no control character), else a 422. */
function devBackendName(string $name): string
{
    if ($name === '' || preg_match('//u', $name) !== 1 || preg_match('/[\x00-\x1f\x7f]/', $name) === 1 || devBackendUnits($name) > 200) {
        devBackendRefuse(422, 'A design name has 1 to 200 UTF-16 units (as the page counts them) and no control character.');
    }
    return $name;
}

/** The lock of <code>$id</code> if somebody holds it still. */
function devBackendLock(array $state, int $id): ?array
{
    $lock = $state['locks'][$id] ?? null;
    return is_array($lock) && (int) $lock['expires'] > time() ? $lock : null;
}

function devBackendLockSeconds(array $design): int
{
    return max(60, 3 * (is_int($design['ping']) ? $design['ping'] : 10));
}

function devBackendFilePath(int $design, int $file): string
{
    return devBackendFolder('designs/' . $design) . '/' . $file . '.sh3x';
}

/** Stores <code>$zip</code> as the next file of the design and makes it the current one; returns its id. */
function devBackendStoreFile(array &$state, int $id, string $zip): int
{
    $design = $state['designs'][$id];
    $file = (int) $design['next'];
    devBackendWrite(devBackendFilePath($id, $file), $zip);
    $state['designs'][$id]['next'] = $file + 1;
    $state['designs'][$id]['current'] = $file;
    foreach ($state['designs'] as $copy => $other) {
        if (isset($other['copy']) && $other['copy']['library'] === $id && $other['copy']['following']) {
            $state['designs'][$copy]['copy']['base'] = $file;
            devBackendStoreFile($state, (int) $copy, $zip);
        }
    }
    return $file;
}

/** The copy <code>$design</code> is: its library design, whether it follows it and its base version; a 404 for a design that is none. */
function devBackendCopy(array $design): array
{
    return $design['copy'] ?? devBackendRefuse(404, 'This design is no copy.');
}

function devBackendReadLibrary(int $id): void
{
    devBackendReader();
    $copy = devBackendCopy(devBackendDesign(devBackendState(), $id));
    $version = $_GET['version'] ?? '';
    $path = is_string($version) && preg_match('/^[1-9][0-9]{0,8}\z/', $version) === 1 ? devBackendFilePath($copy['library'], (int) $version) : null;
    if ($path === null || !is_file($path)) {
        devBackendJson(404, ['message' => 'The library has no such version.']);
    }
    devBackendSend(200, 'application/zip', (string) file_get_contents($path));
}

// ---- sessions

/** The session of the request ('sid', 'user', 'csrf'), or null. */
function devBackendSession(): ?array
{
    $sid = $_COOKIE['devsid'] ?? '';
    if (!is_string($sid) || preg_match('/^[0-9a-f]{32}\z/', $sid) !== 1) {
        return null;
    }
    $session = devBackendLoad('sessions.json', [])[$sid] ?? null;
    if (!is_array($session) || !isset($session['user'], $session['csrf']) || !array_key_exists($session['user'], DEV_BACKEND_USERS)) {
        return null;
    }
    return ['sid' => $sid, 'user' => $session['user'], 'csrf' => $session['csrf']];
}

/** Makes a session of <code>$user</code> and sends its cookie. */
function devBackendLogin(string $user): array
{
    $sessions = devBackendLoad('sessions.json', []);
    $session = ['sid' => bin2hex(random_bytes(16)), 'user' => $user, 'csrf' => bin2hex(random_bytes(16))];
    $sessions[$session['sid']] = ['user' => $user, 'csrf' => $session['csrf']];
    devBackendSave('sessions.json', array_slice($sessions, -DEV_BACKEND_MAX_SESSIONS, null, true));
    setcookie('devsid', $session['sid'], ['path' => '/', 'httponly' => true, 'samesite' => 'Lax']);
    return $session;
}

/** The session of the request; a visitor with none becomes the user <code>dev</code>. */
function devBackendVisitor(): array
{
    $session = devBackendSession();
    return $session ?? devBackendLogin('dev');
}

/** The session of a write: 401 with none, 419 when the CSRF token (the header, or with <code>$form</code> the field _token) is not the session's. */
function devBackendWriter(bool $form = false): array
{
    $session = devBackendSession();
    if ($session === null) {
        devBackendJson(401, ['message' => 'Not logged in.']);
    }
    $given = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? ($form && isset($_POST['_token']) && is_string($_POST['_token']) ? $_POST['_token'] : '');
    if (!is_string($given) || !hash_equals($session['csrf'], $given)) {
        devBackendJson(419, ['message' => 'The CSRF token is wrong.']);
    }
    return $session;
}

/** The session of a read: 401 with none. */
function devBackendReader(): array
{
    $session = devBackendSession();
    if ($session === null) {
        devBackendJson(401, ['message' => 'Not logged in.']);
    }
    return $session;
}

// ---- bodies

/** The body of the request, at most <code>$cap</code> bytes (a larger one is a 413, refused from its Content-Length before it is read). */
function devBackendBody(int $cap): string
{
    $length = $_SERVER['CONTENT_LENGTH'] ?? '0';
    if (!is_string($length) || preg_match('/^[0-9]{1,15}\z/', $length) !== 1) {
        devBackendRefuse(400, 'The request has no valid Content-Length.');
    }
    if ((int) $length > $cap) {
        devBackendRefuse(413, 'The request is larger than ' . intdiv($cap, 1048576) . ' MiB.');
    }
    $body = file_get_contents('php://input', false, null, 0, $cap + 1);
    if ($body === false || strlen($body) > $cap) {
        devBackendRefuse(413, 'The request is larger than ' . intdiv($cap, 1048576) . ' MiB.');
    }
    return $body;
}

// ---- zips and Home.xml

/** Refuses an entry name that could leave its folder: a leading slash, a backslash, a control character, a dot segment or a drive letter. */
function devBackendCheckEntryName(string $name): void
{
    if ($name === '' || strlen($name) > 200 || preg_match('/[\x00-\x1f\x7f\\\\]/', $name) === 1 || $name[0] === '/'
        || preg_match('#(^|/)\.\.?(/|$)#', $name) === 1 || preg_match('/^[A-Za-z]:/', $name) === 1) {
        devBackendRefuse(422, 'The zip holds an entry whose name is not allowed.');
    }
}

/** The first bytes (at most <code>$limit</code>) of entry <code>$index</code>. */
function devBackendEntryHead(ZipArchive $zip, int $index, int $limit): string
{
    $stream = $zip->getStream($zip->getNameIndex($index));
    if ($stream === false) {
        devBackendRefuse(422, 'The zip has an entry that cannot be read.');
    }
    $bytes = stream_get_contents($stream, $limit);
    fclose($stream);
    return $bytes === false ? '' : $bytes;
}

/**
 * Checks the zip <code>$bytes</code> and returns its Home.xml (null for the modes that read none). The modes:
 * 'home' (a save: Home.xml and nothing else), 'model' (a stored model: OBJ, MTL, DAE or 3DS and textures) and 'seed' (a test's design: any safe entries).
 */
function devBackendZip(string $bytes, string $mode): ?string
{
    $tmp = tempnam(devBackendFolder('tmp'), 'zip');
    if ($tmp === false) {
        devBackendRefuse(500, 'The mock cannot make a temporary file.');
    }
    $zip = new ZipArchive();
    $opened = false;
    try {
        if (file_put_contents($tmp, $bytes) === false) {
            devBackendRefuse(500, 'The mock cannot write a temporary file.');
        }
        $opened = $zip->open($tmp, ZipArchive::RDONLY | ZipArchive::CHECKCONS) === true;
        if (!$opened) {
            devBackendRefuse(422, 'The body is not a valid zip file.');
        }
        $count = $zip->numFiles;
        if ($count < 1 || $count > DEV_BACKEND_MAX_ENTRIES) {
            devBackendRefuse(422, 'The zip has no entry or too many.');
        }
        $total = 0;
        for ($i = 0; $i < $count; $i++) {
            $stat = $zip->statIndex($i);
            if ($stat === false) {
                devBackendRefuse(422, 'The zip has an entry that cannot be read.');
            }
            devBackendCheckEntryName($stat['name']);
            if ($stat['size'] > DEV_BACKEND_MAX_ENTRY) {
                devBackendRefuse(422, 'The zip has an entry larger than ' . intdiv(DEV_BACKEND_MAX_ENTRY, 1048576) . ' MiB.');
            }
            $total += $stat['size'];
            if ($total > DEV_BACKEND_MAX_UNCOMPRESSED) {
                devBackendRefuse(422, 'The zip holds more than ' . intdiv(DEV_BACKEND_MAX_UNCOMPRESSED, 1048576) . ' MiB uncompressed.');
            }
            if ($mode === 'model') {
                devBackendCheckModelEntry($zip, $i, $stat['name']);
            }
        }
        if ($mode !== 'home') {
            return null;
        }
        if ($count !== 1 || $zip->getNameIndex(0) !== 'Home.xml') {
            devBackendRefuse(422, 'A saved design holds Home.xml and no other entry.');
        }
        $xml = devBackendEntryHead($zip, 0, DEV_BACKEND_MAX_ENTRY + 1);
        if (strlen($xml) > DEV_BACKEND_MAX_ENTRY) {
            devBackendRefuse(422, 'Home.xml is larger than ' . intdiv(DEV_BACKEND_MAX_ENTRY, 1048576) . ' MiB.');
        }
        return $xml;
    } finally {
        if ($opened) {
            $zip->close();
        }
        unlink($tmp);
    }
}

/** Refuses a model zip's entry that is not a model file or a texture, or an image that is not the image its extension says. */
function devBackendCheckModelEntry(ZipArchive $zip, int $index, string $name): void
{
    if (str_ends_with($name, '/')) {
        return;
    }
    $dot = strrpos($name, '.');
    $extension = $dot === false ? '' : strtolower(substr($name, $dot + 1));
    if (!in_array($extension, DEV_BACKEND_MODEL_ENTRIES, true)) {
        devBackendRefuse(422, 'A model zip holds model files and images only.');
    }
    $head = in_array($extension, ['png', 'jpg', 'jpeg', 'jpe'], true) ? devBackendEntryHead($zip, $index, 8) : '';
    if (($extension === 'png' && $head !== "\x89PNG\r\n\x1a\n") || (str_starts_with($extension, 'jp') && strncmp($head, "\xFF\xD8\xFF", 3) !== 0)) {
        devBackendRefuse(422, 'A model zip holds an image that is not what its name says.');
    }
}

/** Refuses a Home.xml that is not well formed, has a DTD or an entity, or names a content that is not a stored resource. */
function devBackendCheckHome(string $xml): void
{
    $previous = libxml_use_internal_errors(true);
    libxml_clear_errors();
    try {
        $reader = new XMLReader();
        if (!$reader->XML($xml, 'UTF-8', LIBXML_NONET)) {
            devBackendRefuse(422, 'Home.xml is not well formed.');
        }
        $root = null;
        while ($reader->read()) {
            if ($reader->nodeType === XMLReader::DOC_TYPE || $reader->nodeType === XMLReader::ENTITY_REF || $reader->nodeType === XMLReader::ENTITY) {
                devBackendRefuse(422, 'Home.xml has a DTD or an entity.');
            }
            if ($reader->nodeType !== XMLReader::ELEMENT) {
                continue;
            }
            $root ??= $reader->name;
            // The content attributes of HomeXMLExporter: model, icon and planIcon of a piece (HomeXMLExporter.ts:413-415), image of a texture and of a background
            // image (:647, :1200), and the value of a property of type CONTENT (:304-313)
            foreach (['model', 'icon', 'planIcon', 'image'] as $attribute) {
                devBackendCheckContent($reader->getAttribute($attribute));
            }
            if ($reader->getAttribute('type') === 'CONTENT') {
                devBackendCheckContent($reader->getAttribute('value'));
            }
        }
        if ($root !== 'home' || libxml_get_errors() !== []) {
            devBackendRefuse(422, 'Home.xml is not well formed.');
        }
        $reader->close();
    } finally {
        libxml_clear_errors();
        libxml_use_internal_errors($previous);
    }
}

/** Refuses a content name that is not <code>resources/&lt;sha256&gt;.&lt;ext&gt;</code> or <code>jar:resources/&lt;sha256&gt;.zip!/&lt;entry&gt;</code> of a stored resource. */
function devBackendCheckContent(?string $value): void
{
    if ($value === null) {
        return;
    }
    $shown = mb_substr(preg_replace('/[\x00-\x1f\x7f]/', '?', $value) ?? '', 0, 80, 'UTF-8');
    if (preg_match(DEV_BACKEND_STORED, $value, $match) === 1) {
        $name = $match[1];
    } elseif (preg_match(DEV_BACKEND_STORED_ENTRY, $value, $match) === 1 && preg_match('#(^|/)\.\.?(/|$)|^/#', $match[2]) !== 1) {
        $name = $match[1];
    } else {
        devBackendRefuse(422, 'Home.xml names a content that is not a relative resource: ' . $shown);
    }
    if (!is_file(devBackendFolder('resources') . '/' . $name)) {
        devBackendRefuse(422, 'Home.xml names a resource that is not stored: ' . $shown);
    }
}

// ---- resources

/** The extension of the stored kind <code>$bytes</code> is, judged by the content alone; a 422 for any other data. */
function devBackendKind(string $bytes): string
{
    if (strncmp($bytes, "\x89PNG\r\n\x1a\n", 8) === 0) {
        return 'png';
    }
    if (strncmp($bytes, "\xFF\xD8\xFF", 3) === 0) {
        return 'jpg';
    }
    if (strncmp($bytes, "PK\x03\x04", 4) === 0) {
        devBackendZip($bytes, 'model');
        return 'zip';
    }
    if (strncmp($bytes, 'MM', 2) === 0) {
        // the 3DS main chunk: id 0x4D4D and its length (a 32-bit little-endian number, at most the file's). Stricter than the client's kindOf (it takes any 'MM' start):
        // a broken 3DS is refused either way
        $chunk = strlen($bytes) >= 6 ? unpack('V', $bytes, 2)[1] : 0;
        if ($chunk < 6 || $chunk > strlen($bytes)) {
            devBackendRefuse(422, 'The 3DS chunk header is wrong.');
        }
        return '3ds';
    }
    // The text kinds are judged exactly as the client's kindOf does (BackendHomeRecorder.ts:536-569), so the name it sends is the name computed here: GIF, BMP and RIFF
    // and an empty body or a NUL anywhere are refused; then the first 4096 bytes (as Latin-1 characters) decide DAE, MTL or, by default, OBJ. No UTF-8 or vertex line is required.
    if (strncmp($bytes, 'GIF8', 4) === 0 || strncmp($bytes, 'BM', 2) === 0 || strncmp($bytes, 'RIFF', 4) === 0 || $bytes === '' || str_contains($bytes, "\0")) {
        devBackendRefuse(422, 'The content is not a PNG, a JPEG, a zip, a 3DS file or the text of an OBJ, MTL or DAE file.');
    }
    $head = substr($bytes, 0, 4096);
    if (str_contains($head, '<COLLADA')) {
        return 'dae';
    }
    return preg_match('/(*ANYCRLF)^[\s\xA0]*newmtl\b/m', $head) === 1 ? 'mtl' : 'obj';
}

function devBackendStoreResource(): never
{
    devBackendWriter();
    $bytes = devBackendBody(DEV_BACKEND_MAX_REQUEST);
    $name = hash('sha256', $bytes) . '.' . devBackendKind($bytes);
    $claimed = $_SERVER['HTTP_X_RESOURCE_NAME'] ?? null;
    if ($claimed !== null && $claimed !== $name) {
        devBackendRefuse(422, 'The name the request gives does not match its content.');
    }
    $file = devBackendFolder('resources') . '/' . $name;
    if (!is_file($file)) {
        devBackendWrite($file, $bytes);
    }
    devBackendJson(200, ['url' => 'resources/' . $name]);
}

function devBackendServeResource(string $method, string $name): never
{
    $file = devBackendFolder('resources') . '/' . $name;
    $extension = substr($name, 65);
    if (preg_match(DEV_BACKEND_RESOURCE_NAME, $name) !== 1 || !is_file($file)) {
        devBackendJson(404, ['message' => 'No such resource.']);
    }
    $headers = [
        'X-Content-Type-Options' => 'nosniff', 'Content-Security-Policy' => "default-src 'none'; sandbox", 'Cross-Origin-Resource-Policy' => 'same-origin',
        'Cache-Control' => 'public, max-age=31536000, immutable', 'Content-Length' => (string) filesize($file),
    ];
    $body = $method === 'HEAD' ? '' : (string) file_get_contents($file);
    devBackendSend(200, DEV_BACKEND_RESOURCE_TYPES[$extension], $body, $headers);
}

// ---- routes

function devBackendRoute(string $method, string $path, string $policy): void
{
    if ($path === '/') {
        devBackendMethods($method, ['GET']);
        devBackendEditor($policy);
    }
    if ($path === '/login') {
        devBackendMethods($method, ['GET']);
        devBackendLoginRoute();
    }
    if ($path === '/designs') {
        devBackendMethods($method, ['GET', 'POST']);
        if ($method === 'GET') {
            devBackendList($policy);
        }
        devBackendCreate();
    }
    if (preg_match('#^/designs/([1-9][0-9]{0,8})/(file|promote|lock|lock/release|library|pull)\z#', $path, $match) === 1) {
        $id = (int) $match[1];
        switch ($match[2]) {
            case 'file':
                devBackendMethods($method, ['GET', 'POST']);
                if ($method === 'GET') {
                    devBackendReadFile($id);
                }
                devBackendSaveFile($id, false);
            case 'library':
                devBackendMethods($method, ['GET']);
                devBackendReadLibrary($id);
            case 'pull':
                devBackendMethods($method, ['POST']);
                devBackendSaveFile($id, true);
            case 'promote':
                devBackendMethods($method, ['POST']);
                devBackendPromote($id);
            case 'lock':
                devBackendMethods($method, ['POST']);
                devBackendTakeLock($id);
            default:
                devBackendMethods($method, ['POST']);
                devBackendReleaseLock($id);
        }
    }
    if ($path === '/resources') {
        devBackendMethods($method, ['POST']);
        devBackendStoreResource();
    }
    if (preg_match('#^/resources/([^/]+)\z#', $path, $match) === 1) {
        devBackendMethods($method, ['GET', 'HEAD']);
        devBackendServeResource($method, $match[1]);
    }
    if ($path === '/preferences') {
        devBackendMethods($method, ['GET', 'POST']);
        if ($method === 'GET') {
            devBackendReadPreferences();
        }
        devBackendWritePreferences();
    }
    if ($path === '/__mock/session/expire') {
        devBackendMethods($method, ['POST']);
        devBackendExpire();
    }
    if ($path === '/__mock/designs') {
        devBackendMethods($method, ['POST']);
        devBackendSeed();
    }
    if ($path === '/__mock/state') {
        devBackendMethods($method, ['GET']);
        devBackendReport();
    }
    devBackendJson(404, ['message' => 'Not found.']);
}

function devBackendLoginRoute(): void
{
    $user = $_GET['user'] ?? 'dev';
    if (!is_string($user) || !array_key_exists($user, DEV_BACKEND_USERS)) {
        devBackendJson(400, ['message' => 'The user is dev or other.']);
    }
    $return = $_GET['return'] ?? '/designs';
    // Only a path of this origin: one slash, then not a second slash or a backslash (those start a URL of another host), no control character
    if (!is_string($return) || strlen($return) > 300 || preg_match('#^/(?![/\\\\])[^\x00-\x1f\x7f\\\\]*\z#', $return) !== 1) {
        $return = '/designs';
    }
    devBackendLogin($user);
    devBackendSend(302, 'text/plain; charset=UTF-8', "Logged in.\n", ['Location' => $return]);
}

function devBackendExpire(): void
{
    $session = devBackendSession();
    if ($session !== null) {
        $sessions = devBackendLoad('sessions.json', []);
        unset($sessions[$session['sid']]);
        devBackendSave('sessions.json', $sessions);
    }
    setcookie('devsid', '', ['expires' => 1, 'path' => '/', 'httponly' => true, 'samesite' => 'Lax']);
    devBackendJson(200, ['expired' => $session !== null]);
}

function devBackendSeed(): void
{
    $name = $_GET['name'] ?? null;
    $bytes = devBackendBody(DEV_BACKEND_MAX_REQUEST);
    if ($bytes !== '') {
        devBackendZip($bytes, 'seed');
    }
    $state = devBackendState();
    $id = devBackendNewDesign($state, is_string($name) ? devBackendName($name) : 'Design ' . $state['next']);
    $library = $_GET['copy_of'] ?? null;
    if ($library !== null) {
        $version = is_string($library) ? devBackendDesign($state, (int) $library)['current'] : null;
        if ($version === null) {
            devBackendRefuse(422, 'copy_of is a design with a file.');
        }
        $state['designs'][$id]['copy'] = ['library' => (int) $library, 'following' => true, 'base' => $version];
        $bytes = (string) file_get_contents(devBackendFilePath((int) $library, $version));
    }
    $file = $bytes === '' ? null : devBackendStoreFile($state, $id, $bytes);
    devBackendSave('designs.json', $state);
    devBackendJson(200, ['design' => $id, 'file' => $file]);
}

function devBackendReport(): void
{
    $state = devBackendState();
    $designs = [];
    foreach ($state['designs'] as $id => $design) {
        $lock = devBackendLock($state, (int) $id);
        $designs[$id] = [
            'name' => $design['name'], 'current' => $design['current'], 'files' => $design['next'] - 1,
            'holder' => $lock === null ? null : $lock['user'], 'since' => $lock === null ? null : devBackendIso((int) $lock['since']), 'copy' => $design['copy'] ?? null,
        ];
    }
    $names = [];
    foreach (scandir(devBackendFolder('resources')) ?: [] as $entry) {
        if (preg_match(DEV_BACKEND_RESOURCE_NAME, $entry) === 1) {
            $names[] = $entry;
        }
    }
    devBackendJson(200, ['designs' => $designs, 'resources' => $names]);
}

// ---- pages

/** The editor page with the settings of the design of <code>?design=</code>. */
function devBackendEditor(string $policy): void
{
    // the bare address opens design 1, the one every fresh mock holds
    $design = $_GET['design'] ?? '1';
    if (!is_string($design) || preg_match('/^[1-9][0-9]{0,8}\z/', $design) !== 1) {
        devBackendJson(404, ['message' => 'No such design.']);
    }
    $id = (int) $design;
    $state = devBackendState();
    $record = devBackendDesign($state, $id);
    $ping = $_GET['ping'] ?? null;
    if ($ping !== null) {
        if (!is_string($ping) || preg_match('/^[0-9]{1,3}\z/', $ping) !== 1 || (int) $ping < 1 || (int) $ping > 600) {
            devBackendJson(400, ['message' => 'ping is a whole number of seconds from 1 to 600.']);
        }
        $state['designs'][$id]['ping'] = (int) $ping;
        $record['ping'] = (int) $ping;
        devBackendSave('designs.json', $state);
    }
    $session = devBackendVisitor();
    $lock = devBackendLock($state, $id);
    $readOnly = null;
    if ($lock !== null && $lock['user'] !== $session['user']) {
        $readOnly = ['reason' => 'lock', 'holder' => $lock['user'], 'since' => devBackendIso((int) $lock['since'])];
    }
    $canCreate = DEV_BACKEND_USERS[$session['user']];
    $base = '/designs/' . $id;
    $copy = $record['copy'] ?? null;
    $settings = [
        'designId' => $id, 'designName' => $record['name'], 'csrfToken' => $session['csrf'], 'csrfHeader' => 'X-CSRF-TOKEN', 'currentFile' => $record['current'],
        'readOnly' => $readOnly, 'canCreate' => $canCreate, 'pingSeconds' => is_int($record['ping']) ? $record['ping'] : 10, 'resourcePrefix' => 'resources/',
        'copy' => $copy === null ? null : ['following' => $copy['following'], 'base' => $copy['base'], 'latest' => $state['designs'][$copy['library']]['current']],
        'urls' => [
            'file' => $base . '/file', 'lock' => $base . '/lock', 'lockRelease' => $base . '/lock/release', 'resources' => '/resources', 'preferences' => '/preferences',
            'list' => '/designs', 'login' => '/login?return=' . rawurlencode('/?design=' . $id), 'promote' => $canCreate ? $base . '/promote' : null,
            'library' => $copy === null ? null : $base . '/library', 'pull' => $copy === null ? null : $base . '/pull',
        ],
    ];
    $file = rtrim((string) $_SERVER['DOCUMENT_ROOT'], '/') . '/index.html';
    $html = is_file($file) ? file_get_contents($file) : false;
    $open = '<script type="application/json" id="editor-config">';
    $start = $html === false ? false : strpos($html, $open);
    $end = $start === false ? false : strpos($html, '</script>', $start);
    if ($html === false || $start === false || $end === false) {
        devBackendJson(500, ['message' => 'The page has no editor-config element.']);
    }
    $start += strlen($open);
    $config = json_decode(substr($html, $start, $end - $start), true);
    if (!is_array($config)) {
        devBackendJson(500, ['message' => 'The page\'s editor-config is not a JSON object.']);
    }
    $config['mode'] = 'backend';
    $config['backend'] = $settings;
    devBackendSend(200, 'text/html; charset=UTF-8', substr($html, 0, $start) . "\n" . devBackendEncode($config) . "\n" . substr($html, $end),
        ['Content-Security-Policy' => $policy]);
}

function devBackendEscape(string $text): string
{
    return htmlspecialchars($text, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function devBackendList(string $policy): void
{
    $session = devBackendVisitor();
    $state = devBackendState();
    $items = '';
    foreach ($state['designs'] as $id => $design) {
        $lock = devBackendLock($state, (int) $id);
        $items .= '<li><a href="/?design=' . (int) $id . '">' . devBackendEscape((string) $design['name']) . '</a>'
            . ($lock === null ? '' : ' <span class="lock">held by ' . devBackendEscape((string) $lock['user']) . '</span>') . "</li>\n";
    }
    $html = "<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n<meta charset=\"UTF-8\">\n<title>Designs</title>\n<link rel=\"stylesheet\" href=\"/designs.css\">\n</head>\n<body>\n"
        . '<header><h1>Designs</h1><p class="user">Logged in as ' . devBackendEscape($session['user']) . "</p></header>\n<main>\n<ul class=\"designs\">\n" . $items . "</ul>\n"
        . "<form method=\"post\" action=\"/designs\" class=\"new-design\">\n"
        . '<input type="hidden" name="_token" value="' . devBackendEscape($session['csrf']) . "\">\n"
        . "<label>Name <input type=\"text\" name=\"name\" maxlength=\"200\" placeholder=\"Design name\"></label>\n"
        . "<button type=\"submit\">New design</button>\n</form>\n</main>\n</body>\n</html>\n";
    devBackendSend(200, 'text/html; charset=UTF-8', $html, ['Content-Security-Policy' => $policy]);
}

function devBackendCreate(): void
{
    devBackendWriter(true);
    $name = $_POST['name'] ?? '';
    $state = devBackendState();
    $id = devBackendNewDesign($state, is_string($name) && $name !== '' ? devBackendName($name) : 'Design ' . $state['next']);
    devBackendSave('designs.json', $state);
    devBackendSend(303, 'text/plain; charset=UTF-8', "Design $id made.\n", ['Location' => '/designs']);
}

// ---- designs

function devBackendReadFile(int $id): void
{
    devBackendReader();
    $state = devBackendState();
    $design = devBackendDesign($state, $id);
    $version = $_GET['version'] ?? null;
    if ($version === null) {
        $file = $design['current'];
    } elseif (is_string($version) && preg_match('/^[1-9][0-9]{0,8}\z/', $version) === 1 && (int) $version < (int) $design['next']) {
        $file = (int) $version;
    } else {
        $file = null;
    }
    $path = $file === null ? null : devBackendFilePath($id, (int) $file);
    if ($path === null || !is_file($path)) {
        devBackendJson(404, ['message' => 'The design has no such file.']);
    }
    devBackendSend(200, 'application/zip', (string) file_get_contents($path));
}

/** A save of the design; <code>$pull</code>: of a copy that took changes of the version X-Library-Version names. */
function devBackendSaveFile(int $id, bool $pull): void
{
    $session = devBackendWriter();
    $state = devBackendState();
    $design = devBackendDesign($state, $id);
    $lock = devBackendLock($state, $id);
    $current = $design['current'];
    if ($lock !== null && $lock['user'] !== $session['user']) {
        devBackendJson(409, ['error' => 'lock', 'current' => $current, 'holder' => $lock['user'], 'since' => devBackendIso((int) $lock['since'])]);
    }
    $started = $_SERVER['HTTP_X_STARTED_FROM'] ?? '';
    if (!is_string($started) || preg_match('/^(none|[1-9][0-9]{0,8})\z/', $started) !== 1) {
        devBackendRefuse(422, 'X-Started-From is a file id or none.');
    }
    if (($started === 'none' ? null : (int) $started) !== $current) {
        devBackendJson(409, ['error' => 'stale', 'current' => $current, 'holder' => null, 'since' => null]);
    }
    if ($pull) {
        $copy = devBackendCopy($design);
        $version = $_SERVER['HTTP_X_LIBRARY_VERSION'] ?? '';
        if (!is_string($version) || preg_match('/^[1-9][0-9]{0,8}\z/', $version) !== 1 || (int) $version > $state['designs'][$copy['library']]['current']) {
            devBackendRefuse(422, 'X-Library-Version is a published version.');
        }
        $state['designs'][$id]['copy']['base'] = (int) $version;
    }
    $bytes = devBackendBody(DEV_BACKEND_MAX_REQUEST);
    $xml = devBackendZip($bytes, 'home');
    devBackendCheckHome((string) $xml);
    if (isset($design['copy'])) {
        $state['designs'][$id]['copy']['following'] = false;
    }
    $file = devBackendStoreFile($state, $id, $bytes);
    devBackendSave('designs.json', $state);
    devBackendJson(200, ['file' => $file]);
}

function devBackendPromote(int $id): void
{
    $session = devBackendWriter();
    $state = devBackendState();
    $design = devBackendDesign($state, $id);
    if (!DEV_BACKEND_USERS[$session['user']]) {
        devBackendJson(403, ['message' => 'This user cannot make new designs.']);
    }
    $bytes = devBackendBody(DEV_BACKEND_MAX_REQUEST);
    devBackendCheckHome((string) devBackendZip($bytes, 'home'));
    $name = devBackendCut('Copy of ' . $design['name'], 200);
    $new = devBackendNewDesign($state, $name);
    devBackendStoreFile($state, $new, $bytes);
    devBackendSave('designs.json', $state);
    devBackendJson(200, ['design' => $new, 'editor' => '/?design=' . $new]);
}

function devBackendTakeLock(int $id): void
{
    $session = devBackendWriter();
    $state = devBackendState();
    $design = devBackendDesign($state, $id);
    $lock = devBackendLock($state, $id);
    if ($lock !== null && $lock['user'] !== $session['user']) {
        devBackendJson(409, ['holder' => $lock['user'], 'since' => devBackendIso((int) $lock['since'])]);
    }
    $now = time();
    $expires = $now + devBackendLockSeconds($design);
    $state['locks'][$id] = ['user' => $session['user'], 'since' => $lock === null ? $now : (int) $lock['since'], 'expires' => $expires];
    devBackendSave('designs.json', $state);
    // The page says which file it holds in X-Started-From, when it does: a newer stored file is then told to it
    $started = $_SERVER['HTTP_X_STARTED_FROM'] ?? '';
    $newer = is_string($started) && preg_match('/^[1-9][0-9]{0,8}\z/', $started) === 1 && $design['current'] !== null && $design['current'] > (int) $started
        ? $design['current'] : null;
    devBackendJson(200, ['expires' => devBackendIso($expires), 'newerFile' => $newer,
        'newerVersion' => $newer !== null && isset($design['copy']) && $design['copy']['following'] ? $design['copy']['base'] : null]);
}

function devBackendReleaseLock(int $id): void
{
    $session = devBackendWriter(true);
    $state = devBackendState();
    devBackendDesign($state, $id);
    $lock = $state['locks'][$id] ?? null;
    if (is_array($lock) && $lock['user'] === $session['user']) {
        unset($state['locks'][$id]);
        devBackendSave('designs.json', $state);
    }
    http_response_code(204);
    header('X-Content-Type-Options: nosniff');
    header('Cache-Control: no-store');
    throw new DevBackendEnd();
}

// ---- preferences

function devBackendReadPreferences(): void
{
    $session = devBackendReader();
    $stored = devBackendLoad('preferences.json', [])[$session['user']] ?? null;
    devBackendSend(200, 'application/json; charset=UTF-8', is_string($stored) ? $stored : '{}');
}

function devBackendWritePreferences(): void
{
    $session = devBackendWriter();
    $body = devBackendBody(DEV_BACKEND_MAX_PREFERENCES);
    $data = json_decode($body, true);
    if (!is_array($data) || ($data !== [] && array_is_list($data))) {
        devBackendRefuse(422, 'The preferences are a JSON object.');
    }
    foreach ($data as $key => $value) {
        if (!is_string($value) && !is_int($value) && !is_float($value)) {
            devBackendRefuse(422, 'The preferences are texts and numbers: ' . mb_substr((string) $key, 0, 80, 'UTF-8') . ' is not.');
        }
    }
    $all = devBackendLoad('preferences.json', []);
    $all[$session['user']] = $body;
    devBackendSave('preferences.json', $all);
    devBackendJson(200, ['saved' => true]);
}
