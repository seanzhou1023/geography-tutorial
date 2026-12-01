/*
 * audio.js — tiny Web Audio sound effects (tap / correct / wrong / done /
 * chime). No audio files are needed, so the site stays small and works offline.
 * The mute preference is saved in localStorage.
 */
(function () {
  'use strict';
  var GT = window.GT;
  var util = GT.util;

  var ctx = null;
  var master = null;
  var muted = !!util.store.get('muted', false);
  var events = util.emitter();
  // Browsers only allow sound after the user has interacted with the page,
  // so automatic animations stay silent until the first tap / key press.
  var gestured = false;
  function onGesture() { gestured = true; }
  ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) {
    window.addEventListener(ev, onGesture, { capture: true, passive: true });
  });

  function unlock() {
    if (!gestured) return null;
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.7;
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function midiToFreq(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  /** A soft bell-like tone. */
  function tone(midi, start, dur, vel, type) {
    var osc = ctx.createOscillator();
    osc.type = type || 'sine';
    osc.frequency.value = midiToFreq(midi);
    var g = ctx.createGain();
    var peak = 0.28 * (vel === undefined ? 1 : vel);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(peak, start + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, start + Math.max(0.08, dur));
    osc.connect(g);
    g.connect(master);
    osc.start(start);
    osc.stop(start + dur + 0.05);
  }

  function sfx(kind) {
    if (muted || !unlock()) return;
    var t = ctx.currentTime + 0.01;
    if (kind === 'correct') {
      tone(76, t, 0.18, 0.7, 'triangle');
      tone(83, t + 0.1, 0.4, 0.8, 'triangle');
    } else if (kind === 'wrong') {
      tone(52, t, 0.2, 0.6, 'triangle');
      tone(49, t + 0.14, 0.32, 0.6, 'triangle');
    } else if (kind === 'done') {
      [72, 76, 79, 84].forEach(function (m, i) { tone(m, t + i * 0.11, 0.55, 0.75, 'triangle'); });
    } else if (kind === 'chime') {
      tone(88, t, 0.5, 0.35);
      tone(95, t + 0.06, 0.6, 0.25);
    } else {
      tone(84, t, 0.06, 0.35, 'triangle');
    }
  }

  function setMuted(v) {
    muted = !!v;
    util.store.set('muted', muted);
    if (master) master.gain.setTargetAtTime(muted ? 0 : 0.7, ctx.currentTime, 0.02);
    events.emit('mute', muted);
  }

  GT.audio = {
    unlock: unlock,
    sfx: sfx,
    /** Kept for API parity with other tutorials (no long sounds to stop here). */
    stop: function () {},
    get muted() { return muted; },
    setMuted: setMuted,
    onMute: function (fn) { return events.on('mute', fn); }
  };
})();
