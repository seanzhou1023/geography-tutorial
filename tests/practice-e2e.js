// Extra practice through the UI (DESIGN.md §4b, §7):
//   entry points, choose 10 / 25 / 50, play a full set (one wrong answer on purpose), level tags
//   and ramp, results by level, "Show all answers" toggle, language switch mid-set, practiceBest
//   saved without completing the lesson, home card, reset menu label, old #/…/challenge links.
//
// Usage: python3 -m http.server 8771 (repo root), then
//        node tests/practice-e2e.js [lesson=3-3] [desktop|mobile] [en|zh] [size=50]
const { launch, sleep } = require('./cdp');
const path = require('path');
const fs = require('fs');

const L = process.argv[2] || '3-3';
const mode = process.argv[3] || 'desktop';
const lang = process.argv[4] || 'en';
const SIZE = parseInt(process.argv[5] || '50', 10);
const BASE = (process.env.BASE_URL || 'http://127.0.0.1:8771/') + '?lang=' + lang;
const out = path.join(__dirname, 'shots', 'practice-' + L + '-' + mode + '-' + lang);
fs.mkdirSync(out, { recursive: true });
let fails = 0;
function assert(c, m) { console.log(c ? 'PASS' : 'FAIL', m); if (!c) fails++; }

(async () => {
  const b = await launch(9500 + Math.floor(Math.random() * 300));
  const p = b.page;
  const ev = (js) => p.eval(js);
  const shot = (n, full) => p.shot(path.join(out, n + '.png'), full !== false);
  try {
    if (mode === 'mobile') await p.viewport(390, 844, true, 2); else await p.viewport(1280, 860, false, 1);
    await p.goto(BASE + '#/', 1200);
    await ev(`localStorage.removeItem('geo.progress')`);

    // Entry point: quiz title row
    await ev(`location.hash = '#/lesson/${L}/quiz'`); await sleep(1500);
    assert(await ev(`!GT.lessons['${L}'].practice && ![...document.scripts].some(function (x) { return /practice/.test(x.src); })`),
      'practice files are not loaded with the lesson or the quiz');
    assert(await ev(`!!document.querySelector('.quiz-title-row .practice-link')`), 'quiz title row links to Extra practice');
    await ev(`document.querySelector('.quiz-title-row .practice-link').click()`); await sleep(1500);
    let s = await ev(`({ sizes: [...document.querySelectorAll('.size-btn b')].map(b => b.textContent), legend: document.querySelectorAll('.practice-setup .q-level').length, crumbs: document.getElementById('crumbs').innerText.replace(/\\n/g, ' ') })`);
    assert(JSON.stringify(s.sizes) === '["10","25","50"]' && s.legend === 3, 'setup: sizes 10/25/50 and a 3-level legend; crumbs: ' + s.crumbs);
    assert(await ev(`(GT.lessons['${L}'].practice || []).length >= 12`), 'opening Extra practice loads practice.js and its texts');
    await shot('00-setup');

    // Old links still work
    await ev(`location.hash = '#/'`); await sleep(400);
    await ev(`location.hash = '#/lesson/${L}/challenge'`); await sleep(1200);
    assert(await ev(`!!document.querySelector('.practice-setup')`), 'old #/lesson/<id>/challenge link opens Extra practice');

    // Play a full set
    await ev(`document.querySelector('.size-btn[data-size="${SIZE}"]').click()`); await sleep(600);
    const wrongAt = 4;
    const levels = [];
    for (let i = 0; i < SIZE; i++) {
      if (i === 6) {   // switch language mid-question: the question re-renders, the set continues
        await ev(`document.querySelectorAll('#langSwitch button')[${lang === 'en' ? 1 : 0}].click()`); await sleep(400);
        const same = await ev(`document.querySelector('.quiz-head .count').textContent`);
        assert(/7/.test(same), 'language switch keeps the position in the set: ' + same);
        await ev(`document.querySelectorAll('#langSwitch button')[${lang === 'en' ? 0 : 1}].click()`); await sleep(400);
      }
      const r = await ev(`(async function () {
        var st = GT.QuizView.inspect('${L}', 'practice'), q = st.questions[st.idx];
        var tx = q.texts(), body = document.querySelector('.q-body'), wrong = ${i} === ${wrongAt};
        function btn(label) { return [...body.querySelectorAll('.opt')].filter(function (b) { return b.innerHTML.indexOf(GT.util.richInline(label)) === 0; })[0]; }
        var tag = document.querySelector('.q-top .q-level');
        if (q.type === 'choice' || q.type === 'watch') {
          if (q.type === 'watch') { document.querySelector('.watch-btn').click(); await new Promise(function (r) { setTimeout(r, 700); }); }
          var a = wrong ? (q.answer + 1) % tx.options.length : q.answer;
          btn(tx.options[a]).click();
        } else if (q.type === 'truefalse') {
          body.querySelectorAll('.opt')[(wrong ? !q.answer : q.answer) ? 0 : 1].click();
        } else if (q.type === 'multi') {
          (wrong ? [q.answers[0]] : q.answers).forEach(function (a) { btn(tx.options[a]).click(); });
          if (wrong && q.answers.length === 1) { var other = tx.options.findIndex(function (_, k) { return k !== q.answers[0]; }); btn(tx.options[other]).click(); }
        } else if (q.type === 'hotspot') {
          var el = document.querySelector('.q-diagram .ge-part[data-part="' + q.answer + '"], .q-diagram .cz-part[data-part="' + q.answer + '"]');
          if (!el) return { err: 'hotspot target missing: ' + q.answer };
          el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        } else if (q.type === 'match') {
          var Lb = document.querySelectorAll('.match .col')[0].querySelectorAll('.opt');
          var Rb = [...document.querySelectorAll('.match .col')[1].querySelectorAll('.opt')];
          var perm = tx.right.map(function (_, k) { return k; });
          if (wrong) { var tmp = perm[0]; perm[0] = perm[1]; perm[1] = tmp; }
          perm.forEach(function (ri, li) { Lb[li].click(); Rb.filter(function (b) { return b.textContent.indexOf(GT.plain(tx.right[ri])) === 0; })[0].click(); });
        }
        var check = document.querySelector('.q-actions .btn'), enabled = !check.disabled;
        check.click();
        var fb = document.querySelector('.q-feedback');
        return { gen: q.gen, type: q.type, level: q.level, tag: !!tag, enabled: enabled, ok: !!(fb && fb.classList.contains('ok')), wrong: wrong };
      })()`);
      levels.push(r.level);
      if (r.err || !r.enabled || !r.tag || r.ok === r.wrong) assert(false, 'question ' + (i + 1) + ': ' + JSON.stringify(r));
      if (i === 0 || i === SIZE - 1) await shot('q' + (i + 1) + '-' + r.gen);
      await ev(`document.querySelector('.q-actions .btn').click()`); await sleep(120);
    }
    const bandOk = levels.every((lv, i) => lv <= (i / SIZE < 0.3 ? 1 : i / SIZE < 0.65 ? 2 : 3));
    assert(bandOk, 'levels stay inside their bands: ' + levels.join(''));

    // Results
    const expected = Math.round((SIZE - 1) / SIZE * 100);
    s = await ev(`({ ring: document.querySelector('.ring .txt').innerText.replace(/\\n/g, ' '), levels: document.querySelectorAll('.results-levels .q-level').length,
      shown: document.querySelectorAll('.review-list li').length, toggle: !!document.querySelector('.review-toggle') })`);
    assert(new RegExp(expected + '%').test(s.ring) && s.levels >= 1 && s.shown === 1 && s.toggle, 'results: ' + s.ring + ', per-level row, 1 mistake listed, toggle present');
    await shot('99-results');
    await ev(`document.querySelector('.review-toggle').click()`); await sleep(200);
    s = await ev(`document.querySelectorAll('.review-list li').length`);
    assert(s === SIZE, 'Show all answers lists all ' + SIZE + ': ' + s);
    let pr = await ev(`JSON.parse(localStorage.getItem('geo.progress') || '{}')['${L}'] || {}`);
    assert(pr.practiceBest === expected && pr.completed === undefined && pr.quizBest === undefined, 'practiceBest saved, lesson not completed: ' + JSON.stringify(pr));

    // Home card + menu label
    await ev(`location.hash = '#/'`); await sleep(900);
    const wrap = `[...document.querySelectorAll('.lesson-card-wrap')].filter(w => w.querySelector('a').getAttribute('href').indexOf('/${L}/') >= 0)[0]`;
    s = await ev(`${wrap}.innerText.replace(/\\n/g, ' | ')`);
    assert(/🎯/.test(s) && new RegExp(expected + '%').test(s), 'home card shows the practice best: ' + s);
    await ev(`${wrap}.querySelector('.card-menu-btn').click()`); await sleep(300);
    s = await ev(`[...${wrap}.querySelectorAll('.pop-item')].map(b => ({ t: b.innerText.replace(/\\n/g, ' '), d: b.disabled }))`);
    assert(s.length === 2 && /practice|加练/.test(s[1].t) && !s[1].d, 'menu: "Clear quiz & practice scores" enabled: ' + JSON.stringify(s));
    await shot('98-menu', false);
    await ev(`${wrap}.querySelectorAll('.pop-item')[1].click()`); await sleep(300);
    s = await ev(`document.querySelector('.modal h3').textContent`);
    assert(/practice|加练/.test(s), 'confirmation mentions practice: ' + s);
    await ev(`document.querySelectorAll('.modal-actions .btn')[1].click()`); await sleep(500);
    pr = await ev(`JSON.parse(localStorage.getItem('geo.progress') || '{}')['${L}'] || null`);
    assert(!pr || pr.practiceBest === undefined, 'clearing quiz & practice scores removes practiceBest: ' + JSON.stringify(pr));

    // Summary slide button
    const pages = await ev(`GT.findLesson('${L}').pages`);
    await ev(`location.hash = '#/lesson/${L}/' + ${pages}`); await sleep(1500);
    assert(await ev(`!![...document.querySelectorAll('.slide-stage a')].filter(a => /\\/practice$/.test(a.getAttribute('href')))[0]`), 'summary slide links to Extra practice');
  } catch (e) { console.error('ERROR', e.message); fails++; }
  const bad = p.logs.filter((l) => !['log', 'info', 'debug'].includes(l.type) && !/AudioContext/.test(l.text));
  console.log('console problems: ' + bad.length + '  fails: ' + fails);
  bad.slice(0, 10).forEach((l) => console.log(' -', l.type, l.text.slice(0, 240)));
  await b.close();
  process.exitCode = fails + bad.length ? 1 : 0;
})();
