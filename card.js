/* Hochzeitskarte – baut die Seite aus den Dashboard-Einstellungen und steuert alle Animationen. */
(function () {
  'use strict';
  var CFG = JSON.parse(document.getElementById('cfg').textContent);
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var PREVIEW = document.body.classList.contains('is-preview');
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var SLOW = Math.max(1, +(new URLSearchParams(location.search).get('slow')) || 1); // nur zum Testen
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms * SLOW); }); };

  var ORN = '<svg class="divider rv" viewBox="0 0 96 14" aria-hidden="true"><path class="ln" d="M36 7H2M60 7h34" stroke-width=".7" fill="none"/>' +
    '<path d="M48 2c-4 0-6 5-11 5 5 0 7 5 11 5 4 0 6-5 11-5-5 0-7-5-11-5z" fill="none" stroke-width=".8"/><circle cx="48" cy="7" r="1.4" fill="currentColor" stroke="none" style="color:var(--ink-soft)"/></svg>';

  function names(c) { return c.names.a + ' ' + c.names.joiner + ' ' + c.names.b; }
  var AR = /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/;
  function split(text) {
    var i = 0;
    // Arabische Buchstaben sind verbunden → wortweise statt buchstabenweise einblenden
    if (AR.test(String(text))) return String(text).split(' ').map(function (w) { return '<span class="ch" style="--i:' + (i++ * 4) + '">' + esc(w) + '</span>'; }).join(' ');
    return Array.from(String(text)).map(function (ch) { return ch === ' ' ? '<span class="sp"> </span>' : '<span class="ch" style="--i:' + (i++) + '">' + esc(ch) + '</span>'; }).join('');
  }
  function dateParts(c) {
    var m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(c.date) || [0, '2027', '09', '12', '17', '00'];
    return { y: m[1], mo: m[2], d: m[3], short: m[3] + ' · ' + m[2] + ' · ' + m[1].slice(2), long: m[3] + ' · ' + m[2] + ' · ' + m[1] };
  }
  // Datum in der Zeitzone der Feier → Zeitpunkt (UTC)
  function zoned(str, tz) {
    var guess = Date.parse(str + ':00Z');
    try {
      var o = {}; new Intl.DateTimeFormat('en-US', { timeZone: tz || 'UTC', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' })
        .formatToParts(new Date(guess)).forEach(function (p) { o[p.type] = p.value; });
      return guess - (Date.UTC(+o.year, o.month - 1, +o.day, +o.hour % 24, +o.minute, +o.second) - guess);
    } catch (_) { return Date.parse(str + ':00'); }
  }
  function mapsLink(q) { return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q); }

  // Arabische Texte: Leserichtung rechts→links, keine Buchstabenabstände
  function markArabic() {
    $$('h1,h2,h3,h4,p,a,span,label,button', document.body).forEach(function (el) {
      if (el.closest('.music')) return;
      var rtl = AR.test(el.textContent);
      el.classList.toggle('ar', rtl);
      if (rtl && !el.matches('.ch')) el.setAttribute('dir', 'rtl'); else el.removeAttribute('dir');
    });
    $$('input[placeholder],textarea[placeholder]').forEach(function (el) { el.setAttribute('dir', AR.test(el.placeholder) ? 'rtl' : 'auto'); });
  }

  function vendorsHtml(c) {
    var v = c.vendors || {};
    var items = ['artist', 'photographer'].map(function (k) { return v[k]; }).filter(function (x) { return x && x.show && (x.name || x.image); });
    if (!items.length) return '';
    return '<section class="vendors ' + (v.layout === 'side' && items.length > 1 ? 'side' : 'stack') + '">' + items.map(function (x) {
      return '<div class="vendor rv">' + (x.image ? '<div class="vphoto"><img src="' + esc(x.image) + '" alt="' + esc(x.name) + '" loading="lazy"></div>' : '') +
        (x.label ? '<p class="role">' + esc(x.label) + '</p>' : '') + (x.name ? '<p class="vname script">' + esc(x.name) + '</p>' : '') + '</div>';
    }).join('') + '</section>';
  }

  /* ---------------- Aufbau ---------------- */
  function render(c) {
    var t = c.texts, im = c.images, s = c.show, dp = dateParts(c), h = '';
    document.documentElement.dataset.palette = c.theme.palette;
    document.documentElement.dataset.light = c.theme.light;
    document.documentElement.style.setProperty('--glow', (c.theme.glow / 100).toFixed(2));
    document.title = names(c) + ' · ' + dp.d + '.' + dp.mo + '.' + dp.y;
    $('#typeCss').textContent = WKFonts.css(c.type);

    // Intro
    $('#medImg').src = im.medallion; $('#key').src = im.key; $('#bow').src = im.bow;
    $('#medallion .shine').style.setProperty('--m', 'url("' + im.medallion + '")');
    $('#keyWrap .shine').style.setProperty('--m', 'url("' + im.key + '")');
    $('#introNames').textContent = (c.names.a + ' ' + c.names.joiner + ' ' + c.names.b).toUpperCase();
    $('#introTap').textContent = t.tap;

    h += '<section class="hero"><img class="hero-bg tintable" src="' + esc(im.heroBg) + '" alt="">' +
      '<div class="hero-chand"><img src="' + esc(im.chandelier) + '" alt=""></div><div class="candles"></div>' +
      '<div class="hero-text"><p class="caps rv">' + esc(t.weddingOf) + '</p><h2 class="script split">' + split(names(c)) + '</h2>' + ORN +
      '<p class="date rv">' + dp.short + '</p></div></section>';

    if (s.vendors) h += vendorsHtml(c);

    h += '<section class="invite"><p class="families rv">' + esc(c.families) + '</p><p class="body lead rv" style="margin-top:10px">' + esc(t.inviteLead) + '</p>' +
      '<h3 class="script split">' + split(names(c)) + '</h3><p class="body after rv">' + esc(t.inviteBody) + '</p></section>';

    if (s.photo || s.quote) {
      h += '<section class="photo">';
      if (s.photo) h += '<div class="oval rv" id="oval"><div class="oval-in">' + (im.photo ? '<img src="' + esc(im.photo) + '" alt="' + esc(names(c)) + '">' : '<span class="mono">' + esc(c.names.a.charAt(0) + '&' + c.names.b.charAt(0)) + '</span>') + '</div></div>';
      if (s.quote) h += '<p class="quote rv">' + esc(t.quote) + '</p><p class="ref rv">' + esc(t.quoteRef) + '</p>';
      h += '</section>';
    }

    if (s.countdown) {
      var u = (t.units || 'days,hours,minutes,seconds').split(',');
      h += '<section class="count"><h4 class="h-caps rv">' + esc(t.timeLeft) + '</h4>' + ORN + '<div class="timer rv" id="timer">' +
        ['d', 'h', 'm', 's'].map(function (k, i) { return '<div><b data-t="' + k + '"><i>0</i></b><span>' + esc((u[i] || '').trim()) + '</span></div>'; }).join('') +
        '</div><div class="garland rv"><img src="' + esc(im.garland) + '" alt="" loading="lazy"></div></section>';
    }

    if (s.timeline && c.events.length) {
      h += '<section class="timeline"><h4 class="h-caps rv">' + esc(t.timeline) + '</h4>' + ORN;
      c.events.forEach(function (ev, i) {
        var img = ev.image || (i === 0 ? im.venue : '');
        if (img) h += '<div class="venue rv"><img src="' + esc(img) + '" alt="' + esc(ev.place) + '" loading="lazy"></div>';
        h += '<div class="event"><p class="script rv">' + esc(ev.title) + '</p><p class="time rv">' + esc(ev.time) + '</p><p class="place rv">' + esc(ev.place) + '</p>' +
          '<p class="addr rv">' + esc(ev.address) + '</p>' + (ev.map ? '<a class="pill sheen rv" href="' + esc(mapsLink(ev.map)) + '" target="_blank" rel="noopener">' + esc(ev.button || 'View on map') + '</a>' : '') + '</div>';
      });
      h += '</section>';
    }

    if (s.dresscode) {
      h += '<section class="dress"><div class="columns rv" aria-hidden="true"><img class="l" src="' + esc(im.column) + '" alt="" loading="lazy"><img class="r" src="' + esc(im.column) + '" alt="" loading="lazy"></div>' +
        '<h4 class="h-caps rv">' + esc(t.dressTitle) + '</h4>' + ORN + '<p class="body rv">' + esc(t.dressText) + '</p>' +
        '<div class="dots rv">' + c.palette.map(function (col, i) { return '<i style="background:' + esc(col) + ';--i:' + i + '" title="' + esc(col) + '"></i>'; }).join('') + '</div>' +
        (im.dresscode ? '<div class="people rv"><img src="' + esc(im.dresscode) + '" alt="" loading="lazy"></div>' : '') + '</section>';
    }

    if (s.rsvp) {
      h += '<section class="rsvp"><div class="garland rv" style="margin-top:0"><img src="' + esc(im.garland) + '" alt="" loading="lazy"></div>' +
        '<h4 class="h-caps rv" style="margin-top:26px">' + esc(t.rsvpTitle) + '</h4>' + ORN + '<p class="body rv" style="margin-top:12px">' + esc(t.rsvpText) + '</p>' +
        '<form id="rsvp" class="rv" novalidate><input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">' +
        '<label class="field"><input name="name" placeholder="' + esc(t.rsvpName) + '" autocomplete="name" maxlength="120" required></label>' +
        '<label class="field"><input name="guests" type="number" inputmode="numeric" min="1" max="20" placeholder="' + esc(t.rsvpGuests) + '"></label>' +
        '<label class="choice"><input type="radio" name="attend" value="yes"> ' + esc(t.rsvpYes) + '</label>' +
        '<label class="choice"><input type="radio" name="attend" value="no"> ' + esc(t.rsvpNo) + '</label>' +
        '<label class="field"><textarea name="note" rows="2" maxlength="500" placeholder="' + esc(t.rsvpNote) + '"></textarea></label>' +
        '<button class="btn sheen" type="submit">' + esc(t.rsvpButton) + '</button><p class="err" id="rsvpErr" role="alert"></p></form>' +
        '<p class="thanks" id="thanks">' + esc(t.rsvpThanks) + '</p></section>';
    }

    if (s.map && c.map.query) {
      h += '<section class="mapsec"><h4 class="h-caps rv">' + esc(t.mapTitle) + '</h4>' + ORN +
        '<div class="mapframe rv"><iframe loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="Map" src="https://www.google.com/maps?q=' + encodeURIComponent(c.map.query) + '&z=' + (+c.map.zoom || 15) + '&output=embed"></iframe></div>' +
        '<a class="pill sheen rv" href="' + esc(mapsLink(c.map.query)) + '" target="_blank" rel="noopener">' + esc(t.mapButton) + '</a></section>';
    }

    h += '<section class="end"><div class="end-bg tintable" style="background-image:url(&quot;' + esc(im.clouds) + '&quot;)"></div><p class="script rv">' + esc(t.closing) + '</p>' + ORN +
      '<p class="date rv">' + dp.long + '</p><img class="key-small rv" src="' + esc(im.key) + '" alt="" loading="lazy">' +
      '<div class="foot rv"><p class="brand">' + esc(names(c)) + '</p>' + (t.footer ? '<p class="note">' + esc(t.footer) + '</p>' : '') + '</div></section>';

    $('#card').innerHTML = h;
    markArabic();
    bindCard(c);
  }

  /* ---------------- Verhalten der Karte ---------------- */
  var io, timerId;
  function bindCard(c) {
    // Einblenden beim Scrollen (Namen Buchstabe für Buchstabe)
    if (io) io.disconnect();
    var els = $$('.rv, .split, .divider', $('#card'));
    io = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }); }, { rootMargin: '0px 0px -7% 0px' });
    if (document.body.classList.contains('opened')) els.forEach(function (e) { io.observe(e); });

    // Countdown mit rollenden Ziffern
    clearInterval(timerId);
    var T = $('#timer');
    if (T) {
      var target = zoned(c.date, c.tz);
      var set = function (k, v) {
        var b = T.querySelector('[data-t=' + k + ']'), i = b.firstChild;
        if (i.textContent === v) return;
        var n = document.createElement('i'); n.textContent = v; n.className = 'roll'; b.replaceChild(n, i);
      };
      var tick = function () {
        var s = Math.max(0, Math.floor((target - Date.now()) / 1000));
        set('d', String(Math.floor(s / 86400))); set('h', String(Math.floor(s % 86400 / 3600)).padStart(2, '0'));
        set('m', String(Math.floor(s % 3600 / 60)).padStart(2, '0')); set('s', String(s % 60).padStart(2, '0'));
      };
      tick(); timerId = setInterval(tick, 1000);
    }

    // Foto vergrößern
    var ov = $('#oval'), lb = $('#lightbox');
    if (ov && c.images.photo) ov.addEventListener('click', function () { lb.querySelector('img').src = c.images.photo; lb.hidden = false; });
    lb.onclick = function () { lb.hidden = true; };

    // Farbpunkte antippen
    $$('.dots i').forEach(function (d) { d.addEventListener('click', function () { $$('.dots i').forEach(function (x) { x.classList.toggle('on', x === d); }); }); });

    // Zusage senden
    var f = $('#rsvp');
    if (f) f.addEventListener('submit', function (e) {
      e.preventDefault();
      var err = $('#rsvpErr'), btn = f.querySelector('.btn');
      var data = { name: f.elements.name.value.trim(), guests: f.elements.guests.value, attend: (f.querySelector('input[name=attend]:checked') || {}).value || '', note: f.elements.note.value, website: f.elements.website.value };
      if (data.name.length < 2 || !data.attend) { err.textContent = 'Please enter your name and choose an answer.'; return; }
      err.textContent = ''; btn.disabled = true;
      if (PREVIEW) { done(); return; }
      fetch('api.php?a=rsvp', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
        .then(function (r) { return r.json(); })
        .then(function (j) { if (j.ok) done(); else { err.textContent = j.error || 'Something went wrong.'; btn.disabled = false; } })
        .catch(function () { err.textContent = 'No connection. Please try again.'; btn.disabled = false; });
      function done() { f.style.display = 'none'; $('#thanks').classList.add('show'); burst($('#thanks')); }
    });
  }

  /* ---------------- Musik ---------------- */
  var audio = $('#audio'), mb = $('#music');
  function setupMusic(c) {
    mb.hidden = !c.show.music || !c.music;
    if (c.show.music && c.music && audio.getAttribute('src') !== c.music) audio.src = c.music;
  }
  mb.addEventListener('click', function (e) {
    e.stopPropagation();
    if (audio.paused) { audio.play().catch(function () {}); mb.classList.remove('off'); } else { audio.pause(); mb.classList.add('off'); }
  });

  /* ---------------- Goldstaub ---------------- */
  var cv = $('#dust'), ctx = cv.getContext('2d'), parts = [], dustOn = false, W = 0, H = 0, DPR = Math.min(2, window.devicePixelRatio || 1);
  function sizeDust() { W = innerWidth; H = innerHeight; cv.width = W * DPR; cv.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0); }
  function addDust(x, y, burstSpeed) {
    var a = Math.random() * Math.PI * 2, sp = burstSpeed ? (1 + Math.random() * burstSpeed) : 0;
    parts.push({ x: x, y: y, r: .6 + Math.random() * 1.8, vx: burstSpeed ? Math.cos(a) * sp : (Math.random() - .5) * .25, vy: burstSpeed ? Math.sin(a) * sp : -.15 - Math.random() * .35,
      life: 0, max: burstSpeed ? 60 + Math.random() * 50 : 280 + Math.random() * 300, tw: Math.random() * 6 });
  }
  function dustLoop() {
    ctx.clearRect(0, 0, W, H);
    var glow = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--glow')) || .6;
    if (dustOn && parts.length < 26 + glow * 40 && Math.random() < .35) addDust(Math.random() * W, H + 10);
    for (var i = parts.length - 1; i >= 0; i--) {
      var p = parts[i]; p.life++; p.x += p.vx; p.y += p.vy; p.vx *= .995; if (p.max < 200) p.vy += .02;
      var k = p.life / p.max, al = Math.sin(Math.min(1, k) * Math.PI) * (.55 + .45 * Math.sin(p.life * .08 + p.tw));
      if (k >= 1 || p.y < -10) { parts.splice(i, 1); continue; }
      ctx.beginPath(); ctx.fillStyle = 'rgba(232,196,120,' + (al * .9).toFixed(3) + ')'; ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.fillStyle = 'rgba(255,236,190,' + (al * .25).toFixed(3) + ')'; ctx.arc(p.x, p.y, p.r * 3, 0, 7); ctx.fill();
    }
    requestAnimationFrame(dustLoop);
  }
  function burst(el, n) {
    var r = el.getBoundingClientRect();
    for (var i = 0; i < (n || 40); i++) addDust(r.left + r.width / 2, r.top + r.height / 2, 3.2);
  }
  if (!reduce) { sizeDust(); addEventListener('resize', sizeDust); requestAnimationFrame(dustLoop); }

  /* ---------------- Tipp-Welle ---------------- */
  document.addEventListener('pointerdown', function (e) {
    if (reduce || e.target.closest('input,textarea,iframe')) return;
    var d = document.createElement('i'); d.className = 'ripple'; d.style.left = e.clientX + 'px'; d.style.top = e.clientY + 'px';
    document.body.appendChild(d); setTimeout(function () { d.remove(); }, 950);
  });

  /* ---------------- Parallaxe ---------------- */
  var ticking = false;
  addEventListener('scroll', function () {
    if (ticking || reduce) return; ticking = true;
    requestAnimationFrame(function () {
      var y = scrollY, ch = $('.hero-chand'), bg = $('.hero-bg');
      if (ch && y < innerHeight * 1.2) { ch.style.transform = 'translate(-50%,' + (y * .28) + 'px)'; bg.style.transform = 'translateY(' + (y * .12) + 'px)'; }
      ticking = false;
    });
  }, { passive: true });

  /* ---------------- Aufschließen (Ablauf wie im Video) ---------------- */
  var intro = $('#intro'), stage = $('#stage'), keyWrap = $('#keyWrap'), kclip = $('#kclip'), bow = $('#bow'), khole = $('#khole'), bloom = $('#bloom'), med = $('#medallion');
  var started = false;
  function anim(el, frames, opt) { opt = Object.assign({ fill: 'forwards' }, opt); opt.duration *= SLOW; if (opt.delay) opt.delay *= SLOW; return el.animate(frames, opt).finished; }

  function unlock() {
    if (started) return; started = true;
    intro.classList.add('started');
    if (CFG.show.music && CFG.music) { audio.play().then(function () { mb.classList.remove('off'); }).catch(function () { mb.classList.add('off'); }); }
    if (reduce) return openCard();

    var sr = stage.getBoundingClientRect(), hr = khole.getBoundingClientRect(), kr = keyWrap.getBoundingClientRect();
    var W = keyWrap.offsetWidth, Hk = keyWrap.offsetHeight;
    // Mittelpunkt des Schlüssels (ohne Drehung) und des runden Teils des Schlüssellochs
    var kcx = kr.left + kr.width / 2, kcy = kr.top + kr.height / 2;
    var hx = hr.left + hr.width / 2, hy = hr.top + hr.height * .3;
    var S = .8, half = W * S / 2;
    var dy = hy - kcy - Hk * (0.44 - .5) * S;
    var X0 = hx - kcx + half + 14;            // Bart direkt rechts vor dem Schlüsselloch
    var X2 = hx - kcx + half * .86 - W * S * .6; // tief eingesteckt: nur noch Griff und kurzer Schaft sichtbar
    var tf = function (x, y, z, ry, s) { return 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) rotateZ(' + z + 'deg) rotateY(' + ry + 'deg) scale(' + s + ')'; };

    // 1) anheben und in 3D drehen – Zähne bleiben unten (kein Umdrehen auf den Kopf)
    anim(keyWrap, [
      { transform: tf(0, 0, -12, 0, 1), offset: 0 },
      { transform: tf(34, -90, -58, 0, .98), offset: .32 },
      { transform: tf(X0 + 30, dy - 46, 32, 180, .88), offset: .7 },
      { transform: tf(X0, dy, 0, 180, S), offset: 1 }
    ], { duration: 1500, easing: 'cubic-bezier(.45,.05,.25,1)' })
    .then(function () {
      // 2) einstecken: alles links vom Schlüsselloch verschwindet im Schloss
      var cut = hx - sr.left + 200 - 1;
      kclip.style.clipPath = 'inset(0 0 0 ' + cut.toFixed(1) + 'px)';
      khole.classList.add('dark');
      return anim(keyWrap, [
        { transform: tf(X0, dy, 0, 180, S) },
        { transform: tf(X2, dy, 0, 204, S * .94) }
      ], { duration: 1300, easing: 'cubic-bezier(.5,0,.2,1)' });
    })
    .then(function () {
      // 3) nur noch der Griff ist sichtbar – er dreht sich im Schloss (Aufschließen)
      var kb = keyWrap.getBoundingClientRect(), bw = 38, bh = bw * 283 / 248;
      var startX = (kb.right - bw * .55) - hx;   // dort, wo der Griff gerade ist
      bow.style.width = bw + 'px';
      bow.style.left = (hx - sr.left - bw / 2) + 'px'; bow.style.top = (hy - sr.top - bh / 2 + 6) + 'px';
      anim(keyWrap, [{ opacity: 1 }, { opacity: 0 }], { duration: 180 });
      return anim(bow, [
        { opacity: 1, transform: 'translateX(' + startX.toFixed(1) + 'px) rotate(0deg) scaleX(-1) scale(1)' },
        { opacity: 1, transform: 'translateX(' + (startX * .35).toFixed(1) + 'px) rotate(0deg) scaleX(-.55) scale(.95)', offset: .35 },
        { opacity: 1, transform: 'translateX(0px) rotate(100deg) scaleX(1) scale(.84)', offset: .85 },
        { opacity: 1, transform: 'translateX(0px) rotate(90deg) scaleX(1) scale(.8)' }
      ], { duration: 1500, easing: 'cubic-bezier(.55,0,.25,1)' });
    })
    .then(function () {
      // „Klick“: kleines Rucken des Schlosses
      anim(med, [{ transform: 'translateX(-50%)' }, { transform: 'translateX(calc(-50% + 1.5px)) rotate(.4deg)' }, { transform: 'translateX(-50%)' }], { duration: 220 });
      // 4) Licht im Schlüsselloch, Goldfunken
      khole.classList.remove('dark'); khole.classList.add('lit');
      anim(bow, [{ opacity: 1, filter: 'brightness(1)' }, { opacity: 0, filter: 'brightness(2.2)' }], { duration: 900, delay: 300 });
      bloom.style.left = (hx - sr.left) + 'px'; bloom.style.top = (hy - sr.top + 6) + 'px';
      anim(bloom, [{ opacity: 0, transform: 'scale(.5)' }, { opacity: 1, transform: 'scale(5)', offset: .45 }, { opacity: .55, transform: 'scale(9)' }], { duration: 1600, easing: 'ease-out' });
      burst(khole, 60);
      return wait(1500);
    })
    .then(openCard);
  }

  function openCard() {
    // 5) Kronleuchter-Seite blendet über das Schloss ein
    document.body.classList.add('opened'); $('#card').classList.add('opened');
    document.body.classList.remove('locked'); scrollTo(0, 0);
    if (!reduce) anim(med, [{ transform: 'translateX(-50%) scale(1)', filter: 'blur(0)' }, { transform: 'translateX(-50%) scale(1.12)', filter: 'blur(3px)' }], { duration: 1600, easing: 'ease-in' });
    intro.classList.add('fade');
    dustOn = CFG.show.sparkles && !reduce;
    setTimeout(function () { $$('.rv, .split, .divider', $('#card')).forEach(function (e) { io.observe(e); }); }, 350);
  }
  intro.addEventListener('click', unlock);
  intro.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); unlock(); } });

  /* ---------------- Start ---------------- */
  render(CFG); setupMusic(CFG);
  if (!reduce && CFG.show.sparkles) dustOn = true;
  if (location.hash === '#open') { started = true; intro.style.display = 'none'; openCard(); }

  // Live-Vorschau aus dem Dashboard
  if (PREVIEW) addEventListener('message', function (e) {
    if (e.origin !== location.origin || !e.data || e.data.type !== 'wk-config') return;
    CFG = e.data.config; render(CFG); setupMusic(CFG); dustOn = !!CFG.show.sparkles && !reduce;
    if (document.body.classList.contains('opened')) $$('.rv, .split, .divider', $('#card')).forEach(function (x) { x.classList.add('in'); });
    if (e.data.replay) location.reload();
  });
})();
