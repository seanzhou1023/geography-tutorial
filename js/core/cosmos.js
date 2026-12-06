/*
 * cosmos.js — diagrams for the history-of-astronomy lessons.
 *
 *   GT.Cosmos.models(host, o)    geocentric / heliocentric model of the solar system
 *   GT.Cosmos.sky(host, o)       Mars against the background stars (shows the backward loop)
 *   GT.Cosmos.overtake(host, o)  heliocentric explanation: Earth overtakes Mars, sight lines to the stars
 *   GT.Cosmos.epicycle(host, o)  Ptolemy's deferent + epicycle, tracing Mars's loops around Earth
 *   GT.Cosmos.jupiter(host, o)   Jupiter and its four big moons through a small telescope
 *
 * Every view returns { svg, el, setTime(t), parts(names), onPartClick(fn), focus(names), clearFocus(), destroy() }.
 * Time `t` is in years. Planet motion uses simple circular orbits (good enough to teach the idea).
 */
(function () {
  'use strict';
  var GT = window.GT;
  var util = GT.util;
  var h = util.h;
  var s = util.s;
  var D2R = Math.PI / 180;

  var PLANETS = {
    mercury: { period: 0.241, au: 0.387, color: '#9a8f86', r: 4.5 },
    venus: { period: 0.615, au: 0.723, color: '#e8a33d', r: 6 },
    earth: { period: 1, au: 1, color: '#2f80ed', r: 6.5 },
    mars: { period: 1.881, au: 1.524, color: '#d6452f', r: 5.5 },
    jupiter: { period: 11.86, au: 5.2, color: '#d48a6a', r: 11 },
    saturn: { period: 29.46, au: 9.54, color: '#c9a35b', r: 9.5 },
    moon: { period: 0.0748, color: '#b9bcc6', r: 3.5 },
    sun: { color: '#ffd23f', r: 16 }
  };
  // Order of the objects in each model (inside → out). Not to scale.
  var GEO_ORDER = ['moon', 'mercury', 'venus', 'sun', 'mars', 'jupiter', 'saturn'];
  var HELIO_ORDER = ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn'];
  var GEO_PERIOD = { moon: 0.0748, mercury: 1, venus: 1, sun: 1, mars: 1.881, jupiter: 11.86, saturn: 29.46 };

  var fadeCount = 0;
  function N(x) { return Math.round(x * 10) / 10; }
  function svgBox(cls, W, H, label) {
    var svg = s('svg', { class: 'cz ' + cls, viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': label || '' });
    var wrap = h('div', { class: 'cz-wrap' }, svg);
    return { svg: svg, wrap: wrap };
  }
  /** Small part helpers shared by all views (focus + clicks). */
  function api(svg, wrap, extra) {
    var handlers = [], wired = false;
    function sel(names) {
      var out = [];
      [].concat(names || []).forEach(function (n) {
        svg.querySelectorAll('.cz-part[data-part="' + n + '"]').forEach(function (el) { out.push(el); });
      });
      return out;
    }
    function mark() {
      svg.querySelectorAll('.cz-part[data-label]').forEach(function (el) {
        el.setAttribute('tabindex', '0'); el.setAttribute('role', 'button'); el.setAttribute('aria-label', el.getAttribute('data-label'));
      });
    }
    function fire(ev) {
      var el = ev.target.closest ? ev.target.closest('.cz-part[data-label]') : null;
      if (el && svg.contains(el)) handlers.forEach(function (f) { f(el.getAttribute('data-part'), el, ev); });
    }
    var focusNames = null;
    return Object.assign({
      svg: svg, el: wrap, parts: sel,
      onPartClick: function (fn) {
        handlers.push(fn);
        if (wired) return;
        wired = true;
        svg.classList.add('cz-interactive');
        mark();
        svg.addEventListener('click', fire);
        svg.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); fire(ev); } });
      },
      focus: function (names) { focusNames = [].concat(names); this.refocus(); },
      clearFocus: function () { focusNames = null; this.refocus(); },
      refocus: function () {
        svg.classList.toggle('has-focus', !!focusNames);
        svg.querySelectorAll('.cz-part').forEach(function (el) {
          el.classList.toggle('is-focus', !!focusNames && focusNames.indexOf(el.getAttribute('data-part')) >= 0);
        });
        if (wired) mark();
      },
      destroy: function () { if (wrap.parentNode) wrap.parentNode.removeChild(wrap); }
    }, extra || {});
  }
  function starField(g, W, H, n, seed, avoid) {
    var x = seed || 7;
    function rnd() { x = (x * 9301 + 49297) % 233280; return x / 233280; }
    for (var i = 0; i < n; i++) {
      var px = rnd() * W, py = rnd() * H;
      if (avoid && avoid(px, py)) continue;
      g.appendChild(s('circle', { cx: N(px), cy: N(py), r: N(0.6 + rnd() * 1.3), class: 'cz-star' }));
    }
  }
  function planetDot(g, name, x, y, o) {
    var p = PLANETS[name];
    var grp = s('g', { class: 'cz-part cz-planet', 'data-part': name, 'data-label': (o.names || {})[name] || name });
    grp.appendChild(s('circle', { class: 'cz-hit', cx: N(x), cy: N(y), r: p.r + 9 }));
    if (name === 'sun') grp.appendChild(s('circle', { cx: N(x), cy: N(y), r: p.r * 1.9, class: 'cz-sun-glow' }));
    if (name === 'saturn') grp.appendChild(s('ellipse', { cx: N(x), cy: N(y), rx: p.r * 1.8, ry: p.r * 0.55, class: 'cz-ring' }));
    grp.appendChild(s('circle', { cx: N(x), cy: N(y), r: p.r, fill: p.color, class: 'cz-body' + (name === 'sun' ? ' sun' : '') }));
    if (o.labels !== false && (o.names || {})[name]) {
      grp.appendChild(s('text', { x: N(x), y: N(y - p.r - 6), class: 'cz-label', 'text-anchor': 'middle' }, o.names[name]));
    }
    g.appendChild(grp);
    return grp;
  }

  /* ------------------------------------------------------------------ */
  /* 1. Geocentric / heliocentric models                                  */
  /* ------------------------------------------------------------------ */
  function models(container, o) {
    o = Object.assign({ mode: 'geo', t: 0, names: {}, labels: true }, o || {});
    var narrow = o.narrow !== undefined ? o.narrow : window.innerWidth < 640;
    var W = narrow ? 460 : 800, H = narrow ? 460 : 470;
    var cx = W / 2, cy = H / 2, rMax = Math.min(W, H) / 2 - (narrow ? 34 : 40);
    var b = svgBox('cz-models', W, H, o.names.aria);
    var stars = s('g'), rings = s('g'), bodies = s('g');
    b.svg.appendChild(stars); b.svg.appendChild(rings); b.svg.appendChild(bodies);
    starField(stars, W, H, narrow ? 50 : 80, 11, function (x, y) { return Math.hypot(x - cx, y - cy) < rMax + 8; });
    var view = api(b.svg, b.wrap);
    function radius(i, n) { return rMax * (0.24 + 0.76 * (i + 1) / n); }
    function drawRings() {
      util.clear(rings);
      var order = o.mode === 'geo' ? GEO_ORDER : HELIO_ORDER;
      order.forEach(function (nm, i) {
        if (nm === 'moon') return;
        rings.appendChild(s('circle', { cx: cx, cy: cy, r: N(radius(i, order.length)), class: 'cz-orbit' }));
      });
      var sphere = s('g', { class: 'cz-part', 'data-part': 'stars', 'data-label': o.names.stars || 'stars' });
      sphere.appendChild(s('circle', { cx: cx, cy: cy, r: N(rMax + 14), class: 'cz-sphere' }));
      sphere.appendChild(s('circle', { cx: cx, cy: cy, r: N(rMax + 14), class: 'cz-hit-ring' }));
      rings.appendChild(sphere);
    }
    function draw() {
      util.clear(bodies);
      var t = o.t;
      var centerName = o.mode === 'geo' ? 'earth' : 'sun';
      var order = o.mode === 'geo' ? GEO_ORDER : HELIO_ORDER;
      planetDot(bodies, centerName, cx, cy, o);
      order.forEach(function (nm, i) {
        var period = o.mode === 'geo' ? GEO_PERIOD[nm] : PLANETS[nm].period;
        var phase = { mercury: 0.6, venus: 0.2, earth: 0.05, sun: 0.55, mars: 0.85, jupiter: 0.35, saturn: 0.7, moon: 0.1 }[nm] || 0;
        var a = 2 * Math.PI * (t / period + phase);
        var r = nm === 'moon' ? radius(0, order.length) * 0.62 : radius(i, order.length);
        var x = cx + r * Math.cos(a), y = cy - r * Math.sin(a);
        planetDot(bodies, nm, x, y, o);
        if (o.mode === 'helio' && nm === 'earth') {
          var ma = 2 * Math.PI * (t / PLANETS.moon.period);
          planetDot(bodies, 'moon', x + 15 * Math.cos(ma), y - 15 * Math.sin(ma), o);
        }
      });
      view.refocus();
    }
    drawRings();
    draw();
    if (container) container.appendChild(b.wrap);
    return Object.assign(view, {
      setTime: function (t) { o.t = t; draw(); },
      setMode: function (m) { o.mode = m; drawRings(); draw(); },
      get mode() { return o.mode; }
    });
  }

  /* ------------------------------------------------------------------ */
  /* Shared Earth / Mars geometry (circular orbits, Mars slightly tilted) */
  /* ------------------------------------------------------------------ */
  var MARS_TILT = 5.5 * D2R;     // exaggerated (real: 1.85°) so the loop is easy to see
  function earthAngle(t) { return Math.PI / 2 + 2 * Math.PI * t; }        // opposition at t = 0, straight "up"
  function marsAngle(t) { return Math.PI / 2 + 2 * Math.PI * t / PLANETS.mars.period; }
  /** Mars as seen from Earth: longitude (radians, increasing = eastward/prograde) and latitude. */
  function marsFromEarth(t) {
    var ea = earthAngle(t), ma = marsAngle(t);
    var ex = Math.cos(ea), ey = Math.sin(ea);
    var mr = PLANETS.mars.au;
    var mx = mr * Math.cos(ma), my = mr * Math.sin(ma), mz = mr * Math.sin(MARS_TILT) * Math.cos(ma - Math.PI / 2);
    var dx = mx - ex, dy = my - ey;
    return { lon: Math.atan2(dy, dx), lat: Math.atan2(mz, Math.hypot(dx, dy)), dx: dx, dy: dy };
  }
  function unwrap(prev, a) { while (a - prev > Math.PI) a -= 2 * Math.PI; while (a - prev < -Math.PI) a += 2 * Math.PI; return a; }

  /* ------------------------------------------------------------------ */
  /* 2. Mars against the background stars                                 */
  /* ------------------------------------------------------------------ */
  /**
   * o: { t0: -0.35, t1: 0.35, t, names: { stars, mars, months[] }, monthLabels: true }
   * Sky looking up at Mars: east on the left, so prograde motion goes right → left.
   */
  function sky(container, o) {
    o = Object.assign({ t0: -0.35, t1: 0.35, t: -0.35, names: {}, marks: true }, o || {});
    var narrow = o.narrow !== undefined ? o.narrow : window.innerWidth < 640;
    var W = narrow ? 460 : 800, H = narrow ? 230 : 240;
    var b = svgBox('cz-sky', W, H, o.names.aria);
    var bg = s('g'), path = s('g'), fg = s('g');
    b.svg.appendChild(s('rect', { x: 0, y: 0, width: W, height: H, rx: 12, class: 'cz-night' }));
    b.svg.appendChild(bg); b.svg.appendChild(path); b.svg.appendChild(fg);
    starField(bg, W, H, narrow ? 60 : 90, 23);
    var view = api(b.svg, b.wrap);
    // Precompute the whole apparent path and its extent.
    var samples = [], prev = null;
    for (var t = o.t0; t <= o.t1 + 1e-9; t += (o.t1 - o.t0) / 300) {
      var m = marsFromEarth(t);
      var lon = prev === null ? m.lon : unwrap(prev, m.lon);
      prev = lon;
      samples.push({ t: t, lon: lon, lat: m.lat });
    }
    var lons = samples.map(function (p) { return p.lon; }), lats = samples.map(function (p) { return p.lat; });
    var lo = Math.min.apply(null, lons), hi = Math.max.apply(null, lons);
    var la = Math.min.apply(null, lats), lb = Math.max.apply(null, lats);
    var padX = narrow ? 40 : 60, padY = narrow ? 50 : 56;
    function X(lon) { return W - padX - (lon - lo) / (hi - lo) * (W - 2 * padX); }   // east on the left
    function Y(lat) { return H - padY - (lat - la) / ((lb - la) || 1) * (H - 2 * padY); }
    function at(tt) {
      var best = samples[0];
      for (var i = 0; i < samples.length; i++) if (Math.abs(samples[i].t - tt) < Math.abs(best.t - tt)) best = samples[i];
      return best;
    }
    // retrograde section (where longitude decreases)
    var retro = samples.filter(function (p, i) { return i > 0 && p.lon < samples[i - 1].lon; });
    function draw() {
      util.clear(path); util.clear(fg);
      var done = samples.filter(function (p) { return p.t <= o.t + 1e-9; });
      if (o.ghost) {
        var dg = samples.map(function (p, i) { return (i ? 'L' : 'M') + N(X(p.lon)) + ' ' + N(Y(p.lat)); }).join('');
        path.appendChild(s('path', { d: dg, class: 'cz-trail ghost' }));
      }
      if (done.length > 1) {
        var d = done.map(function (p, i) { return (i ? 'L' : 'M') + N(X(p.lon)) + ' ' + N(Y(p.lat)); }).join('');
        path.appendChild(s('path', { d: d, class: 'cz-trail' }));
      }
      // month markers every ~0.083 yr
      if (o.marks) {
        var k = 0;
        for (var mt = o.t0; mt <= o.t + 1e-9; mt += 1 / 12) {
          var p = at(mt);
          fg.appendChild(s('circle', { cx: N(X(p.lon)), cy: N(Y(p.lat)), r: 3, class: 'cz-mark' }));
          fg.appendChild(s('text', { x: N(X(p.lon)), y: N(Y(p.lat) + 18), class: 'cz-mark-text', 'text-anchor': 'middle' }, String(++k)));
        }
      }
      var cur = at(o.t);
      var isRetro = retro.some(function (r) { return Math.abs(r.t - cur.t) < 1e-9; });
      var mg = s('g', { class: 'cz-part', 'data-part': 'mars', 'data-label': o.names.mars || 'Mars' });
      mg.appendChild(s('circle', { cx: N(X(cur.lon)), cy: N(Y(cur.lat)), r: 12, class: 'cz-mars-glow' + (isRetro ? ' retro' : '') }));
      mg.appendChild(s('circle', { cx: N(X(cur.lon)), cy: N(Y(cur.lat)), r: 6.5, class: 'cz-mars' }));
      fg.appendChild(mg);
      if (o.names.east) {
        fg.appendChild(s('text', { x: 14, y: H - 12, class: 'cz-dir' }, '← ' + o.names.east));
        fg.appendChild(s('text', { x: W - 14, y: H - 12, class: 'cz-dir', 'text-anchor': 'end' }, o.names.west + ' →'));
      }
      if (o.names.title) fg.appendChild(s('text', { x: 14, y: 22, class: 'cz-sky-title' }, o.names.title));
      view.retro = isRetro;
      view.refocus();
    }
    draw();
    if (container) container.appendChild(b.wrap);
    return Object.assign(view, {
      setTime: function (tt) { o.t = Math.max(o.t0, Math.min(o.t1, tt)); draw(); },
      isRetro: function () { return view.retro; },
      range: [o.t0, o.t1]
    });
  }

  /* ------------------------------------------------------------------ */
  /* 3. Heliocentric explanation: Earth overtakes Mars                    */
  /* ------------------------------------------------------------------ */
  function overtake(container, o) {
    o = Object.assign({ t0: -0.3, t1: 0.3, t: -0.3, names: {}, step: 1 / 12 }, o || {});
    var narrow = o.narrow !== undefined ? o.narrow : window.innerWidth < 640;
    var W = narrow ? 460 : 800, H = narrow ? 500 : 520;
    var stripTop = 16, stripH = narrow ? 104 : 112, yS = stripTop + stripH / 2;
    var S = narrow ? 92 : 110;                     // pixels per AU
    var cx = W / 2, cy = H - (narrow ? 90 : 100);
    var b = svgBox('cz-overtake', W, H, o.names.aria);
    var strip = s('g'), orbits = s('g'), lines = s('g'), fg = s('g');
    b.svg.appendChild(strip); b.svg.appendChild(orbits); b.svg.appendChild(lines); b.svg.appendChild(fg);
    strip.appendChild(s('rect', { x: 6, y: stripTop, width: W - 12, height: stripH, rx: 10, class: 'cz-night' }));
    starField(strip, W, stripH, 40, 5, function (x, y) { return y < 4 || y > stripH - 4 || x < 10 || x > W - 10; });
    strip.lastChild && strip.querySelectorAll('.cz-star').forEach(function (c) { c.setAttribute('cy', N(+c.getAttribute('cy') + stripTop)); });
    if (o.names.stars) strip.appendChild(s('text', { x: 16, y: stripTop + 16, class: 'cz-strip-label' }, o.names.stars));
    // fade the orbits out toward the bottom edge instead of cutting them off
    var fadeId = 'cz-fade-' + (++fadeCount);
    var defs = s('defs'), grad = s('linearGradient', { id: fadeId + 'g', x1: 0, y1: 0, x2: 0, y2: 1 });
    grad.appendChild(s('stop', { offset: N((H - 60) / H), 'stop-color': '#fff' }));
    grad.appendChild(s('stop', { offset: 1, 'stop-color': '#fff', 'stop-opacity': 0 }));
    var mask = s('mask', { id: fadeId, maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: W, height: H });
    mask.appendChild(s('rect', { x: 0, y: 0, width: W, height: H, fill: 'url(#' + fadeId + 'g)' }));
    defs.appendChild(grad); defs.appendChild(mask);
    b.svg.insertBefore(defs, b.svg.firstChild);
    orbits.setAttribute('mask', 'url(#' + fadeId + ')');
    orbits.appendChild(s('circle', { cx: cx, cy: cy, r: N(S), class: 'cz-orbit earth' }));
    orbits.appendChild(s('circle', { cx: cx, cy: cy, r: N(S * PLANETS.mars.au), class: 'cz-orbit mars' }));
    var view = api(b.svg, b.wrap);
    function pos(t) {
      var ea = earthAngle(t), ma = marsAngle(t), mr = PLANETS.mars.au;
      return {
        e: [cx + S * Math.cos(ea), cy - S * Math.sin(ea)],
        m: [cx + S * mr * Math.cos(ma), cy - S * mr * Math.sin(ma)]
      };
    }
    // The stars are so far away that only the DIRECTION of the sight line matters:
    // place Mars on the strip by its direction (longitude) as seen from Earth,
    // east on the left. (Intersecting with a nearby strip would hide the loop.)
    var lonLo = Infinity, lonHi = -Infinity, latLo = Infinity, latHi = -Infinity;
    for (var tt = o.t0; tt <= o.t1 + 1e-9; tt += (o.t1 - o.t0) / 200) {
      var mm = marsFromEarth(tt), ll = unwrap(Math.PI / 2, mm.lon);
      lonLo = Math.min(lonLo, ll); lonHi = Math.max(lonHi, ll);
      latLo = Math.min(latLo, mm.lat); latHi = Math.max(latHi, mm.lat);
    }
    var padX = narrow ? 50 : 90;
    function hit(t) {
      var mm = marsFromEarth(t), ll = unwrap(Math.PI / 2, mm.lon);
      var x = W - padX - (ll - lonLo) / ((lonHi - lonLo) || 1) * (W - 2 * padX);
      var y = stripTop + stripH - 28 - (mm.lat - latLo) / ((latHi - latLo) || 1) * (stripH - 60);
      return [x, y];
    }
    // sight line from Earth through Mars, continuing a little way past Mars
    function sight(p, cls) {
      var dx = p.m[0] - p.e[0], dy = p.m[1] - p.e[1], len = Math.hypot(dx, dy) || 1;
      var ext = Math.min(narrow ? 60 : 80, Math.max(0, (p.m[1] - (stripTop + stripH + 14)) / (-dy / len) || 0));
      if (dy >= 0) ext = narrow ? 40 : 60;
      var x2 = p.m[0] + dx / len * ext, y2 = p.m[1] + dy / len * ext;
      lines.appendChild(s('line', { x1: N(p.e[0]), y1: N(p.e[1]), x2: N(x2), y2: N(y2), class: cls }));
    }
    function draw() {
      util.clear(lines); util.clear(fg);
      fg.appendChild(s('circle', { cx: cx, cy: cy, r: 18, class: 'cz-sun-glow' }));
      fg.appendChild(s('circle', { cx: cx, cy: cy, r: 13, class: 'cz-body sun', fill: PLANETS.sun.color }));
      if (o.names.sun) fg.appendChild(s('text', { x: cx, y: cy + 32, class: 'cz-label', 'text-anchor': 'middle' }, o.names.sun));
      // numbered positions every `step` years up to now
      var k = 0, apparent = [];
      for (var t = o.t0; t <= o.t + 1e-9; t += o.step) {
        k++;
        var p = pos(t), q = hit(t);
        sight(p, 'cz-sight old');
        fg.appendChild(s('circle', { cx: N(p.e[0]), cy: N(p.e[1]), r: 3, class: 'cz-step earth' }));
        fg.appendChild(s('circle', { cx: N(p.m[0]), cy: N(p.m[1]), r: 3, class: 'cz-step mars' }));
        fg.appendChild(s('text', { x: N(p.e[0]), y: N(p.e[1] + 15), class: 'cz-step-text', 'text-anchor': 'middle' }, String(k)));
        fg.appendChild(s('text', { x: N(p.m[0] + 9), y: N(p.m[1] - 6), class: 'cz-step-text', 'text-anchor': 'start' }, String(k)));
        if (q) apparent.push({ q: q, k: k });
      }
      if (apparent.length > 1) {
        var d = apparent.map(function (a, i) { return (i ? 'L' : 'M') + N(a.q[0]) + ' ' + N(a.q[1]); }).join('');
        lines.appendChild(s('path', { d: d, class: 'cz-trail' }));
      }
      apparent.forEach(function (a) {
        fg.appendChild(s('circle', { cx: N(a.q[0]), cy: N(a.q[1]), r: 3.5, class: 'cz-mark' }));
        fg.appendChild(s('text', { x: N(a.q[0]), y: N(a.q[1] + 17), class: 'cz-mark-text', 'text-anchor': 'middle' }, String(a.k)));
      });
      var now = pos(o.t), qn = hit(o.t);
      sight(now, 'cz-sight');
      planetDot(fg, 'earth', now.e[0], now.e[1], o);
      planetDot(fg, 'mars', now.m[0], now.m[1], o);
      if (qn) {
        fg.appendChild(s('circle', { cx: N(qn[0]), cy: N(qn[1]), r: 11, class: 'cz-mars-glow' }));
        fg.appendChild(s('circle', { cx: N(qn[0]), cy: N(qn[1]), r: 6, class: 'cz-mars' }));
      }
      view.refocus();
    }
    draw();
    if (container) container.appendChild(b.wrap);
    return Object.assign(view, {
      setTime: function (t) { o.t = Math.max(o.t0, Math.min(o.t1, t)); draw(); },
      range: [o.t0, o.t1]
    });
  }

  /* ------------------------------------------------------------------ */
  /* 4. Ptolemy: deferent + epicycle around a central Earth                */
  /* ------------------------------------------------------------------ */
  function epicycle(container, o) {
    o = Object.assign({ t: 0, names: {}, showSun: true, trailYears: 4 }, o || {});
    var narrow = o.narrow !== undefined ? o.narrow : window.innerWidth < 640;
    var W = narrow ? 460 : 800, H = narrow ? 460 : 470;
    var cx = W / 2, cy = H / 2;
    var S = (Math.min(W, H) / 2 - 24) / (PLANETS.mars.au + 1);
    var b = svgBox('cz-epicycle', W, H, o.names.aria);
    var bg = s('g'), trail = s('g'), fg = s('g');
    b.svg.appendChild(bg); b.svg.appendChild(trail); b.svg.appendChild(fg);
    var view = api(b.svg, b.wrap);
    var defR = S * PLANETS.mars.au, epiR = S;
    bg.appendChild(s('circle', { cx: cx, cy: cy, r: N(defR), class: 'cz-orbit deferent' }));
    if (o.showSun) bg.appendChild(s('circle', { cx: cx, cy: cy, r: N(epiR), class: 'cz-orbit sunpath' }));
    var from = o.t;
    function marsGeo(t) {
      var A = marsAngle(t), B = earthAngle(t) + Math.PI;    // epicycle arm stays parallel to the Earth→Sun line
      var c = [cx + defR * Math.cos(A), cy - defR * Math.sin(A)];
      return { c: c, m: [c[0] + epiR * Math.cos(B), c[1] - epiR * Math.sin(B)], sun: [cx + epiR * Math.cos(B), cy - epiR * Math.sin(B)] };
    }
    function draw() {
      util.clear(trail); util.clear(fg);
      var t0 = Math.max(from, o.t - o.trailYears), d = '';
      for (var t = t0, i = 0; t <= o.t + 1e-9; t += 0.01, i++) {
        var p = marsGeo(t);
        d += (i ? 'L' : 'M') + N(p.m[0]) + ' ' + N(p.m[1]);
      }
      if (d) trail.appendChild(s('path', { d: d, class: 'cz-trail' }));
      var now = marsGeo(o.t);
      var ep = s('g', { class: 'cz-part', 'data-part': 'epicycle', 'data-label': o.names.epicycle || 'epicycle' });
      ep.appendChild(s('circle', { cx: N(now.c[0]), cy: N(now.c[1]), r: N(epiR), class: 'cz-epi' }));
      ep.appendChild(s('line', { x1: N(now.c[0]), y1: N(now.c[1]), x2: N(now.m[0]), y2: N(now.m[1]), class: 'cz-arm' }));
      ep.appendChild(s('circle', { cx: N(now.c[0]), cy: N(now.c[1]), r: 3, class: 'cz-epi-center' }));
      fg.appendChild(ep);
      var df = s('g', { class: 'cz-part', 'data-part': 'deferent', 'data-label': o.names.deferent || 'deferent' });
      df.appendChild(s('line', { x1: cx, y1: N(cy), x2: N(now.c[0]), y2: N(now.c[1]), class: 'cz-arm deferent' }));
      df.appendChild(s('circle', { cx: cx, cy: cy, r: N(defR), class: 'cz-hit-ring' }));
      fg.appendChild(df);
      if (o.showSun) planetDot(fg, 'sun', now.sun[0], now.sun[1], o);
      planetDot(fg, 'earth', cx, cy, o);
      planetDot(fg, 'mars', now.m[0], now.m[1], o);
      if (o.names.deferentLabel) fg.appendChild(s('text', { x: N(cx + defR * 0.72), y: N(cy + defR * 0.72 + 14), class: 'cz-note' }, o.names.deferentLabel));
      view.refocus();
    }
    draw();
    if (container) container.appendChild(b.wrap);
    return Object.assign(view, {
      setTime: function (t) { o.t = t; draw(); },
      clearTrail: function () { from = o.t; draw(); }
    });
  }

  /* ------------------------------------------------------------------ */
  /* 5. Jupiter's moons through a small telescope                          */
  /* ------------------------------------------------------------------ */
  var MOONS = [
    { id: 'io', days: 1.769, d: 5.9 },
    { id: 'europa', days: 3.551, d: 9.4 },
    { id: 'ganymede', days: 7.155, d: 15 },
    { id: 'callisto', days: 16.69, d: 26.3 }
  ];
  function jupiter(container, o) {
    o = Object.assign({ day: 0, names: {} }, o || {});
    var narrow = o.narrow !== undefined ? o.narrow : window.innerWidth < 640;
    var W = narrow ? 460 : 800, H = narrow ? 170 : 170;
    var cx = W / 2, cy = H / 2 - 6, k = (W / 2 - 30) / 27;
    var b = svgBox('cz-jupiter', W, H, o.names.aria);
    var g = s('g');
    b.svg.appendChild(s('rect', { x: 0, y: 0, width: W, height: H, rx: 14, class: 'cz-night' }));
    b.svg.appendChild(g);
    var view = api(b.svg, b.wrap);
    function draw() {
      util.clear(g);
      g.appendChild(s('circle', { cx: cx, cy: cy, r: 14, class: 'cz-jup' }));
      g.appendChild(s('line', { x1: cx - 13, y1: cy - 3, x2: cx + 13, y2: cy - 3, class: 'cz-jup-band' }));
      g.appendChild(s('line', { x1: cx - 12, y1: cy + 5, x2: cx + 12, y2: cy + 5, class: 'cz-jup-band' }));
      MOONS.forEach(function (m, i) {
        var a = 2 * Math.PI * (o.day / m.days + i * 0.21);
        var x = cx + Math.cos(a) * m.d * k;
        var behind = Math.sin(a) > 0 && Math.abs(x - cx) < 14;
        var mg = s('g', { class: 'cz-part', 'data-part': m.id, 'data-label': (o.names.moons || {})[m.id] || m.id });
        mg.appendChild(s('circle', { cx: N(x), cy: N(cy), r: 3.6, class: 'cz-moon' + (behind ? ' hidden' : '') }));
        if (o.names.moons) mg.appendChild(s('text', { x: N(x), y: N(cy + 22 + (i % 2) * 13), class: 'cz-moon-text', 'text-anchor': 'middle' }, o.names.moons[m.id]));
        g.appendChild(mg);
      });
      if (o.names.night) g.appendChild(s('text', { x: 14, y: H - 12, class: 'cz-sky-title' }, o.names.night.replace('{{n}}', Math.floor(o.day) + 1)));
      view.refocus();
    }
    draw();
    if (container) container.appendChild(b.wrap);
    return Object.assign(view, { setTime: function (day) { o.day = day; draw(); } });
  }

  GT.Cosmos = { PLANETS: PLANETS, models: models, sky: sky, overtake: overtake, epicycle: epicycle, jupiter: jupiter, marsFromEarth: marsFromEarth };
})();
