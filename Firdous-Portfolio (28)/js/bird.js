/* ==========================================================
   Travelling bird - one bird that perches on a heading in every
   section and flies to the next one as you scroll.

   How it works
   - One master GSAP timeline is scrubbed by ScrollTrigger across the
     whole page. 1 unit of timeline time = 1px of scroll.
   - The timeline drives: the scroll position (s), the take-off/landing
     blend (wings folded <-> flying), and small squash tweens.
   - The bird's path is computed from s, so it always lands exactly on
     the next perch and never jumps or duplicates.
   - Wings only flap while the page is moving; when scrolling stops the
     bird holds still (gliding pose in the air, folded when perched).

   To change where the bird lands, edit TARGETS below.
   ========================================================== */
(function () {
  'use strict';
  if (!window.gsap || !window.ScrollTrigger) return;

  var gsap = window.gsap;
  var ScrollTrigger = window.ScrollTrigger;
  gsap.registerPlugin(ScrollTrigger);

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Where the bird lands: a CSS selector for the text, and the index of the
     letter it sits on top of. The first one is the "D" of "Digital". */
  var TARGETS = [
    { sel: '#home .hero-title .solid', idx: 0 },
    { sel: '#about .display-title span:first-child', idx: 9 },
    { sel: '#education .section-title', idx: 1 },
    { sel: '#skills .section-title', idx: 3 },
    { sel: '#experience .section-title', idx: 0 },
    { sel: '#projects .section-title', idx: 0 },
    { sel: '#certifications .section-title', idx: 5 },
    { sel: '#resume .display-title span:first-child', idx: 11 },
    { sel: '#contact .display-title span:first-child', idx: 9 }
  ];

  /* ---------- Bird artwork (faces right; feet at 36,60) ---------- */
  var BIRD_SVG =
    '<svg viewBox="0 0 80 64" xmlns="http://www.w3.org/2000/svg" focusable="false">' +
      '<defs><clipPath id="birdBodyClip"><ellipse cx="34" cy="38" rx="19" ry="14.5"/><circle cx="52" cy="26" r="10.5"/></clipPath></defs>' +
      '<g class="b-wing-far"><path d="M32 33C27 17 14 9 3 11c7 4 9 10 6 16 7-2 12 2 14 8z" fill="#1e3a8a"/></g>' +
      '<g class="b-tail"><path d="M20 36C13 35 6 38 1 45c5 1 9 0 13-2-1 3-1 6 1 9 4-3 8-8 10-13z" fill="#1d4ed8"/></g>' +
      '<g class="b-legs" stroke="#f59e0b" stroke-width="1.7" stroke-linecap="round" fill="none">' +
        '<path d="M31 51l-1 9m-3 0h6M39 51l1 9m-3 0h6"/>' +
      '</g>' +
      '<ellipse cx="34" cy="38" rx="19" ry="14.5" fill="#2563eb"/>' +
      '<circle cx="52" cy="26" r="10.5" fill="#2563eb"/>' +
      '<path d="M44 33c4-1 8-5 9-9l4 4c0 6-5 12-12 13z" fill="#2563eb"/>' +
      '<g clip-path="url(#birdBodyClip)"><ellipse cx="40" cy="46" rx="16" ry="9.5" fill="#fff4e1"/></g>' +
      '<path d="M46 16c-1-5 3-7 6-6-2 2-2 4-1 6z" fill="#1d4ed8"/>' +
      '<circle cx="55" cy="29.5" r="2.6" fill="#fb923c" opacity=".55"/>' +
      '<path d="M61 23.5l9 3.2-9 3.6z" fill="#f59e0b"/>' +
      '<path d="M61 26.7h8" stroke="#b45309" stroke-width=".8" stroke-linecap="round"/>' +
      '<g class="b-eye"><circle cx="55.5" cy="23.5" r="2.5" fill="#0f172a"/><circle cx="56.3" cy="22.6" r=".9" fill="#fff"/></g>' +
      '<g class="b-wing-near"><path d="M34 33C28 16 14 8 3 10c7 4 9 10 6 17 7-2 13 2 15 8 4-2 7-1 10 1z" fill="#1d4ed8"/>' +
      '<path d="M9 27c6-2 12 1 15 8" fill="none" stroke="#60a5fa" stroke-width="1" stroke-linecap="round" opacity=".6"/></g>' +
    '</svg>';

  var bird = document.createElement('div');
  bird.id = 'bird';
  bird.setAttribute('aria-hidden', 'true');
  bird.innerHTML = BIRD_SVG;
  document.body.appendChild(bird);

  var parts = {
    wingNear: bird.querySelector('.b-wing-near'),
    wingFar: bird.querySelector('.b-wing-far'),
    tail: bird.querySelector('.b-tail'),
    legs: bird.querySelector('.b-legs')
  };
  var SHOULDER = '34 33';
  var FEET_X = 36 / 80;   // feet position inside the artwork
  var FEET_Y = 60 / 64;

  gsap.set(bird, { transformOrigin: (FEET_X * 100) + '% ' + (FEET_Y * 100) + '%' });
  gsap.set(parts.tail, { svgOrigin: '20 38' });

  /* ---------- State ---------- */
  var state = { s: 0, blend: 0, squash: 0, land: 0 };          // driven by the timeline
  var cur   = { s: 0, blend: 0, squash: 0, land: 0,            // smoothed values used to draw
                face: 1, pitch: -8, amp: 0, phase: 0, lastDir: 1, prevS: 0 };
  var W = [];      // perch positions (document coordinates)
  var S = [];      // scroll position at which each perch is reached
  var A = [];      // scroll position where flight k begins
  var B = [];      // scroll position where flight k ends
  var tl = null;
  var ready = false;

  var ctx = document.createElement('canvas').getContext('2d');

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  var easeInOut = gsap.parseEase('sine.inOut');

  /* ---------- Measuring perches ---------- */
  function firstTextNode(node) {
    var walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT, null);
    var n;
    while ((n = walker.nextNode())) {
      if (n.nodeValue.trim().length) return n;
    }
    return null;
  }

  /* Vertical translate applied by CSS animations/reveal on the element and its
     parents, so the bird lands where the text ends up, not where it starts. */
  function transformShift(node) {
    var ty = 0;
    for (var e = node; e && e !== document.body; e = e.parentElement) {
      var t = window.getComputedStyle(e).transform;
      if (t && t !== 'none') {
        try { ty += new DOMMatrixReadOnly(t).m42; } catch (err) { /* ignore */ }
      }
    }
    return ty;
  }

  function measurePerch(sel, idx) {
    var host = document.querySelector(sel);
    if (!host) return null;
    var node = firstTextNode(host);
    if (!node) return null;
    var text = node.nodeValue;
    var i = clamp(idx, 0, text.length - 1);
    while (i > 0 && !text.charAt(i).trim()) i--;

    var range = document.createRange();
    range.setStart(node, i);
    range.setEnd(node, i + 1);
    var rect = range.getBoundingClientRect();
    if (!rect.width && !rect.height) return null;

    var cs = window.getComputedStyle(node.parentElement);
    ctx.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
    var m = ctx.measureText(text.charAt(i));
    var fontAsc = m.fontBoundingBoxAscent;
    var glyphAsc = m.actualBoundingBoxAscent;
    var offset = (typeof fontAsc === 'number' && typeof glyphAsc === 'number')
      ? (fontAsc - glyphAsc)
      : parseFloat(cs.fontSize) * 0.2;

    var shift = transformShift(node.parentElement);
    return {
      x: rect.left + rect.width / 2 + window.scrollX,
      y: rect.top - shift + window.scrollY + offset + 1
    };
  }

  function measureAll() {
    W = [];
    var vw = window.innerWidth;
    TARGETS.forEach(function (t) {
      var p = measurePerch(t.sel, t.idx);
      if (p) {
        p.x = clamp(p.x, 30, vw - 30);
        W.push(p);
      }
    });
  }

  /* ---------- Path ---------- */
  function swingFor(k) {
    var vw = window.innerWidth;
    var amount = clamp(vw * 0.11, 22, 150);
    return (k % 2 === 0 ? 1 : -1) * amount;
  }

  function pathAt(s) {
    var n = W.length;
    if (n === 1 || s <= (A[0] === undefined ? 0 : A[0])) return { x: W[0].x, y: W[0].y, k: -1, u: 0 };
    for (var k = 0; k < n - 1; k++) {
      if (s < A[k]) return { x: W[k].x, y: W[k].y, k: -1, u: 0 };
      if (s <= B[k]) {
        var u = (s - A[k]) / (B[k] - A[k]);
        var e = easeInOut(u);
        var lift = window.innerHeight * 0.05;
        var vw = window.innerWidth;
        var x = lerp(W[k].x, W[k + 1].x, e) + swingFor(k) * Math.sin(Math.PI * e);
        var y = lerp(W[k].y, W[k + 1].y, e) - lift * Math.sin(Math.PI * u) +
                Math.sin(u * Math.PI * 5) * Math.sin(Math.PI * u) * 7;
        return { x: clamp(x, 26, vw - 26), y: y, k: k, u: u };
      }
      if (s < A[k + 1] || k === n - 2) {
        return { x: W[k + 1].x, y: W[k + 1].y, k: -1, u: 0 };
      }
    }
    return { x: W[n - 1].x, y: W[n - 1].y, k: -1, u: 0 };
  }

  /* ---------- Timeline ---------- */
  function build() {
    if (tl) {
      if (tl.scrollTrigger) tl.scrollTrigger.kill();
      tl.kill();
      tl = null;
    }
    measureAll();
    if (!W.length) return;

    var vh = window.innerHeight;
    var max = Math.max(1, ScrollTrigger.maxScroll(window));
    var n = W.length;

    // Scroll position at which each perch is in the middle of the screen
    S = [0];
    for (var i = 1; i < n; i++) S[i] = W[i].y - vh * 0.5;
    var minGap = 90;
    for (i = 1; i < n; i++) S[i] = Math.max(S[i], S[i - 1] + minGap);
    for (i = n - 1; i >= 0; i--) S[i] = Math.min(S[i], max - (n - 1 - i) * minGap);
    for (i = 1; i < n; i++) S[i] = Math.max(S[i], S[i - 1] + 40);

    var hold = clamp(vh * 0.07, 28, 80);
    A = []; B = [];
    for (var k = 0; k < n - 1; k++) {
      var gap = S[k + 1] - S[k];
      var h = Math.min(hold, gap / 4);
      A[k] = S[k] + h;
      B[k] = S[k + 1] - h;
    }

    if (reduceMotion) {
      placeStatic();
      return;
    }

    tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: document.body, start: 0, end: 'max', scrub: true }
    });
    tl.to(state, { s: max, duration: max }, 0);

    for (k = 0; k < n - 1; k++) {
      var span = B[k] - A[k];
      var holdK = Math.min(hold, (S[k + 1] - S[k]) / 4);
      var takeoff = Math.min(150, span * 0.18);
      var landing = Math.min(170, span * 0.22);
      var tail = Math.min(60, holdK * 1.5);

      // crouch, then spring into flight
      tl.fromTo(state, { squash: 0 }, { squash: 1, duration: holdK * 0.6, ease: 'power1.in', immediateRender: false }, A[k] - holdK * 0.6);
      tl.to(state, { squash: 0, duration: holdK * 0.4, ease: 'power2.out', immediateRender: false }, A[k]);
      // wings fold out into flight
      tl.fromTo(state, { blend: 0 }, { blend: 1, duration: takeoff, ease: 'power2.out', immediateRender: false }, A[k]);
      // flare, drop and fold on landing
      var landStart = B[k] - landing;
      tl.fromTo(state, { blend: 1 }, { blend: 0, duration: Math.min(landing + tail, max - landStart), ease: 'power2.in', immediateRender: false }, landStart);
      // touchdown bounce
      var bounceAt = Math.min(B[k], max - 1);
      tl.fromTo(state, { land: 0 }, { land: 1, duration: Math.min(holdK * 0.4, max - bounceAt), ease: 'power2.out', immediateRender: false }, bounceAt);
      tl.to(state, { land: 0, duration: Math.max(1, Math.min(holdK * 0.9, max - bounceAt - holdK * 0.4)), ease: 'power2.inOut', immediateRender: false }, bounceAt + holdK * 0.4);
    }

    // Start exactly where the page already is (no jump after resize / reload)
    var sNow = window.scrollY;
    tl.progress(clamp(sNow / max, 0, 1));
    state.s = sNow;
    cur.s = sNow;
    cur.prevS = sNow;
    cur.blend = state.blend;
    cur.squash = state.squash;
    cur.land = state.land;
    draw(0, true);

    if (!ready) {
      ready = true;
      window.setTimeout(function () { bird.classList.add('ready'); }, 650);
    }
  }

  function placeStatic() {
    cur.s = 0; cur.blend = 0; cur.amp = 0;
    var p = W[0];
    var w = bird.offsetWidth, h = bird.offsetHeight;
    gsap.set(bird, { x: p.x - w * FEET_X, y: p.y - h * FEET_Y, rotation: -8, scaleX: 1, scaleY: 1 });
    gsap.set(parts.wingNear, { rotation: -44, svgOrigin: SHOULDER });
    gsap.set(parts.wingFar, { rotation: -44, svgOrigin: SHOULDER, opacity: 0 });
    bird.classList.add('ready');
    ready = true;
  }

  /* ---------- Drawing (runs every frame) ---------- */
  function draw(dt, snap) {
    if (!W.length) return;

    var k = snap ? 1 : 1 - Math.exp(-dt * 11);
    cur.s += (state.s - cur.s) * k;
    if (Math.abs(state.s - cur.s) < 0.05) cur.s = state.s;
    cur.blend += (state.blend - cur.blend) * k;
    cur.squash += (state.squash - cur.squash) * k;
    cur.land += (state.land - cur.land) * k;

    var ds = cur.s - cur.prevS;
    var speed = dt > 0 ? Math.abs(ds) / dt : 0;            // px of scroll per second
    var moving = speed > 14;
    if (Math.abs(ds) > 0.01) cur.lastDir = ds > 0 ? 1 : -1;
    cur.prevS = cur.s;

    var p = pathAt(cur.s);
    var p1 = pathAt(cur.s + 3);
    var p0 = pathAt(cur.s - 3);
    var dx = (p1.x - p0.x) / 6 * cur.lastDir;               // sideways speed per px scrolled
    var dy = ((p1.y - p0.y) / 6 - 1) * cur.lastDir;         // vertical speed relative to the screen

    // Wing beat: only while scrolling and in the air
    var airborne = cur.blend > 0.04;
    var ampTarget = (airborne && moving) ? 1 : 0;
    cur.amp += (ampTarget - cur.amp) * (snap ? 1 : 1 - Math.exp(-dt * (ampTarget ? 12 : 7)));
    var freq = 3.2 + clamp(speed / 500, 0, 1) * 5.8;        // 3 - 9 flaps per second
    cur.phase += dt * freq * Math.PI * 2 * cur.amp;

    // Facing and pitch follow the actual direction of travel
    if (airborne && moving && Math.abs(dx) > 0.03) {
      var want = dx > 0 ? 1 : -1;
      cur.face += (want - cur.face) * (1 - Math.exp(-dt * 12));
    } else if (!airborne) {
      // keep facing whichever way it last flew, settle fully
      cur.face += (Math.sign(cur.face || 1) - cur.face) * (snap ? 1 : 1 - Math.exp(-dt * 10));
    }
    var flightPitch = clamp(Math.atan2(dy, Math.abs(dx) + 0.35) * 180 / Math.PI, -34, 34);
    var pitchTarget = lerp(-9, flightPitch, clamp(cur.blend * 1.3, 0, 1));
    cur.pitch += (pitchTarget - cur.pitch) * (snap ? 1 : 1 - Math.exp(-dt * 9));

    // Wings
    var glide = -6;
    var fold = -44;
    var bias = 30 * Math.sin(Math.PI * clamp(cur.blend, 0, 1));  // wings spread wide while taking off / landing
    var base = lerp(fold, glide, clamp(cur.blend, 0, 1)) + bias * 0.5;
    var flap = Math.sin(cur.phase) * 52 * cur.amp * clamp(cur.blend * 1.2, 0, 1);
    gsap.set(parts.wingNear, { rotation: base + flap, svgOrigin: SHOULDER });
    gsap.set(parts.wingFar, {
      rotation: base + Math.sin(cur.phase - 0.5) * 48 * cur.amp * clamp(cur.blend * 1.2, 0, 1) + 4,
      svgOrigin: SHOULDER,
      opacity: clamp(cur.blend * 1.5, 0, 1) * 0.9
    });
    gsap.set(parts.tail, { rotation: -cur.pitch * 0.35 + Math.sin(cur.phase - 1) * 5 * cur.amp, svgOrigin: '20 38' });
    gsap.set(parts.legs, { opacity: 1 - clamp(cur.blend * 1.6, 0, 1) });

    // Body
    var bob = -Math.sin(cur.phase * 2) * 1.8 * cur.amp * clamp(cur.blend, 0, 1);
    var sq = clamp(cur.squash, 0, 1) * 0.1 + clamp(cur.land, 0, 1) * 0.08;
    var w = bird.offsetWidth, h = bird.offsetHeight;
    gsap.set(bird, {
      x: p.x - w * FEET_X,
      y: p.y - h * FEET_Y + bob + sq * h * 0.35,
      rotation: cur.pitch * Math.sign(cur.face || 1),
      scaleX: cur.face,
      scaleY: 1 - sq
    });
  }

  gsap.ticker.add(function (time, deltaTime) {
    if (reduceMotion || !tl) return;
    draw(Math.min(deltaTime, 50) / 1000, false);
  });

  /* ---------- Start / refresh ---------- */
  var resizeTimer = null;
  function schedule(delay) {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(build, delay);
  }

  function start() {
    var fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    fontsReady.then(function () {
      build();
      // the headline slides in on load: measure again once it has settled
      window.setTimeout(build, 1700);
    });
  }

  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start);

  window.addEventListener('resize', function () { schedule(250); });
  window.addEventListener('orientationchange', function () { schedule(400); });
})();
