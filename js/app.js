/*
 * app.js — boots the app: top bar (language switch, sound), hash router,
 * lazy loading of lessons.
 *
 * Routes:  #/                   home (chapters & lessons)
 *          #/lesson/3-3         chapter 3, lesson 3 (resumes where you left off)
 *          #/lesson/3-3/4       chapter 3, lesson 3, page 4
 *          #/lesson/3-3/quiz    chapter 3, lesson 3 quiz
 *          #/lesson/3-3/challenge   extra question bank (pick 10 / 20 / all)
 */
(function () {
  'use strict';
  var GT = window.GT;
  var util = GT.util;
  var h = util.h;
  var t = GT.t;

  var main = document.getElementById('main');
  var crumbs = document.getElementById('crumbs');
  var langBox = document.getElementById('langSwitch');
  var muteBtn = document.getElementById('muteBtn');

  var current = null;
  var lastRoute = null;
  var token = 0;

  function parseHash() {
    var parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    if (!parts.length) return { name: 'home' };
    if (parts[0] === 'lesson' && parts[1]) {
      var id = parts[1];
      if (parts[2] === 'quiz') return { name: 'quiz', id: id };
      if (parts[2] === 'challenge') return { name: 'challenge', id: id };
      return { name: 'lesson', id: id, slide: parts[2] ? Math.max(0, parseInt(parts[2], 10) - 1 || 0) : null };
    }
    return { name: 'notfound' };
  }

  /** Load a lesson's translation files (one per language) and its lesson.js. */
  function loadLesson(id) {
    if (GT.lessons[id]) return Promise.resolve(GT.lessons[id]);
    var entry = GT.findLesson(id);
    if (!entry) return Promise.reject(new Error('Unknown lesson ' + id));
    var i18nFiles = GT.i18n.languages.map(function (l) { return entry.dir + 'i18n.' + l.code + '.js'; });
    // A missing translation must not break the lesson: English is the fallback.
    return Promise.all(i18nFiles.map(function (f) {
      return util.loadScripts([f]).catch(function (e) { console.warn(e.message); });
    })).then(function () {
      return util.loadScripts([entry.dir + 'lesson.js']);
    }).then(function () {
      if (!GT.lessons[id]) throw new Error('Lesson ' + id + ' did not register');
      return GT.lessons[id];
    });
  }

  /** Load a lesson plus its optional challenge bank (challenge.<lang>.js + challenge.js). */
  function loadChallenge(id) {
    return loadLesson(id).then(function (lesson) {
      if (lesson.challenge) return lesson;
      var entry = GT.findLesson(id);
      if (!entry.challenge) throw new Error('Lesson ' + id + ' has no challenge');
      var files = GT.i18n.languages.map(function (l) { return entry.dir + 'challenge.' + l.code + '.js'; });
      return Promise.all(files.map(function (f) {
        return util.loadScripts([f]).catch(function (e) { console.warn(e.message); });
      })).then(function () {
        return util.loadScripts([entry.dir + 'challenge.js']);
      }).then(function () {
        if (!lesson.challenge) throw new Error('Challenge ' + id + ' did not register');
        return lesson;
      });
    });
  }

  function teardown() {
    if (current && current.view && current.view.destroy) current.view.destroy();
    current = null;
    util.clear(main);
  }

  function message(text) {
    return h('div', { class: 'boot-msg' }, text, h('p', null, h('a', { class: 'btn', href: '#/' }, t('ui.home'))));
  }

  function route() {
    var r = parseHash();
    var my = ++token;
    GT.audio.stop();
    lastRoute = r;

    if (r.name === 'lesson' && current && current.type === 'lesson' && current.id === r.id) {
      current.view.show(r.slide !== null ? r.slide : 0);
      renderCrumbs();
      return;
    }

    teardown();
    renderCrumbs();
    window.scrollTo(0, 0);

    if (r.name === 'home') {
      current = { type: 'home', view: GT.HomeView.mount(main) };
      return;
    }
    if (r.name === 'lesson' || r.name === 'quiz' || r.name === 'challenge') {
      main.appendChild(h('div', { class: 'boot-msg' }, t('ui.loading')));
      (r.name === 'challenge' ? loadChallenge : loadLesson)(r.id).then(function (lesson) {
        if (my !== token) return;
        util.clear(main);
        if (r.name === 'lesson') {
          var start = r.slide;
          if (start === null) start = GT.progress.get(r.id).slide || 0;
          current = { type: 'lesson', id: r.id, view: GT.LessonView.mount(main, lesson, start) };
        } else {
          current = { type: r.name, id: r.id, view: GT.QuizView.mount(main, lesson, { mode: r.name }) };
        }
        main.focus({ preventScroll: true });
      }).catch(function (e) {
        console.error(e);
        if (my !== token) return;
        util.clear(main);
        main.appendChild(message(t('ui.loadError')));
      });
      return;
    }
    main.appendChild(message(t('ui.notFound')));
  }

  function renderCrumbs() {
    var r = lastRoute;
    util.clear(crumbs);
    if (!r || r.name === 'home' || r.name === 'notfound') return;
    crumbs.appendChild(h('a', { href: '#/' }, t('ui.home')));
    var entry = GT.findLesson(r.id);
    if (entry) {
      if (entry.chapter) {
        crumbs.appendChild(h('span', { class: 'sep', 'aria-hidden': 'true' }, '›'));
        crumbs.appendChild(h('a', { href: '#/' },
          t('ui.chapter', { n: entry.chapter.id }) + ' · ' + t('chapters.' + entry.chapter.key + '.title')));
      }
      crumbs.appendChild(h('span', { class: 'sep', 'aria-hidden': 'true' }, '›'));
      crumbs.appendChild(h('a', { href: '#/lesson/' + r.id + '/1' },
        entry.code + ' ' + t('catalog.' + entry.key + '.title')));
    }
    if (r.name === 'quiz' || r.name === 'challenge') {
      crumbs.appendChild(h('span', { class: 'sep', 'aria-hidden': 'true' }, '›'));
      crumbs.appendChild(h('span', null, t(r.name === 'quiz' ? 'ui.quiz' : 'ui.challenge')));
    }
  }

  function renderLangSwitch() {
    util.clear(langBox);
    GT.i18n.languages.forEach(function (l) {
      var b = h('button', {
        type: 'button', lang: l.htmlLang, title: l.name,
        'aria-pressed': String(l.code === GT.i18n.lang)
      }, l.label);
      b.addEventListener('click', function () { GT.i18n.setLang(l.code); });
      langBox.appendChild(b);
    });
  }

  function paintTitle() { document.title = t('ui.appName'); }
  function paintMute() { muteBtn.setAttribute('aria-pressed', String(GT.audio.muted)); }

  GT.i18n.onChange(function () {
    renderLangSwitch();
    renderCrumbs();
    paintTitle();
    if (current && current.view && current.view.relang) current.view.relang();
  });

  muteBtn.addEventListener('click', function () {
    GT.audio.setMuted(!GT.audio.muted);
    paintMute();
    if (!GT.audio.muted) GT.audio.sfx('tap');
  });

  // Diagrams use a narrower layout on small screens; re-render when crossing the breakpoint.
  var wasNarrow = window.innerWidth < 640;
  var resizeTimer = 0;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      var narrow = window.innerWidth < 640;
      if (narrow === wasNarrow) return;
      wasNarrow = narrow;
      if (current && current.view && current.view.relang) current.view.relang();
    }, 200);
  });

  // Boot.
  GT.i18n.applyStatic(document);
  renderLangSwitch();
  paintMute();
  paintTitle();
  window.addEventListener('hashchange', route);
  route();
})();
