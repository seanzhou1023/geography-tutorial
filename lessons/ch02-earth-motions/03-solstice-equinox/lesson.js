/*
 * Lesson 2.3 — Solstices & Equinoxes (二分二至)
 *
 * 14 slides + a 12-question quiz. All text lives in i18n.<lang>.js
 * (keys under "l2_3."); this file only contains structure and interactions.
 *
 *  1 intro       hook: a year in 20 seconds, daylight in your city
 *  2 motions     prep: spin (1 day) vs orbit (1 year)
 *  3 tilt        prep: the 23.5° tilt always points the same way
 *  4 lines       prep: guided tour of the Equator, tropics, polar circles
 *  5 rays        prep: direct vs slanted rays (+ myth cards)
 *  6 four        overview: the four key days on the orbit (guided tour)
 *  7 june        summer solstice up close
 *  8 december    winter solstice up close
 *  9 equinox     the two equinoxes up close
 * 10 sky         the Sun's path across the sky (high / middle / low)
 * 11 south       opposite seasons in the Southern Hemisphere
 * 12 orbit       worksheet practice: read an orbit diagram (A–D)
 * 13 organizer   worksheet practice: fill in the chart (word bank)
 * 14 summary     cheat sheet + quiz CTA
 */
(function () {
  'use strict';
  var GT = window.GT;
  var util = GT.util;
  var h = util.h;
  var S = util.s;
  var W = GT.W;
  var E = GT.Earth;
  var D = E.dates;
  var A = GT.audio;
  var t = GT.t;
  var K = 'l2_3';
  var TILT = E.TILT;
  var LINE_IDS = ['arctic', 'cancer', 'equator', 'capricorn', 'antarctic'];
  var LEAN_PART = { toward: 'jun', away: 'dec', neither: 'equinox' };

  /* ------------------------------------------------------------------ */
  /* helpers                                                              */
  /* ------------------------------------------------------------------ */

  function tk(key, params) { return t(K + '.' + key, params); }
  function city() { return tk('city'); }
  function southCity() { return tk('south'); }
  function evName(id) { return tk('ev.' + id + '.name'); }
  function lineName(id) { return tk('lines.' + id + '.name'); }
  function lineLat(id) { return tk('lines.' + id + '.lat'); }
  /** Spin that puts longitude `lon` at `angle` degrees past noon (45 = mid-afternoon, facing us). */
  function faceSpin(lon, angle) { return (angle === undefined ? 45 : angle) - lon; }
  function fmtLat(lat) {
    var v = Math.round(Math.abs(lat) * 10) / 10;
    if (v < 0.05) return tk('words.lat0');
    return tk(lat > 0 ? 'words.latN' : 'words.latS', { v: v });
  }
  function feedback(el, ok, text) {
    el.className = 'feedback-line ' + (ok ? 'ok' : 'bad');
    el.innerHTML = util.richInline(text);
  }
  function safeFocus(view, names, o) {
    names = [].concat(names);
    if (view && view.parts(names).length) view.focus(names, o || {});
    else if (view) view.clearFocus();
  }
  /** Hovering a coloured term in the text focuses that part of the diagram. */
  function termHandler(getView, map, base) {
    return function (part, on) {
      var view = typeof getView === 'function' ? getView() : getView;
      if (!view) return;
      if (on) safeFocus(view, (map && map[part]) || [part]);
      else if (base) safeFocus(view, base);
      else view.clearFocus();
    };
  }
  function orbitNames() {
    var n = { sun: tk('words.sun'), n: tk('words.n'), earth: tk('words.earth') };
    E.KEY_ORDER.forEach(function (k) { n[k] = { title: evName(k), sub: D.fmtKey(k) }; });
    return n;
  }
  function globeNames() {
    var lines = {}, short = {};
    LINE_IDS.forEach(function (id) { lines[id] = lineName(id) + ' ' + lineLat(id); short[id] = lineLat(id); });
    return {
      lines: lines, linesShort: short,
      direct: tk('words.directRays'), sunlight: tk('words.sunlight'),
      np: tk('words.np'), sp: tk('words.sp'), npShort: tk('words.n'), spShort: tk('words.s'),
      axis: tk('words.axis'), daySide: tk('words.daySide'), nightSide: tk('words.nightSide'),
      nh: lineName('nh'), sh: lineName('sh'), tilt: '23.5°', terminator: tk('words.terminator'),
      pick: tk('words.pick'), cities: { home: city().name, south: southCity().name }
    };
  }
  /** A quick "check yourself" question; the first option in the dictionary is the right one. */
  function miniQ(stage, key) {
    var labels = tk('slides.' + key + '.qOptions');
    var q = W.miniChoice({
      question: tk('slides.' + key + '.q'),
      options: util.shuffle(labels.map(function (label, i) { return { label: label, correct: i === 0 }; })),
      right: tk('slides.' + key + '.qRight'),
      wrong: tk('slides.' + key + '.qWrong')
    });
    stage.appendChild(h('div', { class: 'panel' }, h('h4', null, '✅ ' + tk('words.checkYourself')), q.el));
  }
  function ease(p) { return p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; }
  function tween(from, to, ms, step, done) {
    if (util.reducedMotion) { step(to); if (done) done({ stopped: false }); return { stop: function () {}, playing: false }; }
    return util.loop(function (dt, el) {
      var p = Math.min(1, el * 1000 / ms);
      step(from + (to - from) * ease(p));
      if (p >= 1) return false;
    }, done);
  }
  function dirWord(az) { return tk('words.dirs')[Math.round(((az % 360) + 360) % 360 / 45) % 8]; }
  function seasonOf(ev, lat) {
    var north = { jun: 'summer', sep: 'fall', dec: 'winter', mar: 'spring' }[ev];
    if (lat >= 0) return north;
    return { summer: 'winter', winter: 'summer', spring: 'fall', fall: 'spring' }[north];
  }
  function noonText(lat, d) {
    var alt = E.noonAltitude(lat, d);
    if (alt <= 0) return tk('words.belowHorizon');
    return Math.round(alt) + '°';
  }
  function dayText(hrs) {
    if (hrs >= 23.99) return tk('words.allDay');
    if (hrs <= 0.01) return tk('words.noDay');
    return D.fmtHours(hrs);
  }

  /* ------------------------------------------------------------------ */
  /* slides                                                               */
  /* ------------------------------------------------------------------ */

  var slides = [];

  /* 1 — Hook: a year in 20 seconds --------------------------------------- */
  slides.push({
    id: 'intro',
    mount: function (stage, L) {
      var st = L.state;
      if (st.f === undefined) st.f = 0.06;
      var c = city();
      var dp = W.diagramPanel(stage);
      var view = E.orbit(dp.host, { positions: E.KEY_ORDER, names: orbitNames(), f: st.f, animate: true });
      var dateR = W.readout(tk('words.date'));
      var dayR = W.readout(tk('slides.intro.daylight'), 'day');
      var bar = W.dayBar();
      var hold = 0;
      function paint() {
        var d = E.decl(st.f), hrs = E.dayLength(c.lat, d);
        var k = D.keyAt(st.f);
        dateR.set(D.fmt(D.doyOfF(st.f)) + (k ? ' · ' + evName(k) : ''));
        dateR.setPart(k || null);
        dayR.set(D.fmtHours(hrs));
        bar.set(hrs, '<span>☀️ ' + tk('words.sunrise') + ' <b>' + D.fmtClock(12 - hrs / 2) + '</b></span>' +
          '<span>🌙 ' + tk('words.sunset') + ' <b>' + D.fmtClock(12 + hrs / 2) + '</b></span>');
        if (k) safeFocus(view, [k], { keep: ['earth', 'sun', 'orbit'] }); else view.clearFocus();
      }
      var player = W.playToggle({
        label: tk('slides.intro.play'), className: 'btn-primary',
        start: function (done) {
          return util.loop(function (dt) {
            if (hold > 0) { hold -= dt; return; }
            var prev = st.f, next = st.f + dt * 0.05;
            st.f = next % 1;
            [0.25, 0.5, 0.75, 1].forEach(function (kf) {
              if (prev < kf && next >= kf) { st.f = kf % 1; hold = 1.3; A.sfx('chime'); }
            });
            view.setDate(st.f);
            paint();
          }, done);
        }
      });
      dp.tools.appendChild(player.el);
      dp.tools.appendChild(h('span', { class: 'muted small' }, tk('slides.intro.hint')));
      stage.appendChild(h('div', { class: 'panel' }, h('div', { class: 'readouts' }, dateR.el, dayR.el), bar.el,
        h('p', { class: 'hint' }, tk('words.sunTimeNote'))));
      paint();
      L.dispose.add(player.stop);
      if (!st.played) { st.played = true; L.dispose.timeout(function () { player.start(); }, 900); }
      return { onTerm: termHandler(view, { solstice: ['jun', 'dec'], equinox: ['mar', 'sep'] }) };
    }
  });

  /* 2 — Spin and orbit ---------------------------------------------------- */
  slides.push({
    id: 'motions', part: 'rotation',
    mount: function (stage, L) {
      var st = L.state;
      var c = city();
      st.mode = st.mode || 'spin';
      if (st.spin === undefined) st.spin = faceSpin(c.lon, -50);
      if (st.f === undefined) st.f = 0.1;
      var dp = W.diagramPanel(stage);
      var view = null;
      var readR = W.readout('');
      var seg = W.segmented([
        { value: 'spin', label: tk('slides.motions.spinBtn'), part: 'rotation' },
        { value: 'orbit', label: tk('slides.motions.orbitBtn'), part: 'orbit' }
      ], st.mode, function (v) { st.mode = v; build(true); });
      var player = W.playToggle({
        label: t('ui.play'), className: 'btn-primary',
        start: function (done) {
          return util.loop(function (dt) {
            if (st.mode === 'spin') { st.spin += dt * 45; view.setSpin(st.spin); }
            else { st.f = (st.f + dt * 0.06) % 1; view.setDate(st.f); }
            paint();
          }, done);
        }
      });
      dp.tools.appendChild(seg.el);
      dp.tools.appendChild(player.el);
      dp.panel.appendChild(h('div', { class: 'readouts' }, readR.el));
      function paint() {
        if (st.mode === 'spin') {
          var ang = ((c.lon + st.spin) % 360 + 360) % 360;
          readR.setLabel(tk('slides.motions.clock', { city: c.name }));
          readR.set(D.fmtClock(12 + ang / 15) + ' · ' + tk(Math.cos(ang * Math.PI / 180) >= 0 ? 'words.dayTime' : 'words.nightTime'));
        } else {
          readR.setLabel(tk('words.date'));
          readR.set(D.fmt(D.doyOfF(st.f)));
        }
      }
      function build(autoplay) {
        player.stop();
        if (view) view.destroy();
        util.clear(dp.host);
        if (st.mode === 'spin') {
          view = E.globe(dp.host, {
            decl: 0, spin: st.spin, names: globeNames(), lines: ['equator'], dayNight: true,
            cities: [{ id: 'home', lat: c.lat, lon: c.lon }]
          });
        } else {
          view = E.orbit(dp.host, { positions: [], f: st.f, names: orbitNames() });
        }
        paint();
        if (autoplay) player.start();
      }
      build(false);
      L.dispose.add(player.stop);
      if (!st.played) { st.played = true; L.dispose.timeout(function () { player.start(); }, 900); }
      miniQ(stage, 'motions');
      return { onTerm: termHandler(function () { return view; }, { rotation: ['axis'], revolution: ['orbit', 'earth'] }) };
    }
  });

  /* 3 — The tilted axis ----------------------------------------------------- */
  slides.push({
    id: 'tilt', part: 'axis',
    mount: function (stage, L) {
      var st = L.state;
      if (st.f === undefined) st.f = 0.25;
      if (st.tilt === undefined) st.tilt = TILT;
      var dp = W.diagramPanel(stage);
      var view = E.orbit(dp.host, {
        positions: E.KEY_ORDER, labels: false, ghost: true, f: st.f, northStar: true, tilt: st.tilt, names: orbitNames(),
        // Label riding under the moving Earth: "Northern Hemisphere tilted toward the Sun", etc.
        earthTag: function (f) {
          if (!st.tilt) return { text: tk('words.tag.noTilt'), part: null };
          var s = E.tiltState(E.decl(f, st.tilt));
          return { text: tk('words.tag.' + s), part: LEAN_PART[s] };
        }
      });
      var leanR = W.readout(tk('words.lean'));
      var dateR = W.readout(tk('words.date'));
      var note = h('p', { class: 'hint' });
      var slider = W.slider({
        label: tk('slides.tilt.move'), min: 1, max: 365, value: D.doyOfF(st.f),
        format: function (v) { return D.fmt(v); }, ticks: t('dates.initials'),
        onInput: function (v) { player.stop(); st.f = D.fOfDoy(v); view.setDate(st.f); paint(); }
      });
      var tiltSeg = W.segmented([
        { value: TILT, label: tk('slides.tilt.tilted'), part: 'tilt' },
        { value: 0, label: tk('slides.tilt.noTilt') }
      ], st.tilt, function (v) { st.tilt = v; view.setTilt(v); paint(); });
      var player = W.playToggle({
        label: tk('slides.tilt.play'), className: 'btn-primary',
        start: function (done) {
          return util.loop(function (dt) {
            st.f = (st.f + dt * 0.06) % 1;
            view.setDate(st.f);
            slider.set(D.doyOfF(st.f));
            paint();
          }, done);
        }
      });
      function paint() {
        var s = E.tiltState(E.decl(st.f, st.tilt));
        leanR.set(tk('words.' + s), true);
        leanR.setPart(LEAN_PART[s]);
        dateR.set(D.fmt(D.doyOfF(st.f)));
        note.textContent = st.tilt === 0 ? tk('slides.tilt.noTiltNote') : tk('slides.tilt.starNote');
      }
      dp.tools.appendChild(player.el);
      dp.tools.appendChild(tiltSeg.el);
      dp.panel.appendChild(slider.el);
      dp.panel.appendChild(h('div', { class: 'readouts' }, leanR.el, dateR.el));
      dp.panel.appendChild(note);
      paint();
      L.dispose.add(player.stop);
      miniQ(stage, 'tilt');
      return { onTerm: termHandler(view, { axis: ['earth'], tilt: ['earth'] }) };
    }
  });

  /* 4 — Five special lines (guided tour) -------------------------------------- */
  var TOUR = ['equator', 'nh', 'sh', 'cancer', 'capricorn', 'arctic', 'antarctic'];
  slides.push({
    id: 'lines', part: 'latitude',
    mount: function (stage, L) {
      var st = L.state;
      st.explored = st.explored || {};
      var cur = st.cur !== undefined ? st.cur : -1;
      var dp = W.diagramPanel(stage);
      var view = E.globe(dp.host, {
        decl: 0, rays: false, night: false, hemis: true, names: globeNames(),
        spin: faceSpin(city().lon, 90), elev: 14
      });
      var info = h('div', { class: 'info-card', 'aria-live': 'polite' });
      var counter = h('span', { class: 'muted small' });
      var touring = false, tourTimer = null;
      var tourBtn = W.button(t('ui.tour'), function () { if (touring) stopTour(); else startTour(); }, 'btn-primary btn-sm', '▶');
      var prevBtn = W.button(t('ui.prevStep'), function () { stepBy(-1); }, 'btn-sm', '‹');
      var nextBtn = W.button(t('ui.nextStep'), function () { stepBy(1); }, 'btn-sm', '›');
      nextBtn.appendChild(nextBtn.querySelector('.ico'));
      var chips = {};
      var legend = h('div', { class: 'legend' });
      TOUR.forEach(function (p) {
        var ch = h('button', { type: 'button', class: 'chip', 'data-part': p }, h('span', { class: 'dot' }), lineName(p));
        ch.addEventListener('click', function () { show(p); });
        chips[p] = ch;
        legend.appendChild(ch);
      });
      dp.tools.appendChild(tourBtn);
      dp.tools.appendChild(prevBtn);
      dp.tools.appendChild(nextBtn);
      dp.tools.appendChild(h('span', { class: 'spacer' }));
      dp.tools.appendChild(counter);
      dp.panel.appendChild(legend);
      dp.panel.appendChild(info);

      function paint() {
        TOUR.forEach(function (p, i) {
          chips[p].classList.toggle('is-done', !!st.explored[p]);
          chips[p].classList.toggle('is-on', i === cur);
        });
        counter.textContent = tk('slides.lines.explored', { n: Object.keys(st.explored).length, total: TOUR.length });
        prevBtn.disabled = touring || cur <= 0;
        nextBtn.disabled = touring || cur >= TOUR.length - 1;
        util.clear(info);
        if (cur < 0) { info.removeAttribute('data-part'); info.appendChild(h('p', { class: 'muted' }, tk('slides.lines.pick'))); return; }
        var p = TOUR[cur];
        info.setAttribute('data-part', p);
        info.appendChild(h('div', { class: 'info-head' }, h('span', { class: 'dot' }), h('b', null, lineName(p)), h('code', { class: 'sym' }, lineLat(p))));
        info.appendChild(h('p', { html: util.richInline(tk('lines.' + p + '.desc')) }));
      }
      function show(p, fromTour) {
        if (!fromTour) stopTour();
        cur = TOUR.indexOf(p);
        st.cur = cur;
        st.explored[p] = true;
        safeFocus(view, [p]);
        paint();
        if (Object.keys(st.explored).length === TOUR.length && !st.celebrated) {
          st.celebrated = true;
          L.dispose.timeout(function () { util.toast(tk('slides.lines.allDone'), 'ok'); A.sfx('done'); }, 400);
        }
      }
      function stepBy(d) {
        if (touring) return;
        var n = cur < 0 ? 0 : cur + d;
        if (n >= 0 && n < TOUR.length) show(TOUR[n]);
      }
      function startTour() {
        var i = (cur >= 0 && cur < TOUR.length - 1) ? cur + 1 : 0;
        touring = true;
        W.relabel(tourBtn, t('ui.stop'), '■');
        (function step() {
          show(TOUR[i], true);
          i++;
          tourTimer = setTimeout(i < TOUR.length ? step : stopTour, 2600);
        })();
      }
      function stopTour() {
        if (!touring) { paint(); return; }
        touring = false;
        clearTimeout(tourTimer);
        W.relabel(tourBtn, t('ui.tour'), '▶');
        paint();
      }
      view.onPartClick(function (part) { if (TOUR.indexOf(part) >= 0) show(part); });
      paint();
      if (cur >= 0) safeFocus(view, [TOUR[cur]]);
      L.dispose.add(stopTour);
      if (!st.toured) { st.toured = true; L.dispose.timeout(startTour, 1000); }
      return {
        onTerm: function (part, on) {
          if (on) { stopTour(); safeFocus(view, [part]); }
          else if (cur >= 0) safeFocus(view, [TOUR[cur]]);
          else view.clearFocus();
        }
      };
    }
  });

  /* 5 — Direct vs slanted rays ---------------------------------------------------- */
  function beamDemo(host) {
    var nar = window.innerWidth < 640;
    var Wd = nar ? 460 : 800, Hd = nar ? 300 : 290;
    var gy = Hd - 56, x0 = nar ? 270 : 470, bw = nar ? 64 : 84, Lb = nar ? 175 : 192, sq = nar ? 32 : 40;
    var svg = S('svg', { class: 'beam-svg', viewBox: '0 0 ' + Wd + ' ' + Hd, role: 'img', 'aria-label': tk('slides.rays.aria') });
    var defs = S('defs', null, S('radialGradient', { id: 'beam-sun', cx: '50%', cy: '50%', r: '50%' },
      S('stop', { offset: '0%', 'stop-color': '#fff7c2' }), S('stop', { offset: '60%', 'stop-color': '#ffd23f' }), S('stop', { offset: '100%', 'stop-color': '#f59e0b' })));
    svg.appendChild(defs);
    var g = S('g');
    svg.appendChild(g);
    host.appendChild(svg);
    function draw(alt) {
      util.clear(g);
      var a = alt * Math.PI / 180;
      var pw = bw / Math.sin(a);
      var dx = -Math.cos(a), dy = -Math.sin(a);
      var p1 = [x0 - pw / 2, gy], p2 = [x0 + pw / 2, gy];
      var q1 = [p1[0] + dx * Lb, p1[1] + dy * Lb], q2 = [p2[0] + dx * Lb, p2[1] + dy * Lb];
      g.appendChild(S('rect', { x: 0, y: gy, width: Wd, height: Hd - gy, fill: '#d6e9c0' }));
      for (var x = x0 % sq; x < Wd; x += sq) g.appendChild(S('line', { x1: x, y1: gy, x2: x, y2: gy + 18, stroke: '#9cc483', 'stroke-width': 1.5 }));
      g.appendChild(S('line', { x1: 0, y1: gy, x2: Wd, y2: gy, stroke: '#6f9a55', 'stroke-width': 2.5 }));
      g.appendChild(S('path', { d: 'M' + p1 + 'L' + p2 + 'L' + q2 + 'L' + q1 + 'Z', fill: 'rgba(255, 205, 60, .32)', stroke: 'rgba(240, 160, 10, .55)', 'stroke-width': 1.5 }));
      var n = 7;
      for (var i = 0; i < n; i++) {
        var f = (i + 0.5) / n;
        var gx = p1[0] + (p2[0] - p1[0]) * f;
        var sx = gx + dx * Lb, sy = gy + dy * Lb;
        g.appendChild(S('line', { x1: sx.toFixed(1), y1: sy.toFixed(1), x2: (gx + dx * 9).toFixed(1), y2: (gy + dy * 9).toFixed(1), stroke: '#f0a30a', 'stroke-width': 1.6, opacity: 0.8 }));
        g.appendChild(S('circle', { cx: gx.toFixed(1), cy: gy, r: nar ? 4.5 : 5.5, fill: '#e4572e', opacity: 0.9 }));
      }
      g.appendChild(S('rect', { x: p1[0].toFixed(1), y: gy - 3, width: pw.toFixed(1), height: 6, fill: '#ffb703', rx: 3 }));
      // bracket under the lit patch
      var by = gy + 34;
      g.appendChild(S('path', { d: 'M' + p1[0].toFixed(1) + ' ' + (by - 6) + 'V' + by + 'H' + p2[0].toFixed(1) + 'V' + (by - 6), fill: 'none', stroke: '#8a5a00', 'stroke-width': 1.6 }));
      g.appendChild(S('text', { x: x0, y: by + 16, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 800, fill: '#8a5a00' }, tk('slides.rays.patch')));
      // angle arc
      var ra = 46, arc = 'M' + (x0 - ra) + ' ' + gy;
      for (var k = 1; k <= 18; k++) { var th = a * k / 18; arc += 'L' + (x0 - Math.cos(th) * ra).toFixed(1) + ' ' + (gy - Math.sin(th) * ra).toFixed(1); }
      g.appendChild(S('path', { d: arc, fill: 'none', stroke: '#4a4e69', 'stroke-width': 1.8 }));
      g.appendChild(S('text', { x: (x0 - Math.cos(a / 2) * (ra + 22)).toFixed(1), y: (gy - Math.sin(a / 2) * (ra + 12) + 5).toFixed(1), 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, fill: '#26283b' }, Math.round(alt) + '°'));
      // sun
      var cx = x0 + dx * (Lb + 16), cy = gy + dy * (Lb + 16);
      g.appendChild(S('circle', { cx: cx.toFixed(1), cy: cy.toFixed(1), r: nar ? 18 : 22, fill: 'url(#beam-sun)', stroke: '#f0a30a', 'stroke-width': 1.5 }));
    }
    return { draw: draw };
  }

  slides.push({
    id: 'rays', part: 'direct',
    mount: function (stage, L) {
      var st = L.state;
      if (st.alt === undefined) st.alt = 90;
      var panel = h('div', { class: 'panel paper' });
      stage.appendChild(panel);
      var demo = beamDemo(panel);
      var altR = W.readout(tk('slides.rays.sunHeight'), 'sun');
      var areaR = W.readout(tk('slides.rays.area'));
      var heatR = W.readout(tk('slides.rays.heat'), 'direct');
      var slider = W.slider({
        label: tk('slides.rays.slider'), min: 10, max: 90, value: st.alt,
        format: function (v) { return v + '°'; },
        onInput: function (v) { st.alt = v; paint(); }
      });
      var presets = h('div', { class: 'seg' });
      [[90, 'overhead', 'direct'], [73, 'summer', 'jun'], [50, 'equinox', 'equinox'], [27, 'winter', 'dec']].forEach(function (p) {
        var b = h('button', { type: 'button', 'data-part': p[2] }, tk('slides.rays.presets.' + p[1]));
        b.addEventListener('click', function () { animateTo(p[0]); });
        presets.appendChild(b);
      });
      var anim = null;
      function animateTo(v) {
        if (anim) anim.stop();
        anim = tween(st.alt, v, 700, function (x) { st.alt = Math.round(x); slider.set(st.alt); paint(); });
      }
      function paint() {
        demo.draw(st.alt);
        var s = Math.sin(st.alt * Math.PI / 180);
        altR.set(st.alt + '°');
        areaR.set((1 / s).toFixed(1) + '×');
        heatR.set(Math.round(s * 100) + '%');
        presets.querySelectorAll('button').forEach(function (b, i) {
          b.setAttribute('aria-pressed', String([90, 73, 50, 27][i] === st.alt));
        });
      }
      panel.appendChild(slider.el);
      panel.appendChild(presets);
      panel.appendChild(h('div', { class: 'readouts' }, altR.el, areaR.el, heatR.el));
      paint();
      L.dispose.add(function () { if (anim) anim.stop(); });
      if (!st.demoed) {
        st.demoed = true;
        L.dispose.timeout(function () { animateTo(27); }, 1200);
      }
      stage.appendChild(h('div', { class: 'panel' },
        h('h4', null, '🃏 ' + tk('slides.rays.cardsTitle')),
        W.flipCards(tk('slides.rays.cards'), t('ui.tapToFlip'))));
      return {};
    }
  });

  /* 6 — The four key days (overview + guided tour) ---------------------------------- */
  var ORDER = ['mar', 'jun', 'sep', 'dec'];
  slides.push({
    id: 'four',
    mount: function (stage, L) {
      var st = L.state;
      st.explored = st.explored || {};
      if (st.f === undefined) st.f = 0.9;
      var cur = st.cur !== undefined ? st.cur : -1;
      var dp = W.diagramPanel(stage);
      var view = E.orbit(dp.host, { positions: ORDER, names: orbitNames(), f: st.f });
      var counter = h('span', { class: 'muted small' });
      var touring = false, tourTimer = null, anim = null;
      var tourBtn = W.button(t('ui.tour'), function () { if (touring) stopTour(); else startTour(); }, 'btn-primary btn-sm', '▶');
      var prevBtn = W.button(t('ui.prevStep'), function () { stepBy(-1); }, 'btn-sm', '‹');
      var nextBtn = W.button(t('ui.nextStep'), function () { stepBy(1); }, 'btn-sm', '›');
      nextBtn.appendChild(nextBtn.querySelector('.ico'));
      var slider = W.slider({
        label: tk('words.date'), min: 1, max: 365, value: D.doyOfF(st.f),
        format: function (v) { return D.fmt(v); }, ticks: t('dates.initials'),
        onInput: function (v) { stopTour(); if (anim) anim.stop(); st.f = D.fOfDoy(v); paint(); }
      });
      var chips = {};
      var legend = h('div', { class: 'legend' });
      ORDER.forEach(function (k, i) {
        var ch = h('button', { type: 'button', class: 'chip', 'data-part': k }, h('span', { class: 'dot' }), evName(k));
        ch.addEventListener('click', function () { stopTour(); goKey(i); });
        chips[k] = ch;
        legend.appendChild(ch);
      });
      var info = h('div', { class: 'info-card', 'aria-live': 'polite' });
      dp.tools.appendChild(tourBtn);
      dp.tools.appendChild(prevBtn);
      dp.tools.appendChild(nextBtn);
      dp.tools.appendChild(h('span', { class: 'spacer' }));
      dp.tools.appendChild(counter);
      dp.panel.appendChild(slider.el);
      dp.panel.appendChild(legend);

      var cp = W.diagramPanel(stage, { title: '🔎 ' + tk('slides.four.closeUp') });
      var gv = E.globe(cp.host, { decl: E.decl(st.f), names: globeNames(), spin: faceSpin(city().lon, 30), lines: LINE_IDS, sunAngle: true });
      cp.panel.insertBefore(h('p', { class: 'hint' }, tk('words.sunAngleHint')), cp.tools);
      cp.panel.insertBefore(info, cp.tools);

      function paint() {
        var k = D.keyAt(st.f);
        view.setDate(st.f);
        gv.setDecl(E.decl(st.f));
        slider.set(D.doyOfF(st.f));
        if (k) safeFocus(view, [k], { keep: ['earth', 'sun', 'orbit'] }); else view.clearFocus();
        ORDER.forEach(function (key, i) {
          chips[key].classList.toggle('is-done', !!st.explored[key]);
          chips[key].classList.toggle('is-on', key === k);
        });
        counter.textContent = tk('slides.four.explored', { n: Object.keys(st.explored).length, total: ORDER.length });
        prevBtn.disabled = touring;
        nextBtn.disabled = touring;
        util.clear(info);
        var d = E.decl(st.f);
        if (k) {
          info.setAttribute('data-part', k);
          info.appendChild(h('div', { class: 'info-head' }, h('span', { class: 'dot' }), h('b', null, evName(k)), h('code', { class: 'sym' }, D.fmtKey(k))));
          info.appendChild(h('div', { class: 'info-facts' },
            fact(tk('facts.labels.tilt'), tk('facts.' + k + '.tilt')),
            fact(tk('facts.labels.rays'), tk('facts.' + k + '.rays')),
            fact(tk('facts.labels.season'), tk('facts.' + k + '.season'))));
        } else {
          info.removeAttribute('data-part');
          info.appendChild(h('p', null, tk('slides.four.between', {
            date: D.fmt(D.doyOfF(st.f)), lat: fmtLat(d), lean: tk('words.' + E.tiltState(d))
          })));
        }
      }
      function fact(k, v) { return h('div', { class: 'info-fact' }, h('span', { class: 'k' }, k), h('span', { class: 'v' }, v)); }
      function goKey(i, ms, done) {
        if (anim) anim.stop();
        var target = E.KEY[ORDER[i]];
        var from = st.f;
        var delta = ((target - from) % 1 + 1) % 1;
        if (delta > 0.5) delta -= 1;
        cur = i;
        st.cur = i;
        anim = tween(from, from + delta, ms || 900, function (x) { st.f = ((x % 1) + 1) % 1; paint(); }, function () {
          anim = null;
          st.f = target;
          st.explored[ORDER[i]] = true;
          paint();
          A.sfx('chime');
          if (Object.keys(st.explored).length === ORDER.length && !st.celebrated) {
            st.celebrated = true;
            L.dispose.timeout(function () { util.toast(tk('slides.four.allDone'), 'ok'); A.sfx('done'); }, 500);
          }
          if (done) done();
        });
      }
      function stepBy(d) {
        if (touring) return;
        var n = cur < 0 ? 0 : (cur + d + ORDER.length) % ORDER.length;
        goKey(n);
      }
      function startTour() {
        var i = cur >= 0 ? (cur + 1) % ORDER.length : 0;
        var steps = 0;
        touring = true;
        W.relabel(tourBtn, t('ui.stop'), '■');
        paint();
        (function step() {
          goKey(i, 1500, function () {
            steps++;
            i = (i + 1) % ORDER.length;
            if (touring) tourTimer = setTimeout(steps < ORDER.length ? step : stopTour, 2300);
          });
        })();
      }
      function stopTour() {
        if (!touring) return;
        touring = false;
        clearTimeout(tourTimer);
        W.relabel(tourBtn, t('ui.tour'), '▶');
        paint();
      }
      view.onPartClick(function (part) {
        var i = ORDER.indexOf(part);
        if (i >= 0) { stopTour(); goKey(i); }
      });
      paint();
      L.dispose.add(function () { stopTour(); if (anim) anim.stop(); });
      if (!st.toured) { st.toured = true; L.dispose.timeout(startTour, 900); }
      return { onTerm: termHandler(view, { mar: ['mar'], jun: ['jun'], sep: ['sep'], dec: ['dec'] }) };
    }
  });

  /* 7–9 — Each key day up close ------------------------------------------------------- */
  var PLACES = [
    { id: 'np', lat: 90 }, { id: 'arctic', lat: E.LINES.arctic }, { id: 'home' }, { id: 'cancer', lat: E.LINES.cancer },
    { id: 'equator', lat: 0 }, { id: 'capricorn', lat: E.LINES.capricorn }, { id: 'south' },
    { id: 'antarctic', lat: E.LINES.antarctic }, { id: 'sp', lat: -90 }
  ];
  function placeLat(p) { return p.id === 'home' ? city().lat : p.id === 'south' ? southCity().lat : p.lat; }
  function placeName(p) {
    if (p.id === 'home') return city().name;
    if (p.id === 'south') return southCity().name;
    if (p.id === 'np') return tk('words.np');
    if (p.id === 'sp') return tk('words.sp');
    return lineName(p.id);
  }
  var FACTS = ['season', 'date', 'tilt', 'daylight', 'rays', 'height'];

  function keyDaySlide(cfg) {
    return {
      id: cfg.id, part: cfg.part,
      mount: function (stage, L) {
        var st = L.state;
        var c = city();
        if (st.place === undefined) st.place = 2;
        if (st.spin === undefined) st.spin = faceSpin(c.lon, 40);
        var d = cfg.decl;
        var dp = W.diagramPanel(stage);
        var view = E.globe(dp.host, {
          decl: d, names: globeNames(), spin: st.spin, lines: LINE_IDS, hemis: true, dayNight: true, sunAngle: true,
          pickLat: placeLat(PLACES[st.place]), pickLon: c.lon
        });
        var player = W.playToggle({
          label: tk('words.spin'), icon: '🌍',
          start: function (done) {
            return util.loop(function (dt) { st.spin += dt * 60; view.setSpin(st.spin); }, done);
          }
        });
        dp.tools.appendChild(player.el);
        dp.tools.appendChild(h('span', { class: 'muted small' }, tk('slides.keyday.spinHint')));

        // fact chips (the rows of the worksheet chart)
        var factBox = h('div', { class: 'facts' });
        var factEls = {};
        FACTS.forEach(function (f) {
          var b = h('button', { type: 'button', class: 'fact', 'data-part': cfg.factPart[f] || null },
            h('span', { class: 'k' }, tk('facts.labels.' + f)), h('span', { class: 'v' }, tk('facts.' + cfg.ev + '.' + f)));
          b.addEventListener('click', function () { pickFact(f); });
          factEls[f] = b;
          factBox.appendChild(b);
        });
        dp.panel.appendChild(factBox);
        dp.panel.appendChild(h('p', { class: 'hint' }, tk('words.sunAngleHint')));
        var activeFact = null;
        var FOCUS = { tilt: ['axis', 'np', 'sunangle', cfg.hemi], rays: ['direct', cfg.line], daylight: ['lat'], height: ['direct', cfg.line], season: [cfg.hemi], date: [cfg.hemi] };
        function pickFact(f) {
          activeFact = activeFact === f ? null : f;
          FACTS.forEach(function (x) { factEls[x].classList.toggle('on', x === activeFact); });
          if (activeFact) safeFocus(view, FOCUS[activeFact]); else view.clearFocus();
          A.sfx('tap');
        }

        // daylight around the world on this day
        var dayR = W.readout(tk('words.daylight'), 'day');
        var noonR = W.readout(tk('words.noonHeight'), 'sun');
        var note = h('p', { class: 'hint' });
        var list = h('div', { class: 'lat-bars', role: 'group', 'aria-label': tk('slides.keyday.listTitle') });
        var rows = PLACES.map(function (p, i) {
          var lat = placeLat(p);
          var hrs = E.dayLength(lat, d);
          var nm = h('span', { class: 'nm', 'data-part': ['arctic', 'cancer', 'equator', 'capricorn', 'antarctic'].indexOf(p.id) >= 0 ? p.id : null },
            placeName(p) + ' · ' + fmtLat(lat));
          var b = h('button', { type: 'button', class: 'lat-bar' }, nm,
            h('span', { class: 'track' }, h('i', { style: { width: (hrs / 24 * 100) + '%' } })),
            h('span', { class: 'hrs' }, hrs >= 23.99 ? '24 h' : hrs <= 0.01 ? '0 h' : (Math.round(hrs * 10) / 10) + ' h'));
          b.addEventListener('click', function () { st.place = i; view.setPickLat(lat); paintPlace(); A.sfx('tap'); });
          list.appendChild(b);
          return b;
        });
        function paintPlace() {
          var p = PLACES[st.place], lat = placeLat(p);
          var hrs = E.dayLength(lat, d);
          rows.forEach(function (r, i) { r.classList.toggle('on', i === st.place); r.setAttribute('aria-pressed', String(i === st.place)); });
          dayR.setLabel(tk('slides.keyday.dayAt', { place: placeName(p) }));
          dayR.set(dayText(hrs), true);
          noonR.set(noonText(lat, d), true);
          var alt = E.noonAltitude(lat, d);
          note.textContent = Math.abs(alt - 90) < 0.6 ? tk('slides.keyday.overhead') :
            hrs >= 23.99 ? tk('slides.keyday.polarDay') : hrs <= 0.01 ? tk('slides.keyday.polarNight') : '';
        }
        stage.appendChild(h('div', { class: 'panel' },
          h('h4', null, '🌗 ' + tk('slides.keyday.listTitle')),
          list,
          h('div', { class: 'readouts' }, dayR.el, noonR.el),
          note));
        paintPlace();
        L.dispose.add(player.stop);
        miniQ(stage, cfg.id);
        var map = { tilt: ['axis', 'np', 'sunangle'], daylight: ['lat'] };
        return { onTerm: termHandler(view, map, null) };
      }
    };
  }

  slides.push(keyDaySlide({
    id: 'june', part: 'jun', ev: 'jun', decl: TILT, line: 'cancer', hemi: 'nh',
    factPart: { season: 'jun', rays: 'cancer', daylight: 'day', tilt: 'axis', height: 'sun' }
  }));
  slides.push(keyDaySlide({
    id: 'december', part: 'dec', ev: 'dec', decl: -TILT, line: 'capricorn', hemi: 'nh',
    factPart: { season: 'dec', rays: 'capricorn', daylight: 'night', tilt: 'axis', height: 'sun' }
  }));
  slides.push(keyDaySlide({
    id: 'equinox', part: 'equinox', ev: 'equinox', decl: 0, line: 'equator', hemi: 'nh',
    factPart: { season: 'equinox', rays: 'equator', daylight: 'equinox', tilt: 'axis', height: 'sun' }
  }));

  /* 10 — The Sun's path across the sky ------------------------------------------------- */
  var SKY_DAYS = [{ id: 'jun', decl: TILT }, { id: 'equinox', decl: 0 }, { id: 'dec', decl: -TILT }];
  slides.push({
    id: 'sky', part: 'sun',
    mount: function (stage, L) {
      var st = L.state;
      var c = city();
      st.day = st.day || 'jun';
      var names = {
        N: tk('words.N'), E: tk('words.E'), S: tk('words.S'), W: tk('words.W'),
        sunrise: tk('words.sunrise'), sunset: tk('words.sunset'),
        paths: { jun: evName('jun'), equinox: tk('ev.equinox.name'), dec: evName('dec') }
      };
      var dp = W.diagramPanel(stage);
      var view = E.sky(dp.host, { lat: c.lat, paths: SKY_DAYS, active: st.day, names: names });
      var seg = W.segmented(SKY_DAYS.map(function (x) { return { value: x.id, label: names.paths[x.id], part: x.id }; }), st.day, function (v) {
        st.day = v; player.stop(); view.update({ active: v, time: null }); prof.setActive(v); paint(null);
      });
      var timeR = W.readout(tk('words.time'));
      var riseR = W.readout(tk('words.sunrise'));
      var setR = W.readout(tk('words.sunset'));
      var noonR = W.readout(tk('words.noonHeight'), 'sun');
      var lenR = W.readout(tk('words.daylight'), 'day');
      var player = W.playToggle({
        label: tk('slides.sky.playDay'), className: 'btn-primary', icon: '☀️',
        start: function (done) {
          var info = view.info(st.day);
          var H0 = info.sunriseHA;
          var tm = -H0;
          return util.loop(function (dt) {
            tm += dt * (2 * H0) / 7;
            if (tm > H0) { view.setTime(null); paint(null); return false; }
            view.setTime(tm);
            paint(tm);
          }, done);
        }
      });
      function paint(H) {
        var info = view.info(st.day);
        var hrs = info.day;
        riseR.set(dirWord(info.riseAz) + ' · ' + D.fmtClock(12 - hrs / 2));
        setR.set(dirWord(360 - info.riseAz) + ' · ' + D.fmtClock(12 + hrs / 2));
        noonR.set(Math.round(info.noon) + '°');
        lenR.set(D.fmtHours(hrs));
        timeR.set(H === null || H === undefined ? '—' : D.fmtClock(12 + H / 15));
      }
      dp.tools.appendChild(seg.el);
      dp.tools.appendChild(player.el);
      dp.panel.appendChild(h('div', { class: 'readouts' }, riseR.el, noonR.el, setR.el, lenR.el, timeR.el));
      dp.panel.appendChild(h('p', { class: 'hint' }, tk('words.sunTimeNote')));
      var pp = W.diagramPanel(stage, { title: '🧍 ' + tk('slides.sky.profileTitle') });
      var prof = E.profile(pp.host, {
        lat: c.lat, days: SKY_DAYS, active: st.day,
        names: { S: tk('words.south'), N: tk('words.north'), shadow: tk('words.shadow'), days: names.paths }
      });
      prof.onPartClick(function (part) { seg.set(part); st.day = part; player.stop(); view.update({ active: part, time: null }); prof.setActive(part); paint(null); });
      paint(null);
      L.dispose.add(player.stop);
      miniQ(stage, 'sky');
      var map = { high: ['jun'], mid: ['equinox'], low: ['dec'] };
      return {
        onTerm: function (part, on) {
          if (on) safeFocus(view, map[part] || [part]); else view.clearFocus();
        }
      };
    }
  });

  /* 11 — Opposite seasons in the south ------------------------------------------------ */
  slides.push({
    id: 'south', part: 'sh',
    mount: function (stage, L) {
      var st = L.state;
      st.ev = st.ev || 'jun';
      var c = city(), sc = southCity();
      var midLon = (c.lon + sc.lon) / 2;
      var dp = W.diagramPanel(stage);
      var view = E.globe(dp.host, {
        decl: E.decl(E.KEY[st.ev]), names: globeNames(), spin: faceSpin(midLon, 60), lines: ['cancer', 'equator', 'capricorn'],
        hemis: true, cities: [{ id: 'home', lat: c.lat, lon: c.lon }, { id: 'south', lat: sc.lat, lon: sc.lon }]
      });
      var seg = W.segmented(ORDER.map(function (k) { return { value: k, label: tk('ev.' + k + '.alt'), part: k }; }), st.ev, function (v) {
        st.ev = v; view.setDecl(E.decl(E.KEY[v])); paint(); A.sfx('tap');
      });
      dp.tools.appendChild(seg.el);
      var cards = h('div', { class: 'city-cards' });
      stage.appendChild(h('div', { class: 'panel' }, cards));
      function card(cityObj, hemiKey) {
        var d = E.decl(E.KEY[st.ev]);
        var season = seasonOf(st.ev, cityObj.lat);
        return h('div', { class: 'city-card ' + season },
          h('div', { class: 'hemi' }, lineName(hemiKey)),
          h('div', { class: 'nm' }, cityObj.name),
          h('div', { class: 'season' }, tk('words.seasonIcons.' + season) + ' ' + tk('words.startOf', { season: tk('words.seasons.' + season) })),
          h('div', { class: 'line' }, h('span', null, tk('words.daylight')), h('b', null, D.fmtHours(E.dayLength(cityObj.lat, d)))),
          h('div', { class: 'line' }, h('span', null, tk('words.noonHeight')), h('b', null, noonText(cityObj.lat, d))));
      }
      function paint() {
        util.clear(cards);
        cards.appendChild(card(c, 'nh'));
        cards.appendChild(card(sc, 'sh'));
      }
      paint();
      miniQ(stage, 'south');
      return { onTerm: termHandler(view, {}) };
    }
  });

  /* 12 — Worksheet practice: read an orbit diagram -------------------------------------- */
  var SPOTS = ['left', 'bottom', 'right', 'top'];   // letters A, B, C, D (like the worksheet)
  var LETTERS = ['A', 'B', 'C', 'D'];
  function spotEvent(spot, dir) {
    return (dir > 0 ? { left: 'jun', bottom: 'sep', right: 'dec', top: 'mar' } : { left: 'dec', bottom: 'mar', right: 'jun', top: 'sep' })[spot];
  }
  function leanOf(ev) { return ev === 'jun' ? 'toward' : ev === 'dec' ? 'away' : 'neither'; }

  slides.push({
    id: 'orbit',
    mount: function (stage, L) {
      var st = L.state;
      st.dir = st.dir || 1;
      st.ans = st.ans || {};
      var dp = W.diagramPanel(stage);
      var view = null;
      var cardsBox = h('div', { class: 'orbit-cards' });
      var fb = h('div', { class: 'feedback-line', role: 'status', 'aria-live': 'polite' });
      var counter = h('span', { class: 'muted small' });
      var doneBox = h('div');
      var flipBtn = W.button(tk('slides.orbit.flip'), function () { st.dir = -st.dir; st.ans = {}; fb.textContent = ''; build(); A.sfx('tap'); }, 'btn-sm', '⇄');
      var resetBtn = W.button(t('ui.reset'), function () { st.ans = {}; fb.textContent = ''; build(); }, 'btn-ghost btn-sm', '↺');
      dp.tools.appendChild(flipBtn);
      dp.tools.appendChild(resetBtn);
      dp.tools.appendChild(h('span', { class: 'spacer' }));
      dp.tools.appendChild(counter);
      stage.appendChild(h('div', { class: 'panel' }, cardsBox, fb, doneBox));
      var QS = [
        { key: 'month', opts: ['mar', 'jun', 'sep', 'dec'], label: function (v) { return tk('slides.orbit.months.' + v); }, right: function (ev) { return ev; } },
        { key: 'event', opts: ['jun', 'dec', 'mar', 'sep'], label: function (v) { return evName(v); }, right: function (ev) { return ev; } },
        { key: 'tilt', opts: ['toward', 'away', 'neither'], label: function (v) { return tk('slides.orbit.tilts.' + v); }, right: leanOf }
      ];
      var cardEls = {};

      function total() { return SPOTS.length * QS.length; }
      function solved() { var n = 0; Object.keys(st.ans).forEach(function (l) { n += Object.keys(st.ans[l]).length; }); return n; }

      function build() {
        if (view) view.destroy();
        util.clear(dp.host);
        var letters = {};
        SPOTS.forEach(function (sp, i) { letters[spotEvent(sp, st.dir)] = LETTERS[i]; });
        var names = orbitNames();
        Object.keys(letters).forEach(function (ev) { names[ev] = { title: tk('slides.orbit.earthLabel', { l: letters[ev] }) }; });
        view = E.orbit(dp.host, { positions: E.KEY_ORDER, names: names, letters: letters, earth: false, tiltDir: st.dir });
        view.onPartClick(function (part) {
          var l = letters[part];
          if (!l) return;
          highlight(l);
          var el = cardEls[l];
          if (el) el.scrollIntoView({ block: 'nearest', behavior: util.reducedMotion ? 'auto' : 'smooth' });
        });
        util.clear(cardsBox);
        cardEls = {};
        SPOTS.forEach(function (sp, i) {
          var l = LETTERS[i], ev = spotEvent(sp, st.dir);
          st.ans[l] = st.ans[l] || {};
          var card = h('div', { class: 'orbit-card' });
          card.appendChild(h('div', { class: 'head' }, h('span', { class: 'letter' }, l), h('span', null, tk('slides.orbit.earthLabel', { l: l }))));
          QS.forEach(function (q) {
            card.appendChild(h('div', { class: 'q' }, tk('slides.orbit.q.' + q.key)));
            var seg = h('div', { class: 'seg', role: 'group', 'aria-label': tk('slides.orbit.q.' + q.key) });
            q.opts.forEach(function (v) {
              var b = h('button', { type: 'button', class: st.ans[l][q.key] === v ? 'right' : '' }, q.label(v));
              if (st.ans[l][q.key]) b.disabled = true;
              b.addEventListener('click', function () {
                highlight(l);
                if (st.ans[l][q.key]) return;
                if (v === q.right(ev)) {
                  st.ans[l][q.key] = v;
                  seg.querySelectorAll('button').forEach(function (x) { x.disabled = true; });
                  b.classList.add('right');
                  feedback(fb, true, tk('slides.orbit.right'));
                  A.sfx('correct');
                  paint(true);
                } else {
                  b.classList.remove('wrong');
                  void b.offsetWidth;
                  b.classList.add('wrong');
                  setTimeout(function () { b.classList.remove('wrong'); }, 700);
                  feedback(fb, false, tk('slides.orbit.hints.' + q.key));
                  A.sfx('wrong');
                }
              });
              seg.appendChild(b);
            });
            card.appendChild(seg);
          });
          card.addEventListener('mouseenter', function () { highlight(l, true); });
          card.addEventListener('focusin', function () { highlight(l, true); });
          cardEls[l] = card;
          cardsBox.appendChild(card);
        });
        paint(false);
      }
      function highlight(l, soft) {
        var ev = null;
        SPOTS.forEach(function (sp, i) { if (LETTERS[i] === l) ev = spotEvent(sp, st.dir); });
        Object.keys(cardEls).forEach(function (k) { cardEls[k].classList.toggle('on', k === l); });
        if (ev) safeFocus(view, [ev], { box: !soft, keep: ['sun', 'orbit'] });
      }
      function paint(celebrate) {
        Object.keys(cardEls).forEach(function (l) { cardEls[l].classList.toggle('done', Object.keys(st.ans[l] || {}).length === QS.length); });
        counter.textContent = tk('slides.orbit.progress', { n: solved(), total: total() });
        util.clear(doneBox);
        if (solved() < total()) return;
        doneBox.appendChild(h('div', { class: 'done-banner inline' }, '🎉 ' + tk('slides.orbit.done')));
        var table = h('table', { class: 'ws-table' });
        table.appendChild(h('thead', null, h('tr', null, tk('slides.orbit.tableHead').map(function (x) { return h('th', null, x); }))));
        var tb = h('tbody');
        SPOTS.forEach(function (sp, i) {
          var ev = spotEvent(sp, st.dir);
          tb.appendChild(h('tr', null, h('td', null, h('b', null, LETTERS[i])), h('td', null, tk('slides.orbit.months.' + ev)),
            h('td', { 'data-part': ev, style: { color: 'var(--pc)', fontWeight: '700' } }, evName(ev)), h('td', null, tk('slides.orbit.tilts.' + leanOf(ev)))));
        });
        table.appendChild(tb);
        doneBox.appendChild(table);
        if (celebrate) { A.sfx('done'); util.confetti(); }
      }
      build();
      return {};
    }
  });

  /* 13 — Worksheet practice: fill in the chart (word bank) ------------------------------ */
  var ORG_ROWS = ['season', 'date', 'day', 'rays', 'sun'];
  var ORG_COLS = [{ id: 'jun', part: 'jun' }, { id: 'dec', part: 'dec' }, { id: 'eq', part: 'equinox' }];
  var ORG_ITEMS = [
    ['summer', 'season-jun'], ['fall', 'season-eq'], ['winter', 'season-dec'], ['spring', 'season-eq'],
    ['longest', 'day-jun'], ['shortest', 'day-dec'], ['equal', 'day-eq'],
    ['highest', 'sun-jun'], ['middle', 'sun-eq'], ['lowest', 'sun-dec'],
    ['equator', 'rays-eq'], ['cancer', 'rays-jun'], ['capricorn', 'rays-dec'],
    ['dMar', 'date-eq'], ['dSep', 'date-eq'], ['dJun', 'date-jun'], ['dDec', 'date-dec']
  ];

  slides.push({
    id: 'organizer', wide: true,
    mount: function (stage, L) {
      var st = L.state;
      st.placed = st.placed || {};
      var selected = null;
      var bank = h('div', { class: 'label-bank', role: 'group', 'aria-label': tk('slides.organizer.bankTitle') });
      var chips = {};
      ORG_ITEMS.forEach(function (it) {
        var c = h('button', { type: 'button', class: 'chip', 'aria-pressed': 'false' }, tk('slides.organizer.items.' + it[0]));
        c.addEventListener('click', function () {
          if (st.placed[it[0]]) return;
          selected = selected === it[0] ? null : it[0];
          paint();
        });
        chips[it[0]] = c;
        bank.appendChild(c);
      });
      var fb = h('div', { class: 'feedback-line', role: 'status', 'aria-live': 'polite' });
      var counter = h('span', { class: 'muted small' });
      var resetBtn = W.button(t('ui.reset'), function () { st.placed = {}; selected = null; fb.textContent = ''; paint(); }, 'btn-ghost btn-sm', '↺');
      stage.appendChild(h('div', { class: 'panel' },
        h('h4', null, '🏷️ ' + tk('slides.organizer.bankTitle')), bank,
        h('div', { class: 'panel-tools' }, counter, h('span', { class: 'spacer' }), resetBtn), fb));

      var grid = h('div', { class: 'organizer' });
      var cells = {};
      grid.appendChild(h('div', { class: 'org-corner' }));
      ORG_ROWS.forEach(function (r) {
        grid.appendChild(h('div', { class: 'org-rowhead' }, h('span', null, tk('slides.organizer.rows.' + r),
          GT.i18n.has(K + '.slides.organizer.rowsSub.' + r) ? h('small', null, tk('slides.organizer.rowsSub.' + r)) : null)));
      });
      ORG_COLS.forEach(function (col) {
        grid.appendChild(h('div', { class: 'org-colhead', 'data-part': col.part }, tk('slides.organizer.cols.' + col.id)));
        ORG_ROWS.forEach(function (r) {
          var id = r + '-' + col.id;
          var cell = h('button', { type: 'button', class: 'org-cell', 'data-part': col.part, 'data-label': tk('slides.organizer.rows.' + r), 'aria-label': tk('slides.organizer.cols.' + col.id) + ' · ' + tk('slides.organizer.rows.' + r) });
          cell.addEventListener('click', function () { drop(id, r, cell); });
          cells[id] = cell;
          grid.appendChild(cell);
        });
      });
      var doneBox = h('div');
      stage.appendChild(h('div', { class: 'panel paper' }, grid, doneBox));

      function itemCell(id) { for (var i = 0; i < ORG_ITEMS.length; i++) if (ORG_ITEMS[i][0] === id) return ORG_ITEMS[i][1]; return null; }
      function drop(cellId, row, cellEl) {
        if (!selected) { feedback(fb, false, '👆 ' + tk('slides.organizer.pickFirst')); return; }
        var label = tk('slides.organizer.items.' + selected);
        if (itemCell(selected) === cellId) {
          st.placed[selected] = true;
          feedback(fb, true, tk('slides.organizer.right', { item: label }));
          selected = null;
          A.sfx('correct');
          paint(true);
        } else {
          A.sfx('wrong');
          cellEl.classList.remove('wrong');
          void cellEl.offsetWidth;
          cellEl.classList.add('wrong');
          L.dispose.timeout(function () { cellEl.classList.remove('wrong'); }, 700);
          var chip = chips[selected];
          chip.classList.remove('shake');
          void chip.offsetWidth;
          chip.classList.add('shake');
          var correctRow = itemCell(selected).split('-')[0];
          feedback(fb, false, tk('slides.organizer.wrong', { item: label }) + ' ' + tk('slides.organizer.hints.' + correctRow));
        }
      }
      function paint(celebrate) {
        var n = Object.keys(st.placed).length;
        ORG_ITEMS.forEach(function (it) {
          chips[it[0]].classList.toggle('is-placed', !!st.placed[it[0]]);
          chips[it[0]].setAttribute('aria-pressed', String(selected === it[0]));
        });
        Object.keys(cells).forEach(function (id) {
          var cell = cells[id];
          util.clear(cell);
          var items = ORG_ITEMS.filter(function (it) { return it[1] === id && st.placed[it[0]]; });
          var need = ORG_ITEMS.filter(function (it) { return it[1] === id; }).length;
          items.forEach(function (it) { cell.appendChild(h('span', { class: 'org-item' }, tk('slides.organizer.items.' + it[0]))); });
          if (need > 1 && items.length < need) cell.appendChild(h('span', { class: 'org-need' }, tk('slides.organizer.needTwo', { n: need - items.length })));
          cell.classList.toggle('filled', items.length > 0);
          cell.classList.toggle('armed', !!selected && items.length < need);
        });
        counter.textContent = tk('slides.organizer.placed', { n: n, total: ORG_ITEMS.length });
        util.clear(doneBox);
        if (n === ORG_ITEMS.length) {
          doneBox.appendChild(h('div', { class: 'done-banner inline' }, '🎉 ' + tk('slides.organizer.done')));
          if (celebrate) { A.sfx('done'); util.confetti(); }
        }
      }
      paint(false);
      return {};
    }
  });

  /* 14 — Summary ---------------------------------------------------------------------- */
  slides.push({
    id: 'summary',
    mount: function (stage, L) {
      var dp = W.diagramPanel(stage);
      E.orbit(dp.host, { positions: E.KEY_ORDER, names: orbitNames(), earth: false, animate: true });
      var cols = [{ ev: 'jun', part: 'jun' }, { ev: 'dec', part: 'dec' }, { ev: 'equinox', part: 'equinox' }];
      var table = h('table', { class: 'recap-table' });
      table.appendChild(h('thead', null, h('tr', null, h('th'), cols.map(function (c) {
        return h('th', { 'data-part': c.part }, tk('slides.summary.cols.' + c.ev));
      }))));
      var tb = h('tbody');
      FACTS.forEach(function (f) {
        tb.appendChild(h('tr', null, h('th', null, tk('facts.labels.' + f)), cols.map(function (c) {
          return h('td', { 'data-part': c.part }, tk('facts.' + c.ev + '.' + f));
        })));
      });
      table.appendChild(tb);
      stage.appendChild(h('div', { class: 'panel' }, table));
      stage.appendChild(h('div', { class: 'panel' },
        h('h4', null, '💡 ' + tk('slides.summary.ideasTitle')),
        h('ul', { class: 'key-ideas' }, tk('slides.summary.ideas').map(function (x) { return h('li', { html: util.richInline(x) }); })),
        h('div', { class: 'row center', style: { marginTop: '14px' } },
          h('a', { class: 'btn btn-primary btn-lg', href: '#/lesson/' + L.lesson.id + '/quiz' }, '✎ ' + tk('slides.summary.cta')))));
      return {};
    }
  });

  /* ------------------------------------------------------------------ */
  /* quiz                                                                 */
  /* ------------------------------------------------------------------ */

  /** Small Sun-path icon for the matching question: 0 = high, 1 = middle, 2 = low. */
  function arcIcon(level) {
    var peaks = [42, 28, 14], half = [50, 42, 30];
    var gy = 50, cx = 60;
    var paths = peaks.map(function (pk, i) {
      var on = i === level;
      return '<path d="M' + (cx - half[i]) + ' ' + gy + ' Q' + cx + ' ' + (gy - pk * 2) + ' ' + (cx + half[i]) + ' ' + gy + '" fill="none" stroke="' +
        (on ? '#26283b' : '#d9d0bf') + '" stroke-width="' + (on ? 3.4 : 1.5) + '"' + (on ? '' : ' stroke-dasharray="3 3"') + '/>';
    }).join('');
    return '<svg width="120" height="58" viewBox="0 0 120 58" aria-hidden="true"><line x1="4" y1="50" x2="116" y2="50" stroke="#8fbf6f" stroke-width="2.5"/>' +
      paths + '<circle cx="' + cx + '" cy="' + (gy - peaks[level]) + '" r="6.5" fill="#ffd23f" stroke="#f0a30a" stroke-width="1.5"/></svg>';
  }

  var quiz = [
    {
      id: 'q1', type: 'hotspot', answer: 'jun',
      diagram: function (host) {
        var letters = {};
        SPOTS.forEach(function (sp, i) { letters[spotEvent(sp, -1)] = LETTERS[i]; });
        var names = { sun: tk('words.sun'), n: tk('words.n') };
        Object.keys(letters).forEach(function (ev) { names[ev] = { title: tk('slides.orbit.earthLabel', { l: letters[ev] }) }; });
        return E.orbit(host, { positions: E.KEY_ORDER, names: names, letters: letters, earth: false, tiltDir: -1 });
      }
    },
    { id: 'q2', type: 'choice', answer: 0 },
    { id: 'q3', type: 'truefalse', answer: false },
    { id: 'q4', type: 'choice', answer: 0 },
    {
      id: 'q5', type: 'watch', answer: 0,
      diagram: function (host) {
        return E.sky(host, {
          lat: city().lat, paths: [{ id: 'dec', decl: -TILT }], active: 'dec', time: null, trail: true, noonTags: false,
          names: { N: tk('words.N'), E: tk('words.E'), S: tk('words.S'), W: tk('words.W') }
        });
      },
      play: function (view, done) {
        var H0 = E.sunriseHA(city().lat, -TILT), tm = -H0;
        return util.loop(function (dt) {
          tm += dt * (2 * H0) / 6;
          if (tm > H0) { view.setTime(H0 - 0.01); return false; }
          view.setTime(tm);
        }, done);
      }
    },
    { id: 'q6', type: 'choice', answer: 0 },
    {
      id: 'q7', type: 'hotspot', answer: 'capricorn',
      diagram: function (host) {
        return E.globe(host, { decl: -TILT, names: globeNames(), labels: false, spin: faceSpin(city().lon, 30), lines: LINE_IDS });
      }
    },
    {
      id: 'q8', type: 'match',
      left: function () {
        var alt = tk('quiz.q8.leftAlt');
        return [0, 1, 2].map(function (i) { return arcIcon(i) + '<span>' + util.escapeHtml(alt[i]) + '</span>'; });
      }
    },
    { id: 'q9', type: 'multi', answers: [0, 1, 2] },
    { id: 'q10', type: 'choice', answer: 0 },
    { id: 'q11', type: 'choice', answer: 0 },
    { id: 'q12', type: 'truefalse', answer: true }
  ];

  GT.registerLesson({ id: '2-3', code: '2.3', chapter: 2, key: K, slides: slides, quiz: quiz });
})();
