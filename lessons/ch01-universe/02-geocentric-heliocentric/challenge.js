/*
 * Lesson 1.2 · Geocentric vs. Heliocentric — challenge bank (50 extra questions).
 * Loaded on demand from #/lesson/1-2/challenge, after lesson.js.
 * Texts: challenge.<lang>.js under l1_2.challenge.<id>. For choice questions the
 * correct option is listed first (options are shuffled on screen).
 *
 * Mix: the two models (c1–c7), why people believed Earth was the center (c8–c10),
 * Aristotle (c11–c15), Ptolemy & Mars (c16–c23), Copernicus (c24–c30), Galileo (c31–c36),
 * history (c37–c42), diagrams (c43–c48), matching (c49–c50).
 */
(function () {
  'use strict';
  var GT = window.GT;
  var C = GT.Cosmos;
  var util = GT.util;
  var t = GT.t;
  var K = 'l1_2';

  function tk(key) { return t(K + '.' + key); }
  function planets() { return tk('planets'); }
  function model(mode) {
    return function (host) { return C.models(host, { mode: mode, t: 0.15, names: planets(), labels: false }); };
  }

  GT.registerChallenge('1-2', [
    // the two models
    { id: 'c1', type: 'choice', answer: 0 },
    { id: 'c2', type: 'choice', answer: 0 },
    { id: 'c3', type: 'truefalse', answer: true },
    { id: 'c4', type: 'choice', answer: 0 },
    { id: 'c5', type: 'choice', answer: 0 },
    { id: 'c6', type: 'truefalse', answer: false },
    { id: 'c7', type: 'choice', answer: 0 },
    // why people believed Earth was the center
    { id: 'c8', type: 'multi', answers: [0, 1, 2] },
    { id: 'c9', type: 'choice', answer: 0 },
    { id: 'c10', type: 'choice', answer: 0 },
    // Aristotle
    { id: 'c11', type: 'choice', answer: 0 },
    { id: 'c12', type: 'choice', answer: 0 },
    { id: 'c13', type: 'choice', answer: 0 },
    { id: 'c14', type: 'truefalse', answer: false },
    { id: 'c15', type: 'choice', answer: 0 },
    // Ptolemy & Mars
    { id: 'c16', type: 'choice', answer: 0 },
    { id: 'c17', type: 'choice', answer: 0 },
    { id: 'c18', type: 'choice', answer: 0 },
    { id: 'c19', type: 'choice', answer: 0 },
    { id: 'c20', type: 'choice', answer: 0 },
    { id: 'c21', type: 'choice', answer: 0 },
    { id: 'c22', type: 'truefalse', answer: true },
    { id: 'c23', type: 'choice', answer: 0 },
    // Copernicus
    { id: 'c24', type: 'choice', answer: 0 },
    { id: 'c25', type: 'choice', answer: 0 },
    { id: 'c26', type: 'truefalse', answer: true },
    { id: 'c27', type: 'choice', answer: 0 },
    { id: 'c28', type: 'choice', answer: 0 },
    { id: 'c29', type: 'choice', answer: 0 },
    { id: 'c30', type: 'multi', answers: [0, 1, 2] },
    // Galileo
    { id: 'c31', type: 'choice', answer: 0 },
    { id: 'c32', type: 'choice', answer: 0 },
    { id: 'c33', type: 'choice', answer: 0 },
    { id: 'c34', type: 'choice', answer: 0 },
    { id: 'c35', type: 'choice', answer: 0 },
    { id: 'c36', type: 'choice', answer: 0 },
    // history
    { id: 'c37', type: 'choice', answer: 0 },
    { id: 'c38', type: 'choice', answer: 0 },
    { id: 'c39', type: 'choice', answer: 0 },
    { id: 'c40', type: 'choice', answer: 0 },
    { id: 'c41', type: 'choice', answer: 0 },
    { id: 'c42', type: 'truefalse', answer: true },
    // diagrams
    { id: 'c43', type: 'hotspot', answer: 'sun', diagram: model('helio') },
    { id: 'c44', type: 'hotspot', answer: 'moon', diagram: model('geo') },
    { id: 'c45', type: 'hotspot', answer: 'earth', diagram: model('helio') },
    {
      id: 'c46', type: 'hotspot', answer: 'deferent',
      diagram: function (host) { return C.epicycle(host, { t: 0.4, names: planets(), labels: false, trailYears: 0 }); }
    },
    {
      id: 'c47', type: 'watch', answer: 0,
      diagram: function (host) {
        return C.overtake(host, { t0: -0.36, t1: 0.36, step: 0.06, names: Object.assign({}, planets(), { stars: tk('slides.copernicus.stars') }) });
      },
      play: function (view, done) {
        var tt = view.range[0];
        return util.loop(function (dt) {
          tt += dt * 0.1;
          view.setTime(tt);
          if (tt >= view.range[1]) return false;
        }, done);
      }
    },
    {
      id: 'c48', type: 'watch', answer: 0,
      diagram: function (host) { return C.jupiter(host, { day: 0, names: { night: tk('slides.galileo.night') } }); },
      play: function (view, done) {
        var day = 0;
        return util.loop(function (dt) {
          day += dt * 1.4;
          view.setTime(day);
          if (day >= 8.9) return false;
        }, done);
      }
    },
    // matching
    { id: 'c49', type: 'match' },
    { id: 'c50', type: 'match' }
  ]);
})();
