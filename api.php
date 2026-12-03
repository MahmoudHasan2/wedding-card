<?php
// JSON-Schnittstelle für Dashboard und Zusageformular.
define('WK', true);
require __DIR__ . '/lib.php';
wk_boot();
header('X-Content-Type-Options: nosniff');

$action = (string) ($_GET['a'] ?? '');
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

// ----- Öffentlich: Zusage abschicken -----
if ($action === 'rsvp' && $method === 'POST') {
  $cfg = wk_config();
  if (empty($cfg['show']['rsvp'])) wk_json(['ok' => false, 'error' => 'RSVP is closed.'], 403);
  if (!wk_rate('rsvp', 8, 600)) wk_json(['ok' => false, 'error' => 'Too many requests. Please try again later.'], 429);
  $in = json_decode((string) file_get_contents('php://input', false, null, 0, 20000), true) ?: [];
  if (!empty($in['website'])) wk_json(['ok' => true]); // Honeypot gegen Bots
  $name = wk_str($in['name'] ?? '', 120); $attend = ($in['attend'] ?? '') === 'yes' ? 'yes' : (($in['attend'] ?? '') === 'no' ? 'no' : '');
  if (mb_strlen($name) < 2 || !$attend) wk_json(['ok' => false, 'error' => 'Please enter your name and choose an answer.'], 422);
  $r = wk_rsvps();
  $r[] = ['id' => bin2hex(random_bytes(6)), 'name' => $name, 'guests' => max(0, min(20, (int) ($in['guests'] ?? 1))), 'attend' => $attend,
    'note' => wk_str($in['note'] ?? '', 500), 'at' => gmdate('c')];
  wk_save_rsvps($r);
  wk_json(['ok' => true]);
}

// ----- Ab hier nur mit Anmeldung -----
if (!wk_logged_in()) wk_json(['ok' => false, 'error' => 'Not signed in.'], 401);
if ($method === 'POST' && !wk_check_csrf()) wk_json(['ok' => false, 'error' => 'Session expired. Reload the page.'], 403);

if ($action === 'config' && $method === 'GET') wk_json(['ok' => true, 'config' => wk_config()]);

if ($action === 'config' && $method === 'POST') {
  $in = json_decode((string) file_get_contents('php://input', false, null, 0, 200000), true);
  if (!is_array($in)) wk_json(['ok' => false, 'error' => 'Invalid data.'], 400);
  $cfg = wk_clean($in);
  wk_save_config($cfg);
  wk_json(['ok' => true, 'config' => $cfg]);
}

if ($action === 'upload' && $method === 'POST') {
  try {
    $f = $_FILES['file'] ?? null;
    if (!$f || is_array($f['name'])) throw new RuntimeException('No file.');
    $path = wk_store_upload($f, ($_POST['kind'] ?? '') === 'audio');
    wk_json(['ok' => true, 'path' => $path]);
  } catch (RuntimeException $e) { wk_json(['ok' => false, 'error' => $e->getMessage()], 422); }
}

if ($action === 'rsvps' && $method === 'GET') wk_json(['ok' => true, 'rsvps' => wk_rsvps()]);

if ($action === 'rsvp-delete' && $method === 'POST') {
  $id = (string) ($_POST['id'] ?? '');
  wk_save_rsvps(array_filter(wk_rsvps(), fn($x) => $x['id'] !== $id));
  wk_json(['ok' => true]);
}

if ($action === 'rsvp-csv' && $method === 'GET') {
  header('Content-Type: text/csv; charset=utf-8');
  header('Content-Disposition: attachment; filename="rsvp.csv"');
  $out = fopen('php://output', 'w'); fwrite($out, "\xEF\xBB\xBF");
  fputcsv($out, ['Name', 'Attending', 'Guests', 'Message', 'Date']);
  foreach (wk_rsvps() as $x) {
    $row = [$x['name'], $x['attend'] === 'yes' ? 'Yes' : 'No', $x['guests'], $x['note'], $x['at']];
    fputcsv($out, array_map(fn($v) => preg_match('/^[=+\-@]/', (string) $v) ? "'" . $v : $v, $row)); // CSV-Injection verhindern
  }
  exit;
}

if ($action === 'password' && $method === 'POST') {
  $pw = (string) ($_POST['password'] ?? '');
  if (strlen($pw) < 8) wk_json(['ok' => false, 'error' => 'At least 8 characters.'], 422);
  wk_set_password($pw);
  wk_json(['ok' => true]);
}

wk_json(['ok' => false, 'error' => 'Unknown action.'], 404);
