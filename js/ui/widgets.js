/*
 * widgets.js — reusable interactive building blocks for lessons and quizzes.
 */
(function () {
  'use strict';
  var GT = window.GT;
  var util = GT.util;
  var h = util.h;
  var t = GT.t;

  function button(label, onClick, cls, icon) {
    var b = h('button', { type: 'button', class: 'btn ' + (cls || '') });
    if (icon) b.appendChild(h('span', { class: 'ico', 'aria-hidden': 'true' }, icon));
    b.appendChild(h('span', { class: 'lbl' }, label));
    b.addEventListener('click', onClick);
    return b;
  }
  /** Change a W.button's label / icon in place. */
  function relabel(b, label, icon) {
    var l = b.querySelector('.lbl'), i = b.querySelector('.ico');
    if (l && label !== undefined) l.textContent = label;
    if (i && icon !== undefined) i.textContent = icon;
  }

  /**
   * A Play/Stop toggle button.
   * o.start(onEnd) must start an animation and return a handle { stop(), playing }.
   */
  function playToggle(o) {
    var btn = h('button', { type: 'button', class: 'btn ' + (o.className || '') });
    var handle = null;
    function paint(playing) {
      btn.classList.toggle('is-playing', playing);
      util.clear(btn);
      btn.appendChild(h('span', { class: 'ico', 'aria-hidden': 'true' }, playing ? (o.stopIcon || '❚❚') : (o.icon || '▶')));
      btn.appendChild(h('span', { class: 'lbl' }, playing ? (o.stopLabel || t('ui.pause')) : (o.label || t('ui.play'))));
    }
    btn.addEventListener('click', function () {
      if (handle && handle.playing) { handle.stop(); return; }
      GT.audio.unlock();
      if (o.onStart) o.onStart();
      handle = o.start(function (res) {
        handle = null;
        paint(false);
        if (o.onEnd) o.onEnd(res || {});
      });
      paint(!!(handle && handle.playing !== false));
    });
    paint(false);
    return {
      el: btn,
      stop: function () { if (handle && handle.playing) handle.stop(); },
      start: function () { if (!(handle && handle.playing)) btn.click(); },
      get playing() { return !!(handle && handle.playing); }
    };
  }

  /** Segmented button group. items: [{ value, label, part? }] */
  function segmented(items, value, onChange, o) {
    o = o || {};
    var el = h('div', { class: 'seg', role: 'group' });
    if (o.label) el.setAttribute('aria-label', o.label);
    if (o.pc) el.style.setProperty('--pc', o.pc);
    var buttons = items.map(function (it) {
      var b = h('button', { type: 'button', 'aria-pressed': String(it.value === value), 'data-part': it.part || null }, it.label);
      b.addEventListener('click', function () { set(it.value); onChange(it.value); });
      el.appendChild(b);
      return b;
    });
    function set(v) {
      value = v;
      items.forEach(function (it, i) { buttons[i].setAttribute('aria-pressed', String(it.value === v)); });
    }
    return { el: el, set: set, buttons: buttons, get value() { return value; } };
  }

  /**
   * Small inline multiple-choice check with instant feedback.
   * o: { question, options: [{label, correct}], right, wrong, onDone }
   */
  function miniChoice(o) {
    var el = h('div', { class: 'mini-q' });
    if (o.question) el.appendChild(h('div', { class: 'q', html: util.richInline(o.question) }));
    var opts = h('div', { class: 'opts' });
    var fb = h('div', { class: 'feedback-line', role: 'status', 'aria-live': 'polite' });
    var done = false;
    o.options.forEach(function (opt) {
      var b = h('button', { type: 'button', class: 'opt', html: util.richInline(opt.label) });
      b.addEventListener('click', function () {
        if (done) return;
        if (opt.correct) {
          done = true;
          b.classList.add('right');
          opts.querySelectorAll('.opt').forEach(function (x) { x.disabled = true; });
          fb.className = 'feedback-line ok';
          fb.innerHTML = '✓ ' + util.richInline(o.right || t('ui.correct'));
          GT.audio.sfx('correct');
          if (o.onDone) o.onDone(true);
        } else {
          b.classList.remove('wrong');
          void b.offsetWidth;
          b.classList.add('wrong');
          fb.className = 'feedback-line bad';
          fb.innerHTML = '✗ ' + util.richInline(o.wrong || t('ui.tryAgain'));
          GT.audio.sfx('wrong');
        }
      });
      opts.appendChild(b);
    });
    el.appendChild(opts);
    el.appendChild(fb);
    return { el: el };
  }

  /** A paper panel that hosts a diagram. Returns { panel, host, tools }. */
  function diagramPanel(parent, o) {
    o = o || {};
    var panel = h('div', { class: 'panel paper' + (o.className ? ' ' + o.className : '') });
    if (o.title) panel.appendChild(h('h4', { html: util.richInline(o.title) }));
    var host = h('div', { class: 'diagram-host' });
    panel.appendChild(host);
    var tools = h('div', { class: 'panel-tools' });
    panel.appendChild(tools);
    parent.appendChild(panel);
    return { panel: panel, host: host, tools: tools };
  }

  /** Tooltip anchored on an SVG-space rect of a diagram view. */
  function tip(host, view, rect, content, o) {
    o = o || {};
    clearTips(host);
    if (!rect) return null;
    var px = view.toPixels(rect, host);
    var below = o.below !== undefined ? o.below : px.y < 90;
    var el = h('div', { class: 'tip' + (below ? ' below' : ''), role: 'status' });
    if (o.part) el.setAttribute('data-part', o.part);
    el.innerHTML = content;
    var hostW = host.clientWidth;
    var x = px.x + px.w / 2;
    x = Math.max(135, Math.min(hostW - 135, x));
    el.style.left = x + 'px';
    el.style.top = (below ? px.y + px.h : px.y) + 'px';
    host.appendChild(el);
    return el;
  }
  function clearTips(host) { host.querySelectorAll('.tip').forEach(function (el) { el.remove(); }); }

  /** Coloured label pinned above an SVG-space rect. */
  function pin(host, view, rect, text, part) {
    if (!rect) return null;
    var px = view.toPixels(rect, host);
    var el = h('div', { class: 'pin', 'data-part': part }, text);
    el.style.left = (px.x + px.w / 2) + 'px';
    el.style.top = (px.y - 6) + 'px';
    host.appendChild(el);
    return el;
  }

  /** Range slider with a heading and a live value. o: { label, min, max, step, value, onInput, ticks: [] } */
  function slider(o) {
    var val = h('b', { 'aria-live': 'polite' });
    var input = h('input', { type: 'range', min: o.min, max: o.max, step: o.step || 1, value: o.value, 'aria-label': o.label });
    var head = h('div', { class: 'slider-head' }, h('span', null, o.label), val);
    var el = h('div', { class: 'slider-block' }, head, input);
    if (o.ticks) el.appendChild(h('div', { class: 'slider-ticks', 'aria-hidden': 'true' }, o.ticks.map(function (x) { return h('span', null, x); })));
    function show(v) { val.textContent = o.format ? o.format(v) : String(v); }
    input.addEventListener('input', function () { var v = +input.value; show(v); if (o.onInput) o.onInput(v); });
    show(+o.value);
    return {
      el: el, input: input, head: head,
      set: function (v) { input.value = v; show(+input.value); },
      get value() { return +input.value; },
      refresh: function () { show(+input.value); }
    };
  }

  /** Labelled read-out pill. */
  function readout(label, part) {
    var v = h('span', { class: 'v' }, '—');
    var k = h('span', { class: 'k' }, label);
    var el = h('div', { class: 'readout', 'data-part': part || null }, k, v);
    return {
      el: el,
      setLabel: function (text) { k.textContent = text; },
      setPart: function (p) { if (p) el.setAttribute('data-part', p); else el.removeAttribute('data-part'); },
      set: function (text, flash) {
        if (v.textContent === String(text)) return;
        v.textContent = text;
        if (flash) { el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); }
      }
    };
  }

  /** 24-hour day / night bar centred on noon. */
  function dayBar(o) {
    o = o || {};
    var fill = h('i');
    var cap = h('div', { class: 'cap' });
    var el = h('div', { class: 'daybar' },
      h('div', { class: 'bar' }, fill, h('span', { class: 'noon' })),
      h('div', { class: 'scale', 'aria-hidden': 'true' }, ['0:00', '6:00', '12:00', '18:00', '24:00'].map(function (x) { return h('span', null, x); })),
      cap);
    return {
      el: el,
      set: function (hours, caption) {
        var w = Math.max(0, Math.min(24, hours)) / 24 * 100;
        fill.style.left = (50 - w / 2) + '%';
        fill.style.width = w + '%';
        util.clear(cap);
        if (caption) cap.innerHTML = caption;
      }
    };
  }

  /** Flip cards. cards: [{ tag, tagClass, front, back }] */
  function flipCards(cards, tapLabel) {
    var wrap = h('div', { class: 'cards' });
    cards.forEach(function (c) {
      var card = h('button', { type: 'button', class: 'flip', 'aria-pressed': 'false' },
        h('div', { class: 'inner' },
          h('div', { class: 'face front' },
            c.tag ? h('div', { class: 'tag' + (c.tagClass ? ' ' + c.tagClass : '') }, c.tag) : null,
            h('div', { class: 'src', html: util.richInline(c.front) }),
            h('div', { class: 'tap' }, tapLabel || '')),
          h('div', { class: 'face back rich', html: util.rich(c.back) })));
      card.addEventListener('click', function () {
        var f = card.classList.toggle('is-flipped');
        card.setAttribute('aria-pressed', String(f));
        GT.audio.sfx('tap');
      });
      wrap.appendChild(card);
    });
    return wrap;
  }

  /**
   * Confirmation dialog. Returns a Promise<boolean>.
   * o: { title, message, confirmLabel, cancelLabel, danger }
   * Esc, the backdrop and Cancel all cancel; focus starts on Cancel (safer for destructive actions).
   */
  function confirmDialog(o) {
    return new Promise(function (resolve) {
      var opener = document.activeElement;
      var titleId = 'dlg-' + Date.now();
      var cancel = h('button', { type: 'button', class: 'btn' }, o.cancelLabel || t('ui.cancel'));
      var ok = h('button', { type: 'button', class: 'btn ' + (o.danger ? 'btn-danger' : 'btn-primary') }, o.confirmLabel || t('ui.confirm'));
      var box = h('div', { class: 'modal', role: 'alertdialog', 'aria-modal': 'true', 'aria-labelledby': titleId },
        h('h3', { id: titleId }, o.title),
        o.message ? h('div', { class: 'rich', html: util.rich(o.message) }) : null,
        h('div', { class: 'modal-actions' }, cancel, ok));
      var backdrop = h('div', { class: 'modal-backdrop' }, box);
      function close(result) {
        document.removeEventListener('keydown', onKey, true);
        backdrop.classList.add('closing');
        setTimeout(function () { backdrop.remove(); }, util.reducedMotion ? 0 : 160);
        if (opener && opener.focus && document.contains(opener)) opener.focus();
        resolve(result);
      }
      function onKey(ev) {
        if (ev.key === 'Escape') { ev.preventDefault(); close(false); }
        if (ev.key === 'Tab') { // keep focus inside the dialog
          var f = [cancel, ok];
          var i = f.indexOf(document.activeElement);
          ev.preventDefault();
          f[(i + (ev.shiftKey ? f.length - 1 : 1)) % f.length].focus();
        }
      }
      cancel.addEventListener('click', function () { close(false); });
      ok.addEventListener('click', function () { close(true); });
      backdrop.addEventListener('click', function (ev) { if (ev.target === backdrop) close(false); });
      document.addEventListener('keydown', onKey, true);
      document.body.appendChild(backdrop);
      cancel.focus();
    });
  }

  /**
   * Small popover menu attached to a trigger button.
   * items: [{ label, icon, danger, disabled, note, onSelect }], or a function returning them
   * (called each time the menu opens, so states are always current).
   * Closes on outside click, Esc or selection.
   */
  function popMenu(trigger, items) {
    var menu = h('div', { class: 'pop-menu', role: 'menu' });
    var open = false;
    function build() {
      util.clear(menu);
      (typeof items === 'function' ? items() : items).forEach(function (it) {
        var b = h('button', {
          type: 'button', role: 'menuitem', class: 'pop-item' + (it.danger ? ' danger' : ''),
          disabled: !!it.disabled, 'aria-disabled': it.disabled ? 'true' : null
        },
        it.icon ? h('span', { class: 'ico', 'aria-hidden': 'true' }, it.icon) : null,
        h('span', { class: 'pop-text' }, it.label, it.note ? h('small', null, it.note) : null));
        b.addEventListener('click', function (ev) {
          ev.preventDefault(); ev.stopPropagation();
          if (it.disabled) return;
          hide();
          it.onSelect();
        });
        menu.appendChild(b);
      });
    }
    function onDoc(ev) { if (!menu.contains(ev.target) && ev.target !== trigger) hide(); }
    function onKey(ev) { if (ev.key === 'Escape') { hide(); trigger.focus(); } }
    function show() {
      build();
      open = true;
      menu.classList.add('open');
      trigger.setAttribute('aria-expanded', 'true');
      document.addEventListener('click', onDoc, true);
      document.addEventListener('keydown', onKey);
      var first = menu.querySelector('button:not([disabled])');
      if (first) first.focus();
    }
    function hide() {
      if (!open) return;
      open = false;
      menu.classList.remove('open');
      trigger.setAttribute('aria-expanded', 'false');
      document.removeEventListener('click', onDoc, true);
      document.removeEventListener('keydown', onKey);
    }
    trigger.setAttribute('aria-haspopup', 'menu');
    trigger.setAttribute('aria-expanded', 'false');
    trigger.addEventListener('click', function (ev) { ev.preventDefault(); ev.stopPropagation(); if (open) hide(); else show(); });
    return { el: menu, hide: hide };
  }

  /* ------------------------------------------------------------------ */
  /* Reset actions, shared by the home, lesson and quiz pages.            */
  /* Each one asks for confirmation, clears, shows a toast, then onDone(). */
  /* ------------------------------------------------------------------ */

  // Titles live in the catalog (keyed by catalog key); a lesson's own text key can differ.
  function lessonTitle(l) {
    var entry = (GT.findLesson && GT.findLesson(l.id)) || l;
    return t('catalog.' + entry.key + '.title');
  }

  function askReset(title, message, doClear, onDone) {
    return confirmDialog({ title: title, message: message, confirmLabel: t('reset.confirm'), danger: true })
      .then(function (yes) {
        if (!yes) return false;
        doClear();
        util.toast(t('reset.done'), 'ok');
        if (onDone) onDone();
        return true;
      });
  }

  var Reset = {
    lesson: function (l, onDone) {
      return askReset(t('reset.lessonTitle', { code: l.code }), t('reset.lessonMsg', { title: lessonTitle(l) }),
        function () { GT.progress.clear([l.id], 'all'); }, onDone);
    },
    quiz: function (l, onDone) {
      return askReset(t('reset.quizTitle', { code: l.code }), t('reset.quizMsg', { title: lessonTitle(l) }),
        function () { GT.progress.clear([l.id], 'quiz'); }, onDone);
    },
    challenge: function (l, onDone) {
      return askReset(t('reset.challengeTitle', { code: l.code }), t('reset.challengeMsg', { title: lessonTitle(l) }),
        function () { GT.progress.clear([l.id], 'challenge'); }, onDone);
    },
    chapter: function (ch, onDone) {
      var ids = ch.lessons.filter(function (l) { return !l.soon; }).map(function (l) { return l.id; });
      return askReset(t('reset.chapterTitle', { n: ch.id }), t('reset.chapterMsg', { title: t('chapters.' + ch.key + '.title') }),
        function () { GT.progress.clear(ids, 'all'); }, onDone);
    },
    course: function (onDone) {
      return askReset(t('reset.courseTitle'), t('reset.courseMsg'), function () { GT.progress.clear(null, 'all'); }, onDone);
    },
    /**
     * "⋯" progress menu for one lesson: Restart lesson + Clear quiz score.
     * "Clear quiz score" is always listed, greyed out when there's no quiz score yet.
     * Lessons with a challenge bank also get "Clear challenge score" (same greying rule).
     * o: { onLesson, onQuiz, onChallenge } run after the matching reset. Returns null when there's nothing to reset.
     */
    menu: function (l, o) {
      o = o || {};
      if (!GT.progress.has(l.id)) return null;
      var trigger = h('button', { type: 'button', class: 'card-menu-btn', title: t('reset.menu'), 'aria-label': t('reset.menu') + ': ' + l.code }, '⋯');
      var menu = popMenu(trigger, function () {
        var hasQuiz = GT.progress.has(l.id, 'quiz');
        var items = [
          { label: t('reset.lesson'), icon: '↺', danger: true, onSelect: function () { Reset.lesson(l, o.onLesson); } },
          { label: t('reset.quiz'), icon: '✎', disabled: !hasQuiz, note: hasQuiz ? null : t('reset.noQuiz'),
            onSelect: function () { Reset.quiz(l, o.onQuiz); } }
        ];
        var entry = (GT.findLesson && GT.findLesson(l.id)) || l;
        if (entry.challenge) {
          var hasCh = GT.progress.has(l.id, 'challenge');
          items.push({ label: t('reset.challenge'), icon: '🏆', disabled: !hasCh, note: hasCh ? null : t('reset.noChallenge'),
            onSelect: function () { Reset.challenge(l, o.onChallenge); } });
        }
        return items;
      });
      return h('span', { class: 'menu-anchor' }, trigger, menu.el);
    }
  };


  GT.W = {
    confirm: confirmDialog,
    popMenu: popMenu,
    Reset: Reset,
    button: button,
    relabel: relabel,
    playToggle: playToggle,
    segmented: segmented,
    miniChoice: miniChoice,
    diagramPanel: diagramPanel,
    tip: tip,
    clearTips: clearTips,
    pin: pin,
    slider: slider,
    readout: readout,
    dayBar: dayBar,
    flipCards: flipCards
  };
})();
