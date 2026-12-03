/* Dashboard der Hochzeitskarte: Formulare, Uploads, Live-Vorschau, Zusagen. */
(function () {
  'use strict';
  var cfg = JSON.parse(document.getElementById('cfg').textContent);
  // Leere PHP-Objekte kommen als [] an → in echte Objekte wandeln
  function normalize(c) {
    if (!c.type.styles || Array.isArray(c.type.styles)) c.type.styles = {};
    return c;
  }
  var saved = JSON.stringify(normalize(cfg));
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var panel = $('#panel'), pv = $('#pv'), tab = 'couple';

  var DEF_IMG = { medallion: 'img/medallion.webp', key: 'img/key.webp', bow: 'img/bow.webp', heroBg: 'img/hero-bg.jpg', chandelier: 'img/chandelier.webp', garland: 'img/garland.webp', venue: 'img/villa.webp', dresscode: 'img/dresscode.jpg', column: 'img/column.webp', clouds: 'img/clouds.jpg', photo: '' };
  var IMGS = [
    ['photo', 'Foto des Brautpaars', 'Erscheint im goldenen Oval. Hochformat, Gesichter mittig.'],
    ['medallion', 'Schloss (Medaillon)', 'PNG mit transparentem Hintergrund, Schlüsselloch in der Mitte frei.'],
    ['key', 'Schlüssel', 'PNG transparent, Griff links, Bart rechts.'],
    ['bow', 'Schlüsselgriff', 'Der Griff allein – erscheint beim Drehen im Schloss.'],
    ['heroBg', 'Hintergrund Startseite', 'Hochformat (z. B. Bögen & Wolken).'],
    ['chandelier', 'Kronleuchter', 'PNG transparent, Aufhängung oben mittig.'],
    ['garland', 'Girlande', 'PNG transparent, Querformat.'],
    ['venue', 'Bild des Ortes', 'Wird beim ersten Programmpunkt gezeigt.'],
    ['dresscode', 'Dresscode-Bild', 'Querformat mit Gästen in den Farben.'],
    ['column', 'Säule', 'PNG transparent, wird links und rechts gespiegelt gezeigt.'],
    ['clouds', 'Hintergrund Abschluss', 'Wolken / Himmel, Hochformat.']
  ];
  var PALETTES = [
    ['blush', 'Blush', 'Puderrosa & Gold', ['#f5ece9', '#ecd6d0', '#b98a57', '#8b6a55']],
    ['champagne', 'Champagner', 'Warm & festlich', ['#f5eee3', '#ead9c0', '#b48a50', '#84694d']],
    ['ivory', 'Elfenbein', 'Klassisch hell', ['#f7f4ee', '#ece6db', '#a8885a', '#7a6b5c']],
    ['sage', 'Salbei', 'Natürlich & grün', ['#eef1ea', '#d6dfcf', '#a98f5e', '#5f6f5d']],
    ['lavender', 'Lavendel', 'Zart & verträumt', ['#f1edf5', '#ddd3e6', '#b0946a', '#6e5f80']],
    ['dustyblue', 'Taubenblau', 'Kühl & elegant', ['#edf1f5', '#d3dde8', '#a98d62', '#5a6b80']],
    ['terracotta', 'Terrakotta', 'Mediterran', ['#f6ebe3', '#e9cbb6', '#b07a4c', '#8a5a42']],
    ['noir', 'Noir & Gold', 'Dunkel & luxuriös', ['#1c1918', '#2c2624', '#d9b47c', '#eadfcf']]
  ];
  var LIGHTS = [
    ['candle', 'Kerzenschein', 'warmes Licht von oben', 'radial-gradient(circle at 50% 20%,#ffd59a,#f3d6c8 70%)'],
    ['daylight', 'Tageslicht', 'klar & hell', 'linear-gradient(#ffffff,#f1ece8)'],
    ['golden', 'Goldene Stunde', 'Sonnenuntergang', 'linear-gradient(160deg,#ffb877,#f6a5a0 60%,#ffd9a8)'],
    ['moonlight', 'Mondschein', 'kühl & ruhig', 'radial-gradient(circle at 50% 15%,#e6ecff,#8f9cc4)'],
    ['pearl', 'Perlmutt', 'schimmernd', 'linear-gradient(120deg,#fff0fa,#ebf5ff,#fffaeb,#f5ebff)'],
    ['dusk', 'Abenddämmerung', 'rosa-violett', 'linear-gradient(0deg,#c27fb4,#ffc4a8 60%,#fff)']
  ];
  var SECTIONS = [
    ['vendors', 'Künstler & Fotograf', 'Direkt unter der Startseite'], ['countdown', 'Countdown', 'Tage, Stunden, Minuten bis zur Feier'], ['photo', 'Foto des Paares', 'Goldenes Oval'],
    ['quote', 'Zitat', 'Spruch unter dem Foto'], ['timeline', 'Ablauf', 'Programmpunkte mit Ort'],
    ['dresscode', 'Dresscode', 'Farben & Bild'], ['rsvp', 'Zusage (RSVP)', 'Formular für Gäste'],
    ['map', 'Karte des Ortes', 'Google-Karte am Ende der Einladung'], ['music', 'Musik', 'Musik-Knopf oben links'],
    ['sparkles', 'Goldstaub', 'schwebende Funken']
  ];
  var TEXTS = [
    ['Startseite', [['tap', 'Hinweis unter dem Schlüssel'], ['weddingOf', 'Überschrift über den Namen']]],
    ['Einladung', [['inviteLead', 'Text vor den Namen', 1], ['inviteBody', 'Text nach den Namen', 1]]],
    ['Zitat', [['quote', 'Zitat', 1], ['quoteRef', 'Quelle']]],
    ['Countdown & Ablauf', [['timeLeft', 'Überschrift Countdown'], ['units', 'Einheiten (Komma-getrennt)'], ['timeline', 'Überschrift Ablauf']]],
    ['Dresscode', [['dressTitle', 'Überschrift'], ['dressText', 'Text', 1]]],
    ['Zusage', [['rsvpTitle', 'Überschrift'], ['rsvpText', 'Text', 1], ['rsvpName', 'Feld Name'], ['rsvpGuests', 'Feld Anzahl Gäste'], ['rsvpYes', 'Antwort Ja'], ['rsvpNo', 'Antwort Nein'], ['rsvpNote', 'Feld Nachricht'], ['rsvpButton', 'Knopf'], ['rsvpThanks', 'Danke-Text']]],
    ['Karte & Abschluss', [['mapTitle', 'Überschrift Karte'], ['mapButton', 'Knopf Karte'], ['closing', 'Schlusssatz'], ['footer', 'Fußzeile (optional)', 1]]]
  ];

  /* ---------- Hilfen ---------- */
  function get(path) { return path.split('.').reduce(function (o, k) { return o == null ? o : o[k]; }, cfg); }
  function set(path, v) { var ks = path.split('.'), o = cfg; ks.slice(0, -1).forEach(function (k) { o = o[k]; }); o[ks[ks.length - 1]] = v; changed(); }
  function field(path, label, multi, type, hint) {
    var v = get(path); v = v == null ? '' : v;
    return '<label class="f">' + esc(label) + (multi ? '<textarea data-p="' + path + '" rows="3">' + esc(v) + '</textarea>' : '<input data-p="' + path + '" type="' + (type || 'text') + '" value="' + esc(v) + '">') + (hint ? '<small>' + esc(hint) + '</small>' : '') + '</label>';
  }
  function toggle(path, title, sub) {
    return '<label class="tg"><span><b>' + esc(title) + '</b><small>' + esc(sub) + '</small></span><span class="sw"><input type="checkbox" data-p="' + path + '" ' + (get(path) ? 'checked' : '') + '><i></i></span></label>';
  }
  var toastT;
  function toast(msg, err) { var t = $('#toast'); t.textContent = msg; t.className = 'toast show' + (err ? ' err' : ''); clearTimeout(toastT); toastT = setTimeout(function () { t.className = 'toast'; }, 2600); }
  function api(a, opt) {
    opt = opt || {}; opt.headers = Object.assign({ 'X-CSRF': window.WK_CSRF }, opt.headers || {}); opt.credentials = 'same-origin';
    return fetch('api.php?a=' + a, opt).then(function (r) { return r.json().catch(function () { return { ok: false, error: 'Serverfehler (' + r.status + ')' }; }); });
  }

  /* ---------- Live-Vorschau & Speichern ---------- */
  var pvT;
  function push(replay) { clearTimeout(pvT); pvT = setTimeout(function () { try { pv.contentWindow.postMessage({ type: 'wk-config', config: cfg, replay: !!replay }, location.origin); } catch (_) {} }, 120); }
  function changed() {
    var dirty = JSON.stringify(cfg) !== saved;
    $('#status').textContent = dirty ? 'Ungespeicherte Änderungen' : 'Alles gespeichert';
    $('#status').classList.toggle('dirty', dirty);
    push();
  }
  $('#save').addEventListener('click', function () {
    var b = this; b.disabled = true;
    api('config', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cfg) }).then(function (j) {
      b.disabled = false;
      if (!j.ok) return toast(j.error || 'Speichern fehlgeschlagen', true);
      cfg = normalize(j.config); saved = JSON.stringify(cfg); changed(); toast('Gespeichert ✓ – die Karte ist aktualisiert');
    });
  });
  addEventListener('keydown', function (e) { if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); $('#save').click(); } });
  addEventListener('beforeunload', function (e) { if (JSON.stringify(cfg) !== saved) { e.preventDefault(); e.returnValue = ''; } });
  $('#replay').onclick = function () { pv.src = 'index.php?preview=1&r=' + Date.now(); };
  $('#top').onclick = function () { try { pv.contentWindow.scrollTo({ top: 0, behavior: 'smooth' }); } catch (_) {} };
  pv.addEventListener('load', function () { push(); });
  $('#copyLink').onclick = function () {
    var url = location.href.replace(/admin\.php.*$/, '');
    (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(function () { toast('Link kopiert: ' + url); }, function () { prompt('Link zur Karte:', url); });
  };

  /* ---------- Upload ---------- */
  function upload(file, kind) {
    var fd = new FormData(); fd.append('file', file); fd.append('kind', kind || 'image');
    return api('upload', { method: 'POST', body: fd });
  }

  /* ---------- Schriften ---------- */
  var WEIGHTS = [[0, 'Standard'], [300, 'Leicht'], [400, 'Normal'], [500, 'Mittel'], [600, 'Halbfett'], [700, 'Fett']];
  function styleOf(key) { return (key === 'all' ? cfg.type.all : cfg.type.styles[key]) || { font: '', size: 100, weight: 0 }; }
  function fontOptions(sel, emptyLabel) {
    var group = function (label, list) { return '<optgroup label="' + label + '">' + list.map(function (f) { return '<option value="' + f + '"' + (f === sel ? ' selected' : '') + ' style="font-family:' + WKFonts.stack(f) + '">' + f + '</option>'; }).join('') + '</optgroup>'; };
    return '<option value="">' + emptyLabel + '</option>' + group('العربية · Arabisch', WKFonts.ARABIC) + group('Deutsch / Englisch', WKFonts.LATIN);
  }
  function sample(key) { var f = styleOf(key).font || cfg.type.all.font; if (f) WKFonts.load([f]); return f ? WKFonts.stack(f) : 'inherit'; }
  function fontRow(key, label) {
    var s = styleOf(key);
    return '<div class="fr" data-key="' + key + '"><div class="fr-head"><b>' + esc(label) + '</b><span class="sample" style="font-family:' + esc(sample(key)) + ';font-weight:' + (s.weight || 400) + '">Liebe Grüße · أهلاً وسهلاً · Abc</span></div>' +
      '<div class="fr-ctl"><select data-fs="font">' + fontOptions(s.font, key === 'all' ? 'Design-Schrift' : 'Wie allgemein') + '</select>' +
      '<select data-fs="weight">' + WEIGHTS.map(function (w) { return '<option value="' + w[0] + '"' + (+s.weight === w[0] ? ' selected' : '') + '>' + w[1] + '</option>'; }).join('') + '</select>' +
      '<div class="range"><input type="range" min="50" max="220" step="5" data-fs="size" value="' + s.size + '"><b>' + s.size + '%</b></div>' +
      '<button class="btn small ghost" data-freset="' + key + '" title="Zurücksetzen">↺</button></div></div>';
  }
  function setStyle(el) {
    var row = el.closest('.fr'), key = row.dataset.key, prop = el.dataset.fs;
    var s = Object.assign({}, styleOf(key));
    s[prop] = prop === 'font' ? el.value : +el.value;
    if (key === 'all') cfg.type.all = s; else cfg.type.styles[key] = s;
    if (prop === 'size') row.querySelector('.range b').textContent = el.value + '%';
    if (key === 'all' && prop === 'font') return changed(), show(tab);
    var sm = row.querySelector('.sample'); sm.style.fontFamily = sample(key); sm.style.fontWeight = s.weight || 400;
    changed();
  }

  /* ---------- Reiter ---------- */
  var views = {
    couple: function () {
      return '<div class="box"><h2>Das Brautpaar</h2><p class="muted">Namen erscheinen auf dem Schloss, auf der Startseite, in der Einladung und am Ende.</p>' +
        '<div class="grid3">' + field('names.a', 'Name 1') + field('names.joiner', 'Verbinder') + field('names.b', 'Name 2') + '</div>' +
        field('families', 'Familien (Zeilenumbruch = neue Zeile)', 1) +
        '<div class="grid2">' + field('date', 'Datum & Uhrzeit der Feier', 0, 'datetime-local', 'Steuert den Countdown und das Datum auf der Karte.') +
        '<label class="f">Zeitzone<select data-p="tz">' + ['Europe/Berlin', 'Europe/Rome', 'Europe/Vienna', 'Europe/Zurich', 'Europe/Paris', 'Europe/London', 'Europe/Istanbul', 'Asia/Beirut', 'Asia/Damascus', 'Asia/Dubai', 'Asia/Riyadh', 'Africa/Cairo', 'America/New_York'].map(function (z) { return '<option ' + (cfg.tz === z ? 'selected' : '') + '>' + z + '</option>'; }).join('') + '</select></label></div></div>' +
        TEXTS.map(function (g) { return '<div class="box"><h2>' + esc(g[0]) + '</h2>' + g[1].map(function (t) { return field('texts.' + t[0], t[1], t[2]); }).join('') + '</div>'; }).join('');
    },
    fonts: function () {
      return '<div class="box"><h2>Alle Texte</h2><p class="muted">Gilt für die ganze Karte. Jede Zeile unten kann das einzeln überschreiben.</p>' + fontRow('all', 'Allgemeine Schrift') + '</div>' +
        WKFonts.GROUPS.map(function (g) { return '<div class="box"><h2>' + esc(g[0]) + '</h2>' + g[1].map(function (e) { return fontRow(e[0], e[1]); }).join('') + '</div>'; }).join('');
    },
    vendors: function () {
      var one = function (k, title) {
        var v = cfg.vendors[k];
        return '<div class="box"><h2>' + title + '</h2>' + toggle('vendors.' + k + '.show', title + ' anzeigen', 'Name und/oder Foto') +
          '<div class="grid2">' + field('vendors.' + k + '.label', 'Bezeichnung') + field('vendors.' + k + '.name', 'Name') + '</div>' +
          '<div class="row" style="margin-top:12px;display:flex;align-items:center;gap:10px">' + (v.image ? '<img src="' + esc(v.image) + '" alt="" style="height:64px;width:64px;object-fit:cover;border-radius:50%">' : '') +
          '<label class="btn small up">' + (v.image ? 'Foto ersetzen' : 'Foto hochladen') + '<input type="file" accept="image/jpeg,image/png,image/webp" data-vimg="' + k + '"></label>' +
          (v.image ? '<button class="btn small ghost" data-vrm="' + k + '">Foto entfernen</button>' : '') + '</div></div>';
      };
      return '<div class="box"><h2>Künstler &amp; Fotograf</h2><p class="muted">Erscheint direkt unter der Startseite mit den Namen. Ohne Name und Foto bleibt der Eintrag unsichtbar.</p>' +
        toggle('show.vendors', 'Abschnitt anzeigen', 'Ganzen Abschnitt ein-/ausblenden') +
        '<label class="f">Anordnung<select data-p="vendors.layout"><option value="stack"' + (cfg.vendors.layout !== 'side' ? ' selected' : '') + '>Untereinander</option><option value="side"' + (cfg.vendors.layout === 'side' ? ' selected' : '') + '>Nebeneinander</option></select></label></div>' +
        one('artist', 'Sänger / Künstler') + one('photographer', 'Fotograf');
    },
    images: function () {
      return '<div class="box"><h2>Fotos &amp; Bilder</h2><p class="muted">Jedes Bild kann ersetzt werden. JPG, PNG oder WebP bis 8 MB. „Original“ stellt das Design-Bild wieder her.</p><div class="imgs">' +
        IMGS.map(function (m, i) {
          var src = cfg.images[m[0]];
          return '<div class="slot' + (i === 0 ? ' feature' : '') + '"><div class="thumb' + (i === 0 ? ' big' : '') + '">' + (src ? '<img src="' + esc(src) + '" alt="">' : '<span class="muted">kein Bild</span>') + '</div>' +
            '<div class="meta"><b>' + esc(m[1]) + '</b><small>' + esc(m[2]) + '</small><div class="row"><label class="btn small up">Hochladen<input type="file" accept="image/jpeg,image/png,image/webp" data-img="' + m[0] + '"></label>' +
            (src !== DEF_IMG[m[0]] ? '<button class="btn small ghost" data-reset="' + m[0] + '">' + (m[0] === 'photo' ? 'Entfernen' : 'Original') + '</button>' : '') + '</div></div></div>';
        }).join('') + '</div></div>';
    },
    events: function () {
      return '<div class="box"><h2>Ablauf</h2><p class="muted">Programmpunkte der Feier (z. B. Trauung, Empfang, Party). Bis zu 8 Punkte.</p>' +
        cfg.events.map(function (ev, i) {
          return '<div class="ev"><div class="head"><b>' + esc(ev.title || 'Programmpunkt') + '</b><span class="row">' +
            (i ? '<button class="btn small ghost" data-mv="' + i + '">↑</button>' : '') + '<button class="btn small danger" data-del="' + i + '">Löschen</button></span></div>' +
            '<div class="grid2">' + field('events.' + i + '.title', 'Titel') + field('events.' + i + '.time', 'Uhrzeit') + '</div>' +
            field('events.' + i + '.place', 'Ort') + field('events.' + i + '.address', 'Adresse', 1) +
            '<div class="grid2">' + field('events.' + i + '.map', 'Adresse für Google Maps', 0, 'text', 'Leer = kein Karten-Knopf') + field('events.' + i + '.button', 'Text des Knopfs') + '</div>' +
            '<div class="row" style="margin-top:10px;align-items:center;gap:10px">' + (ev.image ? '<img src="' + esc(ev.image) + '" alt="" style="height:54px;border-radius:8px">' : '') +
            '<label class="btn small up">' + (ev.image ? 'Bild ersetzen' : 'Eigenes Bild für diesen Punkt') + '<input type="file" accept="image/jpeg,image/png,image/webp" data-evimg="' + i + '"></label>' +
            (ev.image ? '<button class="btn small ghost" data-evrm="' + i + '">Bild entfernen</button>' : '') + '</div></div>';
        }).join('') + (cfg.events.length < 8 ? '<button class="btn" id="addEv" style="margin-top:14px">+ Programmpunkt hinzufügen</button>' : '') + '</div>' +
        '<div class="box"><h2>Karte des Ortes</h2><p class="muted">Wird am Ende der Einladung als Google-Karte gezeigt (ein-/ausschalten unter „Abschnitte“).</p>' +
        field('map.query', 'Adresse oder Name des Ortes') + '<label class="f">Zoom<div class="range"><input type="range" min="10" max="19" data-p="map.zoom" value="' + cfg.map.zoom + '"><b id="zv">' + cfg.map.zoom + '</b></div></label>' +
        toggle('show.map', 'Karte anzeigen', 'Am Ende der Einladung') + '</div>';
    },
    sections: function () {
      return '<div class="box"><h2>Abschnitte</h2><p class="muted">Bestimme, was auf der Karte zu sehen ist.</p><div class="toggles">' +
        SECTIONS.map(function (s) { return toggle('show.' + s[0], s[1], s[2]); }).join('') + '</div></div>' +
        '<div class="box"><h2>Dresscode-Farben</h2><p class="muted">Tippe auf einen Kreis, um die Farbe zu ändern.</p><div class="colors">' +
        cfg.palette.map(function (c, i) { return '<label><input type="color" value="' + esc(c) + '" data-col="' + i + '"><button class="x" data-colrm="' + i + '" title="Entfernen">×</button></label>'; }).join('') +
        (cfg.palette.length < 8 ? '<button class="btn small" id="addCol">+ Farbe</button>' : '') + '</div></div>';
    },
    theme: function () {
      return '<div class="box"><h2>Farbwelt</h2><p class="muted">Ändert Hintergründe, Schrift, Gold-Töne und färbt die Hintergrundbilder passend ein.</p><div class="themes">' +
        PALETTES.map(function (p) { return '<button class="th' + (cfg.theme.palette === p[0] ? ' on' : '') + '" data-pal="' + p[0] + '"><span class="sw4">' + p[3].map(function (c) { return '<i style="background:' + c + '"></i>'; }).join('') + '</span><b>' + p[1] + '</b><small>' + p[2] + '</small></button>'; }).join('') + '</div></div>' +
        '<div class="box"><h2>Beleuchtung</h2><p class="muted">Die Lichtstimmung, die über der ganzen Karte liegt.</p><div class="themes">' +
        LIGHTS.map(function (l) { return '<button class="th lt' + (cfg.theme.light === l[0] ? ' on' : '') + '" data-light="' + l[0] + '"><span class="orb" style="display:block;background:' + l[3] + '"></span><b>' + l[1] + '</b><small>' + l[2] + '</small></button>'; }).join('') + '</div>' +
        '<label class="f" style="margin-top:16px">Lichtstärke &amp; Glanz<div class="range"><input type="range" min="0" max="100" data-p="theme.glow" value="' + cfg.theme.glow + '"><b id="gv">' + cfg.theme.glow + '%</b></div><small>Steuert Lichtintensität, Kerzenglanz und Menge des Goldstaubs.</small></label></div>';
    },
    music: function () {
      return '<div class="box"><h2>Musik</h2><p class="muted">Startet, wenn der Gast das Schloss öffnet. MP3 bis 15 MB.</p>' + toggle('show.music', 'Musik aktiv', 'Musik-Knopf oben links') +
        '<div style="margin-top:14px"><audio controls src="' + esc(cfg.music) + '" style="width:100%"></audio></div><div class="row" style="margin-top:12px;display:flex;gap:8px">' +
        '<label class="btn up">MP3 hochladen<input type="file" accept="audio/mpeg,.mp3" id="mp3"></label>' + (cfg.music !== 'music.mp3' ? '<button class="btn ghost" id="mp3reset">Standard-Musik</button>' : '') + '</div></div>';
    },
    rsvp: function () {
      setTimeout(loadRsvps, 0);
      return '<div class="box"><h2>Zusagen</h2>' + toggle('show.rsvp', 'Zusage-Formular anzeigen', 'Gäste können zu- oder absagen') +
        '<div id="rsvpList" style="margin-top:16px"><p class="muted">Lade …</p></div></div>';
    },
    settings: function () {
      return '<div class="box"><h2>Link der Einladung</h2><p class="muted">Diesen Link schickst du den Gästen (z. B. per WhatsApp). Das Vorschaubild ist das Foto des Paares.</p>' +
        '<label class="f"><input readonly value="' + esc(location.href.replace(/admin\.php.*$/, '')) + '" onclick="this.select()"></label></div>' +
        '<div class="box"><h2>Passwort ändern</h2><form id="pwf"><label class="f">Neues Passwort<input type="password" name="password" minlength="8" required autocomplete="new-password"></label><button class="btn" style="margin-top:12px">Passwort speichern</button></form></div>';
    }
  };

  function show(t) {
    tab = t; $$('#tabs button').forEach(function (b) { b.classList.toggle('on', b.dataset.tab === t); });
    panel.innerHTML = views[t]();
  }
  $('#tabs').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) show(b.dataset.tab); });

  /* ---------- Eingaben ---------- */
  panel.addEventListener('input', function (e) {
    var el = e.target, p = el.dataset.p;
    if (el.dataset.fs) return setStyle(el);
    if (p) {
      var v = el.type === 'checkbox' ? el.checked : (el.type === 'range' ? +el.value : el.value);
      set(p, v);
      if (p === 'map.zoom') $('#zv').textContent = v;
      if (p === 'theme.glow') $('#gv').textContent = v + '%';
      if (/^events\.\d+\.title$/.test(p)) el.closest('.ev').querySelector('.head b').textContent = v || 'Programmpunkt';
    }
    if (el.dataset.col != null) { cfg.palette[+el.dataset.col] = el.value; changed(); }
  });
  panel.addEventListener('change', function (e) {
    var el = e.target;
    if (el.type === 'checkbox' && el.dataset.p) set(el.dataset.p, el.checked);
    var file = el.files && el.files[0]; if (!file) return;
    var slot = el.closest('.slot'), busy;
    if (slot) { busy = document.createElement('div'); busy.className = 'busy'; busy.textContent = 'Lädt hoch …'; slot.querySelector('.thumb').appendChild(busy); }
    var kind = el.id === 'mp3' ? 'audio' : 'image';
    upload(file, kind).then(function (j) {
      if (!j.ok) { toast(j.error || 'Upload fehlgeschlagen', true); if (busy) busy.remove(); return; }
      if (el.dataset.img) cfg.images[el.dataset.img] = j.path;
      else if (el.dataset.evimg != null) cfg.events[+el.dataset.evimg].image = j.path;
      else if (el.dataset.vimg) cfg.vendors[el.dataset.vimg].image = j.path;
      else if (el.id === 'mp3') cfg.music = j.path;
      changed(); show(tab); toast('Hochgeladen – zum Übernehmen „Speichern“ drücken');
    });
  });
  panel.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var d = b.dataset;
    if (d.reset) { e.preventDefault(); cfg.images[d.reset] = DEF_IMG[d.reset]; changed(); show(tab); }
    else if (d.freset) { if (d.freset === 'all') cfg.type.all = { font: '', size: 100, weight: 0 }; else delete cfg.type.styles[d.freset]; var y = scrollY; changed(); show(tab); scrollTo(0, y); }
    else if (d.vrm) { cfg.vendors[d.vrm].image = ''; changed(); show(tab); }
    else if (d.pal) { cfg.theme.palette = d.pal; changed(); show(tab); }
    else if (d.light) { cfg.theme.light = d.light; changed(); show(tab); }
    else if (d.del != null) { if (confirm('Programmpunkt löschen?')) { cfg.events.splice(+d.del, 1); changed(); show(tab); } }
    else if (d.mv != null) { var i = +d.mv, x = cfg.events.splice(i, 1)[0]; cfg.events.splice(i - 1, 0, x); changed(); show(tab); }
    else if (d.evrm != null) { cfg.events[+d.evrm].image = ''; changed(); show(tab); }
    else if (d.colrm != null) { e.preventDefault(); cfg.palette.splice(+d.colrm, 1); changed(); show(tab); }
    else if (b.id === 'addEv') { cfg.events.push({ title: 'Programmpunkt', time: '18:00', place: '', address: '', map: '', button: 'View on map', image: '' }); changed(); show(tab); }
    else if (b.id === 'addCol') { cfg.palette.push('#d8c3b0'); changed(); show(tab); }
    else if (b.id === 'mp3reset') { cfg.music = 'music.mp3'; changed(); show(tab); }
    else if (d.rdel) {
      if (!confirm('Diese Zusage löschen?')) return;
      var fd = new FormData(); fd.append('id', d.rdel);
      api('rsvp-delete', { method: 'POST', body: fd }).then(loadRsvps);
    }
  });
  panel.addEventListener('submit', function (e) {
    if (e.target.id !== 'pwf') return; e.preventDefault();
    api('password', { method: 'POST', body: new FormData(e.target) }).then(function (j) { toast(j.ok ? 'Passwort geändert' : j.error, !j.ok); if (j.ok) e.target.reset(); });
  });

  /* ---------- Zusagen ---------- */
  function loadRsvps() {
    api('rsvps').then(function (j) {
      var box = $('#rsvpList'), list = (j.rsvps || []).slice().reverse();
      var yes = list.filter(function (x) { return x.attend === 'yes'; }), guests = yes.reduce(function (n, x) { return n + (+x.guests || 1); }, 0);
      $('#rsvpCount').textContent = list.length || '';
      if (!box) return;
      box.innerHTML = '<div class="stats"><div class="stat"><span>Antworten</span><b>' + list.length + '</b></div><div class="stat"><span>Zusagen</span><b>' + yes.length + '</b></div>' +
        '<div class="stat"><span>Absagen</span><b>' + (list.length - yes.length) + '</b></div><div class="stat"><span>Gäste gesamt</span><b>' + guests + '</b></div></div>' +
        (list.length ? '<p style="margin-bottom:10px"><a class="btn small" href="api.php?a=rsvp-csv">⬇ Als Excel/CSV herunterladen</a></p><table><thead><tr><th>Name</th><th>Antwort</th><th>Gäste</th><th>Nachricht</th><th>Datum</th><th></th></tr></thead><tbody>' +
          list.map(function (x) { return '<tr><td>' + esc(x.name) + '</td><td class="' + x.attend + '">' + (x.attend === 'yes' ? 'Kommt' : 'Kommt nicht') + '</td><td>' + esc(x.guests) + '</td><td>' + esc(x.note) + '</td><td>' + esc(new Date(x.at).toLocaleString('de-DE')) + '</td><td><button class="btn small ghost" data-rdel="' + esc(x.id) + '">✕</button></td></tr>'; }).join('') +
          '</tbody></table>' : '<p class="muted">Noch keine Antworten.</p>');
    });
  }

  WKFonts.load(WKFonts.all());
  show('couple'); loadRsvps();
})();
