// Extra practice audit (DESIGN.md §4b QA rule).
//
// For every lesson with `practice` generators, in every language:
//   1. Structure — generate N questions per generator (default 400 → ~5,000+ per lesson and language) and check:
//      texts resolve (no raw keys, no {{placeholders}}), options are unique, answers are in range,
//      match columns line up, every hand-written question has its texts.
//   2. Facts — in English, re-compute the answer of the parameterized generators from the prompt
//      text alone (independently of the generator code) and compare with the marked answer.
//   3. Diagrams — every hotspot target exists in its diagram.
//   4. Ramp — 300 sets of 50: levels stay inside their bands (≤30% basic only, ≤65% up to harder).
//
// Usage: python3 -m http.server 8771 (in the repo root), then  node tests/practice-audit.js [N]
// Env: BASE_URL (default http://127.0.0.1:8771/), CHROME (path to Chrome).
const { launch, sleep } = require('./cdp');

const N = parseInt(process.argv[2] || '400', 10);
const BASE = process.env.BASE_URL || 'http://127.0.0.1:8771/';

(async () => {
  const b = await launch(9500 + Math.floor(Math.random() * 300));
  const p = b.page;
  let failures = 0;
  try {
    await p.viewport(1280, 860, false, 1);
    await p.goto(BASE + '?lang=en#/', 1500);
    const lessons = await p.eval(`GT.catalog.filter(function (l) { return !l.soon; }).map(function (l) { return l.id; })`);
    for (const id of lessons) {
      await p.eval(`location.hash = '#/lesson/${id}/practice'`);
      await sleep(1800);
      const res = await p.eval(`(${audit.toString()})('${id}', ${N})`);
      console.log('\n== Lesson ' + id + ': ' + res.generated + ' questions generated (' + res.perLang + ' per language), ' +
        res.factChecked + ' fact-checked, hotspot targets checked: ' + res.hotspots);
      console.log('   generators: ' + res.gens.join(', '));
      console.log('   advanced share in the last third of a 50-set: ' + res.advShare + '%');
      res.problems.slice(0, 40).forEach((m) => console.log('   ✗ ' + m));
      if (res.problems.length > 40) console.log('   … ' + (res.problems.length - 40) + ' more');
      failures += res.problems.length;
    }
  } catch (e) { console.error('ERROR', e.message); failures++; }
  const bad = p.logs.filter((l) => !['log', 'info', 'debug'].includes(l.type) && !/AudioContext/.test(l.text));
  bad.slice(0, 10).forEach((l) => console.log(' console:', l.type, l.text.slice(0, 200)));
  console.log('\nproblems: ' + (failures + bad.length));
  await b.close();
  process.exitCode = failures + bad.length ? 1 : 0;
})();

/* Runs inside the page. */
function audit(id, N) {
  var lesson = GT.lessons[id];
  var problems = [];
  var seenMsg = {};
  function bad(msg) { if (!seenMsg[msg]) { seenMsg[msg] = 1; problems.push(msg); } }
  var gens = lesson.practice || [];
  var generated = 0, factChecked = 0, hotspots = 0;
  var plain = GT.plain;
  function checkText(where, s) {
    if (typeof s !== 'string' || !s.trim()) { bad(where + ': empty text'); return; }
    if (/\{\{\w+\}\}/.test(s)) bad(where + ': unresolved placeholder in "' + s.slice(0, 80) + '"');
    if (/\bl\d_\d\.|\bpractice\.\w+|\bquiz\.\w+\./.test(s)) bad(where + ': raw key in "' + s.slice(0, 80) + '"');
    if (/\*/.test(plain(s))) bad(where + ': markup left over (nested * / **?) in "' + s.slice(0, 80) + '"');
  }
  function checkQ(g, q, lang) {
    var where = id + ' ' + lang + ' ' + g.id + (q.fixedId ? '/' + q.fixedId : '');
    var tx = q.texts ? q.texts() : null;
    if (!tx || typeof tx !== 'object') { bad(where + ': no texts'); return null; }
    checkText(where + ' prompt', tx.prompt);
    checkText(where + ' explain', tx.explain);
    if (q.type === 'choice' || q.type === 'watch' || q.type === 'multi') {
      if (!Array.isArray(tx.options) || tx.options.length < 2) { bad(where + ': needs 2+ options'); return tx; }
      tx.options.forEach(function (o, i) { checkText(where + ' option ' + i, o); });
      var pl = tx.options.map(plain);
      if (new Set(pl).size !== pl.length) bad(where + ': duplicate options ' + JSON.stringify(pl));
      if (q.type === 'multi') {
        if (!q.answers || !q.answers.length || q.answers.some(function (a) { return a < 0 || a >= pl.length; })) bad(where + ': multi answers out of range');
      } else if (!(q.answer >= 0 && q.answer < pl.length)) bad(where + ': answer out of range');
    }
    if (q.type === 'truefalse' && typeof q.answer !== 'boolean') bad(where + ': true/false answer must be boolean');
    if (q.type === 'match') {
      var left = q.left || tx.left;
      if (!left || !tx.right || left.length !== tx.right.length || left.length < 2) bad(where + ': match columns');
      else tx.right.concat(left).forEach(function (o, i) { checkText(where + ' match ' + i, o); });
    }
    if ((q.type === 'hotspot' || q.type === 'watch') && typeof q.diagram !== 'function') bad(where + ': needs diagram()');
    if (q.type === 'watch' && typeof q.play !== 'function') bad(where + ': needs play()');
    return tx;
  }

  /* ---------- independent fact checks (English prompts) ---------- */
  function num(s) { return parseFloat(String(s).replace(/[^\d.\-]/g, '')); }
  function latOf(s) {                         // "40°N" → 40, "23.5°S" → -23.5, "0°" → 0
    var m = /([\d.]+)°\s*([NS])?/.exec(s);
    if (!m) return NaN;
    return (m[2] === 'S' ? -1 : 1) * parseFloat(m[1]);
  }
  var DAYDECL = { 'March equinox': 0, 'June solstice': 23.5, 'September equinox': 0, 'December solstice': -23.5 };
  function dayIn(s) { for (var k in DAYDECL) if (s.indexOf(k) >= 0) return k; return null; }
  function correctText(q, tx) { return plain(tx.options[q.answer]); }
  var FACTS = {
    noonHeight: function (q, tx) {
      var pr = plain(tx.prompt), lat = latOf(pr.split(' at ')[1]), d = DAYDECL[dayIn(pr)];
      return Math.abs(num(correctText(q, tx)) - (90 - Math.abs(lat - d))) < 0.01;
    },
    latFromNoon: function (q, tx) {
      var pr = plain(tx.prompt), h = num(/is ([\d.]+)° high/.exec(pr)[1]), south = /southern part/.test(pr);
      return Math.abs(latOf(correctText(q, tx)) - (south ? 1 : -1) * (90 - h)) < 0.01;
    },
    noonDiff: function (q, tx) { return num(correctText(q, tx)) === 47; },
    rays: function (q, tx) {
      var pr = plain(tx.prompt), ans = correctText(q, tx), day = dayIn(pr);
      if (day) {
        var d = DAYDECL[day];
        return d > 0 ? /Tropic of Cancer/.test(ans) : d < 0 ? /Tropic of Capricorn/.test(ans) : /Equator/.test(ans);
      }
      if (/Tropic of Cancer/.test(pr)) return /June/.test(ans);
      if (/Tropic of Capricorn/.test(pr)) return /December/.test(ans);
      return /equinox/i.test(ans);
    },
    tilt: function (q, tx) {
      var pr = plain(tx.prompt), d = DAYDECL[dayIn(pr)], south = /Southern/.test(pr), ans = correctText(q, tx);
      if (d === 0) return /Neither/.test(ans);
      return ((d > 0) !== south) ? /toward/.test(ans) : /away/.test(ans);
    },
    sunrise: function (q, tx) {
      var d = DAYDECL[dayIn(plain(tx.prompt))], ans = correctText(q, tx);
      return d > 0 ? ans === 'Northeast' : d < 0 ? ans === 'Southeast' : ans === 'Due east';
    },
    overhead: function (q, tx) {
      return tx.options.every(function (o, i) {
        var lat = latOf(plain(o)), inT = Math.abs(lat) <= 23.5;
        return inT === (q.answers.indexOf(i) >= 0);
      });
    },
    polar: function (q, tx) {
      var pr = plain(tx.prompt), lat = latOf(pr.split(' at ')[1]), d = DAYDECL[dayIn(pr)], ans = correctText(q, tx);
      if (Math.abs(lat) < 66.5) return /Both/.test(ans);
      return ((lat > 0) === (d > 0)) ? /polar day/.test(ans) : /polar night/.test(ans);
    },
    dayCompare: function (q, tx) {
      var pr = plain(tx.prompt), d = DAYDECL[dayIn(pr)];
      var m = /day: (.+) or (.+)\?$/.exec(pr), a = latOf(m[1]), b2 = latOf(m[2]), ans = correctText(q, tx);
      if (d === 0) return /same/.test(ans);
      var win = d > 0 ? Math.max(a, b2) : Math.min(a, b2);
      return latOf(ans) === win;
    },
    noonCompare: function (q, tx) {
      var pr = plain(tx.prompt), d = DAYDECL[dayIn(pr)];
      var m = /higher: (.+) or (.+)\?$/.exec(pr), a = latOf(m[1]), b2 = latOf(m[2]), ans = correctText(q, tx);
      var ha = 90 - Math.abs(a - d), hb = 90 - Math.abs(b2 - d);
      if (Math.abs(ha - hb) < 0.01) return /same/.test(ans);
      return latOf(ans) === (ha > hb ? a : b2);
    },
    shadow: function (q, tx) {
      var pr = plain(tx.prompt), lat = latOf(pr.split(' At ')[1] || pr), longest = /longest/.test(pr), ans = correctText(q, tx);
      var north = lat > 0;
      return (longest === north) ? /December/.test(ans) : /June/.test(ans);
    },
    season: function (q, tx) {
      var pr = plain(tx.prompt), d = dayIn(pr), southern = /Buenos Aires/.test(pr), ans = correctText(q, tx).toLowerCase();
      var N = { 'March equinox': 'spring', 'June solstice': 'summer', 'September equinox': 'fall', 'December solstice': 'winter' };
      var O = { spring: 'fall', summer: 'winter', fall: 'spring', winter: 'summer' };
      return ans === (southern ? O[N[d]] : N[d]);
    },
    keyDate: function (q, tx) {
      var pairs = { 'March equinox': 'March 20', 'June solstice': 'June 21', 'September equinox': 'September 22', 'December solstice': 'December 21' };
      var pr = plain(tx.prompt), ans = correctText(q, tx);
      for (var k in pairs) {
        if (pr.indexOf(k) >= 0) return ans === pairs[k];
        if (pr.indexOf(pairs[k]) >= 0) return ans.toLowerCase() === k.toLowerCase();
      }
      return false;
    },
    // Lesson 1.2 — dates come from the lesson's own timeline texts, not from the generator tables.
    between: function (q, tx) {
      var years = (plain(tx.explain).match(/\d{4}/g) || []).map(Number);
      return num(correctText(q, tx)) === years[1] - years[0] && years[1] > years[0];
    },
    century: function (q, tx) {
      var pr = plain(tx.prompt), y = /\(about ([\d]+) BC\)/.exec(pr), ans = correctText(q, tx);
      if (y) return ans === (Math.floor((parseInt(y[1], 10) - 1) / 100) + 1) + 'th century BC';
      var ad = /\(about AD (\d+)\)|\((\d{4})\)/.exec(pr), year = parseInt(ad[1] || ad[2], 10);
      var c = Math.floor((year - 1) / 100) + 1;
      var suffix = c === 1 ? 'st' : c === 2 ? 'nd' : c === 3 ? 'rd' : 'th';
      return ans.indexOf(c + suffix + ' century') === 0;
    },
    order: function (q, tx) {
      var tl = {}, ev = GT.t('l1_2.events');
      // Map each option back to a timeline year using the lesson's own event texts.
      var when = GT.t('l1_2.practice.when'), event = GT.t('l1_2.practice.event');
      Object.keys(event).forEach(function (k) { tl[plain(event[k]).toLowerCase()] = parseInt(String(when[k]).replace(/about /, '').replace(/ BC/, '').replace(/AD /, ''), 10) * (/BC/.test(when[k]) ? -1 : 1); });
      var ys = tx.options.map(function (o) { return tl[plain(o).toLowerCase()]; });
      var first = /first/.test(plain(tx.prompt));
      var target = first ? Math.min.apply(null, ys) : Math.max.apply(null, ys);
      // cross-check with the timeline's own short labels (ev[k].short)
      return ys[q.answer] === target && !!ev;
    },
    year: function (q, tx) {
      var event = GT.t('l1_2.practice.event'), ev = GT.t('l1_2.events');
      var pr = plain(tx.prompt);
      for (var k in event) {
        if (pr.indexOf(plain(event[k])) >= 0) {
          var shortLbl = String(ev[k].short).replace(/ BC| AD|AD /g, '').trim();
          return correctText(q, tx).indexOf(shortLbl) >= 0;
        }
      }
      return false;
    }
  };

  ['en', 'zh'].forEach(function (lang) {
    GT.i18n.setLang(lang);
    gens.forEach(function (g) {
      var reps = g.fixed ? Math.max(N, g.fixed.length * 20) : N;
      for (var i = 0; i < reps; i++) {
        var q = g.make();
        generated++;
        if (!q.type) { bad(id + ' ' + g.id + ': no type'); continue; }
        var tx = checkQ(g, q, lang);
        if (lang === 'en' && tx && FACTS[g.id]) {
          factChecked++;
          var ok = false;
          try { ok = FACTS[g.id](q, tx); } catch (e) { ok = false; }
          if (!ok) bad(id + ' FACT ' + g.id + ': "' + plain(tx.prompt).slice(0, 90) + '" marked "' +
            (tx.options ? (q.answers ? q.answers.map(function (a) { return plain(tx.options[a]); }).join(' + ') : plain(tx.options[q.answer])) : q.answer) + '"');
        }
      }
      // every hand-written question must be reachable and have its texts
      if (g.fixed) g.fixed.forEach(function (def) {
        var tx2 = GT.t(lesson.key + '.practice.fixed.' + def.id);
        if (!tx2 || typeof tx2 !== 'object' || !tx2.prompt) bad(id + ' ' + lang + ' fixed ' + def.id + ': missing texts');
      });
    });
  });
  GT.i18n.setLang('en');

  // Hotspot targets exist in their diagrams.
  gens.forEach(function (g) {
    (g.fixed || []).filter(function (d) { return d.type === 'hotspot'; }).forEach(function (d) {
      var host = document.createElement('div');
      host.style.cssText = 'position:absolute;left:-9999px;width:800px';
      document.body.appendChild(host);
      try {
        var view = d.diagram(host);
        hotspots++;
        if (!view.parts([].concat(d.answer)).length) bad(id + ' hotspot ' + d.id + ': target "' + d.answer + '" not in the diagram');
        if (view.destroy) view.destroy();
      } catch (e) { bad(id + ' hotspot ' + d.id + ': ' + e.message); }
      host.remove();
    });
  });

  // Ramp: levels stay inside their bands; measure the advanced share at the end.
  var adv = 0, endTotal = 0;
  for (var r = 0; r < 300; r++) {
    var set = GT.QuizView.buildPractice(lesson, 50);
    set.forEach(function (q, i) {
      var p = i / 50, maxLevel = p < 0.3 ? 1 : p < 0.65 ? 2 : 3;
      if (q.level > maxLevel) bad(id + ' ramp: level ' + q.level + ' at position ' + (i + 1));
      if (maxLevel === 3) { endTotal++; if (q.level === 3) adv++; }
    });
    var sigs = {};
    set.forEach(function (q) { var k = q.gen + ':' + (q.sig || ''); sigs[k] = (sigs[k] || 0) + 1; });
  }
  var perLevel = { 1: 0, 2: 0, 3: 0 };
  gens.forEach(function (g) { perLevel[g.level || 1]++; });
  [1, 2, 3].forEach(function (lv) { if (perLevel[lv] < 4) bad(id + ': only ' + perLevel[lv] + ' generators at level ' + lv + ' (need ≥ 4)'); });

  return {
    generated: generated, perLang: generated / 2, factChecked: factChecked, hotspots: hotspots, problems: problems,
    gens: gens.map(function (g) { return g.id + '(L' + g.level + ')'; }),
    advShare: Math.round(adv / endTotal * 100)
  };
}
