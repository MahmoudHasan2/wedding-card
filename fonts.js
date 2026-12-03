/* Gemeinsame Schrift-Definitionen für Karte und Dashboard. */
(function () {
  'use strict';
  // Alle lateinischen Schriften enthalten die deutschen Zeichen (ä ö ü ß).
  var LATIN = ['Cormorant Garamond', 'Playfair Display', 'EB Garamond', 'Libre Baskerville', 'Lora', 'Cinzel', 'Marcellus', 'Montserrat', 'Raleway', 'Lato', 'Poppins', 'Josefin Sans',
    'Great Vibes', 'Pinyon Script', 'Dancing Script', 'Parisienne', 'Alex Brush', 'Allura', 'Sacramento'];
  var ARABIC = ['Amiri', 'Noto Naskh Arabic', 'Scheherazade New', 'Lateef', 'Markazi Text', 'Aref Ruqaa', 'Gulzar', 'Reem Kufi', 'Noto Kufi Arabic', 'Kufam', 'Cairo', 'Tajawal', 'Almarai',
    'El Messiri', 'Alexandria', 'IBM Plex Sans Arabic', 'Mada', 'Marhey', 'Lemonada', 'Rakkas'];

  // [Schlüssel, Bezeichnung, CSS-Selektor, Grundgröße in px]
  var GROUPS = [
    ['Schloss & Startseite', [
      ['introNames', 'Namen unter dem Schloss', '.intro-names h1', 21], ['introTap', 'Hinweis unter dem Schlüssel', '.intro-names p', 9.5],
      ['weddingOf', 'Überschrift über den Namen', '.hero-text .caps', 10], ['heroNames', 'Namen auf der Startseite', '.hero-text .script', 42], ['heroDate', 'Datum auf der Startseite', '.hero-text .date', 15]]],
    ['Künstler & Fotograf', [['vendorRole', 'Bezeichnung (z. B. Sänger)', '.vendor .role', 10], ['vendorName', 'Name', '.vendor .vname', 24]]],
    ['Einladung', [['families', 'Familien', '.families', 16], ['inviteLead', 'Text vor den Namen', '.invite .lead', 15.5], ['inviteNames', 'Namen in der Einladung', '.invite .script', 40], ['inviteBody', 'Text nach den Namen', '.invite .after', 15.5]]],
    ['Zitat', [['quote', 'Zitat', '.quote', 24], ['quoteRef', 'Quelle', '.ref', 10]]],
    ['Countdown', [['timeLeft', 'Überschrift', '.count .h-caps', 15], ['timerNum', 'Zahlen', '.timer b', 28], ['timerUnit', 'Einheiten', '.timer span', 8.5]]],
    ['Ablauf', [['timelineHead', 'Überschrift', '.timeline .h-caps', 15], ['evTitle', 'Titel', '.event .script', 30], ['evTime', 'Uhrzeit', '.event .time', 30], ['evPlace', 'Ort', '.event .place', 18], ['evAddr', 'Adresse', '.event .addr', 13.5], ['evButton', 'Knopf', '.event .pill', 9.5]]],
    ['Dresscode', [['dressHead', 'Überschrift', '.dress .h-caps', 15], ['dressText', 'Text', '.dress .body', 15.5]]],
    ['Zusage', [['rsvpHead', 'Überschrift', '.rsvp .h-caps', 15], ['rsvpText', 'Text', '.rsvp .body', 15.5], ['rsvpFields', 'Eingabefelder', '.field input,.field textarea', 15], ['rsvpChoice', 'Antworten Ja / Nein', '.choice', 13.5], ['rsvpButton', 'Knopf', '.rsvp .btn', 10], ['rsvpThanks', 'Danke-Text', '.thanks', 28]]],
    ['Karte & Abschluss', [['mapHead', 'Überschrift Karte', '.mapsec .h-caps', 15], ['mapButton', 'Knopf Karte', '.mapsec .pill', 9.5], ['closing', 'Schlusssatz', '.end .script', 30], ['endDate', 'Datum', '.end .date', 15], ['footNames', 'Namen ganz unten', '.foot .brand', 26], ['footer', 'Fußzeile', '.foot .note', 9]]]
  ];
  var ELEMENTS = GROUPS.reduce(function (a, g) { return a.concat(g[1]); }, []);

  function all() { return LATIN.concat(ARABIC); }
  function url(list) {
    return 'https://fonts.googleapis.com/css?family=' + list.map(function (f) { return f.replace(/ /g, '+') + ':300,400,500,600,700'; }).join('|') + '&subset=latin-ext,arabic&display=swap';
  }
  function load(list) {
    list.forEach(function (f) {
      if (all().indexOf(f) < 0) return;
      var id = 'font-' + f.replace(/ /g, '-');
      if (document.getElementById(id)) return;
      var l = document.createElement('link'); l.id = id; l.rel = 'stylesheet'; l.href = url([f]);
      document.head.appendChild(l);
    });
  }
  function stack(f) {
    var generic = ARABIC.indexOf(f) < 0 ? "'Amiri'" : "'Cormorant Garamond'";
    return "'" + f + "'," + generic + ',serif';
  }

  /* Erzeugt das CSS aus cfg.type: { all: {font,size,weight}, styles: { key: {font,size,weight} } } */
  function css(type) {
    type = type || {};
    var g = type.all || {}, st = type.styles || {}, used = ['Amiri'], out = '';
    ELEMENTS.forEach(function (e) {
      var s = st[e[0]] || {}, d = '';
      var font = s.font || g.font, weight = +s.weight || +g.weight, size = (+s.size || 100) * (+g.size || 100) / 10000;
      if (font && all().indexOf(font) >= 0) { d += 'font-family:' + stack(font) + '!important;'; used.push(font); }
      if (weight) d += 'font-weight:' + weight + '!important;';
      if (size !== 1) d += 'font-size:' + (e[3] * size).toFixed(2) + 'px!important;';
      if (d) out += e[2] + '{' + d + '}';
    });
    load(used);
    return out;
  }

  window.WKFonts = { LATIN: LATIN, ARABIC: ARABIC, GROUPS: GROUPS, css: css, stack: stack, load: load, url: url, all: all };
})();
