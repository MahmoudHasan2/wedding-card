<?php
// Digitale Hochzeitskarte – nur für Handy-Bildschirme gestaltet.
define('WK', true);
require __DIR__ . '/lib.php';
wk_boot();
$cfg = wk_config();
$preview = isset($_GET['preview']);
$names = trim($cfg['names']['a'] . ' ' . $cfg['names']['joiner'] . ' ' . $cfg['names']['b']);
$d = DateTime::createFromFormat('Y-m-d\TH:i', $cfg['date']) ?: new DateTime();
$ogImg = $cfg['images']['photo'] ?: $cfg['images']['medallion'];
$base = (isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off' ? 'https' : 'http') . '://' . preg_replace('/[^A-Za-z0-9.:-]/', '', $_SERVER['HTTP_HOST'] ?? 'localhost') . rtrim(dirname($_SERVER['SCRIPT_NAME'] ?? '/'), '/\\') . '/';
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: strict-origin-when-cross-origin');
if (!$preview) header('X-Frame-Options: SAMEORIGIN');
?><!doctype html>
<html lang="en" data-palette="<?= e($cfg['theme']['palette']) ?>" data-light="<?= e($cfg['theme']['light']) ?>">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#f4ebe8">
<title><?= e($names) ?> · <?= e($d->format('d.m.Y')) ?></title>
<meta name="description" content="<?= e($cfg['texts']['weddingOf'] . ' ' . $names) ?>">
<meta property="og:title" content="<?= e($names) ?> · <?= e($d->format('d.m.Y')) ?>">
<meta property="og:description" content="<?= e($cfg['texts']['weddingOf'] . ' ' . $names) ?>">
<meta property="og:image" content="<?= e($base . $ogImg) ?>">
<meta property="og:type" content="website">
<meta name="robots" content="noindex">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400&family=Pinyon+Script&display=swap" rel="stylesheet">
<link rel="preload" as="image" href="<?= e($cfg['images']['medallion']) ?>">
<link rel="preload" as="image" href="<?= e($cfg['images']['key']) ?>">
<link rel="stylesheet" href="card.css?v=<?= filemtime(__DIR__ . '/card.css') ?>">
<style id="typeCss"></style>
</head>
<body class="locked<?= $preview ? ' is-preview' : '' ?>">
<div class="light" aria-hidden="true"><span></span></div>
<canvas class="dust" id="dust" aria-hidden="true"></canvas>
<button class="music" id="music" aria-label="Music on/off" hidden><span></span><span></span><span></span><span></span></button>
<audio id="audio" loop preload="none"></audio>

<div class="intro" id="intro" role="button" tabindex="0" aria-label="Tap to unlock the invitation">
  <div class="intro-stage" id="stage">
    <div class="medallion" id="medallion" aria-hidden="true">
      <div class="khole" id="khole"></div>
      <img id="medImg" alt="" width="600" height="890">
      <i class="shine"></i>
    </div>
    <div class="bloom" id="bloom"></div>
    <div class="key-clip" id="kclip"><div class="key-wrap" id="keyWrap"><img class="key" id="key" alt="" width="900" height="284"><i class="shine"></i></div></div>
    <img class="bow" id="bow" alt="" width="248" height="283">
  </div>
  <div class="intro-names">
    <h1 id="introNames"></h1>
    <p id="introTap"></p>
  </div>
</div>

<main class="card" id="card"></main>
<div class="lightbox" id="lightbox" hidden><img alt=""></div>

<script id="cfg" type="application/json"><?= json_encode($cfg, JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP) ?></script>
<script src="fonts.js?v=<?= filemtime(__DIR__ . '/fonts.js') ?>"></script>
<script src="card.js?v=<?= filemtime(__DIR__ . '/card.js') ?>"></script>
</body>
</html>
