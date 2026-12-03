<?php
// Dashboard der Hochzeitskarte.
define('WK', true);
require __DIR__ . '/lib.php';
wk_boot();
wk_session();
header('X-Frame-Options: DENY');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

$err = '';
if (isset($_GET['logout'])) { $_SESSION = []; session_destroy(); header('Location: admin.php'); exit; }
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST' && isset($_POST['password'])) {
  $pw = (string) $_POST['password'];
  if (!wk_rate('login', 10, 900)) $err = 'Zu viele Versuche. Bitte 15 Minuten warten.';
  elseif (!wk_has_password()) {
    if (strlen($pw) < 8) $err = 'Das Passwort braucht mindestens 8 Zeichen.';
    elseif ($pw !== (string) ($_POST['password2'] ?? '')) $err = 'Die Passwörter stimmen nicht überein.';
    else { wk_set_password($pw); session_regenerate_id(true); $_SESSION['wk_ok'] = 1; header('Location: admin.php'); exit; }
  } elseif (wk_check_password($pw)) { session_regenerate_id(true); $_SESSION['wk_ok'] = 1; header('Location: admin.php'); exit; }
  else $err = 'Falsches Passwort.';
}

if (!wk_logged_in()) { $setup = !wk_has_password(); ?>
<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>Dashboard · Anmelden</title><link rel="stylesheet" href="admin.css?v=<?= filemtime(__DIR__ . '/admin.css') ?>"></head>
<body class="login"><form method="post" class="login-card">
  <div class="logo">✦</div><h1><?= $setup ? 'Dashboard einrichten' : 'Willkommen zurück' ?></h1>
  <p class="muted"><?= $setup ? 'Lege ein Passwort für das Dashboard dieser Karte fest.' : 'Melde dich an, um die Karte zu bearbeiten.' ?></p>
  <?php if ($err): ?><p class="alert"><?= e($err) ?></p><?php endif; ?>
  <label>Passwort<input type="password" name="password" required minlength="8" autocomplete="<?= $setup ? 'new-password' : 'current-password' ?>" autofocus></label>
  <?php if ($setup): ?><label>Passwort wiederholen<input type="password" name="password2" required minlength="8" autocomplete="new-password"></label><?php endif; ?>
  <button class="btn primary"><?= $setup ? 'Einrichten' : 'Anmelden' ?></button>
</form></body></html>
<?php exit; }
$cfg = wk_config();
?><!doctype html>
<html lang="de">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>Dashboard · Hochzeitskarte</title>
<link rel="stylesheet" href="admin.css?v=<?= filemtime(__DIR__ . '/admin.css') ?>">
</head>
<body>
<header class="top">
  <div class="brand">✦ <span>Hochzeitskarte</span></div>
  <div class="top-actions">
    <span class="status" id="status">Alles gespeichert</span>
    <button class="btn ghost" id="copyLink" type="button">Link kopieren</button>
    <a class="btn ghost" href="./" target="_blank" rel="noopener">Karte öffnen ↗</a>
    <button class="btn primary" id="save" type="button">Speichern</button>
    <a class="logout" href="admin.php?logout=1" title="Abmelden">⎋</a>
  </div>
</header>
<div class="layout">
  <nav class="tabs" id="tabs">
    <button data-tab="couple" class="on"><b>♡</b>Paar &amp; Texte</button>
    <button data-tab="fonts"><b>A</b>Schriften</button>
    <button data-tab="vendors"><b>★</b>Künstler &amp; Fotograf</button>
    <button data-tab="images"><b>▣</b>Fotos &amp; Bilder</button>
    <button data-tab="events"><b>◷</b>Ablauf &amp; Ort</button>
    <button data-tab="sections"><b>☰</b>Abschnitte</button>
    <button data-tab="theme"><b>◐</b>Farben &amp; Licht</button>
    <button data-tab="music"><b>♪</b>Musik</button>
    <button data-tab="rsvp"><b>✓</b>Zusagen <i id="rsvpCount"></i></button>
    <button data-tab="settings"><b>⚙</b>Einstellungen</button>
  </nav>
  <main class="panel" id="panel"></main>
  <aside class="preview">
    <div class="phone"><div class="notch"></div><iframe id="pv" src="index.php?preview=1#open" title="Vorschau"></iframe></div>
    <div class="pv-actions"><button class="btn ghost small" id="replay" type="button">↻ Intro abspielen</button><button class="btn ghost small" id="top" type="button">⤒ nach oben</button></div>
  </aside>
</div>
<div class="toast" id="toast"></div>
<script id="cfg" type="application/json"><?= json_encode($cfg, JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP) ?></script>
<script>window.WK_CSRF = <?= json_encode(wk_csrf()) ?>;</script>
<script src="fonts.js?v=<?= filemtime(__DIR__ . '/fonts.js') ?>"></script>
<script src="admin.js?v=<?= filemtime(__DIR__ . '/admin.js') ?>"></script>
</body>
</html>
