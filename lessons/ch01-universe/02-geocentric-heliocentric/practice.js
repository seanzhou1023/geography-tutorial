/*
 * Lesson 1.2 — Extra practice generators (DESIGN.md §4b).
 * Loaded on demand from #/lesson/1-2/practice, after lesson.js; texts in practice.<lang>.js.
 */
(function () {
  'use strict';
  var GT = window.GT;
  var util = GT.util;
  var t = GT.t;
  var K = 'l1_2';
  var lesson = GT.lessons['1-2'];
  var H = lesson.helpers;
  var C = GT.Cosmos;
  var tk = H.tk, planetNames = H.planetNames, SORT_ITEMS = H.SORT_ITEMS, EVENTS = H.EVENTS;

  /* ------------------------------------------------------------------ */
  /* Extra practice: generators (DESIGN.md §4b)                           */
  /* Levels: 1 = basic, 2 = harder, 3 = advanced. Texts: l1_2.practice.*  */
  /* ------------------------------------------------------------------ */

  var P = GT.Practice;
  function pk(key, params) { return tk('practice.' + key, params); }
  var PEOPLE = ['aristotle', 'ptolemy', 'copernicus', 'galileo', 'newton'];
  var HOME = { aristotle: 'greece', ptolemy: 'alexandria', copernicus: 'poland', galileo: 'italy', newton: 'england' };
  var WORKS = [['ptolemy', 'almagest'], ['copernicus', 'revolutions'], ['galileo', 'messenger'], ['galileo', 'dialogue'], ['newton', 'principia']];
  // Timeline years (Aristotle and Ptolemy are approximate: about 350 BC, about AD 150).
  var YEAR = { aristotle: -350, ptolemy: 150, copernicus: 1543, bruno: 1600, telescope: 1609, messenger: 1610, ban: 1616,
    dialogue: 1632, trial: 1633, death: 1642, newton: 1687, apology: 1992 };
  var EXACT = ['copernicus', 'bruno', 'telescope', 'messenger', 'ban', 'dialogue', 'trial', 'death', 'newton', 'apology'];
  var CENTURY = { aristotle: 'c4bc', ptolemy: 'c2', copernicus: 'c16', telescope: 'c17', messenger: 'c17', ban: 'c17',
    dialogue: 'c17', trial: 'c17', death: 'c17', newton: 'c17', apology: 'c20' };   // 1600 (Bruno) left out on purpose
  var CENTURIES = ['c4bc', 'c2', 'c15', 'c16', 'c17', 'c18', 'c20'];
  var EVIDENCE = { helio: ['jupiter', 'venus', 'marsPass', 'gravity'], geo: ['noFeel', 'skyCircles', 'fallCenter', 'epicycles'] };
  function person(id) { return pk('people.' + id); }

  // Hand-written questions (the former challenge bank), grouped by level.
  function Q(id, type, answer, extra) {
    var d = { id: id, type: type };
    if (type === 'multi') d.answers = answer; else if (answer !== undefined) d.answer = answer;
    return Object.assign(d, extra || {});
  }
  function model(mode) {
    return function (host) { return C.models(host, { mode: mode, t: 0.15, names: planetNames(), labels: false }); };
  }
  var FIXED_BASIC = [
    Q('c1', 'choice', 0), Q('c2', 'choice', 0), Q('c3', 'truefalse', true), Q('c4', 'choice', 0), Q('c5', 'choice', 0),
    Q('c7', 'choice', 0), Q('c11', 'choice', 0), Q('c16', 'choice', 0), Q('c24', 'choice', 0), Q('c25', 'choice', 0),
    Q('c31', 'choice', 0), Q('c35', 'choice', 0),
    Q('c43', 'hotspot', 'sun', { diagram: model('helio') }), Q('c49', 'match')
  ];
  var FIXED_HARDER = [
    Q('c6', 'truefalse', false), Q('c8', 'multi', [0, 1, 2]), Q('c9', 'choice', 0), Q('c10', 'choice', 0), Q('c12', 'choice', 0),
    Q('c13', 'choice', 0), Q('c17', 'choice', 0), Q('c18', 'choice', 0), Q('c19', 'choice', 0), Q('c20', 'choice', 0),
    Q('c21', 'choice', 0), Q('c26', 'truefalse', true), Q('c28', 'choice', 0), Q('c32', 'choice', 0), Q('c34', 'choice', 0),
    Q('c36', 'choice', 0), Q('c37', 'choice', 0), Q('c38', 'choice', 0), Q('c39', 'choice', 0), Q('c40', 'choice', 0),
    Q('c42', 'truefalse', true),
    Q('c44', 'hotspot', 'moon', { diagram: model('geo') }),
    Q('c45', 'hotspot', 'earth', { diagram: model('helio') }),
    Q('c46', 'hotspot', 'deferent', { diagram: function (host) { return C.epicycle(host, { t: 0.4, names: planetNames(), labels: false, trailYears: 0 }); } }),
    Q('c50', 'match')
  ];
  var FIXED_ADVANCED = [
    Q('c14', 'truefalse', false), Q('c15', 'choice', 0), Q('c22', 'truefalse', true), Q('c23', 'choice', 0), Q('c27', 'choice', 0),
    Q('c29', 'choice', 0), Q('c30', 'multi', [0, 1, 2]), Q('c33', 'choice', 0), Q('c41', 'choice', 0),
    Q('c47', 'watch', 0, {
      diagram: function (host) {
        return C.overtake(host, { t0: -0.36, t1: 0.36, step: 0.06, names: Object.assign({}, planetNames(), { stars: tk('slides.copernicus.stars') }) });
      },
      play: function (view, done) {
        var tt = view.range[0];
        return util.loop(function (dt) { tt += dt * 0.1; view.setTime(tt); if (tt >= view.range[1]) return false; }, done);
      }
    }),
    Q('c48', 'watch', 0, {
      diagram: function (host) { return C.jupiter(host, { day: 0, names: { night: tk('slides.galileo.night') } }); },
      play: function (view, done) {
        var day = 0;
        return util.loop(function (dt) { day += dt * 1.4; view.setTime(day); if (day >= 8.9) return false; }, done);
      }
    })
  ];

  GT.registerPractice('1-2', [
    /* ---------- level 1 · basic ---------- */
    P.fixed(K, 'fixedBasic', 1, FIXED_BASIC),
    { id: 'term', level: 1, make: function () {
      var term = P.pick(['geo', 'helio', 'epicycle', 'deferent', 'retro']), rev = P.pick([false, true]);
      return P.choice({
        correct: term, others: ['geo', 'helio', 'epicycle', 'deferent', 'retro'], sig: term + rev,
        label: function (id) { return pk(rev ? 'termNames.' + id : 'termDefs.' + id); },
        prompt: function () { return rev ? pk('termRev', { def: pk('termDefs.' + term) }) : pk('term', { term: pk('termNames.' + term) }); },
        explain: function () { return pk('termExplain.' + term); }
      });
    } },
    { id: 'sort', level: 1, make: function () {
      var it = P.pick(SORT_ITEMS);
      return P.choice({
        correct: it[1], others: ['geo', 'helio'], n: 2, sig: it[0],
        label: function (id) { return pk('theory.' + id); },
        prompt: function () { return pk('sort', { item: tk('slides.sort.items.' + it[0]) }); },
        explain: function () { return tk('slides.sort.hints.' + it[0]) + ' ' + pk('sortAnswer.' + it[1]); }
      });
    } },
    { id: 'model', level: 1, make: function () {
      var v = P.pick([['geoCenter', 'earth'], ['helioCenter', 'sun'], ['geoSun', 'earth'], ['helioEarth', 'sun'], ['helioMoon', 'earth'], ['geoMoon', 'earth']]);
      return P.choice({
        correct: v[1], others: ['earth', 'sun', 'moon', 'mars'], sig: v[0],
        label: function (id) { return tk('planets.' + id); },
        prompt: function () { return pk('model.' + v[0]); },
        explain: function () { return pk('modelExplain.' + v[0]); }
      });
    } },
    { id: 'home', level: 1, make: function () {
      var who = P.pick(PEOPLE), rev = P.pick([false, true]);
      if (!rev) {
        return P.choice({
          correct: HOME[who], others: PEOPLE.map(function (p) { return HOME[p]; }), sig: who + rev,
          label: function (id) { return pk('homes.' + id); },
          prompt: function () { return pk('home', { who: person(who) }); },
          explain: function () { return pk('homeExplain', { who: person(who), where: pk('homes.' + HOME[who]), when: pk('lived.' + who) }); }
        });
      }
      return P.choice({
        correct: who, others: PEOPLE, sig: who + rev,
        label: person,
        prompt: function () { return pk('homeRev', { where: pk('homes.' + HOME[who]) }); },
        explain: function () { return pk('homeExplain', { who: person(who), where: pk('homes.' + HOME[who]), when: pk('lived.' + who) }); }
      });
    } },

    /* ---------- level 2 · harder ---------- */
    P.fixed(K, 'fixedHarder', 2, FIXED_HARDER),
    { id: 'work', level: 2, make: function () {
      var w = P.pick(WORKS), rev = P.pick([false, true]);
      if (!rev) {
        var others = WORKS.filter(function (x) { return x[0] !== w[0]; }).map(function (x) { return x[1]; });
        return P.choice({
          correct: w[1], others: others, sig: w[1] + rev,
          label: function (id) { return pk('works.' + id); },
          prompt: function () { return pk('work', { who: person(w[0]) }); },
          explain: function () { return pk('workExplain', { who: person(w[0]), work: pk('works.' + w[1]), year: pk('workYear.' + w[1]) }); }
        });
      }
      return P.choice({
        correct: w[0], others: PEOPLE, sig: w[1] + rev,
        label: person,
        prompt: function () { return pk('workRev', { work: pk('works.' + w[1]) }); },
        explain: function () { return pk('workExplain', { who: person(w[0]), work: pk('works.' + w[1]), year: pk('workYear.' + w[1]) }); }
      });
    } },
    { id: 'lived', level: 2, make: function () {
      var who = P.pick(PEOPLE), rev = P.pick([false, true]);
      return P.choice({
        correct: who, others: PEOPLE, sig: who + rev,
        label: function (id) { return rev ? person(id) : pk('lived.' + id); },
        prompt: function () { return rev ? pk('livedRev', { when: pk('lived.' + who) }) : pk('livedQ', { who: person(who) }); },
        explain: function () { return pk('homeExplain', { who: person(who), where: pk('homes.' + HOME[who]), when: pk('lived.' + who) }); }
      });
    } },
    { id: 'year', level: 2, make: function () {
      var ev = P.pick(EVENTS), at = EVENTS.indexOf(ev);
      var near = EVENTS.filter(function (x, i) { return x !== ev && Math.abs(i - at) <= 3; });
      return P.choice({
        correct: ev, others: near, sig: ev,
        label: function (id) { return pk('when.' + id); },
        prompt: function () { return pk('year', { what: pk('event.' + ev) }); },
        explain: function () { return pk('yearExplain', { what: pk('event.' + ev), when: pk('when.' + ev) }); }
      });
    } },
    { id: 'order', level: 2, make: function () {
      var four = P.sample(EVENTS, 4), first = P.pick([true, false]);
      var sorted = four.slice().sort(function (a, b) { return YEAR[a] - YEAR[b]; });
      var ans = first ? sorted[0] : sorted[3];
      return P.choice({
        correct: ans, others: four, sig: sorted.join(',') + first,
        label: function (id) { return cap(pk('event.' + id)); },
        prompt: function () { return pk(first ? 'orderFirst' : 'orderLast'); },
        explain: function () {
          return pk('orderExplain', { list: sorted.map(function (id) { return pk('when.' + id); }).join(' → '), ans: pk('event.' + ans) });
        }
      });
    } },
    { id: 'quote', level: 2, make: function () {
      var who = P.pick(PEOPLE);
      return P.choice({
        correct: who, others: PEOPLE, sig: who,
        label: person,
        prompt: function () { return pk('quote', { idea: pk('ideas.' + who) }); },
        explain: function () { return pk('quoteExplain.' + who); }
      });
    } },

    /* ---------- level 3 · advanced ---------- */
    P.fixed(K, 'fixedAdvanced', 3, FIXED_ADVANCED),
    { id: 'between', level: 3, make: function () {
      var pair = P.sample(EXACT, 2).sort(function (a, b) { return YEAR[a] - YEAR[b]; });
      var d = YEAR[pair[1]] - YEAR[pair[0]];
      return P.choice({
        correct: d, others: [d + 1, d - 1, d + 10, d - 10, d + 2, d + 20].filter(function (x) { return x > 0; }), sig: pair.join(','),
        label: function (x) { return pk('years', { n: x }); },
        prompt: function () { return pk('between', { a: pk('event.' + pair[0]), b: pk('event.' + pair[1]) }); },
        explain: function () { return pk('betweenExplain', { ya: YEAR[pair[0]], yb: YEAR[pair[1]], n: d }); }
      });
    } },
    { id: 'century', level: 3, make: function () {
      var ev = P.pick(Object.keys(CENTURY)), c = CENTURY[ev], at = CENTURIES.indexOf(c);
      var near = CENTURIES.filter(function (x, i) { return x !== c && Math.abs(i - at) <= 3; });
      return P.choice({
        correct: c, others: near, sig: ev,
        label: function (id) { return pk('centuries.' + id); },
        prompt: function () { return pk('century', { what: pk('event.' + ev), when: pk('when.' + ev) }); },
        explain: function () { return pk('centuryExplain.' + c, { when: pk('when.' + ev) }); }
      });
    } },
    { id: 'evidence', level: 3, make: function () {
      var side = P.pick(['helio', 'geo']), other = side === 'helio' ? 'geo' : 'helio';
      var nRight = P.int(2, 3);
      var right = P.sample(EVIDENCE[side], nRight), wrong = P.sample(EVIDENCE[other], 5 - nRight);
      var ids = right.concat(wrong);
      return {
        type: 'multi', answers: right.map(function (_, i) { return i; }), sig: side + ':' + ids.slice().sort().join(','),
        texts: function () {
          return { prompt: pk('evidence.' + side), options: ids.map(function (id) { return pk('evidenceItems.' + id); }), explain: pk('evidenceExplain.' + side) };
        }
      };
    } }
  ]);
  function cap(x) { x = String(x); return x.charAt(0).toUpperCase() + x.slice(1); }
})();
