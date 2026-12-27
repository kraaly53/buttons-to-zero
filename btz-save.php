<?php
/**
 * Buttons to Zero: online save. One record per player, keyed by a Save ID (a UUID made on the device).
 *
 *   GET  ?id=<uuid>                -> { scores, resets } or null
 *   POST { id, scores, resets }    -> merges and returns { scores, resets }
 *
 * Lower scores are better, so merging keeps the lowest for each puzzle and devices never undo each other.
 * resets counts how often the player has reset their scores. The higher count wins outright, otherwise
 * another device would bring old scores back.
 *
 * Records are created in btz-saves/ beside this script. File names are hashes, so they do not reveal Save
 * IDs, and each file starts with a PHP exit line, so requesting one directly returns nothing.
 */
header('Content-Type: application/json');
header('Cache-Control: no-store');

const GUARD = "<?php http_response_code(404); exit; ?>\n";
const MAX_SAVES = 10000;
const MAX_BODY = 131072;
define('SAVES', __DIR__ . '/btz-saves');

function finish($code, $data) { http_response_code($code); echo json_encode($data); exit; }

function clean_id($id) {
    $id = is_string($id) ? strtolower(trim($id)) : '';
    return preg_match('/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}\z/', $id) ? $id : null;
}

// Only real puzzles with possible scores are kept.
function clean_scores($raw) {
    $out = [];
    foreach (is_array($raw) ? $raw : [] as $key => $moves) {
        if (!is_int($moves) || $moves > 100000) continue;
        if (preg_match('/^(?:classic:([0-8])|pack:([0-8]):[0-9])\z/', (string)$key, $m)) $level = (int)end($m);
        elseif (preg_match('/^day:(\d{4})-(\d\d)-(\d\d)\z/', (string)$key, $m) && checkdate((int)$m[2], (int)$m[3], (int)$m[1])) {
            $day = intdiv(gmmktime(0, 0, 0, (int)$m[2], (int)$m[3], (int)$m[1]), 86400);
            if ($day < 20000 || $day > intdiv(time(), 86400) + 1) continue; // one day ahead covers every time zone
            $level = $day % 9;
        } else continue;
        if ($moves >= 3 * ($level + 1)) $out[$key] = $moves;
    }
    return $out;
}

function path_for($id) { return SAVES . '/' . hash('sha256', $id) . '.php'; }

function load_save($id) {
    $raw = @file_get_contents(path_for($id));
    if ($raw === false) return null;
    $data = json_decode(substr($raw, strlen(GUARD)), true);
    return is_array($data) ? ['scores' => clean_scores($data['scores'] ?? null), 'resets' => (int)($data['resets'] ?? 0)] : null;
}

function reply($save) { finish(200, ['scores' => (object)$save['scores'], 'resets' => $save['resets']]); }

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $id = clean_id($_GET['id'] ?? null);
    if (!$id) finish(400, ['error' => 'invalid id']);
    $save = load_save($id);
    $save ? reply($save) : finish(200, null);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') finish(405, ['error' => 'method not allowed']);

$body = file_get_contents('php://input', false, null, 0, MAX_BODY + 1);
if (strlen($body) > MAX_BODY) finish(413, ['error' => 'too large']);
$body = json_decode($body, true);
$id = clean_id(is_array($body) ? ($body['id'] ?? null) : null);
if (!$id) finish(400, ['error' => 'invalid id']);
$resets = is_int($body['resets'] ?? null) ? max(0, min(1000000, $body['resets'])) : 0;
$new = ['scores' => clean_scores($body['scores'] ?? null), 'resets' => $resets];

if (!is_dir(SAVES) && !@mkdir(SAVES, 0755) && !is_dir(SAVES)) finish(500, ['error' => 'cannot save']);
$lock = @fopen(SAVES . '/lock', 'c');
if (!$lock || !flock($lock, LOCK_EX)) finish(500, ['error' => 'cannot save']);

$old = load_save($id);
if (!$old) {
    if (!$new['scores']) reply($new); // nothing worth storing yet
    if (count(glob(SAVES . '/*.php')) >= MAX_SAVES) finish(503, ['error' => 'save limit reached']);
} elseif ($old['resets'] > $new['resets']) {
    $new = $old;
} elseif ($old['resets'] === $new['resets']) {
    foreach ($old['scores'] as $key => $moves) $new['scores'][$key] = min($moves, $new['scores'][$key] ?? $moves);
}

if ($new != $old) {
    // Write a full copy first, then swap it in, so an interrupted save cannot damage the record.
    $temp = SAVES . '/saving';
    $text = GUARD . json_encode(['scores' => (object)$new['scores'], 'resets' => $new['resets'], 'savedAt' => gmdate('c')]);
    if (@file_put_contents($temp, $text) !== strlen($text) || !@rename($temp, path_for($id))) finish(500, ['error' => 'cannot save']);
}
reply($new);
