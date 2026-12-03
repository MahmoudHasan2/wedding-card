<?php
// Kern der Hochzeitskarte: Einstellungen, Anmeldung, Speichern, Uploads.
if (!defined('WK')) { http_response_code(404); exit; }

const WK_DATA = __DIR__ . '/data';
const WK_UPLOADS = __DIR__ . '/uploads';
const WK_MAX_UPLOAD = 8 * 1024 * 1024;

function wk_boot(): void {
  foreach ([WK_DATA, WK_UPLOADS] as $d) if (!is_dir($d)) @mkdir($d, 0755, true);
  if (!file_exists(WK_DATA . '/.htaccess')) {
    file_put_contents(WK_DATA . '/.htaccess', "<IfModule mod_authz_core.c>\nRequire all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\nDeny from all\n</IfModule>\n");
    file_put_contents(WK_DATA . '/index.html', '');
  }
  if (!file_exists(WK_UPLOADS . '/.htaccess')) file_put_contents(WK_UPLOADS . '/.htaccess', "<FilesMatch \"\\.(php|phtml|phar|html?)$\">\nRequire all denied\n</FilesMatch>\n");
}

// Standardinhalte = der Kartenentwurf aus dem Video
function wk_defaults(): array {
  return [
    'names' => ['a' => 'Name 1', 'b' => 'Name 2', 'joiner' => '&'],
    'families' => "The\nour two\nfamilies",
    'date' => '2027-09-12T17:00',
    'tz' => 'Europe/Rome',
    'texts' => [
      'tap' => 'Tap to unlock',
      'weddingOf' => 'The wedding of',
      'inviteLead' => "joyfully invite you to celebrate\nthe wedding of",
      'inviteBody' => "as they begin their new\nchapter together.\nYour presence would make this\nspecial day even more meaningful.",
      'quote' => "“Therefore what God has joined\ntogether, let no man put\nasunder.”",
      'quoteRef' => 'MARK 10:9',
      'timeLeft' => 'Time left',
      'units' => 'days,hours,minutes,seconds',
      'timeline' => 'Timeline',
      'dressTitle' => 'Dress code',
      'dressText' => "We kindly ask you to\nwear elegant attire\nin the colours of the palette below.",
      'rsvpTitle' => 'RSVP',
      'rsvpText' => "Please confirm your presence by\nAugust 12",
      'rsvpName' => 'First Name, Last Name',
      'rsvpGuests' => 'Number of guests',
      'rsvpYes' => 'I’ll be there with joy',
      'rsvpNo' => 'I won’t be able to attend',
      'rsvpNote' => 'A message for the couple (optional)',
      'rsvpButton' => 'Confirm',
      'rsvpThanks' => 'Thank you! We received your answer.',
      'mapTitle' => 'Location',
      'mapButton' => 'Open in Google Maps',
      'closing' => 'We look forward to seeing you',
      'footer' => '',
    ],
    'events' => [
      ['title' => 'Reception', 'time' => '17:00', 'place' => 'Villa Condulmer', 'address' => "Address: Via Preganziol 1, 31021 Zerman\nTV, Italy", 'map' => 'Villa Condulmer, Via Preganziol 1, 31021 Zerman TV, Italy', 'button' => 'View on map'],
    ],
    'palette' => ['#e6d3c1', '#c9ab8b', '#9fae9c', '#7f9c88'],
    'map' => ['query' => 'Villa Condulmer, Via Preganziol 1, 31021 Zerman TV, Italy', 'zoom' => 15],
    'type' => ['all' => ['font' => '', 'size' => 100, 'weight' => 0], 'styles' => []],
    'vendors' => [
      'layout' => 'stack',
      'artist' => ['show' => true, 'label' => 'Live Music', 'name' => '', 'image' => ''],
      'photographer' => ['show' => true, 'label' => 'Photography', 'name' => '', 'image' => ''],
    ],
    'show' => ['vendors' => false, 'countdown' => true, 'quote' => true, 'photo' => true, 'timeline' => true, 'dresscode' => true, 'rsvp' => true, 'map' => true, 'music' => true, 'sparkles' => true],
    'theme' => ['palette' => 'blush', 'light' => 'candle', 'glow' => 60],
    'images' => [
      'photo' => '', 'medallion' => 'img/medallion.webp', 'key' => 'img/key.webp', 'bow' => 'img/bow.webp',
      'heroBg' => 'img/hero-bg.jpg', 'chandelier' => 'img/chandelier.webp', 'garland' => 'img/garland.webp',
      'venue' => 'img/villa.webp', 'dresscode' => 'img/dresscode.jpg', 'column' => 'img/column.webp', 'clouds' => 'img/clouds.jpg',
    ],
    'music' => 'music.mp3',
  ];
}

function wk_merge(array $base, array $over): array {
  foreach ($over as $k => $v) {
    if (is_array($v) && isset($base[$k]) && is_array($base[$k]) && array_keys($base[$k]) !== range(0, count($base[$k]) - 1)) $base[$k] = wk_merge($base[$k], $v);
    else $base[$k] = $v;
  }
  return $base;
}

function wk_config(): array {
  $f = WK_DATA . '/config.json';
  $saved = is_file($f) ? (json_decode((string) file_get_contents($f), true) ?: []) : [];
  return wk_merge(wk_defaults(), $saved);
}

function wk_save_config(array $cfg): void {
  file_put_contents(WK_DATA . '/config.json', json_encode($cfg, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT), LOCK_EX);
}

// ---------- Bereinigung der Eingaben aus dem Dashboard ----------
function wk_str($v, int $max = 600): string { return is_string($v) || is_numeric($v) ? mb_substr(trim(str_replace("\r", '', (string) $v)), 0, $max) : ''; }
function wk_color($v): string { return preg_match('/^#[0-9a-fA-F]{6}$/', (string) $v) ? strtolower($v) : '#cccccc'; }
function wk_asset($v): string {
  $v = (string) $v;
  return preg_match('#^(img/[a-z0-9_.-]+|uploads/[A-Za-z0-9]+\.(jpg|png|webp))$#', $v) || $v === '' ? $v : '';
}
const WK_PALETTES = ['blush', 'champagne', 'ivory', 'sage', 'lavender', 'dustyblue', 'terracotta', 'noir'];
const WK_LIGHTS = ['candle', 'daylight', 'golden', 'moonlight', 'pearl', 'dusk'];

// Schriftart, Größe (Prozent) und Stärke eines Textes
function wk_style($s): array {
  $s = is_array($s) ? $s : [];
  $font = (string) ($s['font'] ?? '');
  $weight = (int) ($s['weight'] ?? 0);
  return ['font' => preg_match('/^[A-Za-z0-9 ]{0,40}$/', $font) ? $font : '',
    'size' => max(50, min(220, (int) ($s['size'] ?? 100))),
    'weight' => in_array($weight, [300, 400, 500, 600, 700], true) ? $weight : 0];
}

function wk_clean(array $in): array {
  $d = wk_defaults(); $o = [];
  $o['names'] = ['a' => wk_str($in['names']['a'] ?? '', 40), 'b' => wk_str($in['names']['b'] ?? '', 40), 'joiner' => wk_str($in['names']['joiner'] ?? '&', 5) ?: '&'];
  $o['families'] = wk_str($in['families'] ?? '', 200);
  $o['date'] = preg_match('/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/', (string) ($in['date'] ?? '')) ? $in['date'] : $d['date'];
  $o['tz'] = in_array($in['tz'] ?? '', timezone_identifiers_list(), true) ? $in['tz'] : $d['tz'];
  foreach ($d['texts'] as $k => $_) $o['texts'][$k] = wk_str($in['texts'][$k] ?? '', 600);
  $o['events'] = [];
  foreach (array_slice((array) ($in['events'] ?? []), 0, 8) as $e) {
    if (!is_array($e)) continue;
    $o['events'][] = ['title' => wk_str($e['title'] ?? '', 80), 'time' => wk_str($e['time'] ?? '', 20), 'place' => wk_str($e['place'] ?? '', 120),
      'address' => wk_str($e['address'] ?? '', 300), 'map' => wk_str($e['map'] ?? '', 300), 'button' => wk_str($e['button'] ?? '', 40), 'image' => wk_asset($e['image'] ?? '')];
  }
  $o['type'] = ['all' => wk_style($in['type']['all'] ?? []), 'styles' => []];
  foreach (array_slice((array) ($in['type']['styles'] ?? []), 0, 80, true) as $k => $s) {
    if (preg_match('/^[A-Za-z]{1,30}$/', (string) $k)) $o['type']['styles'][$k] = wk_style($s);
  }
  $o['vendors'] = ['layout' => ($in['vendors']['layout'] ?? '') === 'side' ? 'side' : 'stack'];
  foreach (['artist', 'photographer'] as $k) {
    $v = $in['vendors'][$k] ?? [];
    $o['vendors'][$k] = ['show' => !empty($v['show']), 'label' => wk_str($v['label'] ?? '', 60), 'name' => wk_str($v['name'] ?? '', 80), 'image' => wk_asset($v['image'] ?? '')];
  }
  $o['palette'] = array_map('wk_color', array_slice((array) ($in['palette'] ?? []), 0, 8));
  $o['map'] = ['query' => wk_str($in['map']['query'] ?? '', 300), 'zoom' => max(3, min(20, (int) ($in['map']['zoom'] ?? 15)))];
  foreach ($d['show'] as $k => $_) $o['show'][$k] = !empty($in['show'][$k]);
  $o['theme'] = ['palette' => in_array($in['theme']['palette'] ?? '', WK_PALETTES, true) ? $in['theme']['palette'] : 'blush',
    'light' => in_array($in['theme']['light'] ?? '', WK_LIGHTS, true) ? $in['theme']['light'] : 'candle',
    'glow' => max(0, min(100, (int) ($in['theme']['glow'] ?? 60)))];
  foreach ($d['images'] as $k => $_) $o['images'][$k] = wk_asset($in['images'][$k] ?? $d['images'][$k]);
  $o['music'] = preg_match('#^(music\.mp3|uploads/[A-Za-z0-9]+\.mp3)$#', (string) ($in['music'] ?? '')) ? $in['music'] : 'music.mp3';
  return $o;
}

// ---------- Anmeldung (ein Passwort für das Dashboard) ----------
function wk_session(): void {
  if (session_status() === PHP_SESSION_NONE) {
    session_name('wk_admin');
    session_set_cookie_params(['lifetime' => 0, 'path' => '/', 'httponly' => true, 'samesite' => 'Strict', 'secure' => !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off']);
    session_start();
  }
}
function wk_pass_file(): string { return WK_DATA . '/admin.php'; }
function wk_has_password(): bool { return is_file(wk_pass_file()); }
function wk_set_password(string $pw): void {
  file_put_contents(wk_pass_file(), "<?php return " . var_export(['hash' => password_hash($pw, PASSWORD_DEFAULT)], true) . ";\n", LOCK_EX);
}
function wk_check_password(string $pw): bool { $c = require wk_pass_file(); return password_verify($pw, $c['hash'] ?? ''); }
function wk_logged_in(): bool { wk_session(); return !empty($_SESSION['wk_ok']); }
function wk_csrf(): string { wk_session(); if (empty($_SESSION['wk_csrf'])) $_SESSION['wk_csrf'] = bin2hex(random_bytes(24)); return $_SESSION['wk_csrf']; }
function wk_check_csrf(): bool { wk_session(); $t = $_SERVER['HTTP_X_CSRF'] ?? ($_POST['csrf'] ?? ''); return is_string($t) && !empty($_SESSION['wk_csrf']) && hash_equals($_SESSION['wk_csrf'], $t); }

// Einfache Bremse gegen Massenanfragen (Datei-basiert, Shared Hosting)
function wk_rate(string $name, int $max, int $window): bool {
  $f = WK_DATA . '/rate.json'; $now = time(); $ip = substr((string) ($_SERVER['REMOTE_ADDR'] ?? ''), 0, 64);
  $r = is_file($f) ? (json_decode((string) file_get_contents($f), true) ?: []) : [];
  foreach ($r as $k => $v) if ($v['t'] < $now - 3600) unset($r[$k]);
  $k = "$name|$ip"; $e = $r[$k] ?? ['n' => 0, 't' => $now];
  if ($e['t'] < $now - $window) $e = ['n' => 0, 't' => $now];
  $e['n']++; $r[$k] = $e;
  file_put_contents($f, json_encode($r), LOCK_EX);
  return $e['n'] <= $max;
}

// ---------- Bild-/Audio-Upload: Format am Inhalt prüfen, zufälliger Name ----------
function wk_store_upload(array $f, bool $audio = false): string {
  if (($f['error'] ?? 1) !== UPLOAD_ERR_OK) throw new RuntimeException('Upload fehlgeschlagen.');
  if ($f['size'] > ($audio ? 15 * 1024 * 1024 : WK_MAX_UPLOAD)) throw new RuntimeException('Datei ist zu groß.');
  $head = (string) file_get_contents($f['tmp_name'], false, null, 0, 16);
  if ($audio) {
    $ok = substr($head, 0, 3) === 'ID3' || (ord($head[0] ?? "\0") === 0xFF && (ord($head[1] ?? "\0") & 0xE0) === 0xE0);
    if (!$ok) throw new RuntimeException('Bitte eine MP3-Datei wählen.');
    $ext = 'mp3';
  } else {
    if (strncmp($head, "\x89PNG", 4) === 0) $ext = 'png';
    elseif (strncmp($head, "\xFF\xD8\xFF", 3) === 0) $ext = 'jpg';
    elseif (substr($head, 0, 4) === 'RIFF' && substr($head, 8, 4) === 'WEBP') $ext = 'webp';
    else throw new RuntimeException('Erlaubt sind JPG, PNG und WebP.');
    if (!@getimagesize($f['tmp_name'])) throw new RuntimeException('Bild ist beschädigt.');
  }
  $name = bin2hex(random_bytes(12)) . '.' . $ext;
  if (!move_uploaded_file($f['tmp_name'], WK_UPLOADS . '/' . $name)) throw new RuntimeException('Speichern fehlgeschlagen.');
  return 'uploads/' . $name;
}

// ---------- Zusagen ----------
function wk_rsvps(): array { $f = WK_DATA . '/rsvp.json'; return is_file($f) ? (json_decode((string) file_get_contents($f), true) ?: []) : []; }
function wk_save_rsvps(array $r): void { file_put_contents(WK_DATA . '/rsvp.json', json_encode(array_values($r), JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT), LOCK_EX); }

function wk_json($data, int $code = 200): void {
  http_response_code($code); header('Content-Type: application/json; charset=utf-8'); header('Cache-Control: no-store');
  echo json_encode($data, JSON_UNESCAPED_UNICODE); exit;
}
function e($v): string { return htmlspecialchars((string) $v, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); }
