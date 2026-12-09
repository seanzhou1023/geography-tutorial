/*
 * quiz.js — end-of-lesson quiz engine (subject-agnostic).
 *
 * Question types (defined in a lesson's `quiz` array; texts in <key>.quiz.<id>.*):
 *   choice     { answer: index into options, shuffle? }          texts: prompt, options[], explain
 *   truefalse  { answer: true | false }                          texts: prompt, explain
 *   multi      { answers: [indices] }                            texts: prompt, options[], explain
 *   hotspot    { diagram(host) -> view, answer: 'part' | [...] } texts: prompt, explain
 *   watch      { diagram(host) -> view, play(view, onEnd) -> handle, answer }   texts: prompt, options[], explain
 *   match      { left?: [html…] } left[i] pairs with right[i]    texts: prompt, right[], (left[]), explain
 *
 * Responses are stored by index / part id (language-independent), so
 * switching language mid-quiz keeps the learner's answers.
 *
 * Two modes share this engine:
 *   quiz       the lesson's own quiz (lesson.quiz, texts <key>.quiz.*); a score ≥ 60% completes the lesson
 *   challenge  an optional extra bank (lesson.challenge, texts <key>.challenge.*): the learner picks
 *              10 / 20 / all questions, drawn at random; it keeps its own best score and never
 *              affects completion
 */
(function () {
  'use strict';
  var GT = window.GT;
  var util = GT.util;
  var h = util.h;
  var S = util.s;
  var t = GT.t;

  var sessions = {};
  // Pairing colours for "match" questions — kept clear of the lesson's concept colours.
  var PAIR_COLORS = ['#8e5cd9', '#0d7f8c', '#d6457a', '#b45309', '#64748b', '#0891b2'];
  var TYPE_ICON = { choice: '◉', multi: '☑', truefalse: '⚖️', hotspot: '👆', watch: '🎬', match: '🔗' };

  function range(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); return a; }

  /** Left column of a match question: HTML array, a function returning one, or dictionary text. */
  function leftItems(q, base) {
    if (typeof q.left === 'function') return q.left();
    if (q.left) return q.left;
    return t(base + '.left').map(function (x) { return util.richInline(x); });
  }

  /** How many questions the challenge picker offers (the last option is "all"). */
  var CHALLENGE_SIZES = [10, 20];

  function config(lesson, mode) {
    var ch = mode === 'challenge';
    return {
      mode: ch ? 'challenge' : 'quiz',
      ns: ch ? 'challenge' : 'quiz',
      key: ch ? lesson.id + ':challenge' : String(lesson.id),
      pool: (ch ? lesson.challenge : lesson.quiz) || []
    };
  }

  /** A fresh attempt. ids: the questions to ask (all of them for the quiz; a random draw for the challenge). */
  function newState(lesson, cfg, ids) {
    if (!ids && cfg.mode === 'challenge') {
      return { phase: 'setup', size: null, idx: 0, ids: [], responses: {}, results: {}, orders: {}, score: null };
    }
    ids = ids || cfg.pool.map(function (q) { return q.id; });
    var st = { idx: 0, phase: 'answer', size: ids.length, ids: ids, responses: {}, results: {}, orders: {}, score: null };
    questionsOf(cfg, st).forEach(function (q) {
      var base = lesson.key + '.' + cfg.ns + '.' + q.id;
      if (q.type === 'choice' || q.type === 'multi' || q.type === 'watch') {
        var n = (t(base + '.options') || []).length;
        st.orders[q.id] = q.shuffle === false ? range(n) : util.shuffle(range(n));
      } else if (q.type === 'match') {
        var m = leftItems(q, base).length, o;
        do { o = util.shuffle(range(m)); } while (m > 1 && o.every(function (v, i) { return v === i; }));
        st.orders[q.id] = o;
      }
    });
    return st;
  }

  function questionsOf(cfg, st) {
    var byId = {};
    cfg.pool.forEach(function (q) { byId[q.id] = q; });
    return st.ids.map(function (id) { return byId[id]; }).filter(Boolean);
  }

  /** Random draw of n challenge questions. */
  function draw(cfg, n) {
    return util.shuffle(cfg.pool.map(function (q) { return q.id; })).slice(0, Math.min(n, cfg.pool.length));
  }

  /* ------------------------------------------------------------------ */
  /* Question type controllers                                            */
  /* Each returns { complete(), check() -> bool, reveal(), destroy? }     */
  /* ------------------------------------------------------------------ */

  function single(c, labels, order, answer) {
    var wrap = h('div', { class: 'opts' + (labels.length === 2 ? ' two' : '') });
    var btns = {};
    order.forEach(function (oi, pos) {
      var b = h('button', {
        type: 'button', class: 'opt', 'data-letter': String.fromCharCode(65 + pos),
        'aria-pressed': 'false', html: util.richInline(labels[oi])
      });
      b.addEventListener('click', function () {
        if (c.locked()) return;
        c.st.responses[c.q.id] = oi;
        paint();
        c.changed();
      });
      btns[oi] = b;
      wrap.appendChild(b);
    });
    c.body.appendChild(wrap);
    function paint() {
      var r = c.st.responses[c.q.id];
      Object.keys(btns).forEach(function (k) { btns[k].setAttribute('aria-pressed', String(+k === r)); });
    }
    paint();
    return {
      complete: function () { return c.st.responses[c.q.id] !== undefined; },
      check: function () { return c.st.responses[c.q.id] === answer; },
      reveal: function () {
        var r = c.st.responses[c.q.id];
        Object.keys(btns).forEach(function (k) { btns[k].disabled = true; btns[k].setAttribute('aria-pressed', 'false'); });
        if (btns[answer]) btns[answer].classList.add('right');
        if (r !== answer && btns[r]) btns[r].classList.add('wrong');
      }
    };
  }

  var TYPES = {
    choice: function (c) {
      return single(c, t(c.base + '.options'), c.st.orders[c.q.id], c.q.answer);
    },

    truefalse: function (c) {
      return single(c, t('quiz.tf'), [0, 1], c.q.answer ? 0 : 1);
    },

    watch: function (c) {
      var box = h('div', { class: 'watch-box' });
      var stageEl = h('div', { class: 'q-diagram' });
      box.appendChild(stageEl);
      var view = c.q.diagram(stageEl);
      var btn = h('button', { type: 'button', class: 'watch-btn' });
      var handle = null;
      function paint(playing) {
        util.clear(btn);
        btn.classList.toggle('playing', playing);
        btn.appendChild(h('span', { 'aria-hidden': 'true' }, playing ? '■' : '▶'));
        btn.appendChild(h('span', { class: 'lbl' }, playing ? t('ui.stop') : t('quiz.watchPlay')));
      }
      btn.addEventListener('click', function () {
        if (handle && handle.playing) { handle.stop(); return; }
        GT.audio.unlock();
        handle = c.q.play(view, function () { handle = null; paint(false); });
        paint(true);
      });
      paint(false);
      box.appendChild(btn);
      box.appendChild(h('div', { class: 'muted small' }, t('quiz.watchHint')));
      c.body.appendChild(box);
      var ctl = single(c, t(c.base + '.options'), c.st.orders[c.q.id], c.q.answer);
      ctl.destroy = function () { if (handle) handle.stop(); if (view && view.destroy) view.destroy(); };
      return ctl;
    },

    multi: function (c) {
      var labels = t(c.base + '.options');
      var order = c.st.orders[c.q.id];
      var answers = c.q.answers;
      var sel = c.st.responses[c.q.id] || (c.st.responses[c.q.id] = []);
      c.hint.textContent = t('quiz.multiHint');
      var wrap = h('div', { class: 'opts two' });
      var btns = {};
      order.forEach(function (oi) {
        var b = h('button', { type: 'button', class: 'opt multi', 'aria-pressed': 'false', html: util.richInline(labels[oi]) });
        b.addEventListener('click', function () {
          if (c.locked()) return;
          var at = sel.indexOf(oi);
          if (at >= 0) sel.splice(at, 1); else sel.push(oi);
          paint();
          c.changed();
        });
        btns[oi] = b;
        wrap.appendChild(b);
      });
      c.body.appendChild(wrap);
      function paint() {
        Object.keys(btns).forEach(function (k) { btns[k].setAttribute('aria-pressed', String(sel.indexOf(+k) >= 0)); });
      }
      paint();
      return {
        complete: function () { return sel.length > 0; },
        check: function () {
          return sel.length === answers.length && answers.every(function (a) { return sel.indexOf(a) >= 0; });
        },
        reveal: function () {
          Object.keys(btns).forEach(function (k) {
            var i = +k, b = btns[k];
            var inAns = answers.indexOf(i) >= 0, inSel = sel.indexOf(i) >= 0;
            b.disabled = true;
            if (inAns && inSel) b.classList.add('right');
            else if (inSel) b.classList.add('wrong');
            else if (inAns) b.classList.add('missed');
          });
        }
      };
    },

    hotspot: function (c) {
      c.hint.textContent = t('quiz.hotspotHint');
      var wrapEl = h('div', { class: 'q-diagram' });
      c.body.appendChild(wrapEl);
      var view = c.q.diagram(wrapEl);
      var answers = [].concat(c.q.answer);
      view.onPartClick(function (part) {
        if (c.locked()) return;
        c.st.responses[c.q.id] = part;
        paint();
        c.changed();
      });
      function paint() {
        view.svg.querySelectorAll('.is-picked').forEach(function (e) { e.classList.remove('is-picked'); });
        var r = c.st.responses[c.q.id];
        if (r !== undefined) view.parts(r).forEach(function (e) { e.classList.add('is-picked'); });
      }
      paint();
      function ok() { return answers.indexOf(c.st.responses[c.q.id]) >= 0; }
      return {
        complete: function () { return c.st.responses[c.q.id] !== undefined; },
        check: ok,
        reveal: function () {
          var r = c.st.responses[c.q.id];
          view.svg.querySelectorAll('.is-picked').forEach(function (e) { e.classList.remove('is-picked'); });
          view.parts(r).forEach(function (e) { e.classList.add(ok() ? 'is-right' : 'is-wrong'); });
          if (!ok()) view.parts(answers).forEach(function (e) { e.classList.add('is-right'); });
          view.svg.classList.remove('ge-interactive');
        },
        destroy: function () { if (view && view.destroy) view.destroy(); }
      };
    },

    match: function (c) {
      c.hint.textContent = t('quiz.matchHint');
      var rights = t(c.base + '.right');
      var lefts = leftItems(c.q, c.base);
      var order = c.st.orders[c.q.id];
      var resp = c.st.responses[c.q.id] || (c.st.responses[c.q.id] = { pairs: {} });
      var selLeft = null;
      var colL = h('div', { class: 'col' });
      var colR = h('div', { class: 'col' });
      var lBtns = lefts.map(function (html, i) {
        var b = h('button', { type: 'button', class: 'opt', html: html + '<span class="tag"></span>' });
        b.addEventListener('click', function () { clickLeft(i); });
        colL.appendChild(b);
        return b;
      });
      var rBtns = {};
      order.forEach(function (ri) {
        var b = h('button', { type: 'button', class: 'opt', html: util.richInline(rights[ri]) + '<span class="tag"></span>' });
        b.addEventListener('click', function () { clickRight(ri); });
        colR.appendChild(b);
        rBtns[ri] = b;
      });
      c.body.appendChild(h('div', { class: 'match' }, colL, colR));

      function leftOf(ri) {
        for (var k in resp.pairs) { if (resp.pairs[k] === ri) return +k; }
        return -1;
      }
      function clickLeft(i) {
        if (c.locked()) return;
        if (resp.pairs[i] !== undefined) { delete resp.pairs[i]; selLeft = null; }
        else selLeft = selLeft === i ? null : i;
        paint();
        c.changed();
      }
      function clickRight(ri) {
        if (c.locked()) return;
        var l = leftOf(ri);
        if (l >= 0) { delete resp.pairs[l]; paint(); c.changed(); return; }
        if (selLeft === null) {
          for (var i = 0; i < lBtns.length; i++) { if (resp.pairs[i] === undefined) { selLeft = i; break; } }
          if (selLeft === null) return;
        }
        resp.pairs[selLeft] = ri;
        selLeft = null;
        paint();
        c.changed();
      }
      function paint() {
        lBtns.forEach(function (b, i) {
          var paired = resp.pairs[i] !== undefined;
          b.classList.toggle('paired', paired);
          b.classList.toggle('sel', selLeft === i);
          if (paired) b.style.setProperty('--pair', PAIR_COLORS[i % PAIR_COLORS.length]);
          else b.style.removeProperty('--pair');
        });
        Object.keys(rBtns).forEach(function (k) {
          var l = leftOf(+k);
          rBtns[k].classList.toggle('paired', l >= 0);
          if (l >= 0) rBtns[k].style.setProperty('--pair', PAIR_COLORS[l % PAIR_COLORS.length]);
          else rBtns[k].style.removeProperty('--pair');
        });
      }
      paint();
      return {
        complete: function () { return Object.keys(resp.pairs).length === lefts.length; },
        check: function () { return lefts.every(function (_, i) { return resp.pairs[i] === i; }); },
        reveal: function () {
          lBtns.forEach(function (b, i) {
            b.disabled = true;
            var ok = resp.pairs[i] === i;
            b.classList.add(ok ? 'right' : 'wrong');
            if (!ok) b.appendChild(h('span', { class: 'fix' }, '→ ' + GT.plain(rights[i])));
          });
          Object.keys(rBtns).forEach(function (k) { rBtns[k].disabled = true; });
        }
      };
    }
  };

  /* ------------------------------------------------------------------ */
  /* View                                                                 */
  /* ------------------------------------------------------------------ */

  function mount(main, lesson, opts) {
    var cfg = config(lesson, opts && opts.mode);
    var isChallenge = cfg.mode === 'challenge';
    var entry = (GT.findLesson && GT.findLesson(lesson.id)) || {};
    var st = sessions[cfg.key];
    if (!st || st.phase === 'done') st = sessions[cfg.key] = newState(lesson, cfg);
    var root = h('div', { class: 'quiz' + (isChallenge ? ' challenge' : '') });
    main.appendChild(root);
    var cleanup = null;

    function restart(ids) {
      st = sessions[cfg.key] = newState(lesson, cfg, ids);
      render(true);
      window.scrollTo({ top: 0 });
    }

    /** Quiz title with the "⋯" progress menu (clear scores / restart lesson). */
    function titleRow() {
      var row = h('div', { class: 'quiz-title-row' },
        h('h2', { class: 'section-title' }, t(isChallenge ? 'quiz.challengeTitle' : 'quiz.title', { n: lesson.code || lesson.id })));
      var menu = GT.W.Reset.menu(lesson, {
        onQuiz: function () { if (!isChallenge) restart(); else render(false); },
        onChallenge: function () { if (isChallenge) restart(); else render(false); },
        onLesson: function () { location.hash = '#/lesson/' + lesson.id + '/1'; }
      });
      if (menu) {
        row.appendChild(h('span', { class: 'spacer' }));
        row.appendChild(menu);
      }
      return row;
    }

    function render(animate) {
      if (cleanup) { try { cleanup(); } catch (e) { console.error(e); } cleanup = null; }
      GT.audio.stop();
      util.clear(root);
      if (st.phase === 'setup') renderSetup(animate);
      else if (st.phase === 'done') renderResults(animate);
      else renderQuestion(animate);
    }

    /** Challenge start screen: choose how many questions. */
    function renderSetup(animate) {
      root.appendChild(titleRow());
      var total = cfg.pool.length;
      var prog = GT.progress.get(lesson.id);
      var card = h('div', { class: 'quiz-card challenge-setup' + (animate ? ' enter' : '') });
      card.appendChild(h('div', { class: 'big', 'aria-hidden': 'true' }, '🏆'));
      card.appendChild(h('h3', null, t('quiz.challengeHead', { total: total })));
      card.appendChild(h('p', { class: 'rich', html: util.rich(t('quiz.challengeIntro', { total: total })) }));
      var sizes = CHALLENGE_SIZES.filter(function (n) { return n < total; }).concat([total]);
      var pick = h('div', { class: 'challenge-sizes', role: 'group', 'aria-label': t('quiz.challengePick') });
      sizes.forEach(function (n, i) {
        var all = n === total;
        var b = h('button', { type: 'button', class: 'size-btn' + (all ? ' all' : '') },
          h('b', null, String(n)),
          h('span', null, all ? t('quiz.challengeAll') : t('quiz.challengeN', { n: n })),
          h('small', null, t('quiz.challengeMinutes', { m: Math.max(1, Math.round(n * 0.6)) })));
        b.addEventListener('click', function () { GT.audio.sfx('tap'); restart(draw(cfg, n)); });
        pick.appendChild(b);
        if (i === 0) setTimeout(function () { if (document.contains(b)) b.focus({ preventScroll: true }); }, 0);
      });
      card.appendChild(h('div', { class: 'muted small', style: { margin: '14px 0 8px', fontWeight: '700' } }, t('quiz.challengePick')));
      card.appendChild(pick);
      if (prog.challengeBest !== undefined) {
        card.appendChild(h('p', { class: 'muted small', style: { marginTop: '14px' } }, '⭐ ' + t('quiz.challengeBest', { n: prog.challengeBest })));
      }
      card.appendChild(h('div', { class: 'row center', style: { marginTop: '16px' } },
        h('a', { class: 'btn btn-ghost', href: '#/lesson/' + lesson.id + '/quiz' }, '✎ ' + t('quiz.backToQuiz')),
        h('a', { class: 'btn btn-ghost', href: '#/lesson/' + lesson.id + '/1' }, '📖 ' + t('quiz.review'))));
      root.appendChild(card);
    }

    function renderQuestion(animate) {
      var qs = questionsOf(cfg, st);
      var q = qs[st.idx];
      var base = lesson.key + '.' + cfg.ns + '.' + q.id;

      root.appendChild(titleRow());
      if (st.idx === 0 && st.phase === 'answer') {
        var intro = h('p', { class: 'muted' }, t(isChallenge ? 'quiz.challengeStart' : 'quiz.intro', { total: qs.length }));
        if (!isChallenge && entry.challenge) {
          intro.appendChild(document.createTextNode(' '));
          intro.appendChild(h('a', { class: 'challenge-link', href: '#/lesson/' + lesson.id + '/challenge' }, t('quiz.challengeTeaser', { total: entry.challenge })));
        }
        root.appendChild(intro);
      }
      root.appendChild(h('div', { class: 'quiz-head' },
        h('div', { class: 'progress' }, h('i', { style: { width: (st.idx / qs.length * 100) + '%' } })),
        h('div', { class: 'count muted small' }, t('quiz.progress', { n: st.idx + 1, total: qs.length }))));

      var card = h('div', { class: 'quiz-card' + (animate ? ' enter' : '') });
      card.appendChild(h('div', { class: 'q-type' }, (TYPE_ICON[q.type] || '') + ' ' + t('quiz.types.' + q.type)));
      card.appendChild(h('div', { class: 'q-prompt rich', html: util.rich(t(base + '.prompt')) }));
      var body = h('div', { class: 'q-body' });
      var fbBox = h('div', { 'aria-live': 'polite' });
      var hint = h('span', { class: 'muted small spacer' });
      var btn = h('button', { type: 'button', class: 'btn btn-primary btn-lg' });
      card.appendChild(body);
      card.appendChild(fbBox);
      card.appendChild(h('div', { class: 'q-actions' }, hint, btn));
      root.appendChild(card);

      var ctl = TYPES[q.type]({
        body: body, q: q, base: base, st: st, lesson: lesson, hint: hint,
        changed: paintBtn,
        locked: function () { return st.phase !== 'answer'; }
      });
      cleanup = ctl.destroy || null;

      function paintBtn() {
        if (st.phase === 'answer') {
          btn.textContent = t('quiz.check');
          btn.disabled = !ctl.complete();
        } else {
          btn.textContent = st.idx === qs.length - 1 ? t('quiz.finish') : t('quiz.next');
          btn.disabled = false;
        }
      }
      function showFeedback(ok) {
        hint.textContent = '';
        util.clear(fbBox);
        fbBox.appendChild(h('div', { class: 'q-feedback ' + (ok ? 'ok' : 'bad') },
          h('div', { class: 'big', 'aria-hidden': 'true' }, ok ? '✅' : '💡'),
          h('div', null,
            h('div', { class: 'title' }, ok ? t('quiz.correct') : t('quiz.incorrect')),
            h('div', { class: 'rich', html: util.rich(t(base + '.explain')) }))));
      }
      btn.addEventListener('click', function () {
        if (st.phase === 'answer') {
          if (!ctl.complete()) return;
          var ok = ctl.check();
          st.results[q.id] = ok;
          st.phase = 'feedback';
          GT.audio.sfx(ok ? 'correct' : 'wrong');
          ctl.reveal();
          showFeedback(ok);
          paintBtn();
          btn.focus();
        } else {
          st.idx++;
          if (st.idx >= qs.length) { st.phase = 'done'; finish(); }
          else st.phase = 'answer';
          render(true);
          window.scrollTo({ top: 0, behavior: util.reducedMotion ? 'auto' : 'smooth' });
        }
      });

      if (st.phase === 'feedback') { ctl.reveal(); showFeedback(!!st.results[q.id]); }
      paintBtn();
    }

    function finish() {
      var qs = questionsOf(cfg, st);
      var n = qs.filter(function (q) { return st.results[q.id]; }).length;
      var pct = Math.round(n / qs.length * 100);
      var prev = GT.progress.get(lesson.id);
      var bestKey = isChallenge ? 'challengeBest' : 'quizBest';
      st.score = {
        n: n, total: qs.length, pct: pct,
        newBest: prev[bestKey] !== undefined && pct > prev[bestKey],
        best: Math.max(prev[bestKey] || 0, pct),
        celebrated: false
      };
      if (isChallenge) {
        // The challenge never changes completion — that comes from the lesson quiz.
        GT.progress.save(lesson.id, { challengeBest: st.score.best, challengeLast: pct });
      } else {
        GT.progress.save(lesson.id, {
          quizBest: st.score.best, quizLast: pct,
          completed: !!prev.completed || pct >= 60
        });
      }
    }

    function renderResults(animate) {
      var sc = st.score;
      var qs = questionsOf(cfg, st);
      root.appendChild(titleRow());
      var card = h('div', { class: 'quiz-card results' + (animate ? ' enter' : '') });

      var R = 70, C = 2 * Math.PI * R;
      var val = S('circle', { class: 'val', cx: 85, cy: 85, r: R, 'stroke-dasharray': C.toFixed(1), 'stroke-dashoffset': C.toFixed(1) });
      if (sc.pct < 60) val.style.stroke = 'var(--c-orbit)';
      var ring = h('div', { class: 'ring' },
        S('svg', { viewBox: '0 0 170 170' }, S('circle', { class: 'track', cx: 85, cy: 85, r: R }), val),
        h('div', { class: 'txt' }, h('b', null, sc.pct + '%'), h('span', null, t('quiz.score', { n: sc.n, total: sc.total }))));
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { val.setAttribute('stroke-dashoffset', (C * (1 - sc.pct / 100)).toFixed(1)); });
      });

      var stars = sc.pct >= 90 ? 3 : sc.pct >= 70 ? 2 : sc.pct >= 40 ? 1 : 0;
      var starEl = h('div', { class: 'stars', 'aria-label': stars + ' / 3' });
      for (var i = 0; i < 3; i++) starEl.appendChild(h('span', { class: i < stars ? '' : 'off' }, '⭐'));
      var tier = sc.pct === 100 ? 'perfect' : sc.pct >= 75 ? 'great' : sc.pct >= 50 ? 'ok' : 'low';

      card.appendChild(h('h3', { style: { margin: '0 0 4px', fontSize: '24px' } }, t(isChallenge ? 'quiz.challengeDone' : 'quiz.resultsTitle')));
      card.appendChild(ring);
      card.appendChild(starEl);
      card.appendChild(h('p', { style: { fontSize: '17px', margin: '4px 0' } }, t('quiz.msg.' + tier)));
      card.appendChild(h('p', { class: 'muted small' },
        sc.newBest ? '🏆 ' + t('quiz.newBest') : t('quiz.best', { n: sc.best })));

      // Long rounds: list only the missed questions first (with a "show all" toggle).
      var long = qs.length > 15;
      var missed = qs.filter(function (q) { return !st.results[q.id]; }).length;
      var list = h('ul', { class: 'review-list' + (long ? ' missed-only' : ''), 'aria-label': t('quiz.yourAnswers') });
      qs.forEach(function (q, idx) {
        var ok = !!st.results[q.id];
        var txt = GT.plain(t(lesson.key + '.' + cfg.ns + '.' + q.id + '.prompt'));
        if (txt.length > 96) txt = txt.slice(0, 94) + '…';
        list.appendChild(h('li', { class: ok ? 'ok' : 'bad' },
          h('span', { class: 'mark', 'aria-hidden': 'true' }, ok ? '✓' : '✗'),
          h('span', { class: 'muted' }, (idx + 1) + '.'),
          h('span', null, txt)));
      });
      var heading = h('h4', { style: { textAlign: 'left', margin: '18px 0 0' } },
        long ? (missed ? t('quiz.missedTitle', { n: missed }) : t('quiz.allRight')) : t('quiz.yourAnswers'));
      card.appendChild(heading);
      card.appendChild(list);
      if (long) {
        var toggle = h('button', { type: 'button', class: 'btn btn-ghost btn-sm review-toggle' }, t('quiz.showAll', { n: qs.length }));
        toggle.addEventListener('click', function () {
          var showAll = list.classList.toggle('missed-only') === false;
          toggle.textContent = showAll ? t('quiz.showMissed') : t('quiz.showAll', { n: qs.length });
          heading.textContent = showAll ? t('quiz.yourAnswers') : (missed ? t('quiz.missedTitle', { n: missed }) : t('quiz.allRight'));
        });
        card.appendChild(toggle);
      }

      var retry = h('button', { type: 'button', class: 'btn btn-primary' }, '↻ ' + t(isChallenge ? 'quiz.challengeAgain' : 'quiz.retry'));
      retry.addEventListener('click', function () { restart(isChallenge ? draw(cfg, st.size) : null); });
      var actions = h('div', { class: 'row center' }, retry);
      if (isChallenge) {
        var other = h('button', { type: 'button', class: 'btn' }, '🔢 ' + t('quiz.challengeOther'));
        other.addEventListener('click', function () { restart(); });
        actions.appendChild(other);
      }
      actions.appendChild(h('a', { class: 'btn', href: '#/lesson/' + lesson.id + '/1' }, '📖 ' + t('quiz.review')));
      actions.appendChild(h('a', { class: 'btn btn-ghost', href: '#/' }, t('quiz.home')));
      card.appendChild(actions);
      if (!isChallenge && entry.challenge) {
        card.appendChild(h('a', { class: 'challenge-cta', href: '#/lesson/' + lesson.id + '/challenge' },
          h('span', { class: 'big', 'aria-hidden': 'true' }, '🏆'),
          h('span', null, h('b', null, t('quiz.challengeCta', { total: entry.challenge })), h('small', null, t('quiz.challengeCtaSub'))),
          h('span', { class: 'ico', 'aria-hidden': 'true' }, '→')));
      }
      root.appendChild(card);

      if (animate && !sc.celebrated) {
        sc.celebrated = true;
        GT.audio.sfx('done');
        if (sc.pct >= 70) util.confetti();
      }
    }

    render(true);

    return {
      relang: function () { render(false); },
      destroy: function () {
        if (cleanup) cleanup();
        GT.audio.stop();
        root.remove();
      }
    };
  }

  function sessionKeys(id, mode) {
    id = String(id);
    if (mode === 'quiz') return [id];
    if (mode === 'challenge') return [id + ':challenge'];
    return [id, id + ':challenge'];
  }

  GT.QuizView = {
    mount: mount,
    /** Forget in-progress attempts: (id, 'quiz' | 'challenge' | undefined = both), or every attempt (null). */
    resetSession: function (id, mode) {
      if (id === null || id === undefined) { sessions = {}; return; }
      sessionKeys(id, mode).forEach(function (k) { delete sessions[k]; });
    },
    /** Is there an unfinished attempt with at least one answer? mode: 'quiz' | 'challenge' | undefined = either */
    hasSession: function (id, mode) {
      return sessionKeys(id, mode).some(function (k) {
        var s = sessions[k];
        return !!s && s.phase !== 'done' && s.phase !== 'setup' && (s.idx > 0 || Object.keys(s.responses).length > 0);
      });
    }
  };
})();
