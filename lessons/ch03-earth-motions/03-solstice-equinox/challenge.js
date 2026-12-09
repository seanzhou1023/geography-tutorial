/*
 * Lesson 3.3 · Solstices & Equinoxes — challenge bank (50 extra questions).
 * Loaded on demand from #/lesson/3-3/challenge, after lesson.js.
 * Texts: challenge.<lang>.js under l3_3.challenge.<id>. For choice questions the
 * correct option is listed first (options are shuffled on screen).
 *
 * Mix: warm-ups (c1–c8), lines & latitudes (c9–c16), noon Sun height (c17–c26),
 * daylight (c27–c33), Sun path & shadows (c34–c38), southern hemisphere & distance (c39–c43),
 * diagrams (c44–c48), matching (c49–c50).
 */
(function () {
  'use strict';
  var GT = window.GT;
  var E = GT.Earth;
  var util = GT.util;
  var t = GT.t;
  var K = 'l3_3';
  var lesson = GT.lessons['3-3'];

  function tk(key) { return t(K + '.' + key); }
  function mainQ(id) { return lesson.quiz.filter(function (q) { return q.id === id; })[0]; }

  // Diagrams borrowed from the lesson quiz (same views, new questions).
  var orbitReversed = mainQ('q1').diagram;   // orbit drawn the other way round, Earths lettered A–D
  var globeDecember = mainQ('q7').diagram;   // globe on the December solstice, lines unlabeled

  function skyDiagram(decl) {
    return function (host) {
      return E.sky(host, {
        lat: 40, paths: [{ id: decl > 0 ? 'jun' : 'dec', decl: decl }], active: decl > 0 ? 'jun' : 'dec',
        time: null, trail: true, noonTags: false,
        names: { N: tk('words.N'), E: tk('words.E'), S: tk('words.S'), W: tk('words.W') }
      });
    };
  }
  function skyPlay(decl) {
    return function (view, done) {
      var H0 = E.sunriseHA(40, decl), tm = -H0;
      return util.loop(function (dt) {
        tm += dt * (2 * H0) / 6;
        if (tm > H0) { view.setTime(H0 - 0.01); return false; }
        view.setTime(tm);
      }, done);
    };
  }

  GT.registerChallenge('3-3', [
    // warm-ups
    { id: 'c1', type: 'choice', answer: 0 },
    { id: 'c2', type: 'choice', answer: 0 },
    { id: 'c3', type: 'truefalse', answer: true },
    { id: 'c4', type: 'choice', answer: 0 },
    { id: 'c5', type: 'truefalse', answer: true },
    { id: 'c6', type: 'choice', answer: 0 },
    { id: 'c7', type: 'truefalse', answer: true },
    { id: 'c8', type: 'choice', answer: 0 },
    // lines & latitudes
    { id: 'c9', type: 'choice', answer: 0 },
    { id: 'c10', type: 'choice', answer: 0 },
    { id: 'c11', type: 'choice', answer: 0 },
    { id: 'c12', type: 'truefalse', answer: false },
    { id: 'c13', type: 'choice', answer: 0 },
    { id: 'c14', type: 'choice', answer: 0 },
    { id: 'c15', type: 'multi', answers: [0, 1, 2] },
    { id: 'c16', type: 'choice', answer: 0 },
    // noon Sun height
    { id: 'c17', type: 'choice', answer: 0 },
    { id: 'c18', type: 'choice', answer: 0 },
    { id: 'c19', type: 'choice', answer: 0 },
    { id: 'c20', type: 'choice', answer: 0 },
    { id: 'c21', type: 'choice', answer: 0 },
    { id: 'c22', type: 'choice', answer: 0 },
    { id: 'c23', type: 'choice', answer: 0 },
    { id: 'c24', type: 'choice', answer: 0 },
    { id: 'c25', type: 'choice', answer: 0 },
    { id: 'c26', type: 'choice', answer: 0 },
    // daylight
    { id: 'c27', type: 'choice', answer: 0 },
    { id: 'c28', type: 'multi', answers: [0, 1] },
    { id: 'c29', type: 'choice', answer: 0 },
    { id: 'c30', type: 'truefalse', answer: true },
    { id: 'c31', type: 'choice', answer: 0 },
    { id: 'c32', type: 'choice', answer: 0 },
    { id: 'c33', type: 'truefalse', answer: true },
    // Sun path & shadows
    { id: 'c34', type: 'choice', answer: 0 },
    { id: 'c35', type: 'choice', answer: 0 },
    { id: 'c36', type: 'choice', answer: 0 },
    { id: 'c37', type: 'choice', answer: 0 },
    { id: 'c38', type: 'truefalse', answer: true },
    // southern hemisphere & distance
    { id: 'c39', type: 'choice', answer: 0 },
    { id: 'c40', type: 'choice', answer: 0 },
    { id: 'c41', type: 'choice', answer: 0 },
    { id: 'c42', type: 'truefalse', answer: true },
    { id: 'c43', type: 'multi', answers: [0, 1] },
    // diagrams
    { id: 'c44', type: 'hotspot', answer: 'dec', diagram: orbitReversed },
    { id: 'c45', type: 'hotspot', answer: 'cancer', diagram: globeDecember },
    { id: 'c46', type: 'hotspot', answer: 'arctic', diagram: globeDecember },
    { id: 'c47', type: 'watch', answer: 0, diagram: skyDiagram(-E.TILT), play: skyPlay(-E.TILT) },
    { id: 'c48', type: 'watch', answer: 0, diagram: skyDiagram(E.TILT), play: skyPlay(E.TILT) },
    // matching
    { id: 'c49', type: 'match' },
    { id: 'c50', type: 'match' }
  ]);
})();
