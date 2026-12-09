/*
 * Lesson 3.3 — Extra practice generators (DESIGN.md §4b).
 * Loaded on demand from #/lesson/3-3/practice, after lesson.js; texts in practice.<lang>.js.
 */
(function () {
  'use strict';
  var GT = window.GT;
  var util = GT.util;
  var t = GT.t;
  var K = 'l3_3';
  var lesson = GT.lessons['3-3'];
  var H = lesson.helpers;
  var E = GT.Earth;
  var TILT = E.TILT;
  var quiz = lesson.quiz;
  var tk = H.tk, fmtLat = H.fmtLat, lineName = H.lineName, lineLat = H.lineLat, city = H.city, southCity = H.southCity;

  /* ------------------------------------------------------------------ */
  /* Extra practice: generators (DESIGN.md §4b)                           */
  /* Levels: 1 = basic, 2 = harder, 3 = advanced. Texts: l3_3.practice.*  */
  /* ------------------------------------------------------------------ */

  var P = GT.Practice;
  function pk(key, params) { return tk('practice.' + key, params); }
  var DAYS = ['mar', 'jun', 'sep', 'dec'];
  var DECL = { mar: 0, jun: 23.5, sep: 0, dec: -23.5 };   // direct-ray latitude used in the text (23.5°)
  function dayName(d) { return pk('days.' + d); }
  function dayDate(d) { return pk('dates.' + d); }
  function hemiName(south) { return pk(south ? 'hemiS' : 'hemiN'); }
  function cap(x) { x = String(x); return x.charAt(0).toUpperCase() + x.slice(1); }
  function deg(x) { return (Math.round(x * 10) / 10) + '°'; }
  function noonAt(phi, decl) { return 90 - Math.abs(phi - decl); }
  function rayLine(day) { return DECL[day] > 0 ? 'cancer' : DECL[day] < 0 ? 'capricorn' : 'equator'; }
  // Real places for "where is the Sun ever overhead?" (latitude in degrees; names in practice.places).
  var PLACE_LAT = {
    quito: -0.2, singapore: 1.3, nairobi: -1.3, lima: -12.0, bangkok: 13.8, mumbai: 19.1, hongkong: 22.3, rio: -22.9,
    cairo: 30.0, delhi: 28.6, sydney: -33.9, capetown: -33.9, tokyo: 35.7, newyork: 40.7, beijing: 39.9, london: 51.5, moscow: 55.8
  };
  function inTropics(id) { return Math.abs(PLACE_LAT[id]) < 23.44; }
  function placeLabel(id) { return pk('places.' + id) + ' (' + fmtLat(Math.round(PLACE_LAT[id])) + ')'; }

  // Hand-written questions (the former challenge bank), grouped by level. Diagrams reuse the quiz's.
  function quizQ(id) { return quiz.filter(function (q) { return q.id === id; })[0]; }
  function skyQ(decl) {
    return {
      diagram: function (host) {
        return E.sky(host, {
          lat: 40, paths: [{ id: decl > 0 ? 'jun' : 'dec', decl: decl }], active: decl > 0 ? 'jun' : 'dec',
          time: null, trail: true, noonTags: false,
          names: { N: tk('words.N'), E: tk('words.E'), S: tk('words.S'), W: tk('words.W') }
        });
      },
      play: function (view, done) {
        var H0 = E.sunriseHA(40, decl), tm = -H0;
        return util.loop(function (dt) {
          tm += dt * (2 * H0) / 6;
          if (tm > H0) { view.setTime(H0 - 0.01); return false; }
          view.setTime(tm);
        }, done);
      }
    };
  }
  function C(id, type, answer, extra) {
    var d = { id: id, type: type };
    if (type === 'multi') d.answers = answer; else if (answer !== undefined) d.answer = answer;
    return Object.assign(d, extra || {});
  }
  var FIXED_BASIC = [
    C('c1', 'choice', 0), C('c2', 'choice', 0), C('c3', 'truefalse', true), C('c4', 'choice', 0), C('c5', 'truefalse', true),
    C('c6', 'choice', 0), C('c7', 'truefalse', true), C('c8', 'choice', 0), C('c9', 'choice', 0), C('c11', 'choice', 0),
    C('c14', 'choice', 0), C('c27', 'choice', 0), C('c29', 'choice', 0), C('c34', 'choice', 0), C('c41', 'choice', 0),
    C('c49', 'match')
  ];
  var FIXED_HARDER = [
    C('c12', 'truefalse', false), C('c13', 'choice', 0), C('c16', 'choice', 0), C('c17', 'choice', 0), C('c18', 'choice', 0),
    C('c21', 'choice', 0), C('c22', 'choice', 0), C('c23', 'choice', 0), C('c28', 'multi', [0, 1]), C('c30', 'truefalse', true),
    C('c33', 'truefalse', true), C('c35', 'choice', 0), C('c36', 'choice', 0), C('c37', 'choice', 0), C('c38', 'truefalse', true),
    C('c39', 'choice', 0), C('c40', 'choice', 0), C('c42', 'truefalse', true),
    C('c44', 'hotspot', 'dec', { diagram: quizQ('q1').diagram }),
    C('c45', 'hotspot', 'cancer', { diagram: quizQ('q7').diagram }),
    C('c48', 'watch', 0, skyQ(TILT)), C('c50', 'match')
  ];
  var FIXED_ADVANCED = [
    C('c10', 'choice', 0), C('c15', 'multi', [0, 1, 2]), C('c19', 'choice', 0), C('c20', 'choice', 0), C('c24', 'choice', 0),
    C('c25', 'choice', 0), C('c26', 'choice', 0), C('c31', 'choice', 0), C('c32', 'choice', 0), C('c43', 'multi', [0, 1]),
    C('c46', 'hotspot', 'arctic', { diagram: quizQ('q7').diagram }),
    C('c47', 'watch', 0, skyQ(-TILT))
  ];

  GT.registerPractice('3-3', [
    /* ---------- level 1 · basic ---------- */
    P.fixed(K, 'fixedBasic', 1, FIXED_BASIC),
    { id: 'rays', level: 1, make: function () {
      if (P.pick([true, false])) {                     // which line gets the direct rays on a given day?
        var day = P.pick(DAYS), line = rayLine(day);
        return P.choice({
          correct: line, others: ['equator', 'cancer', 'capricorn', 'arctic', 'antarctic'], sig: 'day' + day,
          label: function (id) { return lineName(id) + ' (' + lineLat(id) + ')'; },
          prompt: function () { return pk('rayLat', { day: dayName(day) }); },
          explain: function () { return pk('rayExplain.' + line); }
        });
      }
      var ln = P.pick(['cancer', 'capricorn', 'equator']);   // which day are the direct rays on a given line?
      var ans = ln === 'cancer' ? 'jun' : ln === 'capricorn' ? 'dec' : 'eq';
      return P.choice({
        correct: ans, others: ['jun', 'dec', 'eq'], n: 3, sig: 'line' + ln,
        label: function (id) { return id === 'eq' ? pk('eitherEquinox') : cap(dayName(id)); },
        prompt: function () { return pk('rayDay', { line: lineName(ln) }); },
        explain: function () { return pk('rayExplain.' + ln); }
      });
    } },
    { id: 'tilt', level: 1, make: function () {
      var day = P.pick(DAYS), south = P.pick([false, true]);
      var s = DECL[day] === 0 ? 'neither' : (DECL[day] > 0) !== south ? 'toward' : 'away';
      return P.choice({
        correct: s, others: ['toward', 'away', 'neither'], n: 3, sig: day + south,
        label: function (id) { return pk('tiltOpts.' + id); },
        prompt: function () { return pk('tilt', { day: dayName(day), hemi: hemiName(south) }); },
        explain: function () { return pk('tiltExplain.' + s, { day: dayName(day), hemi: hemiName(south) }); }
      });
    } },
    { id: 'season', level: 1, make: function () {
      var day = P.pick(DAYS), south = P.pick([false, true]);
      var NORTH = { mar: 'spring', jun: 'summer', sep: 'fall', dec: 'winter' };
      var OPP = { spring: 'fall', summer: 'winter', fall: 'spring', winter: 'summer' };
      var s = south ? OPP[NORTH[day]] : NORTH[day];
      function place() { return (south ? southCity() : city()).name; }
      return P.choice({
        correct: s, others: ['spring', 'summer', 'fall', 'winter'], sig: day + south,
        label: function (id) { return cap(tk('words.seasons.' + id)); },
        prompt: function () { return pk('season', { day: dayName(day), place: place() }); },
        explain: function () {
          return pk(south ? 'seasonExplainS' : 'seasonExplainN', { day: dayName(day), place: place(), season: tk('words.seasons.' + s) });
        }
      });
    } },
    { id: 'keyDate', level: 1, make: function () {
      var day = P.pick(DAYS), rev = P.pick([false, true]);
      return P.choice({
        correct: day, others: DAYS, sig: day + rev,
        label: function (id) { return rev ? cap(dayName(id)) : dayDate(id); },
        prompt: function () { return pk(rev ? 'keyDay' : 'keyDate', { day: dayName(day), date: dayDate(day) }); },
        explain: function () { return pk('keyDateExplain', { day: dayName(day), date: dayDate(day) }); }
      });
    } },

    /* ---------- level 2 · harder ---------- */
    P.fixed(K, 'fixedHarder', 2, FIXED_HARDER),
    { id: 'noonHeight', level: 2, make: function () {
      var lat = P.pick([10, 20, 30, 40, 50, 60]), south = P.pick([true, false]), day = P.pick(['jun', 'dec']);
      var phi = south ? -lat : lat, decl = DECL[day], ans = noonAt(phi, decl);
      return P.choice({
        correct: ans, others: [noonAt(phi, -decl), 90 - lat, lat + 23.5], sig: phi + day,   // other solstice, forgot the tilt, added it
        label: deg,
        prompt: function () { return pk('noonHeight', { lat: fmtLat(phi), day: dayName(day) }); },
        explain: function () {
          return pk('noonHeightExplain', { lat: fmtLat(phi), ray: fmtLat(decl), diff: deg(Math.abs(phi - decl)), h: deg(ans) });
        }
      });
    } },
    { id: 'sunrise', level: 2, make: function () {
      var day = P.pick(DAYS), south = P.pick([false, true]);
      var ans = DECL[day] > 0 ? 'NE' : DECL[day] < 0 ? 'SE' : 'E';
      function place() { return (south ? southCity() : city()).name; }
      return P.choice({
        correct: ans, others: ['E', 'NE', 'SE', 'SW'], sig: day + south,
        label: function (id) { return pk('dir.' + id); },
        prompt: function () { return pk('sunrise', { day: dayName(day), place: place() }); },
        explain: function () { return pk('sunriseExplain.' + ans, { day: dayName(day) }); }
      });
    } },
    { id: 'overhead', level: 2, make: function () {
      var ids;
      do { ids = P.sample(Object.keys(PLACE_LAT), 5); } while (!ids.some(inTropics) || ids.every(inTropics));
      var answers = [];
      ids.forEach(function (id, i) { if (inTropics(id)) answers.push(i); });
      return {
        type: 'multi', answers: answers, sig: ids.slice().sort().join(','),
        texts: function () {
          return {
            prompt: pk('overhead'), options: ids.map(placeLabel),
            explain: pk('overheadExplain', { list: ids.filter(inTropics).map(function (id) { return pk('places.' + id); }).join(pk('listSep')) })
          };
        }
      };
    } },
    { id: 'polar', level: 2, make: function () {
      var lat = P.pick([90, 80, 70, 60, 50]), south = P.pick([false, true]), day = P.pick(['jun', 'dec']);
      var phi = south ? -lat : lat;
      var ans = lat < 66.5 ? 'both' : (phi > 0) === (day === 'jun') ? 'day24' : 'night24';
      return P.choice({
        correct: ans, others: ['day24', 'night24', 'both'], n: 3, sig: phi + day,
        label: function (id) { return pk('polarOpts.' + id); },
        prompt: function () { return pk('polar', { lat: fmtLat(phi), day: dayName(day) }); },
        explain: function () { return pk('polarExplain.' + ans, { lat: fmtLat(phi), day: dayName(day), hemi: hemiName(south) }); }
      });
    } },
    { id: 'dayCompare', level: 2, make: function () {
      var pair = P.sample([-60, -40, -20, 0, 20, 40, 60], 2), a = pair[0], b = pair[1], day = P.pick(DAYS);
      var ans = DECL[day] === 0 ? 'same' : (DECL[day] > 0 ? a > b : a < b) ? 'a' : 'b';
      return P.choice({
        correct: ans, others: ['a', 'b', 'same'], n: 3, sig: [a, b].sort().join(',') + day,
        label: function (id) { return id === 'same' ? pk('sameDay') : fmtLat(id === 'a' ? a : b); },
        prompt: function () { return pk('dayCompare', { day: dayName(day), a: fmtLat(a), b: fmtLat(b) }); },
        explain: function () {
          if (ans === 'same') return pk('dayCompareExplain.same');
          return pk('dayCompareExplain.' + day, { win: fmtLat(ans === 'a' ? a : b) });
        }
      });
    } },

    /* ---------- level 3 · advanced ---------- */
    P.fixed(K, 'fixedAdvanced', 3, FIXED_ADVANCED),
    { id: 'latFromNoon', level: 3, make: function () {
      var hgt = P.pick([20, 30, 40, 50, 60, 70, 80]), inSouth = P.pick([true, false]);
      var sign = inSouth ? 1 : -1, phi = sign * (90 - hgt);         // Sun in the southern sky → north of the Equator
      return P.choice({
        correct: phi, others: [-phi, sign * hgt, -sign * hgt], sig: hgt + '' + inSouth,
        label: fmtLat,
        prompt: function () { return pk('latFromNoon', { h: hgt + '°', dir: pk(inSouth ? 'skyS' : 'skyN') }); },
        explain: function () { return pk('latFromNoonExplain', { h: hgt + '°', v: (90 - hgt) + '°', lat: fmtLat(phi), dir: pk(inSouth ? 'skyS' : 'skyN') }); }
      });
    } },
    { id: 'noonDiff', level: 3, make: function () {
      var lat = P.pick([30, 40, 50, 60]), south = P.pick([false, true]), phi = south ? -lat : lat;
      return P.choice({
        correct: 47, others: [23.5, 90 - lat, lat], sig: phi,
        label: deg,
        prompt: function () { return pk('noonDiff', { lat: fmtLat(phi) }); },
        explain: function () {
          return pk('noonDiffExplain', { lat: fmtLat(phi), hi: deg(noonAt(phi, south ? -23.5 : 23.5)), lo: deg(noonAt(phi, south ? 23.5 : -23.5)) });
        }
      });
    } },
    { id: 'shadow', level: 3, make: function () {
      var lat = P.pick([30, 40, 50, 60]), south = P.pick([false, true]), longest = P.pick([true, false]);
      var phi = south ? -lat : lat;
      var ans = longest !== south ? 'dec' : 'jun';           // north: longest in December; south: in June
      return P.choice({
        correct: ans, others: DAYS, sig: phi + '' + longest,
        label: function (id) { return cap(dayName(id)); },
        prompt: function () { return pk(longest ? 'shadowLong' : 'shadowShort', { lat: fmtLat(phi) }); },
        explain: function () {
          return pk(longest ? 'shadowLongExplain' : 'shadowShortExplain', { lat: fmtLat(phi), day: dayName(ans), hemi: hemiName(south) });
        }
      });
    } },
    { id: 'noonCompare', level: 3, make: function () {
      var pair = P.sample([-60, -40, -23.5, -10, 0, 10, 23.5, 40, 60], 2), a = pair[0], b = pair[1], day = P.pick(DAYS);
      var ha = noonAt(a, DECL[day]), hb = noonAt(b, DECL[day]);
      var ans = Math.abs(ha - hb) < 0.01 ? 'same' : ha > hb ? 'a' : 'b';
      return P.choice({
        correct: ans, others: ['a', 'b', 'same'], n: 3, sig: [a, b].sort().join(',') + day,
        label: function (id) { return id === 'same' ? pk('sameHeight') : fmtLat(id === 'a' ? a : b); },
        prompt: function () { return pk('noonCompare', { day: dayName(day), a: fmtLat(a), b: fmtLat(b) }); },
        explain: function () {
          return pk('noonCompareExplain', { day: dayName(day), ray: fmtLat(DECL[day]), a: fmtLat(a), b: fmtLat(b), ha: deg(ha), hb: deg(hb) });
        }
      });
    } }
  ]);
})();
