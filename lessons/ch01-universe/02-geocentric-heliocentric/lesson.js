/*
 * Lesson 1.2 — Geocentric vs. Heliocentric (地心说与日心说)
 *
 * 11 slides + a 12-question quiz. All text lives in i18n.<lang>.js
 * (keys under "l1_2."); this file only contains structure and interactions.
 *
 *  1 intro       hook: the Sun seems to circle us — view from the ground vs. from space
 *  2 models      the two models side by side (toggle, animate, tap a planet)
 *  3 why         why people believed Earth was at the center (flip cards)
 *  4 aristotle   Aristotle's reasoning — and what we know now
 *  5 mars        Ptolemy and the puzzle of Mars moving backward (retrograde)
 *  6 epicycles   Ptolemy's fix: an orbit within an orbit
 *  7 copernicus  Copernicus: Earth overtakes Mars (sight lines to the stars)
 *  8 galileo     Galileo's telescope: Jupiter's moons and other evidence
 *  9 timeline    from Aristotle to 1992: books, trial and apology
 * 10 sort        practice: sort the statements into the two theories
 * 11 summary     comparison table + quiz CTA
 */
(function () {
  'use strict';
  var GT = window.GT;
  var util = GT.util;
  var h = util.h;
  var W = GT.W;
  var E = GT.Earth;
  var C = GT.Cosmos;
  var A = GT.audio;
  var t = GT.t;
  var K = 'l1_2';

  /* ------------------------------------------------------------------ */
  /* helpers                                                              */
  /* ------------------------------------------------------------------ */

  function tk(key, params) { return t(K + '.' + key, params); }
  function planetNames() { return tk('planets'); }
  function feedback(el, ok, text) {
    el.className = 'feedback-line ' + (ok ? 'ok' : 'bad');
    el.innerHTML = util.richInline(text);
  }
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
  function infoCard() { return h('div', { class: 'info-card', 'aria-live': 'polite' }); }
  function setInfo(card, title, text, part) {
    util.clear(card);
    if (part) card.setAttribute('data-part', part); else card.removeAttribute('data-part');
    if (title) card.appendChild(h('div', { class: 'info-head' }, h('span', { class: 'dot' }), h('b', null, title)));
    card.appendChild(h('p', { html: util.richInline(text) }));
  }
  /** Play/pause toggle that advances `st[key]` by `rate` per second; wraps or stops at `max`. */
  function timePlayer(st, key, rate, onTick, o) {
    o = o || {};
    return W.playToggle({
      label: o.label || t('ui.play'), className: o.className || 'btn-primary', icon: o.icon,
      start: function (done) {
        if (o.max !== undefined && st[key] >= o.max - 1e-6) st[key] = o.min !== undefined ? o.min : 0;
        return util.loop(function (dt) {
          st[key] += dt * rate;
          if (o.max !== undefined && st[key] >= o.max) { st[key] = o.max; onTick(); return false; }
          onTick();
        }, done);
      }
    });
  }

  /* ------------------------------------------------------------------ */
  /* slides                                                               */
  /* ------------------------------------------------------------------ */

  var slides = [];

  /* 1 — Who moves? The view from the ground vs. the view from space -------- */
  slides.push({
    id: 'intro',
    mount: function (stage, L) {
      var st = L.state;
      var c = tk('city');
      if (st.H === undefined) st.H = -100;
      var left = h('div', { class: 'panel paper' }, h('h5', null, '🧍 ' + tk('slides.intro.ground')));
      var right = h('div', { class: 'panel paper' }, h('h5', null, '🛰️ ' + tk('slides.intro.space')));
      var views = h('div', { class: 'two-views' }, left, right);
      stage.appendChild(views);
      var skyView = E.sky(left, {
        lat: c.lat, paths: [{ id: 'equinox', decl: 0 }], active: 'equinox', noonTags: false,
        names: { N: tk('words.N'), E: tk('words.E'), S: tk('words.S'), W: tk('words.W'), sunrise: tk('words.sunrise'), sunset: tk('words.sunset') }
      });
      var globe = E.globe(right, {
        decl: 0, lines: ['equator'], dayNight: true, spin: st.H - c.lon,
        names: { lines: { equator: '' }, sunlight: tk('words.sunlight'), daySide: tk('words.day'), nightSide: tk('words.night'), cities: { home: c.name } },
        cities: [{ id: 'home', lat: c.lat, lon: c.lon }], labels: false
      });
      var clockR = W.readout(tk('slides.intro.clock', { city: c.name }));
      function paint() {
        var Hn = ((st.H + 180) % 360 + 360) % 360 - 180;
        skyView.setTime(Hn);
        globe.setSpin(Hn - c.lon);
        clockR.set(E.dates.fmtClock(12 + Hn / 15));
      }
      var player = timePlayer(st, 'H', 40, paint, { label: tk('slides.intro.play') });
      stage.appendChild(h('div', { class: 'panel' }, h('div', { class: 'panel-tools' }, player.el, h('span', { class: 'spacer' })), h('div', { class: 'readouts' }, clockR.el),
        h('p', { class: 'hint' }, tk('slides.intro.hint'))));
      paint();
      L.dispose.add(player.stop);
      if (!st.played) { st.played = true; L.dispose.timeout(function () { player.start(); }, 800); }
      return {};
    }
  });

  /* 2 — The two models --------------------------------------------------- */
  slides.push({
    id: 'models', part: 'geo',
    mount: function (stage, L) {
      var st = L.state;
      st.mode = st.mode || 'geo';
      if (st.t === undefined) st.t = 0;
      var dp = W.diagramPanel(stage);
      var names = planetNames();
      var view = C.models(dp.host, { mode: st.mode, t: st.t, names: names });
      var info = infoCard();
      var seg = W.segmented([
        { value: 'geo', label: tk('slides.models.geoBtn'), part: 'geo' },
        { value: 'helio', label: tk('slides.models.helioBtn'), part: 'helio' }
      ], st.mode, function (v) { st.mode = v; view.setMode(v); describe(null); A.sfx('tap'); });
      var player = timePlayer(st, 't', 0.35, function () { view.setTime(st.t); });
      dp.tools.appendChild(seg.el);
      dp.tools.appendChild(player.el);
      dp.panel.appendChild(info);
      function describe(p) {
        if (!p) { setInfo(info, tk('slides.models.' + st.mode + 'Title'), tk('slides.models.' + st.mode + 'Text'), st.mode); view.clearFocus(); return; }
        var center = st.mode === 'geo' ? 'earth' : 'sun';
        var text;
        if (p === center) text = tk('slides.models.atCenter', { name: names[p] });
        else if (p === 'stars') text = tk('slides.models.starsText');
        else if (p === 'moon' && st.mode === 'helio') text = tk('slides.models.goesAround', { name: names.moon, center: names.earth });
        else text = tk('slides.models.goesAround', { name: names[p], center: names[center] });
        setInfo(info, p === 'stars' ? names.stars : names[p], text, st.mode);
        view.focus([p]);
      }
      view.onPartClick(function (p) { describe(p); A.sfx('tap'); });
      describe(null);
      L.dispose.add(player.stop);
      if (!st.played) { st.played = true; L.dispose.timeout(function () { player.start(); }, 700); }
      miniQ(stage, 'models');
      return {
        onTerm: function (part, on) {
          if (!on) return;
          if ((part === 'geo' || part === 'helio') && part !== st.mode) { st.mode = part; seg.set(part); view.setMode(part); describe(null); }
        }
      };
    }
  });

  /* 3 — Why people believed Earth was at the center ------------------------ */
  slides.push({
    id: 'why', part: 'geo',
    mount: function (stage, L) {
      var dp = W.diagramPanel(stage);
      var st = L.state;
      if (st.t === undefined) st.t = 0.2;
      var view = C.models(dp.host, { mode: 'geo', t: st.t, names: planetNames() });
      var player = timePlayer(st, 't', 0.25, function () { view.setTime(st.t); });
      dp.tools.appendChild(player.el);
      L.dispose.add(player.stop);
      stage.appendChild(h('div', { class: 'panel' },
        h('h4', null, '🤔 ' + tk('slides.why.cardsTitle')),
        W.flipCards(tk('slides.why.cards'), t('ui.tapToFlip'))));
      return {};
    }
  });

  /* 4 — Aristotle ------------------------------------------------------------ */
  slides.push({
    id: 'aristotle', part: 'geo',
    mount: function (stage, L) {
      stage.appendChild(h('div', { class: 'panel' },
        h('h4', null, '🏛️ ' + tk('slides.aristotle.cardsTitle')),
        W.flipCards(tk('slides.aristotle.cards'), t('ui.tapToFlip'))));
      miniQ(stage, 'aristotle');
      return {};
    }
  });

  /* 5 — Ptolemy and the Mars puzzle ------------------------------------------- */
  slides.push({
    id: 'mars', part: 'geo',
    mount: function (stage, L) {
      var st = L.state;
      var dp = W.diagramPanel(stage);
      var view = C.sky(dp.host, {
        t0: -0.36, t1: 0.36, names: { mars: planetNames().mars, east: tk('words.east'), west: tk('words.west'), title: tk('slides.mars.skyTitle') }
      });
      if (st.t === undefined) st.t = view.range[0];
      var stateR = W.readout(tk('slides.mars.motion'));
      var monthR = W.readout(tk('slides.mars.month'));
      function paint() {
        view.setTime(st.t);
        var retro = view.isRetro();
        stateR.set(tk(retro ? 'slides.mars.backward' : 'slides.mars.forward'), true);
        stateR.setPart(retro ? 'helio' : null);
        monthR.set(String(Math.floor((st.t - view.range[0]) * 12) + 1));
      }
      var player = timePlayer(st, 't', 0.075, paint, { max: view.range[1], min: view.range[0], label: tk('slides.mars.play') });
      var reset = W.button(t('ui.reset'), function () { player.stop(); st.t = view.range[0]; paint(); }, 'btn-ghost btn-sm', '↺');
      dp.tools.appendChild(player.el);
      dp.tools.appendChild(reset);
      dp.panel.appendChild(h('div', { class: 'readouts' }, stateR.el, monthR.el));
      paint();
      L.dispose.add(player.stop);
      if (!st.played) { st.played = true; L.dispose.timeout(function () { player.start(); }, 700); }
      miniQ(stage, 'mars');
      return {};
    }
  });

  /* 6 — Epicycles: an orbit within an orbit ------------------------------------- */
  slides.push({
    id: 'epicycles', part: 'geo',
    mount: function (stage, L) {
      var st = L.state;
      if (st.t === undefined) st.t = -0.4;
      var dp = W.diagramPanel(stage);
      var names = Object.assign({}, planetNames(), {
        epicycle: tk('slides.epicycles.epicycle'), deferent: tk('slides.epicycles.deferent'), deferentLabel: tk('slides.epicycles.deferent')
      });
      var view = C.epicycle(dp.host, { t: st.t, names: names, trailYears: 3.2 });
      var info = infoCard();
      var player = timePlayer(st, 't', 0.45, function () { view.setTime(st.t); });
      var clear = W.button(tk('slides.epicycles.clear'), function () { view.clearTrail(); }, 'btn-ghost btn-sm', '↺');
      dp.tools.appendChild(player.el);
      dp.tools.appendChild(clear);
      dp.panel.appendChild(info);
      setInfo(info, null, tk('slides.epicycles.tapHint'));
      view.onPartClick(function (p) {
        if (p === 'epicycle' || p === 'deferent') { setInfo(info, names[p], tk('slides.epicycles.' + p + 'Text'), 'geo'); view.focus([p, 'mars', 'earth']); }
        else { setInfo(info, names[p], tk('slides.epicycles.' + p + 'Text'), 'geo'); view.focus([p]); }
        A.sfx('tap');
      });
      L.dispose.add(player.stop);
      if (!st.played) { st.played = true; L.dispose.timeout(function () { player.start(); }, 700); }
      return {
        onTerm: function (part, on) {
          if (on && (part === 'epicycle' || part === 'deferent')) view.focus([part, 'mars', 'earth']);
          else view.clearFocus();
        }
      };
    }
  });

  /* 7 — Copernicus: Earth overtakes Mars ------------------------------------------ */
  slides.push({
    id: 'copernicus', part: 'helio',
    mount: function (stage, L) {
      var st = L.state;
      var dp = W.diagramPanel(stage);
      var names = Object.assign({}, planetNames(), { stars: tk('slides.copernicus.stars') });
      var STEP = 0.06;
      var view = C.overtake(dp.host, { t0: -0.36, t1: 0.36, step: STEP, names: names });
      if (st.t === undefined) st.t = view.range[0];
      function paint() { view.setTime(st.t); }
      var player = timePlayer(st, 't', 0.06, paint, { max: view.range[1], min: view.range[0], label: tk('slides.copernicus.play') });
      var stepBtn = W.button(tk('slides.copernicus.step'), function () {
        player.stop();
        st.t = Math.min(view.range[1], st.t + STEP);
        paint();
      }, 'btn-sm', '›');
      var reset = W.button(t('ui.reset'), function () { player.stop(); st.t = view.range[0]; paint(); }, 'btn-ghost btn-sm', '↺');
      dp.tools.appendChild(player.el);
      dp.tools.appendChild(stepBtn);
      dp.tools.appendChild(reset);
      dp.panel.appendChild(h('p', { class: 'hint' }, tk('slides.copernicus.hint')));
      paint();
      L.dispose.add(player.stop);
      miniQ(stage, 'copernicus');
      return {};
    }
  });

  /* 8 — Galileo's telescope -------------------------------------------------------- */
  slides.push({
    id: 'galileo', part: 'helio',
    mount: function (stage, L) {
      var st = L.state;
      if (st.day === undefined) st.day = 0;
      var dp = W.diagramPanel(stage, { title: '🔭 ' + tk('slides.galileo.scopeTitle') });
      var view = C.jupiter(dp.host, { day: st.day, names: { moons: tk('slides.galileo.moons'), night: tk('slides.galileo.night') } });
      var player = timePlayer(st, 'day', 1.2, function () { view.setTime(st.day); }, { label: tk('slides.galileo.play') });
      var nextNight = W.button(tk('slides.galileo.nextNight'), function () { player.stop(); st.day = Math.floor(st.day) + 1; view.setTime(st.day); }, 'btn-sm', '›');
      dp.tools.appendChild(player.el);
      dp.tools.appendChild(nextNight);
      dp.panel.appendChild(h('p', { class: 'hint' }, tk('slides.galileo.hint')));
      L.dispose.add(player.stop);
      stage.appendChild(h('div', { class: 'panel' },
        h('h4', null, '🃏 ' + tk('slides.galileo.cardsTitle')),
        W.flipCards(tk('slides.galileo.cards'), t('ui.tapToFlip'))));
      return {};
    }
  });

  /* 9 — Timeline: books, trial and apology ------------------------------------------- */
  var EVENTS = ['aristotle', 'ptolemy', 'copernicus', 'bruno', 'telescope', 'messenger', 'ban', 'dialogue', 'trial', 'death', 'newton', 'apology'];
  var EVENT_PART = { aristotle: 'geo', ptolemy: 'geo', copernicus: 'helio', bruno: 'church', telescope: 'helio', messenger: 'helio', ban: 'church', dialogue: 'helio', trial: 'church', death: 'newton', newton: 'newton', apology: 'church' };
  slides.push({
    id: 'timeline',
    mount: function (stage, L) {
      var st = L.state;
      st.seen = st.seen || {};
      var cur = st.cur !== undefined ? st.cur : -1;
      var panel = h('div', { class: 'panel paper timeline' });
      var track = h('div', { class: 'tl-track' });
      var dots = [];
      EVENTS.forEach(function (id, i) {
        var x = (i + 0.5) / EVENTS.length * 100;
        var d = h('button', { type: 'button', class: 'tl-dot', 'data-part': EVENT_PART[id], style: { left: x + '%' }, 'aria-label': tk('events.' + id + '.year') + ' — ' + tk('events.' + id + '.title') });
        d.addEventListener('click', function () { stopTour(); show(i); });
        track.appendChild(d);
        track.appendChild(h('span', { class: 'tl-year' + (i % 2 ? ' up' : ''), style: { left: x + '%' } }, tk('events.' + id + '.short')));
        dots.push(d);
      });
      track.appendChild(h('span', { class: 'tl-gap', style: { left: (2 / EVENTS.length * 100) + '%' } }, '⋯'));
      var info = infoCard();
      var counter = h('span', { class: 'muted small' });
      var touring = false, timer = null;
      var tourBtn = W.button(t('ui.tour'), function () { if (touring) stopTour(); else startTour(); }, 'btn-primary btn-sm', '▶');
      var prevBtn = W.button(t('ui.prevStep'), function () { if (cur > 0) show(cur - 1); }, 'btn-sm', '‹');
      var nextBtn = W.button(t('ui.nextStep'), function () { if (cur < EVENTS.length - 1) show(cur + 1); }, 'btn-sm', '›');
      nextBtn.appendChild(nextBtn.querySelector('.ico'));
      var legend = h('div', { class: 'legend' }, ['geo', 'helio', 'church', 'newton'].map(function (p) {
        return h('span', { class: 'chip', 'data-part': p }, h('span', { class: 'dot' }), tk('slides.timeline.legend.' + p));
      }));
      panel.appendChild(track);
      panel.appendChild(legend);
      panel.appendChild(h('div', { class: 'panel-tools' }, tourBtn, prevBtn, nextBtn, h('span', { class: 'spacer' }), counter));
      panel.appendChild(info);
      stage.appendChild(panel);
      function paint() {
        dots.forEach(function (d, i) { d.classList.toggle('on', i === cur); d.classList.toggle('seen', !!st.seen[EVENTS[i]]); });
        counter.textContent = tk('slides.timeline.explored', { n: Object.keys(st.seen).length, total: EVENTS.length });
        prevBtn.disabled = touring || cur <= 0;
        nextBtn.disabled = touring || cur >= EVENTS.length - 1;
        if (cur < 0) { setInfo(info, null, tk('slides.timeline.pick')); return; }
        var id = EVENTS[cur];
        setInfo(info, tk('events.' + id + '.year') + ' · ' + tk('events.' + id + '.title'), tk('events.' + id + '.text'), EVENT_PART[id]);
      }
      function show(i, fromTour) {
        cur = i; st.cur = i;
        st.seen[EVENTS[i]] = true;
        paint();
        if (!fromTour) A.sfx('tap');
        if (Object.keys(st.seen).length === EVENTS.length && !st.celebrated) {
          st.celebrated = true;
          L.dispose.timeout(function () { util.toast(tk('slides.timeline.allDone'), 'ok'); A.sfx('done'); }, 400);
        }
      }
      function startTour() {
        var i = cur >= 0 && cur < EVENTS.length - 1 ? cur + 1 : 0;
        touring = true;
        W.relabel(tourBtn, t('ui.stop'), '■');
        (function step() {
          show(i, true);
          i++;
          timer = setTimeout(i < EVENTS.length ? step : stopTour, 3200);
        })();
      }
      function stopTour() {
        if (!touring) { paint(); return; }
        touring = false;
        clearTimeout(timer);
        W.relabel(tourBtn, t('ui.tour'), '▶');
        paint();
      }
      paint();
      L.dispose.add(stopTour);
      if (!st.toured) { st.toured = true; L.dispose.timeout(startTour, 900); }
      return {};
    }
  });

  /* 10 — Practice: sort the statements --------------------------------------------- */
  var SORT_ITEMS = [['center', 'geo'], ['sunCenter', 'helio'], ['aristotle', 'geo'], ['ptolemy', 'geo'], ['copernicus', 'helio'], ['galileo', 'helio'],
    ['epicycles', 'geo'], ['overtake', 'helio'], ['years', 'geo'], ['moons', 'helio']];
  slides.push({
    id: 'sort', wide: true,
    mount: function (stage, L) {
      var st = L.state;
      st.placed = st.placed || {};
      var selected = null;
      var bank = h('div', { class: 'label-bank', role: 'group', 'aria-label': tk('slides.sort.bankTitle') });
      var chips = {};
      util.shuffle(SORT_ITEMS).forEach(function (it) {
        var c = h('button', { type: 'button', class: 'chip', 'aria-pressed': 'false' }, tk('slides.sort.items.' + it[0]));
        c.addEventListener('click', function () { if (st.placed[it[0]]) return; selected = selected === it[0] ? null : it[0]; paint(); });
        chips[it[0]] = c;
        bank.appendChild(c);
      });
      var fb = h('div', { class: 'feedback-line', role: 'status', 'aria-live': 'polite' });
      var counter = h('span', { class: 'muted small' });
      var buckets = {};
      var bucketsEl = h('div', { class: 'sort-buckets' });
      ['geo', 'helio'].forEach(function (b) {
        var el = h('button', { type: 'button', class: 'sort-bucket', 'data-part': b }, h('h5', null, tk('slides.sort.' + b)));
        el.addEventListener('click', function () { drop(b, el); });
        buckets[b] = el;
        bucketsEl.appendChild(el);
      });
      var doneBox = h('div');
      var reset = W.button(t('ui.reset'), function () { st.placed = {}; selected = null; fb.textContent = ''; paint(); }, 'btn-ghost btn-sm', '↺');
      stage.appendChild(h('div', { class: 'panel' }, h('h4', null, '🏷️ ' + tk('slides.sort.bankTitle')), bank,
        h('div', { class: 'panel-tools' }, counter, h('span', { class: 'spacer' }), reset), fb, bucketsEl, doneBox));
      function where(id) { for (var i = 0; i < SORT_ITEMS.length; i++) if (SORT_ITEMS[i][0] === id) return SORT_ITEMS[i][1]; return null; }
      function drop(b, el) {
        if (!selected) { feedback(fb, false, '👆 ' + tk('slides.sort.pickFirst')); return; }
        var label = tk('slides.sort.items.' + selected);
        if (where(selected) === b) {
          st.placed[selected] = true;
          feedback(fb, true, tk('slides.sort.right', { item: label }));
          selected = null;
          A.sfx('correct');
          paint(true);
        } else {
          A.sfx('wrong');
          el.classList.remove('wrong'); void el.offsetWidth; el.classList.add('wrong');
          L.dispose.timeout(function () { el.classList.remove('wrong'); }, 600);
          feedback(fb, false, tk('slides.sort.wrong', { item: label }) + ' ' + tk('slides.sort.hints.' + selected));
        }
      }
      function paint(celebrate) {
        var n = Object.keys(st.placed).length;
        SORT_ITEMS.forEach(function (it) {
          chips[it[0]].classList.toggle('is-placed', !!st.placed[it[0]]);
          chips[it[0]].setAttribute('aria-pressed', String(selected === it[0]));
        });
        ['geo', 'helio'].forEach(function (b) {
          var el = buckets[b];
          while (el.childNodes.length > 1) el.removeChild(el.lastChild);
          SORT_ITEMS.forEach(function (it) { if (it[1] === b && st.placed[it[0]]) el.appendChild(h('span', { class: 'sort-item' }, tk('slides.sort.items.' + it[0]))); });
          el.classList.toggle('armed', !!selected);
        });
        counter.textContent = tk('slides.sort.placed', { n: n, total: SORT_ITEMS.length });
        util.clear(doneBox);
        if (n === SORT_ITEMS.length) {
          doneBox.appendChild(h('div', { class: 'done-banner inline' }, '🎉 ' + tk('slides.sort.done')));
          if (celebrate) { A.sfx('done'); util.confetti(); }
        }
      }
      paint(false);
      return {};
    }
  });

  /* 11 — Summary --------------------------------------------------------------------- */
  slides.push({
    id: 'summary',
    mount: function (stage, L) {
      var rows = ['center', 'moves', 'people', 'mars', 'evidence'];
      var table = h('table', { class: 'compare-table' });
      table.appendChild(h('thead', null, h('tr', null, h('th'),
        h('th', { 'data-part': 'geo' }, tk('slides.summary.cols.geo')),
        h('th', { 'data-part': 'helio' }, tk('slides.summary.cols.helio')))));
      var tb = h('tbody');
      rows.forEach(function (r) {
        tb.appendChild(h('tr', null, h('th', null, tk('slides.summary.rows.' + r)),
          h('td', { html: util.richInline(tk('slides.summary.geo.' + r)) }),
          h('td', { html: util.richInline(tk('slides.summary.helio.' + r)) })));
      });
      table.appendChild(tb);
      stage.appendChild(h('div', { class: 'panel' }, table));
      stage.appendChild(h('div', { class: 'panel' },
        h('h4', null, '💡 ' + tk('slides.summary.ideasTitle')),
        h('ul', { class: 'key-ideas' }, tk('slides.summary.ideas').map(function (x) { return h('li', { html: util.richInline(x) }); })),
        h('div', { class: 'row center', style: { marginTop: '14px' } },
          h('a', { class: 'btn btn-primary btn-lg', href: '#/lesson/' + L.lesson.id + '/quiz' }, '✎ ' + tk('slides.summary.cta')),
          h('a', { class: 'btn btn-lg', href: '#/lesson/' + L.lesson.id + '/practice' }, '🎯 ' + t('quiz.practiceLink')))));
      return {};
    }
  });

  /* ------------------------------------------------------------------ */
  /* quiz                                                                 */
  /* ------------------------------------------------------------------ */

  var quiz = [
    {
      id: 'q1', type: 'hotspot', answer: 'earth',
      diagram: function (host) { return C.models(host, { mode: 'geo', t: 0.15, names: planetNames(), labels: false }); }
    },
    { id: 'q2', type: 'choice', answer: 0 },
    { id: 'q3', type: 'choice', answer: 0 },
    {
      id: 'q4', type: 'watch', answer: 0,
      diagram: function (host) { return C.sky(host, { t0: -0.36, t1: 0.36, marks: false, names: { mars: planetNames().mars, east: tk('words.east'), west: tk('words.west') } }); },
      play: function (view, done) {
        var tt = view.range[0];
        return util.loop(function (dt) {
          tt += dt * 0.11;
          view.setTime(tt);
          if (tt >= view.range[1]) return false;
        }, done);
      }
    },
    { id: 'q5', type: 'truefalse', answer: false },
    {
      id: 'q6', type: 'match',
      left: function () { return tk('quiz.q6.left').map(function (x) { return '<b>' + util.escapeHtml(x) + '</b>'; }); }
    },
    { id: 'q7', type: 'multi', answers: [0, 1, 2] },
    { id: 'q8', type: 'choice', answer: 0 },
    { id: 'q9', type: 'choice', answer: 0 },
    { id: 'q10', type: 'choice', answer: 0 },
    { id: 'q11', type: 'truefalse', answer: true },
    { id: 'q12', type: 'choice', answer: 0 }
  ];



  GT.registerLesson({ id: '1-2', code: '1.2', chapter: 1, key: K, slides: slides, quiz: quiz,
    // Helpers used by practice.js (Extra practice is loaded only when its page opens).
    helpers: { tk: tk, planetNames: planetNames, SORT_ITEMS: SORT_ITEMS, EVENTS: EVENTS } });
})();
