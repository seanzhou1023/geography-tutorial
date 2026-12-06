/*
 * earth.js — the geography "domain engine": simplified Sun–Earth astronomy
 * plus four interactive SVG renderers that share one view API.
 *
 *   GT.Earth.orbit(host, opts)    Earth travelling around the Sun (3D tilted view)
 *   GT.Earth.globe(host, opts)    a big sunlit globe, Sun on the left (side view)
 *   GT.Earth.sky(host, opts)      the Sun's daily path across the sky dome
 *   GT.Earth.profile(host, opts)  noon Sun height & shadow side by side
 *
 * Every renderer returns a view with the contract described in DESIGN.md:
 *   svg, el, parts(names), bbox(el), bboxOf(names), focus(names, o), clearFocus(),
 *   zoomTo(names|rect, o), zoomReset(o), onPartClick(fn), toPixels(rect, host),
 *   replay(), destroy()  — plus renderer-specific setters (setDate, setDecl…).
 *
 * Interactive pieces are <g class="ge-part" data-part="…" data-label="…">.
 * Colours come from CSS: [data-part="cancer"] { --pc: var(--c-cancer) } etc.
 *
 * Year fraction `f`: 0 = March equinox, .25 = June solstice,
 *                   .5 = September equinox, .75 = December solstice.
 */
(function () {
  'use strict';
  var GT = window.GT;
  var util = GT.util;
  var h = util.h;
  var s = util.s;

  var D2R = Math.PI / 180;
  var R2D = 180 / Math.PI;
  var TILT = 23.44;                       // textbooks round this to 23.5°
  var KEY = { mar: 0, jun: 0.25, sep: 0.5, dec: 0.75 };
  var KEY_ORDER = ['mar', 'jun', 'sep', 'dec'];
  var LINES = { arctic: 90 - TILT, cancer: TILT, equator: 0, capricorn: -TILT, antarctic: -(90 - TILT) };
  var uid = 0;

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function wrap01(f) { return ((f % 1) + 1) % 1; }
  function N(x) { return Math.round(x * 10) / 10; }

  /* ------------------------------------------------------------------ */
  /* Astronomy (simplified for teaching: circular orbit, no refraction)   */
  /* ------------------------------------------------------------------ */

  /** Latitude where the Sun is directly overhead at noon (solar declination). */
  function decl(f, tilt) {
    var e = (tilt === undefined ? TILT : tilt) * D2R;
    return Math.asin(Math.sin(e) * Math.sin(2 * Math.PI * f)) * R2D;
  }

  /** Hours of daylight at a latitude for a given declination. */
  function dayLength(lat, d) {
    if (Math.abs(lat) >= 89.99) {
      if (Math.abs(d) < 1e-6) return 12;
      return (lat > 0) === (d > 0) ? 24 : 0;
    }
    var x = -Math.tan(lat * D2R) * Math.tan(d * D2R);
    if (x <= -1) return 24;
    if (x >= 1) return 0;
    return 2 * Math.acos(x) * R2D / 15;
  }

  /** Height of the Sun above the horizon at noon, in degrees (negative = below). */
  function noonAltitude(lat, d) { return 90 - Math.abs(lat - d); }

  /** Hour angle of sunrise in degrees (0 = never rises, 180 = never sets). */
  function sunriseHA(lat, d) {
    var x = -Math.tan(lat * D2R) * Math.tan(d * D2R);
    if (x <= -1) return 180;
    if (x >= 1) return 0;
    return Math.acos(x) * R2D;
  }

  /** Sun direction in local east / north / up coordinates. H = hour angle (deg, 0 = noon). */
  function sunLocal(lat, d, H) {
    var p = lat * D2R, dd = d * D2R, hh = H * D2R;
    return [
      -Math.cos(dd) * Math.sin(hh),
      Math.cos(p) * Math.sin(dd) - Math.sin(p) * Math.cos(dd) * Math.cos(hh),
      Math.sin(p) * Math.sin(dd) + Math.cos(p) * Math.cos(dd) * Math.cos(hh)
    ];
  }

  /** Compass bearing of sunrise (0 = N, 90 = E). Sunset is 360 minus this. */
  function sunriseAzimuth(lat, d) {
    return Math.acos(clamp(Math.sin(d * D2R) / Math.cos(lat * D2R), -1, 1)) * R2D;
  }

  /** Which way the Northern Hemisphere leans relative to the Sun. */
  function tiltState(d) { return d > 3.5 ? 'toward' : d < -3.5 ? 'away' : 'neither'; }

  /* ------------------------------------------------------------------ */
  /* Calendar helpers. Key dates come from the dictionary (dates.anchors) */
  /* so each language can use the dates its own textbooks use.            */
  /* ------------------------------------------------------------------ */

  var MDAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  function doyOf(m, d) { var n = d; for (var i = 0; i < m - 1; i++) n += MDAYS[i]; return n; }
  function mdOf(doy) {
    doy = ((Math.round(doy) - 1) % 365 + 365) % 365 + 1;
    var m = 0;
    while (doy > MDAYS[m]) { doy -= MDAYS[m]; m++; }
    return { m: m + 1, d: doy };
  }
  function anchors() {
    var a = GT.t('dates.anchors');
    var m = doyOf(a.mar[0], a.mar[1]);
    return [m, doyOf(a.jun[0], a.jun[1]), doyOf(a.sep[0], a.sep[1]), doyOf(a.dec[0], a.dec[1]), m + 365];
  }
  function fOfDoy(doy) {
    var A = anchors();
    var x = doy < A[0] ? doy + 365 : doy;
    for (var i = 0; i < 4; i++) {
      if (x <= A[i + 1]) return wrap01((i + (x - A[i]) / (A[i + 1] - A[i])) / 4);
    }
    return 0;
  }
  function doyOfF(f) {
    f = wrap01(f);
    var A = anchors();
    var q = f * 4, i = Math.min(3, Math.floor(q));
    var x = Math.round(A[i] + (q - i) * (A[i + 1] - A[i]));
    return x > 365 ? x - 365 : x;
  }
  function keyDoy(id) { return anchors()[KEY_ORDER.indexOf(id)]; }
  function fmtDate(doy) {
    var md = mdOf(doy);
    return GT.t('dates.fmt', { m: GT.t('dates.months')[md.m - 1], d: md.d, n: md.m });
  }
  function fmtKeyDate(id) { return fmtDate(keyDoy(id)); }
  /** 14.83 -> "14 h 50 min" (rounded to 10 minutes). */
  function fmtHours(hrs) {
    var tot = Math.round(hrs * 6) * 10;
    var hh = Math.floor(tot / 60), mm = tot % 60;
    return mm ? GT.t('dates.hm', { h: hh, m: mm }) : GT.t('dates.h', { h: hh });
  }
  /** 6.75 -> "6:45" */
  function fmtClock(hours) {
    var tot = Math.round(((hours % 24) + 24) % 24 * 60);
    var hh = Math.floor(tot / 60) % 24, mm = tot % 60;
    return hh + ':' + (mm < 10 ? '0' : '') + mm;
  }
  /** Which key day (if any) a year fraction is on (within ~1 day). */
  function keyAt(f) {
    f = wrap01(f);
    for (var i = 0; i < KEY_ORDER.length; i++) {
      var k = KEY_ORDER[i], dist = Math.abs(f - KEY[k]);
      if (Math.min(dist, 1 - dist) < 0.0035) return k;
    }
    return null;
  }

  /* ------------------------------------------------------------------ */
  /* Small 3D toolkit (orthographic camera)                               */
  /* ------------------------------------------------------------------ */

  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function add(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function sc(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
  function len(a) { return Math.sqrt(dot(a, a)); }
  function unit(a) { var l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }

  /**
   * Camera looking at the scene from the front (−y), raised by `elev` degrees.
   * World: x = right, y = away from the viewer, z = up.
   */
  function cam(elev) {
    var e = elev * D2R;
    return { r: [1, 0, 0], u: [0, Math.sin(e), Math.cos(e)], v: [0, -Math.cos(e), Math.sin(e)] };
  }
  function proj(p, C, cx, cy, R) { return [cx + R * dot(p, C.r), cy - R * dot(p, C.u)]; }

  /** Earth-fixed frame: axis + meridian 0 (pointing at the Sun's meridian when spin = 0). */
  function basis(axis, sunDir, spin) {
    var a = unit(axis);
    var m0 = add(sunDir, sc(a, -dot(sunDir, a)));
    if (len(m0) < 1e-6) m0 = Math.abs(a[0]) < 0.9 ? cross(a, [1, 0, 0]) : cross(a, [0, 1, 0]);
    m0 = unit(m0);
    var m1 = cross(a, m0);
    var g = (spin || 0) * D2R, c = Math.cos(g), sn = Math.sin(g);
    return { a: a, m0: add(sc(m0, c), sc(m1, sn)), m1: add(sc(m1, c), sc(m0, -sn)) };
  }
  function geo(B, lat, lon) {
    var p = lat * D2R, l = lon * D2R, c = Math.cos(p);
    return add(add(sc(B.m0, c * Math.cos(l)), sc(B.m1, c * Math.sin(l))), sc(B.a, Math.sin(p)));
  }
  function latSamples(B, lat, n) {
    var out = [];
    for (var i = 0; i <= n; i++) out.push(geo(B, lat, i * 360 / n));
    return out;
  }
  /** Samples of the great circle perpendicular to `normal`. */
  function circleAround(normal, n) {
    var a = unit(normal);
    var m0 = unit(Math.abs(a[2]) < 0.9 ? cross(a, [0, 0, 1]) : cross(a, [1, 0, 0]));
    var m1 = cross(a, m0);
    var out = [];
    for (var i = 0; i <= n; i++) {
      var t = i * 2 * Math.PI / n;
      out.push(add(sc(m0, Math.cos(t)), sc(m1, Math.sin(t))));
    }
    return out;
  }
  /** Split a list of points into runs that share a class (closed loops merge their ends). */
  function runs(samples, classify, open) {
    var out = [], cur = null;
    for (var i = 0; i < samples.length - 1; i++) {
      var a = samples[i], b = samples[i + 1];
      var cls = classify(unit(mix(a, b, 0.5)));
      if (!cur || cur.cls !== cls) { cur = { cls: cls, pts: [a] }; out.push(cur); }
      cur.pts.push(b);
    }
    if (!open && out.length > 1 && out[0].cls === out[out.length - 1].cls) {
      var last = out.pop();
      out[0].pts = last.pts.concat(out[0].pts.slice(1));
    }
    return out;
  }
  function pathOf(pts2, close) {
    if (!pts2.length) return '';
    var d = 'M' + N(pts2[0][0]) + ' ' + N(pts2[0][1]);
    for (var i = 1; i < pts2.length; i++) d += 'L' + N(pts2[i][0]) + ' ' + N(pts2[i][1]);
    return close ? d + 'Z' : d;
  }
  function wrapPi(a) { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; }

  /**
   * Project a closed ring of points on the unit sphere. Parts hidden behind
   * the globe are replaced by an arc along its outline (the limb).
   */
  function ringPath(pts, C, cx, cy, R) {
    var n = pts.length, start = -1, i;
    for (i = 0; i < n; i++) { if (dot(pts[i], C.v) > 0) { start = i; break; } }
    if (start < 0) return '';
    function P(p) { return proj(p, C, cx, cy, R); }
    function ang(p) { return Math.atan2(-dot(p, C.u), dot(p, C.r)); }
    var q0 = P(pts[start]);
    var d = 'M' + N(q0[0]) + ' ' + N(q0[1]);
    var hidden = false, exitAng = 0, sweep = 0, lastAng = 0;
    for (var k = 1; k <= n; k++) {
      var a = pts[(start + k - 1) % n], b = pts[(start + k) % n];
      var da = dot(a, C.v), db = dot(b, C.v), q, c, an;
      if (!hidden) {
        if (db >= 0) { q = P(b); d += 'L' + N(q[0]) + ' ' + N(q[1]); continue; }
        c = unit(mix(a, b, da / (da - db)));
        q = P(c);
        d += 'L' + N(q[0]) + ' ' + N(q[1]);
        hidden = true; exitAng = lastAng = ang(c); sweep = 0;
      } else if (db < 0) {
        an = ang(b); sweep += wrapPi(an - lastAng); lastAng = an;
      } else {
        c = unit(mix(a, b, da / (da - db)));
        an = ang(c); sweep += wrapPi(an - lastAng);
        var steps = Math.max(1, Math.ceil(Math.abs(sweep) / (5 * D2R)));
        for (var j = 1; j <= steps; j++) {
          var aa = exitAng + sweep * j / steps;
          d += 'L' + N(cx + R * Math.cos(aa)) + ' ' + N(cy + R * Math.sin(aa));
        }
        q = P(b);
        d += 'L' + N(q[0]) + ' ' + N(q[1]);
        hidden = false;
      }
    }
    return d + 'Z';
  }

  /** World coastlines converted once to radians. */
  var WORLD = null;
  function world() {
    if (WORLD) return WORLD;
    WORLD = (GT.WORLD || []).map(function (flat) {
      var ring = [];
      for (var i = 0; i < flat.length; i += 2) ring.push([flat[i + 1], flat[i]]);
      return ring;
    });
    return WORLD;
  }
  function landPath(B, C, cx, cy, R) {
    return world().map(function (ring) {
      return ringPath(ring.map(function (ll) { return geo(B, ll[0], ll[1]); }), C, cx, cy, R);
    }).join('');
  }

  /**
   * Night side of a sphere seen by camera C, lit from `sunDir`.
   * Returns { d, transform } for a <path>, or null when fully lit.
   */
  function nightShape(cx, cy, r, sunDir, C) {
    var k = dot(sunDir, C.v);
    var sx = dot(sunDir, C.r), sy = -dot(sunDir, C.u);
    if (Math.hypot(sx, sy) < 1e-6) {
      if (k > 0) return null;
      return { d: 'M' + (-r) + ' 0A' + r + ' ' + r + ' 0 1 0 ' + r + ' 0A' + r + ' ' + r + ' 0 1 0 ' + (-r) + ' 0Z', transform: 'translate(' + N(cx) + ' ' + N(cy) + ')' };
    }
    var rx = Math.max(0.01, Math.abs(k) * r);
    var d = 'M0 ' + (-r) + 'A' + r + ' ' + r + ' 0 0 0 0 ' + r + 'A' + N(rx) + ' ' + r + ' 0 0 ' + (k > 0 ? 1 : 0) + ' 0 ' + (-r) + 'Z';
    return { d: d, transform: 'translate(' + N(cx) + ' ' + N(cy) + ') rotate(' + N(Math.atan2(sy, sx) * R2D) + ')' };
  }

  function arrowHead(x, y, dx, dy, size) {
    var l = Math.hypot(dx, dy) || 1;
    dx /= l; dy /= l;
    var bx = x - dx * size, by = y - dy * size, w = size * 0.55;
    return 'M' + N(x) + ' ' + N(y) + 'L' + N(bx - dy * w) + ' ' + N(by + dx * w) + 'L' + N(bx + dy * w) + ' ' + N(by - dx * w) + 'Z';
  }

  function text(x, y, str, cls, attrs) {
    return s('text', Object.assign({ x: N(x), y: N(y), class: cls || 'ge-label' }, attrs || {}), str);
  }

  /** <g class="ge-part"> helper. label → clickable & keyboard reachable when interactive. */
  function part(parent, name, label, extraCls, delay) {
    var g = s('g', { class: 'ge-part' + (extraCls ? ' ' + extraCls : ''), 'data-part': name });
    if (label) g.setAttribute('data-label', label);
    if (delay !== undefined) g.style.setProperty('--d', delay.toFixed(2) + 's');
    parent.appendChild(g);
    return g;
  }

  /* ------------------------------------------------------------------ */
  /* Shared view API (focus, zoom, clicks, pixel mapping)                 */
  /* ------------------------------------------------------------------ */

  function makeSvg(cls, W, H, label) {
    var svg = s('svg', {
      class: 'ge ' + cls, xmlns: 'http://www.w3.org/2000/svg', role: 'img',
      viewBox: '0 0 ' + W + ' ' + H, preserveAspectRatio: 'xMidYMid meet', 'aria-label': label || ''
    });
    var wrap = h('div', { class: 'ge-wrap', style: { aspectRatio: W + ' / ' + H } });
    wrap.appendChild(svg);
    return { svg: svg, wrap: wrap };
  }

  function baseView(svg, wrap, W, H, extra) {
    var base = { x: 0, y: 0, w: W, h: H };
    var view = { x: 0, y: 0, w: W, h: H };
    var zoomRaf = 0;
    var handlers = [];
    var interactive = false;
    var focusNames = null, focusOpts = {};
    var hl = s('g', { class: 'ge-hl-layer' });

    function sel(names) {
      if (!names) return [];
      names = [].concat(names);
      var out = [];
      names.forEach(function (n) {
        svg.querySelectorAll('.ge-part[data-part="' + n + '"]').forEach(function (el) { out.push(el); });
      });
      return out;
    }
    function bbox(el) {
      try {
        var b = el.getBBox();
        if (!b.width && !b.height) return null;
        return { x: b.x, y: b.y, w: b.width, h: b.height };
      } catch (e) { return null; }
    }
    function union(els) {
      var r = null;
      els.forEach(function (el) {
        var b = bbox(el);
        if (!b) return;
        if (!r) { r = Object.assign({}, b); return; }
        var x2 = Math.max(r.x + r.w, b.x + b.w), y2 = Math.max(r.y + r.h, b.y + b.h);
        r.x = Math.min(r.x, b.x); r.y = Math.min(r.y, b.y);
        r.w = x2 - r.x; r.h = y2 - r.y;
      });
      return r;
    }
    function applyFocus() {
      svg.querySelectorAll('.ge-part.is-focus, .ge-part.is-keep').forEach(function (el) { el.classList.remove('is-focus', 'is-keep'); });
      util.clear(hl);
      svg.classList.toggle('has-focus', !!focusNames);
      if (focusNames) {
        // `keep`: parts that stay fully visible but are not highlighted.
        if (focusOpts.keep) sel(focusOpts.keep).forEach(function (el) { el.classList.add('is-keep'); });
        sel(focusNames).forEach(function (el) {
          el.classList.add('is-focus');
          if (!focusOpts.box) return;
          var b = bbox(el);
          if (!b) return;
          var pad = focusOpts.pad !== undefined ? focusOpts.pad : 8;
          hl.appendChild(s('rect', {
            class: 'ge-hl' + (focusOpts.pulse === false ? '' : ' pulse'), 'data-part': el.getAttribute('data-part'),
            x: N(b.x - pad), y: N(b.y - pad), width: N(b.w + pad * 2), height: N(b.h + pad * 2), rx: 12
          }));
        });
      }
      svg.appendChild(hl);
    }
    function markParts() {
      svg.querySelectorAll('.ge-part[data-label]').forEach(function (el) {
        el.setAttribute('tabindex', '0');
        el.setAttribute('role', 'button');
        el.setAttribute('aria-label', el.getAttribute('data-label'));
      });
    }
    function fire(ev) {
      var el = ev.target && ev.target.closest ? ev.target.closest('.ge-part[data-label]') : null;
      if (!el || !svg.contains(el)) return;
      handlers.forEach(function (f) { f(el.getAttribute('data-part'), el, ev); });
    }
    function onPartClick(fn) {
      handlers.push(fn);
      if (interactive) return;
      interactive = true;
      svg.classList.add('ge-interactive');
      markParts();
      svg.addEventListener('click', fire);
      svg.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); fire(ev); }
      });
    }
    function setView(v) {
      view = v;
      svg.setAttribute('viewBox', [v.x, v.y, v.w, v.h].map(function (n) { return n.toFixed(2); }).join(' '));
    }
    function animateView(target, ms) {
      cancelAnimationFrame(zoomRaf);
      if (util.reducedMotion || !ms) { setView(target); return Promise.resolve(); }
      var from = Object.assign({}, view);
      var t0 = performance.now();
      return new Promise(function (resolve) {
        function step(now) {
          var p = Math.min(1, (now - t0) / ms);
          var e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
          setView({
            x: from.x + (target.x - from.x) * e, y: from.y + (target.y - from.y) * e,
            w: from.w + (target.w - from.w) * e, h: from.h + (target.h - from.h) * e
          });
          if (p < 1) zoomRaf = requestAnimationFrame(step); else resolve();
        }
        zoomRaf = requestAnimationFrame(step);
      });
    }
    function zoomTo(names, o) {
      o = o || {};
      var r = (Array.isArray(names) || typeof names === 'string') ? union(sel(names)) : names;
      if (!r) return Promise.resolve();
      var pad = o.pad !== undefined ? o.pad : 40;
      var maxScale = o.maxScale || 2.4;
      var w = Math.max(r.w + pad * 2, base.w / maxScale);
      var hh = Math.max(r.h + pad * 2, base.h / maxScale);
      var aspect = base.w / base.h;
      if (w / hh > aspect) hh = w / aspect; else w = hh * aspect;
      var cx = r.x + r.w / 2, cy = r.y + r.h / 2;
      var x = Math.min(Math.max(cx - w / 2, base.x), base.x + base.w - w);
      var y = Math.min(Math.max(cy - hh / 2, base.y), base.y + base.h - hh);
      return animateView({ x: x, y: y, w: w, h: hh }, o.duration !== undefined ? o.duration : 900);
    }
    function zoomReset(o) { return animateView(base, (o && o.duration !== undefined) ? o.duration : 800); }

    var api = {
      svg: svg, el: wrap,
      parts: sel, bbox: bbox, bboxOf: function (names) { return union(sel(names)); },
      focus: function (names, o) { focusNames = names ? [].concat(names) : null; focusOpts = o || {}; applyFocus(); },
      clearFocus: function () { focusNames = null; applyFocus(); },
      zoomTo: zoomTo, zoomReset: zoomReset,
      onPartClick: onPartClick,
      afterDraw: function () { if (interactive) markParts(); applyFocus(); },
      toPixels: function (r, host) {
        var box = svg.getBoundingClientRect();
        var hb = host.getBoundingClientRect();
        var scale = Math.min(box.width / view.w, box.height / view.h);
        var offX = (box.width - view.w * scale) / 2, offY = (box.height - view.h * scale) / 2;
        return {
          x: box.left - hb.left + offX + (r.x - view.x) * scale,
          y: box.top - hb.top + offY + (r.y - view.y) * scale,
          w: r.w * scale, h: r.h * scale
        };
      },
      replay: function () {
        svg.classList.remove('ge-anim');
        void svg.getBoundingClientRect();
        svg.classList.add('ge-anim');
      },
      destroy: function () {
        cancelAnimationFrame(zoomRaf);
        if (extra && extra.destroy) extra.destroy();
        if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
      }
    };
    return api;
  }

  /** Shared <defs>: ocean / sun gradients with ids unique to this SVG. */
  function defs(svg) {
    var id = 'ge' + (++uid);
    var d = s('defs', null,
      s('radialGradient', { id: id + '-ocean', cx: '38%', cy: '34%', r: '75%' },
        s('stop', { offset: '0%', 'stop-color': '#9fd3f5' }),
        s('stop', { offset: '60%', 'stop-color': '#4f9fdc' }),
        s('stop', { offset: '100%', 'stop-color': '#2f6fb8' })),
      s('radialGradient', { id: id + '-sun', cx: '50%', cy: '50%', r: '50%' },
        s('stop', { offset: '0%', 'stop-color': '#fff7c2' }),
        s('stop', { offset: '55%', 'stop-color': '#ffd23f' }),
        s('stop', { offset: '100%', 'stop-color': '#f59e0b' })),
      s('radialGradient', { id: id + '-glow', cx: '50%', cy: '50%', r: '50%' },
        s('stop', { offset: '0%', 'stop-color': '#ffd23f', 'stop-opacity': '.55' }),
        s('stop', { offset: '100%', 'stop-color': '#ffd23f', 'stop-opacity': '0' })),
      s('linearGradient', { id: id + '-ground', x1: '0', y1: '0', x2: '0', y2: '1' },
        s('stop', { offset: '0%', 'stop-color': '#cfe8b8' }),
        s('stop', { offset: '100%', 'stop-color': '#a9d18e' })),
      s('radialGradient', { id: id + '-dome', cx: '50%', cy: '100%', r: '100%' },
        s('stop', { offset: '0%', 'stop-color': '#ffffff', 'stop-opacity': '.0' }),
        s('stop', { offset: '100%', 'stop-color': '#bfe0ff', 'stop-opacity': '.45' })));
    svg.appendChild(d);
    return {
      ocean: 'url(#' + id + '-ocean)', sun: 'url(#' + id + '-sun)', glow: 'url(#' + id + '-glow)',
      ground: 'url(#' + id + '-ground)', dome: 'url(#' + id + '-dome)', id: id, el: d
    };
  }

  /**
   * Draw a small globe (orbit view): ocean, land, equator, night, axis.
   * o: { cx, cy, r, axis, sunDir, C, spin, fill, land, equator, northStar, nLabel }
   */
  function smallGlobe(g, o) {
    var C = o.C, r = o.r;
    var B = basis(o.axis, o.sunDir, o.spin || 0);
    var ax = dot(B.a, C.r), ay = -dot(B.a, C.u);
    var ext = 1.5;
    g.appendChild(s('line', {
      class: 'ge-axis', x1: N(o.cx - ax * r * ext), y1: N(o.cy - ay * r * ext),
      x2: N(o.cx + ax * r * ext), y2: N(o.cy + ay * r * ext)
    }));
    g.appendChild(s('circle', { class: 'ge-earth', cx: N(o.cx), cy: N(o.cy), r: r, fill: o.fill }));
    if (o.land !== false) g.appendChild(s('path', { class: 'ge-land', d: landPath(B, C, o.cx, o.cy, r) }));
    if (o.equator !== false) {
      runs(latSamples(B, 0, 48), function (p) { return dot(p, C.v) >= 0 ? 'f' : 'b'; }).forEach(function (run) {
        if (run.cls !== 'f') return;
        g.appendChild(s('path', {
          class: 'ge-eq', d: pathOf(run.pts.map(function (p) { return proj(p, C, o.cx, o.cy, r); }))
        }));
      });
    }
    var night = nightShape(o.cx, o.cy, r, o.sunDir, C);
    if (night) g.appendChild(s('path', { class: 'ge-night', d: night.d, transform: night.transform }));
    if (dot(B.a, C.v) > 0) {
      g.appendChild(s('line', {
        class: 'ge-axis', x1: N(o.cx + ax * r), y1: N(o.cy + ay * r),
        x2: N(o.cx + ax * r * ext), y2: N(o.cy + ay * r * ext)
      }));
    }
    var tip = [o.cx + ax * r * ext, o.cy + ay * r * ext];
    if (o.northStar) {
      var far = [o.cx + ax * r * 2.9, o.cy + ay * r * 2.9];
      var blocked = o.avoid && Math.hypot(far[0] - o.avoid.x, far[1] - o.avoid.y) < o.avoid.r;
      if (blocked) far = [o.cx + ax * r * 2.1, o.cy + ay * r * 2.1];
      g.appendChild(s('line', { class: 'ge-star-line', x1: N(tip[0]), y1: N(tip[1]), x2: N(far[0]), y2: N(far[1]) }));
      if (!blocked) g.appendChild(text(far[0], far[1] + 5, '★', 'ge-star', { 'text-anchor': 'middle' }));
    }
    if (o.nLabel) g.appendChild(text(tip[0] + ax * 9, tip[1] + ay * 9 + 4, o.nLabel, 'ge-pole-label', { 'text-anchor': 'middle' }));
    return { tip: tip, axis2: [ax, ay] };
  }

  /* ------------------------------------------------------------------ */
  /* 1. Orbit view                                                        */
  /* ------------------------------------------------------------------ */

  /**
   * opts: {
   *   f: .25,               year fraction of the moving Earth
   *   earth: true,          draw the moving Earth
   *   positions: ['mar','jun','sep','dec'],   fixed Earths at the key days
   *   names: { sun, earth, jun: {title, sub}, … , n: 'N' },
   *   letters: { jun: 'A', … }   worksheet-style letter badges instead of labels
   *   tilt: 23.44, tiltDir: 1 (axis leans right) | -1 (leans left),
   *   arrows: true, northStar: false, elev: 24, animate: false, narrow
   * }
   */
  function orbit(container, o) {
    o = Object.assign({
      f: 0.25, earth: true, positions: [], names: {}, letters: null, tilt: TILT, tiltDir: 1,
      arrows: true, northStar: false, elev: 24, animate: false, spin: 200, labels: true
    }, o || {});
    var narrow = o.narrow !== undefined ? o.narrow : window.innerWidth < 640;
    var W = narrow ? 460 : 800;
    var Ro = narrow ? 168 : 285;
    var Ry = Ro * Math.sin(o.elev * D2R);
    var re = narrow ? 23 : 29;
    var rs = narrow ? 34 : 46;
    var padTop = re * 1.8 + (o.northStar ? (narrow ? 44 : 54) : 14);
    var padBot = re + (narrow ? 22 : 26);
    var H = Math.round(2 * Ry + padTop + padBot);
    var cx = W / 2, cy = padTop + Ry;
    var C = cam(o.elev);

    var m = makeSvg('ge-orbit' + (narrow ? ' ge-narrow' : ''), W, H, o.names.aria || '');
    var svg = m.svg;
    var D = defs(svg);
    var back = s('g'), mid = s('g'), front = s('g'), labelsL = s('g');
    svg.appendChild(back); svg.appendChild(mid); svg.appendChild(front); svg.appendChild(labelsL);
    var moving = null;
    var view = baseView(svg, m.wrap, W, H);

    function theta(f) { return ((o.tiltDir > 0 ? 90 : 270) + 360 * f) * D2R; }
    function axisVec() { var t = o.tilt * D2R; return [o.tiltDir * Math.sin(t), 0, Math.cos(t)]; }
    function at(f) {
      var th = theta(f);
      var P = [Math.cos(th), Math.sin(th), 0];
      return { P: P, x: cx + Ro * P[0], y: cy - Ro * dot(P, C.u), back: P[1] > 0.001 };
    }

    function drawEarth(g, f, idx) {
      var p = at(f);
      smallGlobe(g, {
        cx: p.x, cy: p.y, r: re, axis: axisVec(), sunDir: [-p.P[0], -p.P[1], 0], C: C,
        spin: o.spin, fill: D.ocean, northStar: o.northStar, nLabel: narrow ? null : o.names.n,
        avoid: { x: cx, y: cy, r: rs * 1.7 }
      });
      var hit = s('circle', { class: 'ge-hit', cx: N(p.x), cy: N(p.y), r: re + 10 });
      g.insertBefore(hit, g.firstChild);
      return p;
    }

    function drawStatic() {
      moving = null;
      util.clear(back); util.clear(mid); util.clear(front); util.clear(labelsL);
      // orbit path
      var orbitBack = part(back, 'orbit', null, 'ge-orbit-part', 0);
      orbitBack.appendChild(s('path', { class: 'ge-orbit-path back', d: 'M' + (cx - Ro) + ' ' + N(cy) + 'A' + Ro + ' ' + N(Ry) + ' 0 0 1 ' + (cx + Ro) + ' ' + N(cy) }));
      var orbitFront = part(front, 'orbit', null, 'ge-orbit-part', 0);
      orbitFront.appendChild(s('path', { class: 'ge-orbit-path', d: 'M' + (cx + Ro) + ' ' + N(cy) + 'A' + Ro + ' ' + N(Ry) + ' 0 0 1 ' + (cx - Ro) + ' ' + N(cy) }));
      if (o.arrows) {
        [0.125, 0.375, 0.625, 0.875].forEach(function (f) {
          var th = theta(f), p = at(f);
          var dx = -Math.sin(th), dy = -Math.cos(th) * Math.sin(o.elev * D2R);
          (p.back ? orbitBack : orbitFront).appendChild(s('path', { class: 'ge-arrow', d: arrowHead(p.x + dx * 9, p.y + dy * 9, dx, dy, narrow ? 11 : 13) }));
        });
      }
      // sun
      var sun = part(mid, 'sun', o.names.sun || null, null, 0.05);
      sun.appendChild(s('circle', { class: 'ge-sun-glow', cx: cx, cy: N(cy), r: N(rs * 1.9), fill: D.glow }));
      for (var i = 0; i < 12; i++) {
        var a = i * 30 * D2R;
        sun.appendChild(s('line', {
          class: 'ge-sun-ray', x1: N(cx + Math.cos(a) * rs * 1.12), y1: N(cy + Math.sin(a) * rs * 1.12),
          x2: N(cx + Math.cos(a) * rs * 1.38), y2: N(cy + Math.sin(a) * rs * 1.38)
        }));
      }
      sun.appendChild(s('circle', { class: 'ge-sun-core', cx: cx, cy: N(cy), r: rs, fill: D.sun }));
      if (o.names.sun) sun.appendChild(text(cx, cy + 5, o.names.sun, 'ge-sun-label', { 'text-anchor': 'middle' }));

      // fixed Earths at key days
      o.positions.forEach(function (id, i) {
        var f = KEY[id];
        var p = at(f);
        var nm = o.names[id] || {};
        var g = part(p.back ? back : front, id, nm.title || id, 'ge-pos' + (o.ghost ? ' ge-ghost' : ''), 0.15 + i * 0.12);
        drawEarth(g, f, i);
        if (!o.labels) return;
        var lab = s('g', { class: 'ge-pos-label', 'data-part': id });
        if (o.letters && o.letters[id]) {
          // Badge beside the Earth, on the side away from the tilted axis.
          var bx = p.x - o.tiltDir * (re + (narrow ? 12 : 14)), by = p.y - re * 0.72;
          lab.appendChild(s('circle', { class: 'ge-letter-bg', cx: N(bx), cy: N(by), r: narrow ? 12 : 14 }));
          lab.appendChild(text(bx, by + 5, o.letters[id], 'ge-letter', { 'text-anchor': 'middle' }));
        } else if (nm.title) {
          var side = Math.abs(p.P[0]) > 0.5; // left / right of the Sun → label below
          var tx = side ? p.x : p.x + re + 12;
          var ty = side ? p.y + re + (narrow ? 20 : 22) : p.y - 2;
          var anchor = side ? 'middle' : 'start';
          if (side && p.P[0] < 0) tx = Math.max(tx, narrow ? 44 : 60);
          if (side && p.P[0] > 0) tx = Math.min(tx, W - (narrow ? 44 : 60));
          lab.appendChild(text(tx, ty, nm.title, 'ge-pos-title', { 'text-anchor': anchor }));
          if (nm.sub) lab.appendChild(text(tx, ty + (narrow ? 15 : 17), nm.sub, 'ge-pos-sub', { 'text-anchor': anchor }));
        }
        labelsL.appendChild(lab);
      });
      drawMoving();
    }

    function drawMoving() {
      if (!o.earth) {
        if (moving && moving.parentNode) moving.parentNode.removeChild(moving);
        moving = null;
        view.afterDraw();
        return;
      }
      // Reuse one group (cheaper than rebuilding it on every animation frame).
      var p = at(o.f);
      var layer = p.back ? back : front;
      if (!moving) moving = part(layer, 'earth', o.names.earth || null, 'ge-moving');
      else if (moving.parentNode !== layer) layer.appendChild(moving);
      util.clear(moving);
      drawEarth(moving, o.f);
      if (o.earthTag) {
        var tag = o.earthTag(o.f);
        if (tag) drawTag(moving, p, tag);
      }
      view.afterDraw();
    }

    /** Pill label under the moving Earth (text + concept colour), e.g. "tilted toward the Sun". */
    function drawTag(g, p, tag) {
      var fs = narrow ? 13 : 14;
      var est = 0;
      for (var i = 0; i < tag.text.length; i++) est += tag.text.charCodeAt(i) > 0x2e80 ? fs * 1.02 : fs * 0.56;
      var w = est + 22, hh = fs + 12;
      var x = clamp(p.x, w / 2 + 6, W - w / 2 - 6);
      var top = p.y + re + 12;
      // Below the Earth unless that runs off the bottom or covers the Sun; then above it.
      var sunR = rs * 1.45;
      var nx = clamp(cx, x - w / 2, x + w / 2), ny = clamp(cy, top, top + hh);
      if (top + hh > H - 2 || Math.hypot(nx - cx, ny - cy) < sunR) top = p.y - re - 12 - hh;
      var below = top > p.y;
      var tg = s('g', { class: 'ge-earth-tag', 'data-part': tag.part || null });
      var ty = below ? top : top + hh;
      tg.appendChild(s('path', { class: 'ge-earth-tag-bg', d: 'M' + N(p.x - 6) + ' ' + N(ty) + 'L' + N(p.x) + ' ' + N(below ? ty - 6 : ty + 6) + 'L' + N(p.x + 6) + ' ' + N(ty) + 'Z' }));
      tg.appendChild(s('rect', { class: 'ge-earth-tag-bg', x: N(x - w / 2), y: N(top), width: N(w), height: hh, rx: hh / 2 }));
      tg.appendChild(text(x, top + hh / 2 + fs * 0.36, tag.text, 'ge-earth-tag-text', { 'text-anchor': 'middle' }));
      g.appendChild(tg);
    }

    drawStatic();
    if (o.animate && !util.reducedMotion) svg.classList.add('ge-anim');
    if (container) container.appendChild(m.wrap);

    return Object.assign(view, {
      opts: o,
      setDate: function (f) { o.f = wrap01(f); drawMoving(); },
      setTilt: function (t) { o.tilt = t; drawStatic(); },
      setSpin: function (deg) { o.spin = deg; drawStatic(); },
      positionOf: function (f) { var p = at(f); return { x: p.x, y: p.y, r: re }; },
      get f() { return o.f; }
    });
  }

  /* ------------------------------------------------------------------ */
  /* 2. Globe view (side view, Sun on the left)                           */
  /* ------------------------------------------------------------------ */

  /**
   * opts: {
   *   decl: 0,                  latitude of the direct rays (axis tilts toward the Sun by this much)
   *   spin: 0,                  rotation of the Earth around its axis (degrees)
   *   lines: [...LINES keys],   special latitude lines to draw
   *   names: { lines:{id:label}, linesShort:{id:label}, direct, sunlight, np, sp, day, night, tilt, cities:{id:label} },
   *   rays, night, grid, land, labels, hemis, tiltArc, dayNight: true|false,
   *   cities: [{ id, lat, lon }], pickLat: null | latitude, pickLon: longitude of the marker on it,
   *   elev: 12, animate, narrow
   * }
   */
  function globe(container, o) {
    o = Object.assign({
      decl: 0, spin: 0, lines: ['arctic', 'cancer', 'equator', 'capricorn', 'antarctic'], names: {},
      rays: true, night: true, grid: true, land: true, labels: true, hemis: false, tiltArc: false,
      dayNight: false, cities: [], pickLat: null, pickLon: 0, elev: 12, animate: false, poles: true
    }, o || {});
    var narrow = o.narrow !== undefined ? o.narrow : window.innerWidth < 640;
    var W = narrow ? 460 : 800;
    var R = narrow ? 128 : 168;
    var cx = narrow ? 246 : 412;
    if (!o.rays) cx = narrow ? 210 : 330;
    var ext = 1.2;
    var extraTop = o.sunAngle ? (narrow ? 30 : 38) : 0;   // room for the axis–Sun angle above the North Pole
    var H = Math.round(2 * R * ext + (narrow ? 40 : 44) + extraTop);
    var cy = extraTop + (H - extraTop) / 2;
    var C = cam(o.elev);
    var sunDir = [-1, 0, 0];
    // frame 'sun' (default): the Sun is always to the left and the axis tilts toward it by `decl`.
    // frame 'earth': the axis stays upright and fixed; the sunlight tilts so the direct rays hit `decl`
    //   (the textbook way to show the direct rays moving between the tropics).
    var earthFrame = o.frame === 'earth';

    var m = makeSvg('ge-globe' + (narrow ? ' ge-narrow' : ''), W, H, o.names.aria || '');
    var svg = m.svg;
    var D = defs(svg);
    var clipId = D.id + '-clip';
    D.el.appendChild(s('clipPath', { id: clipId }, s('circle', { cx: cx, cy: N(cy), r: R })));
    var content = s('g');
    svg.appendChild(content);
    var view = baseView(svg, m.wrap, W, H);
    var last = {};

    function axisVec() { if (earthFrame) return [0, 0, 1]; var d = o.decl * D2R; return [-Math.sin(d), 0, Math.cos(d)]; }
    function sunVec() { if (!earthFrame) return [-1, 0, 0]; var d = o.decl * D2R; return [-Math.cos(d), 0, Math.sin(d)]; }
    function P(p) { return proj(p, C, cx, cy, R); }
    function frontRuns(samples) { return runs(samples, function (p) { return dot(p, C.v) >= 0 ? 'f' : 'b'; }); }

    function draw() {
      util.clear(content);
      sunDir = sunVec();
      var a = axisVec();
      var B = basis(a, sunDir, o.spin);
      last.B = B;
      var ax = dot(a, C.r), ay = -dot(a, C.u);
      var names = o.names || {};
      // Screen direction toward the Sun (T) and the way the light travels (-T).
      var tx = dot(sunDir, C.r), ty = -dot(sunDir, C.u), tl = Math.hypot(tx, ty) || 1;
      tx /= tl; ty /= tl;
      var px = -ty, py = tx;                 // across the beam
      var x0 = narrow ? 8 : 26;
      function rayFrom(e) { var L = (x0 - e[0]) / tx; return [e[0] + tx * L, e[1] + ty * L]; }
      var ssp = P(sunDir);                   // the direct-ray (subsolar) point on screen

      // --- sunlight
      if (o.rays) {
        var raysG = part(content, 'rays', names.sunlight || null, null, 0);
        var count = narrow ? 7 : 9;
        var topY = Infinity;
        var g0 = rayFrom([cx - R * 0.6, cy]);
        raysG.appendChild(s('circle', { class: 'ge-sun-glow', cx: N(g0[0] - 66), cy: N(g0[1]), r: R * 0.9, fill: D.glow }));
        for (var i = 0; i < count; i++) {
          var off = (i - (count - 1) / 2) / ((count - 1) / 2) * R * 0.86;
          if (Math.abs(off) < 1) continue;
          var dd = Math.sqrt(R * R - off * off);
          var e = [cx + px * off + tx * (dd + 3), cy + py * off + ty * (dd + 3)];
          var st0 = rayFrom(e);
          topY = Math.min(topY, st0[1]);
          raysG.appendChild(s('line', { class: 'ge-ray', x1: N(st0[0]), y1: N(st0[1]), x2: N(e[0] + tx * 8), y2: N(e[1] + ty * 8) }));
          raysG.appendChild(s('path', { class: 'ge-ray-head', d: arrowHead(e[0], e[1], -tx, -ty, 10) }));
        }
        if (names.sunlight) raysG.appendChild(text(x0, Math.max(16, Math.min(topY, cy - R * 0.86) - 14), names.sunlight, 'ge-sunlight-label'));
      }

      // --- axis (behind)
      var axG = part(content, 'axis', names.axis || null, null, 0.1);
      axG.appendChild(s('line', { class: 'ge-axis-big', x1: N(cx - ax * R * ext), y1: N(cy - ay * R * ext), x2: N(cx + ax * R * ext), y2: N(cy + ay * R * ext) }));

      // --- globe body
      content.appendChild(s('circle', { class: 'ge-earth', cx: cx, cy: N(cy), r: R, fill: D.ocean }));
      var body = s('g', { 'clip-path': 'url(#' + clipId + ')' });
      content.appendChild(body);
      if (o.land) body.appendChild(s('path', { class: 'ge-land', d: landPath(B, C, cx, cy, R) }));
      if (o.grid) {
        var gd = '';
        [-60, -30, 30, 60].forEach(function (lat) {
          frontRuns(latSamples(B, lat, 72)).forEach(function (r) { if (r.cls === 'f') gd += pathOf(r.pts.map(P)); });
        });
        for (var lon = 0; lon < 360; lon += 30) {
          var mer = [];
          for (var k = 0; k <= 36; k++) mer.push(geo(B, -90 + k * 5, lon));
          var segs = [], cur = null;
          mer.forEach(function (p) {
            if (dot(p, C.v) >= 0) { if (!cur) { cur = []; segs.push(cur); } cur.push(p); } else cur = null;
          });
          segs.forEach(function (sg) { if (sg.length > 1) gd += pathOf(sg.map(P)); });
        }
        body.appendChild(s('path', { class: 'ge-grid', d: gd }));
      }

      // --- hemispheres (invisible until focused)
      if (o.hemis) {
        ['nh', 'sh'].forEach(function (id) {
          var sign = id === 'nh' ? 1 : -1;
          var g = part(content, id, names[id] || null, 'ge-hemi-part');
          g.appendChild(s('path', { class: 'ge-hemi', d: hemiPath(B, sign) }));
        });
      }

      // --- special latitude lines: back halves first
      var lineInfo = {};
      o.lines.forEach(function (id) {
        lineInfo[id] = frontRuns(latSamples(B, LINES[id], 120));
      });
      var backG = s('g', { class: 'ge-lines-back' });
      content.appendChild(backG);
      o.lines.forEach(function (id) {
        var g = s('g', { 'data-part': id, class: 'ge-line-back-g' });
        lineInfo[id].forEach(function (r) {
          if (r.cls === 'b') g.appendChild(s('path', { class: 'ge-line back', d: pathOf(r.pts.map(P)) }));
        });
        backG.appendChild(g);
      });

      // --- night side
      if (o.night) {
        var nsh = nightShape(cx, cy, R, sunDir, C);
        if (nsh) content.appendChild(s('path', { class: 'ge-night big', d: nsh.d, transform: nsh.transform }));
        var term = part(content, 'terminator', names.terminator || null);
        frontRuns(circleAround(sunDir, 96)).forEach(function (r) {
          if (r.cls === 'f') term.appendChild(s('path', { class: 'ge-term', d: pathOf(r.pts.map(P)) }));
        });
        var termRot = 'rotate(' + N(Math.atan2(ty, tx) * R2D - 180) + ' ' + N(cx) + ' ' + N(cy) + ')';
        var nightG = part(content, 'night', names.nightSide || null, 'ge-side-part');
        nightG.appendChild(s('path', { class: 'ge-side', transform: termRot, d: 'M' + cx + ' ' + N(cy - R) + 'A' + R + ' ' + R + ' 0 0 1 ' + cx + ' ' + N(cy + R) + 'Z' }));
        var dayG = part(content, 'day', names.daySide || null, 'ge-side-part');
        dayG.appendChild(s('path', { class: 'ge-side', transform: termRot, d: 'M' + cx + ' ' + N(cy - R) + 'A' + R + ' ' + R + ' 0 0 0 ' + cx + ' ' + N(cy + R) + 'Z' }));
      }

      // --- the latitude line the direct rays fall on today (moves between the tropics)
      if (o.directLat) {
        var dl = part(content, 'directlat', names.directLat || null, 'ge-directlat-part');
        frontRuns(latSamples(B, o.decl, 120)).forEach(function (r) {
          if (r.cls === 'f') dl.appendChild(s('path', { class: 'ge-directlat', d: pathOf(r.pts.map(P)) }));
        });
      }

      // --- special latitude lines: front halves + labels
      var labelX = cx + R + (narrow ? 8 : 14);
      o.lines.forEach(function (id, i) {
        var label = (narrow ? (names.linesShort || {})[id] : null) || (names.lines || {})[id] || null;
        var g = part(content, id, (names.lines || {})[id] || id, 'ge-line-part', 0.2 + i * 0.08);
        var best = null;
        lineInfo[id].forEach(function (r) {
          var pts = r.pts.map(P);
          pts.forEach(function (q) { if (!best || q[0] > best[0]) best = q; });
          if (r.cls !== 'f') return;
          var d = pathOf(pts);
          g.appendChild(s('path', { class: 'ge-hit', d: d }));
          g.appendChild(s('path', { class: 'ge-line', d: d }));
        });
        if (o.labels && label && best) {
          g.appendChild(s('line', { class: 'ge-leader', x1: N(best[0] + 3), y1: N(best[1]), x2: N(labelX - 4), y2: N(best[1]) }));
          g.appendChild(text(labelX, best[1] + 5, label, 'ge-line-label'));
          g.appendChild(s('rect', { class: 'ge-hit-rect', x: N(labelX - 4), y: N(best[1] - 12), width: narrow ? 70 : 170, height: 24 }));
        }
      });

      // --- picked latitude ring (day arc vs night arc)
      if (o.pickLat !== null && o.pickLat !== undefined) {
        var pk = part(content, 'lat', names.pick || null, 'ge-pick');
        var samples = latSamples(B, o.pickLat, 180);
        runs(samples, function (p) {
          return (dot(p, C.v) >= 0 ? 'f' : 'b') + (dot(p, sunDir) >= 0 ? 'd' : 'n');
        }).forEach(function (r) {
          pk.appendChild(s('path', {
            class: 'ge-ring ' + (r.cls[1] === 'd' ? 'day' : 'night') + (r.cls[0] === 'b' ? ' back' : ''),
            d: pathOf(r.pts.map(P))
          }));
        });
        var mp = geo(B, o.pickLat, o.pickLon);
        var mq = P(mp);
        var vis = dot(mp, C.v) >= 0;
        pk.appendChild(s('circle', { class: 'ge-marker' + (vis ? '' : ' back') + (dot(mp, sunDir) >= 0 ? ' lit' : ''), cx: N(mq[0]), cy: N(mq[1]), r: narrow ? 6 : 7 }));
        last.marker = { x: mq[0], y: mq[1], visible: vis, lit: dot(mp, sunDir) >= 0 };
      }

      // --- axis front (north end) + poles
      if (dot(a, C.v) > 0) {
        axG.appendChild(s('line', { class: 'ge-axis-big', x1: N(cx + ax * R), y1: N(cy + ay * R), x2: N(cx + ax * R * ext), y2: N(cy + ay * R * ext) }));
      }
      if (o.poles) {
        var npG = part(content, 'np', names.np || null);
        var nq = [cx + ax * R, cy + ay * R];
        npG.appendChild(s('circle', { class: 'ge-pole', cx: N(nq[0]), cy: N(nq[1]), r: 4.5 }));
        if (names.npShort) npG.appendChild(text(cx + ax * R * ext + ax * 14, cy + ay * R * ext + ay * 14 + 5, names.npShort, 'ge-pole-label', { 'text-anchor': 'middle' }));
        var spG = part(content, 'sp', names.sp || null);
        if (names.spShort) spG.appendChild(text(cx - ax * R * ext - ax * 14, cy - ay * R * ext - ay * 14 + 5, names.spShort, 'ge-pole-label', { 'text-anchor': 'middle' }));
        spG.appendChild(s('circle', { class: 'ge-pole back', cx: N(cx - ax * R), cy: N(cy - ay * R), r: 4 }));
      }
      // --- angle between the north end of the axis and the direction to the Sun
      //     (< 90° → Northern Hemisphere tilted toward the Sun, = 90° → neither, > 90° → away)
      if (o.sunAngle) {
        var sg = part(content, 'sunangle', names.sunAngle || null, 'ge-sunangle-part');
        var pq = [cx + ax * R, cy + ay * R];
        var alen = Math.hypot(ax, ay) || 1;
        var ux = ax / alen, uy = ay / alen;
        var guide = R * 0.6, rr = R * 0.44;
        var a1 = Math.atan2(uy, ux);           // axis direction on screen (points up)
        var aSun = Math.atan2(ty, tx);         // direction toward the Sun on screen
        var sweep = wrapPi(aSun - a1);
        var wedge = 'M' + N(pq[0]) + ' ' + N(pq[1]);
        for (var w = 0; w <= 24; w++) {
          var aw = a1 + sweep * w / 24;
          wedge += 'L' + N(pq[0] + Math.cos(aw) * rr) + ' ' + N(pq[1] + Math.sin(aw) * rr);
        }
        sg.appendChild(s('path', { class: 'ge-sunangle-wedge', d: wedge + 'Z' }));
        sg.appendChild(s('line', { class: 'ge-guide', x1: N(pq[0]), y1: N(pq[1]), x2: N(pq[0] + ux * guide), y2: N(pq[1] + uy * guide) }));
        sg.appendChild(s('line', { class: 'ge-guide sun', x1: N(pq[0]), y1: N(pq[1]), x2: N(pq[0] + tx * guide), y2: N(pq[1] + ty * guide) }));
        sg.appendChild(s('path', { class: 'ge-guide-head', d: arrowHead(pq[0] + tx * (guide + 2), pq[1] + ty * (guide + 2), tx, ty, 9) }));
        var am = a1 + sweep / 2;
        var lx = pq[0] + Math.cos(am) * (rr + 24), ly = Math.max(16, pq[1] + Math.sin(am) * (rr + 14) + 5);
        var deg = Math.round((90 - o.decl) * 2) / 2;
        sg.appendChild(text(lx, ly, deg + '°', 'ge-sunangle-label', { 'text-anchor': 'middle' }));
      }
      if (o.tiltArc && !earthFrame) {
        var tg = part(content, 'tilt', names.tilt || null);
        var top = [cx, cy - R * ext];
        tg.appendChild(s('line', { class: 'ge-vertical', x1: cx, y1: N(cy - R * 0.2), x2: N(top[0]), y2: N(top[1]) }));
        var ra = R * 1.08, a0 = -Math.PI / 2, a1 = Math.atan2(ay, ax);
        var arc = [];
        for (var t = 0; t <= 20; t++) { var aa = a0 + (a1 - a0) * t / 20; arc.push([cx + Math.cos(aa) * ra, cy + Math.sin(aa) * ra]); }
        tg.appendChild(s('path', { class: 'ge-tilt-arc', d: pathOf(arc) }));
        var mid2 = (a0 + a1) / 2;
        if (names.tilt) tg.appendChild(text(cx + Math.cos(mid2) * (ra + 16), cy + Math.sin(mid2) * (ra + 16) + 4, names.tilt, 'ge-tilt-label', { 'text-anchor': 'middle' }));
      }

      // --- direct ray (hits the point facing the Sun)
      if (o.rays) {
        var dr = part(content, 'direct', names.direct || null, null, 0.3);
        var ds = rayFrom(ssp);
        var dlen = Math.hypot(ssp[0] - ds[0], ssp[1] - ds[1]) || 1;
        var ux2 = (ssp[0] - ds[0]) / dlen, uy2 = (ssp[1] - ds[1]) / dlen;
        dr.appendChild(s('line', { class: 'ge-direct', x1: N(ds[0]), y1: N(ds[1]), x2: N(ssp[0] - ux2 * 10), y2: N(ssp[1] - uy2 * 10) }));
        dr.appendChild(s('path', { class: 'ge-direct-head', d: arrowHead(ssp[0] - ux2, ssp[1] - uy2, ux2, uy2, 13) }));
        dr.appendChild(s('circle', { class: 'ge-subsolar', cx: N(ssp[0]), cy: N(ssp[1]), r: 6 }));
        dr.appendChild(s('circle', { class: 'ge-subsolar-ring', cx: N(ssp[0]), cy: N(ssp[1]), r: 11 }));
        if (names.direct) dr.appendChild(text(ds[0] + 4, Math.max(16, ds[1] - 10), names.direct, 'ge-direct-label'));
        dr.appendChild(s('path', { class: 'ge-hit', d: 'M' + N(ds[0]) + ' ' + N(ds[1]) + 'L' + N(ssp[0]) + ' ' + N(ssp[1]) }));
      }

      // --- cities
      o.cities.forEach(function (c) {
        var p = geo(B, c.lat, c.lon);
        if (dot(p, C.v) < 0.05) return;
        var q = P(p);
        var label = (names.cities || {})[c.id];
        var g = part(content, 'city-' + c.id, label || null, 'ge-city-part');
        g.appendChild(s('circle', { class: 'ge-city' + (dot(p, sunDir) >= 0 ? ' lit' : ''), cx: N(q[0]), cy: N(q[1]), r: narrow ? 5 : 6 }));
        if (label) g.appendChild(text(q[0] + 9, q[1] - 8, label, 'ge-city-label'));
      });

      // --- day / night captions (kept clear of the tilted axis ends)
      if (o.dayNight && o.night) {
        var up = earthFrame ? false : o.decl >= 0;
        content.appendChild(text(cx - R * 0.55, up ? cy + R + 26 : cy - R - 14, names.daySide || '', 'ge-side-label day', { 'text-anchor': 'middle' }));
        content.appendChild(text(cx + R * 0.55, up ? cy - R - 14 : cy + R + 26, names.nightSide || '', 'ge-side-label night', { 'text-anchor': 'middle' }));
      }
      view.afterDraw();
    }

    /** Visible part of one hemisphere (sign 1 = north) as a closed path. */
    function hemiPath(B, sign) {
      var eq = frontRuns(latSamples(B, 0, 120)).filter(function (r) { return r.cls === 'f'; })[0];
      var pole = sc(B.a, sign);
      if (!eq) return dot(pole, C.v) > 0 ? 'M' + (cx - R) + ' ' + N(cy) + 'a' + R + ' ' + R + ' 0 1 0 ' + (2 * R) + ' 0a' + R + ' ' + R + ' 0 1 0 ' + (-2 * R) + ' 0Z' : '';
      var pts = eq.pts.map(P);
      var e0 = pts[pts.length - 1], e1 = pts[0];
      var a0 = Math.atan2(e0[1] - cy, e0[0] - cx), a1 = Math.atan2(e1[1] - cy, e1[0] - cx);
      var pq = P(pole);
      var ap = Math.atan2(pq[1] - cy, pq[0] - cx);
      var full = ((a1 - a0) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
      var toPole = ((ap - a0) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
      var sweep = toPole < full ? full : full - 2 * Math.PI;
      for (var i = 1; i < 40; i++) {
        var aa = a0 + sweep * i / 40;
        pts.push([cx + R * Math.cos(aa), cy + R * Math.sin(aa)]);
      }
      return pathOf(pts, true);
    }

    draw();
    if (o.animate && !util.reducedMotion) svg.classList.add('ge-anim');
    if (container) container.appendChild(m.wrap);

    return Object.assign(view, {
      opts: o,
      update: function (patch) { Object.assign(o, patch || {}); draw(); },
      setDecl: function (d) { o.decl = d; draw(); },
      setSpin: function (deg) { o.spin = deg; draw(); },
      setPickLat: function (lat) { o.pickLat = lat; draw(); },
      marker: function () { return last.marker || null; },
      geometry: { cx: cx, cy: cy, R: R, W: W, H: H }
    });
  }

  /* ------------------------------------------------------------------ */
  /* 3. Sky dome: the Sun's path over one place                           */
  /* ------------------------------------------------------------------ */

  /**
   * opts: {
   *   lat: 40, paths: [{ id, decl }], active: id | null, time: hour angle (deg) | null,
   *   names: { N, E, S, W, sunrise, sunset, paths: { id: label } },
   *   elev: 16, narrow
   * }
   * Camera stands south of the observer (east on the right), so path heights read clearly.
   */
  function sky(container, o) {
    o = Object.assign({
      lat: 40, paths: [{ id: 'jun', decl: TILT }, { id: 'equinox', decl: 0 }, { id: 'dec', decl: -TILT }],
      active: null, time: null, names: {}, elev: 13, noonTags: true
    }, o || {});
    var narrow = o.narrow !== undefined ? o.narrow : window.innerWidth < 640;
    var W = narrow ? 460 : 800;
    var R = narrow ? 168 : 272;
    var e = o.elev * D2R;
    var padTop = narrow ? 18 : 22, padBot = narrow ? 34 : 38;
    var H = Math.round(R + R * Math.sin(e) + padTop + padBot);
    var cx = W / 2, cy = padTop + R;
    var C = cam(o.elev);
    var personH = 0.12;

    var m = makeSvg('ge-sky' + (narrow ? ' ge-narrow' : ''), W, H, o.names.aria || '');
    var svg = m.svg;
    var D = defs(svg);
    var content = s('g');
    svg.appendChild(content);
    var view = baseView(svg, m.wrap, W, H);

    function P(p) { return proj(p, C, cx, cy, R); }
    function pathPts(pd) {
      var H0 = sunriseHA(o.lat, pd.decl);
      var pts = [];
      if (H0 <= 0) return pts;
      for (var i = 0; i <= 96; i++) {
        var hh = -H0 + 2 * H0 * i / 96;
        var v = sunLocal(o.lat, pd.decl, hh);
        if (Math.abs(hh) >= H0 - 1e-6) v[2] = 0;
        pts.push(v);
      }
      return pts;
    }

    function draw() {
      util.clear(content);
      var names = o.names;
      // dome + ground
      content.appendChild(s('path', { class: 'ge-dome', fill: D.dome, d: 'M' + (cx - R) + ' ' + N(cy) + 'A' + R + ' ' + R + ' 0 0 1 ' + (cx + R) + ' ' + N(cy) + 'A' + R + ' ' + N(R * Math.sin(e)) + ' 0 0 0 ' + (cx - R) + ' ' + N(cy) + 'Z' }));
      content.appendChild(s('ellipse', { class: 'ge-ground', cx: cx, cy: N(cy), rx: R, ry: N(R * Math.sin(e)), fill: D.ground }));
      // compass ticks + letters
      [['N', 0], ['E', 90], ['S', 180], ['W', 270]].forEach(function (c) {
        var az = c[1] * D2R;
        var g = [Math.sin(az), Math.cos(az), 0];
        var q = P(g), q2 = P(sc(g, 0.9));
        content.appendChild(s('line', { class: 'ge-compass-tick', x1: N(q[0]), y1: N(q[1]), x2: N(q2[0]), y2: N(q2[1]) }));
        var lx = q[0] + (c[1] === 90 ? 16 : c[1] === 270 ? -16 : c[1] === 0 ? 20 : 0);
        var ly = q[1] + (c[1] === 0 ? 4 : c[1] === 180 ? 22 : 5);
        content.appendChild(text(lx, ly, names[c[0]] || c[0], 'ge-compass', { 'text-anchor': 'middle' }));
      });
      [45, 135, 225, 315].forEach(function (azd) {
        var az = azd * D2R, g = [Math.sin(az), Math.cos(az), 0];
        var q = P(g), q2 = P(sc(g, 0.94));
        content.appendChild(s('line', { class: 'ge-compass-tick minor', x1: N(q[0]), y1: N(q[1]), x2: N(q2[0]), y2: N(q2[1]) }));
      });

      // sun paths
      var active = null;
      o.paths.forEach(function (pd, i) {
        var pts = pathPts(pd);
        if (o.trail) {
          // Quiz mode: only the part of the path the Sun has already travelled.
          if (o.active !== pd.id || o.time === null || o.time === undefined) return;
          var H0t = sunriseHA(o.lat, pd.decl);
          pts = pts.filter(function (p, k) { return -H0t + 2 * H0t * k / 96 <= o.time + 1e-6; });
          if (pts.length < 2) { if (o.active === pd.id) active = { pd: pd, pts: pathPts(pd), g: content }; return; }
        }
        if (!pts.length) return;
        var label = (names.paths || {})[pd.id] || null;
        var g = part(content, pd.id, label, 'ge-path-part' + (o.active && o.active !== pd.id ? ' is-dim' : '') + (o.active === pd.id ? ' is-active' : ''), 0.1 + i * 0.12);
        runs(pts, function (p) { return dot(p, C.v) >= -0.02 ? 'f' : 'b'; }, true).forEach(function (r) {
          var d = pathOf(r.pts.map(P));
          g.appendChild(s('path', { class: 'ge-hit', d: d }));
          if (r.cls === 'f') g.appendChild(s('path', { class: 'ge-path-halo', d: d }));
          g.appendChild(s('path', { class: 'ge-path' + (r.cls === 'b' ? ' back' : ''), d: d }));
        });
        var noon = P(sunLocal(o.lat, pd.decl, 0));
        if (!o.trail || o.time >= 0) g.appendChild(s('circle', { class: 'ge-noon', cx: N(noon[0]), cy: N(noon[1]), r: 4.5 }));
        if (o.noonTags) {
          var alt = Math.round(noonAltitude(o.lat, pd.decl));
          g.appendChild(text(noon[0] - 9, noon[1] - 7, alt + '°', 'ge-noon-tag', { 'text-anchor': 'end' }));
        }
        if (o.active === pd.id) active = { pd: pd, pts: pts, g: g };
      });

      // sunrise / sunset directions for the active path
      if (active && !o.trail) {
        var rise = active.pts[0], set = active.pts[active.pts.length - 1];
        var rq = P(rise), sq = P(set), oq = P([0, 0, 0]);
        content.insertBefore(s('line', { class: 'ge-dir', x1: N(oq[0]), y1: N(oq[1]), x2: N(rq[0]), y2: N(rq[1]) }), active.g);
        content.insertBefore(s('line', { class: 'ge-dir', x1: N(oq[0]), y1: N(oq[1]), x2: N(sq[0]), y2: N(sq[1]) }), active.g);
        content.appendChild(s('circle', { class: 'ge-horizon-dot', cx: N(rq[0]), cy: N(rq[1]), r: 5 }));
        content.appendChild(s('circle', { class: 'ge-horizon-dot', cx: N(sq[0]), cy: N(sq[1]), r: 5 }));
        if (names.sunrise) content.appendChild(text(rq[0], rq[1] + 20, names.sunrise, 'ge-horizon-label', { 'text-anchor': 'middle' }));
        if (names.sunset) content.appendChild(text(sq[0], sq[1] + 20, names.sunset, 'ge-horizon-label', { 'text-anchor': 'middle' }));
      }

      // observer + shadow + sun
      var feet = P([0, 0, 0]);
      var sunVec = null;
      if (active && o.time !== null && o.time !== undefined) {
        sunVec = sunLocal(o.lat, active.pd.decl, o.time);
        if (sunVec[2] > 0.005) {
          var horiz = Math.hypot(sunVec[0], sunVec[1]) || 1;
          var L = Math.min(0.95, personH * horiz / sunVec[2]);
          var tip = P([-sunVec[0] / horiz * L, -sunVec[1] / horiz * L, 0]);
          content.appendChild(s('line', { class: 'ge-shadow', x1: N(feet[0]), y1: N(feet[1]), x2: N(tip[0]), y2: N(tip[1]) }));
        }
      }
      drawPerson(content, feet, R * personH * Math.cos(e));
      if (sunVec && sunVec[2] > -0.02) {
        var sq2 = P(sunVec);
        var sunG = part(content, 'sunNow', null, 'ge-sun-now');
        sunG.appendChild(s('circle', { cx: N(sq2[0]), cy: N(sq2[1]), r: narrow ? 18 : 24, fill: D.glow }));
        sunG.appendChild(s('circle', { class: 'ge-sun-core', cx: N(sq2[0]), cy: N(sq2[1]), r: narrow ? 9 : 11, fill: D.sun }));
      }
      view.afterDraw();
    }

    function drawPerson(g, feet, hpx) {
      var x = feet[0], y = feet[1];
      var p = s('g', { class: 'ge-person' });
      var head = hpx * 0.16;
      p.appendChild(s('circle', { cx: N(x), cy: N(y - hpx + head), r: N(head) }));
      p.appendChild(s('path', {
        d: 'M' + N(x) + ' ' + N(y - hpx + head * 2) + 'L' + N(x) + ' ' + N(y - hpx * 0.42) +
          'M' + N(x - hpx * 0.2) + ' ' + N(y - hpx * 0.62) + 'L' + N(x + hpx * 0.2) + ' ' + N(y - hpx * 0.62) +
          'M' + N(x) + ' ' + N(y - hpx * 0.42) + 'L' + N(x - hpx * 0.14) + ' ' + N(y) +
          'M' + N(x) + ' ' + N(y - hpx * 0.42) + 'L' + N(x + hpx * 0.14) + ' ' + N(y)
      }));
      g.appendChild(p);
    }

    draw();
    if (container) container.appendChild(m.wrap);

    return Object.assign(view, {
      opts: o,
      update: function (patch) { Object.assign(o, patch || {}); draw(); },
      setActive: function (id) { o.active = id; draw(); },
      setTime: function (H) { o.time = H; draw(); },
      info: function (id) {
        var pd = o.paths.filter(function (p) { return p.id === id; })[0];
        if (!pd) return null;
        return {
          sunriseHA: sunriseHA(o.lat, pd.decl), noon: noonAltitude(o.lat, pd.decl),
          day: dayLength(o.lat, pd.decl), riseAz: sunriseAzimuth(o.lat, pd.decl)
        };
      }
    });
  }

  /* ------------------------------------------------------------------ */
  /* 4. Noon profile: Sun height at noon and the length of your shadow    */
  /* ------------------------------------------------------------------ */

  function profile(container, o) {
    o = Object.assign({
      lat: 40, days: [{ id: 'jun', decl: TILT }, { id: 'equinox', decl: 0 }, { id: 'dec', decl: -TILT }],
      active: 'jun', names: {}
    }, o || {});
    var narrow = o.narrow !== undefined ? o.narrow : window.innerWidth < 640;
    var W = narrow ? 460 : 800, H = narrow ? 196 : 206;
    var gy = H - 40, px = narrow ? 268 : 470, ph = narrow ? 50 : 58, Rs = narrow ? 128 : 140;
    var m = makeSvg('ge-profile' + (narrow ? ' ge-narrow' : ''), W, H, o.names.aria || '');
    var svg = m.svg;
    var D = defs(svg);
    var content = s('g');
    svg.appendChild(content);
    var view = baseView(svg, m.wrap, W, H);

    function draw() {
      util.clear(content);
      var names = o.names;
      content.appendChild(s('rect', { class: 'ge-profile-ground', x: 0, y: gy, width: W, height: H - gy, fill: D.ground }));
      content.appendChild(s('line', { class: 'ge-profile-horizon', x1: 0, y1: gy, x2: W, y2: gy }));
      if (names.S) content.appendChild(text(12, gy + 24, '← ' + names.S, 'ge-compass small'));
      if (names.N) content.appendChild(text(W - 12, gy + 24, names.N + ' →', 'ge-compass small', { 'text-anchor': 'end' }));
      var act = null;
      o.days.forEach(function (dd) {
        var alt = noonAltitude(o.lat, dd.decl);
        var isA = dd.id === o.active;
        var g = part(content, dd.id, (names.days || {})[dd.id] || null, 'ge-noon-part' + (isA ? ' is-active' : ' is-dim'));
        var sx = px - Rs * Math.cos(alt * D2R), sy = gy - Rs * Math.sin(alt * D2R);
        g.appendChild(s('line', { class: 'ge-noon-ray', x1: N(sx), y1: N(sy), x2: px, y2: N(gy - ph) }));
        g.appendChild(s('circle', { class: 'ge-hit', cx: N(sx), cy: N(sy), r: 22 }));
        g.appendChild(s('circle', { class: 'ge-noon-sun', cx: N(sx), cy: N(sy), r: narrow ? 11 : 13 }));
        if (isA) act = { alt: alt, g: g };
      });
      if (act) {
        var alt = act.alt;
        var shadow = Math.min(W - px - 20, ph / Math.tan(alt * D2R));
        content.appendChild(s('line', { class: 'ge-shadow flat', x1: px, y1: gy, x2: N(px + shadow), y2: gy }));
        var ra = 40, arc = [];
        for (var j = 0; j <= 16; j++) { var t = (alt * D2R) * j / 16; arc.push([px - Math.cos(t) * ra, gy - Math.sin(t) * ra]); }
        content.appendChild(s('path', { class: 'ge-angle-arc', d: pathOf(arc) }));
        var mid = alt * D2R / 2;
        content.appendChild(text(px - Math.cos(mid) * (ra + 24), gy - Math.sin(mid) * (ra + 14) + 4, Math.round(alt) + '°', 'ge-angle-label', { 'text-anchor': 'middle' }));
        if (names.shadow) content.appendChild(text(px + Math.max(shadow, 30) / 2 + 6, gy + 22, names.shadow, 'ge-shadow-label', { 'text-anchor': 'middle' }));
      }
      // person
      var p = s('g', { class: 'ge-person' });
      var head = ph * 0.16;
      p.appendChild(s('circle', { cx: px, cy: N(gy - ph + head), r: N(head) }));
      p.appendChild(s('path', {
        d: 'M' + px + ' ' + N(gy - ph + head * 2) + 'L' + px + ' ' + N(gy - ph * 0.42) +
          'M' + N(px - ph * 0.2) + ' ' + N(gy - ph * 0.62) + 'L' + N(px + ph * 0.2) + ' ' + N(gy - ph * 0.62) +
          'M' + px + ' ' + N(gy - ph * 0.42) + 'L' + N(px - ph * 0.14) + ' ' + gy +
          'M' + px + ' ' + N(gy - ph * 0.42) + 'L' + N(px + ph * 0.14) + ' ' + gy
      }));
      content.appendChild(p);
      view.afterDraw();
    }

    draw();
    if (container) container.appendChild(m.wrap);
    return Object.assign(view, {
      opts: o,
      setActive: function (id) { o.active = id; draw(); }
    });
  }

  GT.Earth = {
    TILT: TILT, KEY: KEY, KEY_ORDER: KEY_ORDER, LINES: LINES,
    decl: decl, dayLength: dayLength, noonAltitude: noonAltitude, sunriseHA: sunriseHA,
    sunLocal: sunLocal, sunriseAzimuth: sunriseAzimuth, tiltState: tiltState,
    dates: {
      doyOf: doyOf, mdOf: mdOf, fOfDoy: fOfDoy, doyOfF: doyOfF, keyDoy: keyDoy,
      fmt: fmtDate, fmtKey: fmtKeyDate, fmtHours: fmtHours, fmtClock: fmtClock, keyAt: keyAt
    },
    orbit: orbit, globe: globe, sky: sky, profile: profile
  };
})();
