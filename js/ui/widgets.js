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

  GT.W = {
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
