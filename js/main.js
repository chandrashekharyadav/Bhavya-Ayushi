/* Bhavya & Ayushi — invitation behaviour: decorations drawn in SVG, envelope intro,
   GSAP + ScrollTrigger section animations, falling petals, countdown and background music. */
(function () {
  'use strict';
  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGsap = typeof window.gsap !== 'undefined';
  root.classList.add('locked');
  window.scrollTo(0, 0);
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  var NS = 'http://www.w3.org/2000/svg';
  var seed = 11;
  function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function f(n) { return Math.round(n * 10) / 10; }
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }

  /* ---------- shared SVG defs: a watercolour edge filter ---------- */
  var defs = document.createElementNS(NS, 'svg');
  defs.setAttribute('width', '0'); defs.setAttribute('height', '0');
  defs.setAttribute('aria-hidden', 'true');
  defs.style.position = 'absolute';
  defs.innerHTML =
    '<defs>' +
    '<filter id="wc" x="-20%" y="-20%" width="140%" height="140%">' +
    '<feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="3" result="n"/>' +
    '<feDisplacementMap in="SourceGraphic" in2="n" scale="7" result="d"/>' +
    '<feGaussianBlur in="d" stdDeviation=".7"/>' +
    '</filter>' +
    '<radialGradient id="pet1" cx="30%" cy="30%"><stop offset="0" stop-color="#ffe3ec"/><stop offset=".6" stop-color="#f29ab8"/><stop offset="1" stop-color="#d9578a"/></radialGradient>' +
    '<radialGradient id="pet2" cx="30%" cy="30%"><stop offset="0" stop-color="#fff0f3"/><stop offset=".6" stop-color="#f7bfd0"/><stop offset="1" stop-color="#e88aa8"/></radialGradient>' +
    '<radialGradient id="pet3" cx="30%" cy="30%"><stop offset="0" stop-color="#fff6ec"/><stop offset=".6" stop-color="#fbd7c4"/><stop offset="1" stop-color="#f0a58c"/></radialGradient>' +
    '<radialGradient id="pet4" cx="30%" cy="30%"><stop offset="0" stop-color="#f9c4d6"/><stop offset=".6" stop-color="#d9578a"/><stop offset="1" stop-color="#a8295e"/></radialGradient>' +
    '<linearGradient id="leaf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9cc79a"/><stop offset="1" stop-color="#4f8a5b"/></linearGradient>' +
    '</defs>';
  document.body.appendChild(defs);

  /* ---------- watercolour flower clusters for the corners ---------- */
  function flower(x, y, r, grad) {
    var s = '<g transform="translate(' + f(x) + ',' + f(y) + ') rotate(' + f(rnd() * 72) + ')">';
    var n = 5;
    for (var i = 0; i < n; i++) {
      s += '<ellipse cx="0" cy="' + f(-r * .55) + '" rx="' + f(r * .5) + '" ry="' + f(r * .62) + '" fill="url(#' + grad + ')" opacity=".9" transform="rotate(' + (i * 360 / n) + ')"/>';
    }
    s += '<circle r="' + f(r * .22) + '" fill="#f6e6a8"/><circle r="' + f(r * .1) + '" fill="#d8a84a"/>';
    for (var k = 0; k < 6; k++) {
      var a = k * 1.047;
      s += '<circle cx="' + f(Math.cos(a) * r * .3) + '" cy="' + f(Math.sin(a) * r * .3) + '" r="' + f(r * .04) + '" fill="#c98b3a"/>';
    }
    return s + '</g>';
  }
  function leaf(x, y, len, ang) {
    return '<path transform="translate(' + f(x) + ',' + f(y) + ') rotate(' + f(ang) + ')" d="M0 0C' + f(len * .3) + ' ' + f(-len * .28) + ' ' + f(len * .75) + ' ' + f(-len * .22) + ' ' + f(len) + ' 0C' + f(len * .75) + ' ' + f(len * .22) + ' ' + f(len * .3) + ' ' + f(len * .28) + ' 0 0z" fill="url(#leaf)" opacity=".85"/>';
  }
  function cluster() {
    // drawn for the top-left corner in a 300×300 box; other corners are mirrored with CSS transforms
    var s = '<svg viewBox="0 0 300 300"><g filter="url(#wc)">';
    var i, a, d;
    for (i = 0; i < 16; i++) { a = rnd() * 1.9 - .2; d = 60 + rnd() * 120; s += leaf(110 + Math.cos(a) * d * .5, 110 + Math.sin(a) * d * .5, 34 + rnd() * 30, a * 57 + (rnd() - .5) * 60); }
    // a trailing vine
    s += '<path d="M40 40C110 70 170 130 230 250" stroke="#6f9e6d" stroke-width="2" fill="none" opacity=".7"/>';
    for (i = 0; i < 6; i++) { var t = i / 6; s += leaf(40 + t * 190, 40 + t * t * 210, 18 + rnd() * 10, 40 + rnd() * 80 - (i % 2) * 140); }
    var grads = ['pet1', 'pet2', 'pet3', 'pet4', 'pet1', 'pet2'];
    var spots = [[120, 120, 44], [180, 90, 30], [90, 185, 32], [160, 160, 26], [210, 140, 18], [130, 220, 18], [230, 200, 14], [60, 120, 22], [120, 60, 24], [200, 240, 12]];
    spots.forEach(function (p, j) { s += flower(p[0], p[1], p[2], grads[j % grads.length]); });
    for (i = 0; i < 14; i++) { s += '<circle cx="' + f(60 + rnd() * 200) + '" cy="' + f(60 + rnd() * 200) + '" r="' + f(2 + rnd() * 3) + '" fill="#f29ab8" opacity=".55"/>'; }
    return s + '</g></svg>';
  }
  var flip = { tl: '', tr: 'scaleX(-1)', bl: 'scaleY(-1)', br: 'scale(-1,-1)' };
  $$('[data-flower]').forEach(function (el) {
    var holder = document.createElement('div');
    holder.style.width = holder.style.height = '100%';
    holder.style.transform = flip[el.getAttribute('data-flower')];
    holder.innerHTML = cluster();
    el.appendChild(holder);
  });
  // flowers framing the envelope
  (function () {
    var box = $('#envFlowers');
    ['tl', 'br'].forEach(function (k) {
      var el = document.createElement('div');
      el.className = 'fl fl-' + k;
      el.innerHTML = '<div style="width:100%;height:100%;transform:' + flip[k] + '">' + cluster() + '</div>';
      box.appendChild(el);
    });
  })();

  /* ---------- mandala ---------- */
  (function () {
    var s = '';
    [[96, 32, 12], [80, 24, 10], [62, 16, 9], [44, 12, 7]].forEach(function (g) {
      var R = g[0], n = g[1], L = g[2];
      for (var i = 0; i < n; i++) {
        var a = i * 360 / n;
        s += '<path transform="rotate(' + f(a) + ')" d="M0 ' + (-R) + 'C' + f(L * .45) + ' ' + f(-R + L * .5) + ' ' + f(L * .3) + ' ' + f(-R + L) + ' 0 ' + f(-R + L * 1.1) + 'C' + f(-L * .3) + ' ' + f(-R + L) + ' ' + f(-L * .45) + ' ' + f(-R + L * .5) + ' 0 ' + (-R) + 'z"/>';
      }
      s += '<circle r="' + (R - L - 1) + '"/>';
    });
    s += '<circle r="98.5"/><circle r="6"/>';
    var svg = '<svg viewBox="-100 -100 200 200" fill="none" stroke="currentColor" stroke-width=".55">' + s + '</svg>';
    $$('.mandala').forEach(function (el) { el.innerHTML = svg; });
  })();

  /* ---------- stars for garba night ---------- */
  (function () {
    var box = $('#stars'), html = '';
    for (var i = 0; i < 70; i++) {
      html += '<i class="' + (rnd() < .2 ? 'big' : '') + '" style="left:' + f(rnd() * 100) + '%;top:' + f(rnd() * 100) + '%;opacity:' + f(.3 + rnd() * .7) + '"></i>';
    }
    box.innerHTML = html;
  })();

  /* ---------- toran / bunting for vargoda ---------- */
  (function () {
    var W = 480, H = 60, flags = 14, s = '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none"><path d="M0 6Q240 34 480 6" stroke="#7a2a12" stroke-width="1.5" fill="none"/>';
    var cols = ['#c0392b', '#f39c12', '#2e7d6b', '#d9578a', '#f1c40f', '#8e44ad'];
    for (var i = 0; i < flags; i++) {
      var t = (i + .5) / flags, x = t * W, y = 6 + 28 * 4 * t * (1 - t) * .5 * 2 / 2;
      y = 6 + (34 - 6) * 2 * t * (1 - t) * 2 / 2 * 1; // quadratic sag
      s += '<g class="flag" style="transform-origin:' + f(x) + 'px ' + f(y) + 'px"><path d="M' + f(x - 13) + ' ' + f(y) + 'L' + f(x + 13) + ' ' + f(y) + 'L' + f(x) + ' ' + f(y + 24) + 'z" fill="' + cols[i % cols.length] + '"/><circle cx="' + f(x) + '" cy="' + f(y + 8) + '" r="2.2" fill="#fff3c0"/></g>';
    }
    $('#bunting').innerHTML = s + '</svg>';
  })();

  /* ---------- marigold & jasmine garlands for the wedding ---------- */
  (function () {
    var box = $('#garlands'), html = '';
    var n = 9;
    for (var i = 0; i < n; i++) {
      var x = 4 + i * (92 / (n - 1));
      var len = 60 + (Math.abs(i - (n - 1) / 2) * 22) + rnd() * 20;
      var beads = Math.round(len / 12), s = '';
      for (var k = 0; k < beads; k++) {
        var cy = 8 + k * 12, alt = k % 3 === 2;
        s += '<circle cx="7" cy="' + cy + '" r="' + (alt ? 3.4 : 5.6) + '" fill="' + (alt ? '#fff6e8' : (k % 2 ? '#f6a21d' : '#ef7f12')) + '"/>';
      }
      var y = beads * 12 + 2;
      s += '<path d="M7 ' + y + 'l-4 10h8z" fill="#d9a441"/>';
      html += '<div class="str" style="left:' + f(x) + '%"><svg viewBox="0 0 14 ' + (y + 12) + '" height="' + (y + 12) + '">' + s + '</svg></div>';
    }
    box.innerHTML = html;
  })();

  /* ---------- split text into characters ---------- */
  $$('.split').forEach(function (el) {
    var text = el.textContent;
    el.setAttribute('aria-label', text);
    el.innerHTML = text.split('').map(function (c) {
      return c === ' ' ? ' ' : '<span class="ch" aria-hidden="true">' + c + '</span>';
    }).join('');
  });

  /* ---------- falling petals ---------- */
  var petals = (function () {
    var cv = $('#petals');
    if (reduce || !cv.getContext) return { burst: function () {}, start: function () {} };
    var ctx = cv.getContext('2d'), W = 0, H = 0, list = [], running = false, last = 0, active = false;
    var cols = ['#f29ab8', '#f7bfd0', '#d9578a', '#fbd7c4', '#f6e6a8', '#e88aa8'];
    function size() { var d = Math.min(2, window.devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); }
    function colW() { return Math.min(W, 480); }
    function make(top) {
      return { x: (W - colW()) / 2 + Math.random() * colW(), y: top ? -20 - Math.random() * H * .8 : -20, w: 6 + Math.random() * 7, h: 9 + Math.random() * 8, vy: .7 + Math.random() * 1.2, a: Math.random() * 6.28, va: (Math.random() - .5) * .07, ph: Math.random() * 6.28, c: cols[(Math.random() * cols.length) | 0], o: .55 + Math.random() * .4 };
    }
    function frame(t) {
      if (!running) return;
      var dt = Math.min(40, t - last || 16) / 16; last = t;
      ctx.clearRect(0, 0, W, H);
      for (var i = list.length - 1; i >= 0; i--) {
        var p = list[i];
        p.y += p.vy * dt; p.ph += .03 * dt; p.x += Math.sin(p.ph) * .8 * dt; p.a += p.va * dt;
        if (p.y > H + 30) { list.splice(i, 1); continue; }
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.scale(1, .55 + .45 * Math.sin(p.ph * 2));
        ctx.globalAlpha = p.o; ctx.fillStyle = p.c;
        ctx.beginPath(); ctx.moveTo(0, -p.h / 2);
        ctx.bezierCurveTo(p.w / 2, -p.h / 3, p.w / 2, p.h / 3, 0, p.h / 2);
        ctx.bezierCurveTo(-p.w / 2, p.h / 3, -p.w / 2, -p.h / 3, 0, -p.h / 2);
        ctx.fill(); ctx.restore();
      }
      requestAnimationFrame(frame);
    }
    size(); window.addEventListener('resize', size);
    document.addEventListener('visibilitychange', function () { running = !document.hidden && active; if (running) { last = 0; requestAnimationFrame(frame); } });
    setInterval(function () { if (running && list.length < 14) list.push(make(false)); }, 1100);
    return {
      start: function () { active = running = true; requestAnimationFrame(frame); },
      burst: function (n) { for (var i = 0; i < n; i++) list.push(make(true)); }
    };
  })();

  /* ---------- music ----------
     If assets/music/song.mp3 exists it is played; otherwise an original soft wedding melody
     (bells, flute-like lead, warm pad and a gentle dholak pulse) is played live in the browser. */
  var music = (function () {
    var audio = $('#song'), fileOk = false, useFile = false, playing = false;
    audio.addEventListener('canplay', function () { fileOk = true; });
    audio.addEventListener('error', function () { fileOk = false; });
    var src = audio.getAttribute('data-src');
    if (src) { audio.src = src; audio.preload = 'auto'; }
    audio.volume = .7;

    var AC, master, bus, timer, started = false, nextT = 0, step = 0;
    var BEAT = 60 / 84, D4 = 293.66;
    function hz(semi) { return D4 * Math.pow(2, semi / 12); }
    // melody as [semitone from D4, beats]; null = rest
    var MEL = [
      [7, 1], [9, 1], [11, 2], [9, 1], [7, 1], [4, 2], [2, 1], [4, 1], [7, 2], [4, 2], [null, 2],
      [12, 1], [14, 1], [12, 1], [9, 1], [7, 2], [9, 1], [7, 1], [4, 2], [2, 1], [4, 1], [0, 4],
      [4, 1], [7, 1], [9, 2], [12, 2], [9, 1], [7, 1], [9, 2], [7, 1], [4, 1], [2, 2], [null, 2],
      [2, 1], [4, 1], [7, 1], [4, 1], [2, 2], [0, 2], [-3, 1], [0, 1], [2, 2], [0, 4]
    ];
    // one chord per bar (4 beats), 16 bars
    var CH = [[0, 4, 7], [-7, -3, 0], [-1, 2, 6], [-3, 1, 4], [-7, -3, 0], [0, 4, 7], [-5, -1, 2], [-3, 1, 4],
              [0, 4, 7], [-7, -3, 0], [-1, 2, 6], [-3, 1, 4], [-7, -3, 0], [-3, 1, 4], [-3, 1, 4], [0, 4, 7]];
    var melTimes = [], total = 0;
    MEL.forEach(function (n) { melTimes.push(total); total += n[1]; });
    function env(g, t, a, peak, len) {
      g.gain.setValueAtTime(.0001, t);
      g.gain.exponentialRampToValueAtTime(peak, t + a);
      g.gain.exponentialRampToValueAtTime(.0001, t + len);
    }
    function lead(freq, t, len) {
      var o = AC.createOscillator(), o2 = AC.createOscillator(), g = AC.createGain(), lp = AC.createBiquadFilter(), vib = AC.createOscillator(), vg = AC.createGain();
      o.type = 'triangle'; o2.type = 'sine'; o.frequency.value = freq; o2.frequency.value = freq * 2;
      vib.frequency.value = 5.2; vg.gain.value = freq * .006; vib.connect(vg); vg.connect(o.frequency);
      lp.type = 'lowpass'; lp.frequency.value = 2600;
      var g2 = AC.createGain(); g2.gain.value = .25;
      o.connect(lp); o2.connect(g2); g2.connect(lp); lp.connect(g); g.connect(bus);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.09, t + .08);
      g.gain.setValueAtTime(.09, t + Math.max(.1, len - .15)); g.gain.exponentialRampToValueAtTime(.0001, t + len + .35);
      [o, o2, vib].forEach(function (x) { x.start(t); x.stop(t + len + .4); });
    }
    function bell(freq, t, v) {
      var g = AC.createGain(); env(g, t, .01, v, 2.6); g.connect(bus);
      [[1, 1], [2.76, .25], [5.4, .08]].forEach(function (h) {
        var o = AC.createOscillator(), hg = AC.createGain(); o.type = 'sine'; o.frequency.value = freq * h[0]; hg.gain.value = h[1];
        o.connect(hg); hg.connect(g); o.start(t); o.stop(t + 2.7);
      });
    }
    function pad(chord, t, len) {
      var g = AC.createGain(), lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900;
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.035, t + .9); g.gain.setValueAtTime(.035, t + len - .4); g.gain.exponentialRampToValueAtTime(.0001, t + len + .6);
      lp.connect(g); g.connect(bus);
      chord.forEach(function (s) {
        [-4, 4].forEach(function (det) {
          var o = AC.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz(s - 12); o.detune.value = det; o.connect(lp); o.start(t); o.stop(t + len + .7);
        });
      });
      var b = AC.createOscillator(), bg = AC.createGain(); b.type = 'sine'; b.frequency.value = hz(chord[0] - 24);
      env(bg, t, .05, .09, len); b.connect(bg); bg.connect(bus); b.start(t); b.stop(t + len + .1);
    }
    function drum(t, v, low) {
      var o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine';
      o.frequency.setValueAtTime(low ? 120 : 260, t); o.frequency.exponentialRampToValueAtTime(low ? 55 : 180, t + .18);
      env(g, t, .005, v, low ? .35 : .16); o.connect(g); g.connect(master); o.start(t); o.stop(t + .4);
    }
    function pump() {
      if (!AC || AC.state !== 'running') return;
      var now = AC.currentTime;
      if (nextT < now) nextT = now + .1;
      while (nextT < now + 1) {
        var beatInLoop = step % total;
        // melody notes starting on this beat
        for (var i = 0; i < MEL.length; i++) {
          if (melTimes[i] === beatInLoop && MEL[i][0] !== null) {
            var fq = hz(MEL[i][0]);
            lead(fq, nextT, MEL[i][1] * BEAT * .95);
            bell(fq * 2, nextT, .04);
          }
        }
        if (beatInLoop % 4 === 0) pad(CH[(beatInLoop / 4) % CH.length], nextT, BEAT * 4);
        // dholak-ish pulse: dha . ti-ta dha
        var b = beatInLoop % 4;
        drum(nextT, b === 0 ? .22 : .1, b === 0 || b === 2);
        drum(nextT + BEAT / 2, .06, false);
        if (b === 3) drum(nextT + BEAT * .75, .07, false);
        nextT += BEAT; step++;
      }
    }
    function startSynth() {
      if (started) return true;
      try {
        AC = new (window.AudioContext || window.webkitAudioContext)();
        master = AC.createGain(); master.gain.value = 0;
        var comp = AC.createDynamicsCompressor(); master.connect(comp); comp.connect(AC.destination);
        bus = AC.createGain();
        var dl = AC.createDelay(2), fb = AC.createGain(), wet = AC.createGain(), tone = AC.createBiquadFilter();
        dl.delayTime.value = BEAT * .75; fb.gain.value = .35; wet.gain.value = .3; tone.type = 'lowpass'; tone.frequency.value = 2200;
        bus.connect(master); bus.connect(dl); dl.connect(tone); tone.connect(fb); fb.connect(dl); tone.connect(wet); wet.connect(master);
        started = true; timer = setInterval(pump, 150);
        return true;
      } catch (e) { return false; }
    }
    function synthOn() {
      if (!startSynth()) return;
      try { var p = AC.resume(); if (p && p.catch) p.catch(function () {}); } catch (e) {}
      master.gain.cancelScheduledValues(AC.currentTime); master.gain.setValueAtTime(master.gain.value, AC.currentTime);
      master.gain.linearRampToValueAtTime(.85, AC.currentTime + 2);
      pump();
    }
    function synthOff() {
      if (!started) return;
      master.gain.cancelScheduledValues(AC.currentTime); master.gain.setValueAtTime(master.gain.value, AC.currentTime);
      master.gain.linearRampToValueAtTime(0, AC.currentTime + .5);
      setTimeout(function () { if (!playing) { try { AC.suspend(); } catch (e) {} } }, 600);
    }
    function on() {
      playing = true;
      if (src && (fileOk || audio.readyState >= 2)) {
        useFile = true;
        var p = audio.play();
        if (p && p.catch) p.catch(function () { useFile = false; synthOn(); });
      } else { useFile = false; synthOn(); }
    }
    function off() {
      playing = false;
      if (useFile) audio.pause(); else synthOff();
    }
    document.addEventListener('visibilitychange', function () {
      if (!playing) return;
      if (document.hidden) { if (useFile) audio.pause(); else if (AC) AC.suspend(); }
      else { if (useFile) audio.play().catch(function () {}); else if (AC) AC.resume(); }
    });
    return { on: on, off: off, isOn: function () { return playing; } };
  })();

  var mbtn = $('#music');
  function paintMusic() {
    var is = music.isOn();
    mbtn.classList.toggle('on', is);
    mbtn.setAttribute('aria-pressed', is ? 'true' : 'false');
    mbtn.setAttribute('aria-label', is ? 'Pause music' : 'Play music');
  }
  mbtn.addEventListener('click', function () { if (music.isOn()) music.off(); else music.on(); paintMusic(); });

  /* ---------- countdown: wedding 28 Jan 2027, 7:00 PM IST ---------- */
  (function () {
    var target = new Date('2027-01-28T19:00:00+05:30').getTime();
    var els = ['cd-d', 'cd-h', 'cd-m', 'cd-s'].map(function (i) { return document.getElementById(i); });
    function pad(n) { return n < 10 ? '0' + n : '' + n; }
    function tick() {
      var d = Math.max(0, target - Date.now()), s = Math.floor(d / 1000);
      var v = [Math.floor(s / 86400), Math.floor(s % 86400 / 3600), Math.floor(s % 3600 / 60), s % 60];
      els.forEach(function (el, i) {
        var t = pad(v[i]);
        if (el.textContent !== t) {
          el.textContent = t;
          if (hasGsap && !reduce && i === 3) gsap.fromTo(el, { yPercent: -40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .4, ease: 'back.out(2)' });
        }
      });
    }
    tick(); setInterval(tick, 1000);
  })();

  /* ---------- section dots ---------- */
  var panels = $$('.panel');
  var dots = $('#dots');
  panels.forEach(function (p, i) {
    var b = document.createElement('button');
    b.type = 'button'; b.setAttribute('aria-label', p.getAttribute('data-label') || ('Section ' + (i + 1)));
    b.addEventListener('click', function () { p.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); });
    dots.appendChild(b);
  });
  var dotBtns = $$('button', dots);
  function setDot(i) { dotBtns.forEach(function (b, k) { b.classList.toggle('on', k === i); }); }
  setDot(0);

  /* ---------- no GSAP (offline): show everything plainly ---------- */
  var envelope = $('#envelope'), opened = false;
  if (!hasGsap) {
    envelope.addEventListener('click', function () {
      if (opened) return; opened = true;
      music.on(); paintMusic();
      envelope.style.display = 'none'; root.classList.remove('locked');
      mbtn.style.opacity = 1; mbtn.style.visibility = 'visible';
      petals.start(); petals.burst(30);
    });
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  if (reduce) gsap.globalTimeline.timeScale(20);

  /* ---------- envelope idle motion ---------- */
  var sealPulse = gsap.to('#seal', { scale: 1.07, duration: 1.2, ease: 'sine.inOut', repeat: -1, yoyo: true });
  gsap.from('#envText > *, #envBox, #envTap', { y: 24, opacity: 0, duration: 1.1, stagger: .18, ease: 'power3.out', delay: .2 });
  gsap.from('#envFlowers .fl', { scale: .4, opacity: 0, rotation: -20, duration: 1.6, ease: 'power3.out', stagger: .2 });
  gsap.to('#envFlowers .fl', { rotation: 4, duration: 4, ease: 'sine.inOut', repeat: -1, yoyo: true, transformOrigin: '0% 0%' });

  /* ---------- cover intro timeline (plays after envelope) ---------- */
  var cover = gsap.timeline({ paused: true });
  cover
    .from('#cover .fl', { scale: 0, opacity: 0, rotation: -25, duration: 1.6, ease: 'power3.out', stagger: .15, transformOrigin: '50% 50%' }, 0)
    .from('.c-eyebrow', { y: 20, opacity: 0, duration: .8, ease: 'power2.out' }, .2)
    .fromTo('.arch-line path', { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.8, ease: 'power2.inOut', stagger: .2 }, .2)
    .from('.arch-clip', { clipPath: 'inset(100% 0 0 0 round 999px 999px 6px 6px)', duration: 1.4, ease: 'power3.inOut' }, .5)
    .from('.arch-clip img', { scale: 1.35, duration: 2.2, ease: 'power2.out' }, .5)
    .from('.names-big .ch', { yPercent: 120, opacity: 0, rotation: 12, duration: .9, ease: 'back.out(1.8)', stagger: .06 }, 1.1)
    .from('.names-big .amp', { scale: 0, rotation: -90, opacity: 0, duration: .8, ease: 'back.out(2)' }, 1.5)
    .from('.date-strip .ds-num', { y: 30, opacity: 0, duration: .7, stagger: .15, ease: 'power3.out' }, 1.9)
    .from('.ds-bar', { scaleY: 0, duration: .6, ease: 'power2.out' }, 2)
    .from('.ds-month', { letterSpacing: '.8em', opacity: 0, duration: 1, ease: 'power2.out' }, 2.1)
    .from('.scroll-cue', { opacity: 0, y: -10, duration: .8 }, 2.6);

  function openEnvelope() {
    if (opened) return; opened = true;
    music.on(); paintMusic();
    sealPulse.kill();
    var tl = gsap.timeline({
      onComplete: function () {
        envelope.style.display = 'none';
        root.classList.remove('locked');
        ScrollTrigger.refresh();
      }
    });
    tl.to('#seal', { scale: 1.6, rotation: 30, opacity: 0, duration: .5, ease: 'power2.in' })
      .to('#envText, #envTap', { y: -20, opacity: 0, duration: .5 }, 0)
      .to('#envFlap', { rotationX: 180, duration: 1, ease: 'power2.inOut' }, .3)
      .set('#envFlap', { zIndex: 1 }, .8)
      .to('#envCard', { yPercent: -58, duration: 1.1, ease: 'power3.out' }, 1.1)
      .set('#envCard', { zIndex: 5 }, 2.1)
      .to('.env-back, .env-front, #envFlap', { yPercent: 60, opacity: 0, duration: .8, ease: 'power3.in' }, 2.1)
      .to('#envFlowers .fl', { scale: 1.6, opacity: 0, duration: .9, ease: 'power2.in' }, 2.1)
      .to('#envCard', { yPercent: -75, scale: 1.25, opacity: 0, duration: .9, ease: 'power2.in' }, 2.3)
      .to('#envelope', { opacity: 0, duration: .7, ease: 'power1.out' }, 2.6)
      .add(function () { petals.start(); petals.burst(46); cover.play(); }, 2.5)
      .to('#music, #dots', { autoAlpha: 1, duration: .6 }, 3);
  }
  envelope.addEventListener('click', openEnvelope);

  /* ---------- scroll progress + dots ---------- */
  gsap.to('#progressBar', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '#main', start: 'top top', end: 'bottom bottom', scrub: .3 } });
  panels.forEach(function (p, i) {
    ScrollTrigger.create({ trigger: p, start: 'top 55%', end: 'bottom 55%', onToggle: function (self) { if (self.isActive) setDot(i); } });
  });

  /* ---------- ambient loops ---------- */
  gsap.to('.mandala', { rotation: 360, duration: 160, ease: 'none', repeat: -1 });
  gsap.to('.mandala.rev', { rotation: -360, duration: 160, ease: 'none', repeat: -1, overwrite: true });
  $$('#stars i').forEach(function (s) {
    gsap.to(s, { opacity: .1 + Math.random() * .3, duration: .8 + Math.random() * 2, repeat: -1, yoyo: true, ease: 'sine.inOut', delay: Math.random() * 2 });
  });
  $$('#garlands .str').forEach(function (s, i) {
    gsap.to(s, { rotation: i % 2 ? 3 : -3, duration: 2.4 + Math.random(), repeat: -1, yoyo: true, ease: 'sine.inOut' });
  });
  gsap.to('#bunting .flag', { rotation: 6, duration: 1.4, repeat: -1, yoyo: true, ease: 'sine.inOut', stagger: { each: .12, from: 'start' } });
  gsap.to('.d-left', { rotation: 18, duration: .45, repeat: -1, yoyo: true, ease: 'power2.in' });
  gsap.to('.d-right', { rotation: -18, duration: .45, repeat: -1, yoyo: true, ease: 'power2.in' });
  gsap.to('.dhol-body', { y: -3, duration: .25, repeat: -1, yoyo: true, ease: 'power1.inOut' });
  gsap.to('.dhol .n1', { y: -10, x: -4, opacity: .2, duration: 1.4, repeat: -1, yoyo: true, ease: 'sine.inOut' });
  gsap.to('.dhol .n2', { y: -12, x: 4, opacity: .2, duration: 1.7, repeat: -1, yoyo: true, ease: 'sine.inOut' });
  gsap.to('.polaroid', { y: -8, duration: 3, repeat: -1, yoyo: true, ease: 'sine.inOut' });
  gsap.to('.arch-photo', { y: -6, duration: 3.4, repeat: -1, yoyo: true, ease: 'sine.inOut' });

  /* ---------- parallax ---------- */
  $$('.panel .fl').forEach(function (el) {
    var top = el.classList.contains('fl-tl') || el.classList.contains('fl-tr');
    gsap.fromTo(el, { y: top ? -30 : 40, rotation: top ? -6 : 6 }, { y: top ? 40 : -30, rotation: top ? 6 : -6, ease: 'none', scrollTrigger: { trigger: el.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  gsap.fromTo('.close-pic img', { scale: 1.25, yPercent: -6 }, { scale: 1, yPercent: 0, ease: 'none', scrollTrigger: { trigger: '#closing', start: 'top bottom', end: 'bottom bottom', scrub: true } });
  gsap.to('.moon', { y: 60, ease: 'none', scrollTrigger: { trigger: '#garba', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.to('#stars', { y: -40, ease: 'none', scrollTrigger: { trigger: '#garba', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.to('.cover-inner', { y: -60, opacity: .3, ease: 'none', scrollTrigger: { trigger: '#cover', start: 'top top', end: 'bottom top', scrub: true } });

  /* ---------- section entrances ---------- */
  function onEnter(sel, build) {
    var el = $(sel); if (!el) return;
    var tl = gsap.timeline({ paused: true });
    build(tl, el);
    ScrollTrigger.create({ trigger: el, start: 'top 72%', onEnter: function () { tl.play(); }, onLeaveBack: function () { tl.reverse(); } });
  }
  function rise(tl, targets, at, opts) {
    return tl.from(targets, Object.assign({ y: 34, opacity: 0, duration: .9, ease: 'power3.out', stagger: .12 }, opts || {}), at);
  }
  function draw(tl, svg, at) {
    tl.fromTo($$('path, circle, ellipse', svg), { strokeDasharray: 400, strokeDashoffset: 400 }, { strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut', stagger: .08 }, at);
  }

  onEnter('#invite', function (tl, el) {
    draw(tl, $('.kalash', el), 0);
    rise(tl, '.g-mantra, #invite .sm-eyebrow, #invite .lead', .3);
    tl.from('#invite .pname', { clipPath: 'inset(-20% 100% -20% -10%)', duration: 1.3, ease: 'power2.inOut', stagger: .7 }, .8);
    rise(tl, '#invite .parents', 1.2, { stagger: .7 });
    tl.from('#invite .with', { scale: 0, rotation: -40, opacity: 0, duration: .7, ease: 'back.out(2)' }, 1.3);
    tl.from('#invite .rule span', { scaleX: 0, duration: .8, ease: 'power2.out' }, 2);
    tl.from('#invite .rule svg', { rotation: 180, scale: 0, duration: .8, ease: 'back.out(2)' }, 2);
    rise(tl, '#invite .venue-sm, #invite .when-sm', 2.2);
    tl.from('#invite .fl', { scale: .3, opacity: 0, duration: 1.4, ease: 'power3.out', stagger: .2 }, 0);
  });

  onEnter('#count', function (tl) {
    rise(tl, '#count .gold-eyebrow', 0);
    tl.from('.polaroid', { yPercent: 30, rotation: 14, opacity: 0, duration: 1.2, ease: 'back.out(1.4)' }, .1);
    tl.from('.clock div', { rotationX: -90, opacity: 0, transformOrigin: '50% 0%', duration: .8, ease: 'back.out(1.6)', stagger: .12 }, .6);
    rise(tl, '.count-note', 1.1);
  });

  onEnter('#garba', function (tl) {
    tl.from('.night-tag', { opacity: 0, filter: 'blur(8px)', y: 10, duration: 1 }, 0);
    tl.from('#garba .ev-title .ch', { opacity: 0, y: -40, scale: 2, duration: .6, ease: 'power3.out', stagger: .05 }, .3);
    tl.from('.garbo', { scale: 0, opacity: 0, duration: 1, ease: 'back.out(1.6)', transformOrigin: '50% 100%' }, .6);
    tl.from('.d-left', { x: -80, opacity: 0, duration: .8, ease: 'power3.out' }, .8);
    tl.from('.d-right', { x: 80, opacity: 0, duration: .8, ease: 'power3.out' }, .8);
    rise(tl, '#garba .ev-sub, #garba .ev-couple', 1.1);
    rise(tl, '#garba .ic-row', 1.4, { x: -20, y: 0 });
    tl.from('#garba .info-card', { opacity: 0, scale: .94, duration: .8 }, 1.3);
    rise(tl, '#garba .btn', 1.9);
  });

  onEnter('#lunch', function (tl, el) {
    tl.from('#lunch .fl', { scale: .3, opacity: 0, duration: 1.4, ease: 'power3.out', stagger: .2 }, 0);
    draw(tl, $('.lunch-icon', el), 0);
    tl.from('#lunch .ev-script .ch', { opacity: 0, yPercent: 60, rotation: -10, duration: .8, ease: 'back.out(2)', stagger: .08 }, .3);
    rise(tl, '.lunch-lead, .lunch-lead2', .8);
    tl.from('#lunch .info-card', { y: 50, opacity: 0, duration: 1, ease: 'power3.out' }, 1.1);
    rise(tl, '#lunch .ic-row', 1.3);
    rise(tl, '.indulge, #lunch .btn', 1.7);
  });

  onEnter('#vargoda', function (tl) {
    tl.from('#bunting .flag', { y: -60, opacity: 0, duration: .7, ease: 'bounce.out', stagger: .05 }, 0);
    rise(tl, '#vargoda .sm-eyebrow', .2);
    tl.from('#vargoda .ev-script .ch', { opacity: 0, scale: 0, rotation: 30, duration: .7, ease: 'back.out(2.4)', stagger: .07 }, .3);
    tl.from('.dhol', { x: -140, rotation: -25, opacity: 0, duration: 1, ease: 'power3.out' }, .6);
    rise(tl, '.v-lead', 1);
    tl.from('.v-name', { scale: 2.2, opacity: 0, filter: 'blur(6px)', duration: 1, ease: 'power3.out' }, 1.2);
    rise(tl, '.v-sub', 1.5);
    tl.from('#vargoda .info-card', { rotationY: 90, opacity: 0, duration: 1, ease: 'power3.out', transformPerspective: 800 }, 1.7);
    rise(tl, '.v-foot, #vargoda .btn', 2.1);
  });

  onEnter('#wedding', function (tl) {
    tl.from('#garlands .str', { yPercent: -110, duration: 1.1, ease: 'bounce.out', stagger: { each: .06, from: 'center' } }, 0);
    rise(tl, '#wedding .gold-eyebrow', .2);
    tl.from('#wedding .ev-script .ch', { opacity: 0, y: 40, rotationX: -90, duration: .8, ease: 'power3.out', stagger: .07, transformPerspective: 500 }, .3);
    rise(tl, '.w-lead', .8);
    tl.from('.w-name', { clipPath: 'inset(-20% 100% -20% -10%)', duration: 1.2, ease: 'power2.inOut', stagger: .6 }, 1);
    rise(tl, '.w-par, .w-with', 1.3, { stagger: .3 });
    tl.from('.w-date span', { scaleX: 0, opacity: 0, duration: .8, ease: 'power2.out' }, 2);
    tl.from('.w-date strong', { scale: 3, opacity: 0, duration: 1, ease: 'expo.out' }, 2);
    rise(tl, '.w-time, .w-venue, #wedding .btn', 2.3);
  });

  onEnter('#closing', function (tl) {
    rise(tl, '.close-guj, .close-en', 0, { stagger: .3 });
    tl.from('#closing .rule span', { scaleX: 0, duration: .8 }, .6);
    tl.from('#closing .rule svg', { scale: 0, duration: .6, ease: 'back.out(3)' }, .7);
    rise(tl, '#closing .gold-eyebrow', .9);
    tl.from('.close-sig', { clipPath: 'inset(-30% 100% -30% -10%)', duration: 1.6, ease: 'power2.inOut' }, 1.1);
    rise(tl, '.close-fam', 2.2);
    tl.add(function () { petals.burst(30); }, 1.2);
  });

  // a heartbeat on the closing signature's heart
  gsap.to('#closing .rule svg', { scale: 1.25, duration: .5, repeat: -1, yoyo: true, ease: 'sine.inOut', delay: 3 });

  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
