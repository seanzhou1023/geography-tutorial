/*
 * home.js — landing page: hero with a live orbit animation, "what is
 * geography" card, the active chapter's lessons, the roadmap of upcoming
 * chapters, and how each lesson works.
 */
(function () {
  'use strict';
  var GT = window.GT;
  var util = GT.util;
  var h = util.h;
  var t = GT.t;
  var E = GT.Earth;

  function mount(main) {
    var root = h('div', { class: 'home' });
    main.appendChild(root);
    var anim = null;
    var orbitView = null;

    function stopAnim() {
      if (anim) anim.stop();
      anim = null;
      if (orbitView) orbitView.destroy();
      orbitView = null;
    }

    function render() {
      stopAnim();
      util.clear(root);
      var first = GT.firstActiveLesson();
      var prog = GT.progress.get(first.id);
      var resume = prog.slide > 0 && !prog.completed;
      var href = '#/lesson/' + first.id + '/' + (resume ? prog.slide + 1 : 1);

      var art = h('div', { class: 'hero-art', 'aria-hidden': 'true' });
      var caption = h('div', { class: 'caption' });
      root.appendChild(h('section', { class: 'hero' },
        h('div', null,
          h('h1', { html: util.richInline(t('home.title')) }),
          h('p', { class: 'lead' }, t('home.lead')),
          h('a', { class: 'btn btn-primary btn-lg', href: href },
            resume ? t('home.resume', { code: first.code, n: prog.slide + 1 }) : t('home.start', { code: first.code }),
            h('span', { class: 'ico', 'aria-hidden': 'true' }, '→')),
          h('ul', { class: 'hero-badges' }, t('home.badges').map(function (b) { return h('li', null, b); }))),
        art));

      var names = { sun: t('home.art.sun') };
      E.KEY_ORDER.forEach(function (k) { names[k] = { title: t('home.art.' + k) }; });
      orbitView = E.orbit(art, { positions: E.KEY_ORDER, names: names, f: 0.12, animate: true });
      art.appendChild(caption);
      var f = 0.12;
      function paintCaption() {
        var d = E.decl(f);
        caption.textContent = t('home.art.caption', {
          date: E.dates.fmt(E.dates.doyOfF(f)),
          hours: E.dates.fmtHours(E.dayLength(40, d))
        });
      }
      paintCaption();
      if (!util.reducedMotion) {
        var acc = 0;
        anim = util.loop(function (dt) {
          f = (f + dt * 0.045) % 1;
          acc += dt;
          if (acc > 0.05) { acc = 0; orbitView.setDate(f); paintCaption(); }
        });
      }

      root.appendChild(h('section', { class: 'intro-card' },
        h('div', { class: 'big', 'aria-hidden': 'true' }, '🧭'),
        h('div', null, h('h2', null, t('home.whatTitle')), h('p', null, t('home.whatBody')))));

      var activeChapters = GT.chapters.filter(function (ch) { return !ch.soon; });
      var upcomingChapters = GT.chapters.filter(function (ch) { return !!ch.soon; });
      activeChapters.forEach(function (ch) { root.appendChild(chapterSection(ch)); });

      if (upcomingChapters.length) {
        root.appendChild(h('h2', { class: 'section-title' }, t('home.upcomingChapters')));
        var road = h('div', { class: 'chapter-roadmap' });
        upcomingChapters.forEach(function (ch) { road.appendChild(upcomingCard(ch)); });
        root.appendChild(road);
      }

      root.appendChild(h('h2', { class: 'section-title' }, t('home.howTitle')));
      root.appendChild(h('div', { class: 'how', style: { marginTop: '0' } }, t('home.how').map(function (x) {
        return h('div', null, h('b', null, x[0]), h('span', null, x[1]));
      })));

      root.appendChild(progressFooter());
    }

    /* ---------- resetting progress ---------- */

    function activeLessons(ch) {
      var list = ch ? ch.lessons : GT.chapters.reduce(function (a, c) { return a.concat(c.lessons); }, []);
      return list.filter(function (l) { return !l.soon; });
    }
    function anyProgress(lessons) {
      return lessons.some(function (l) { return GT.progress.has(l.id); });
    }

    // All resets ask first (see GT.W.Reset), then re-render the home page.
    function resetChapter(ch) { GT.W.Reset.chapter(ch, render); }
    function resetCourse() { GT.W.Reset.course(render); }

    /** "Your progress" summary with the whole-course reset button. */
    function progressFooter() {
      var lessons = activeLessons();
      var done = lessons.filter(function (l) { return GT.progress.get(l.id).completed; }).length;
      var started = anyProgress(lessons);
      var box = h('section', { class: 'progress-footer' },
        h('div', null,
          h('h2', { class: 'section-title', style: { margin: '0 0 4px' } }, t('reset.yourProgress')),
          h('p', { class: 'muted', style: { margin: '0' } },
            started ? t('reset.summary', { done: done, total: lessons.length }) : t('reset.nothing'))),
        h('span', { class: 'spacer' }));
      if (started) {
        box.appendChild(GT.W.button(t('reset.course'), resetCourse, 'btn-danger-ghost btn-sm reset-course', '↺'));
      }
      return box;
    }

    function chapterSection(ch) {
      var section = h('section', { class: 'chapter-block', style: { '--ch-color': ch.accent || 'var(--primary)' } });
      var head = h('div', { class: 'chapter-head' },
        h('span', { class: 'chapter-pill' }, t('ui.chapter', { n: ch.id })),
        h('h2', null, t('chapters.' + ch.key + '.title')));
      if (anyProgress(activeLessons(ch))) {
        head.appendChild(h('span', { class: 'spacer' }));
        head.appendChild(GT.W.button(t('reset.chapter'), function () { resetChapter(ch); }, 'btn-ghost btn-sm reset-chapter', '↺'));
      }
      head.appendChild(h('p', { class: 'chapter-desc' }, t('chapters.' + ch.key + '.desc')));
      var grid = h('div', { class: 'lesson-grid' });
      ch.lessons.forEach(function (l) { grid.appendChild(lessonCard(l, ch)); });
      section.appendChild(head);
      section.appendChild(grid);
      return section;
    }

    function upcomingCard(ch) {
      var list = h('ul', { class: 'roadmap-list' }, ch.lessons.map(function (l) {
        return h('li', null, h('span', { class: 'code' }, l.code), h('span', null, t('catalog.' + l.key + '.title')));
      }));
      return h('div', { class: 'chapter-soon', style: { '--ch-color': ch.accent || 'var(--muted)' } },
        h('div', { class: 'row' },
          h('span', { class: 'chapter-pill' }, t('ui.chapter', { n: ch.id })),
          h('span', { class: 'spacer' }),
          h('span', { class: 'badge' }, t('ui.comingSoon'))),
        h('h3', null, t('chapters.' + ch.key + '.title')),
        h('p', null, t('chapters.' + ch.key + '.desc')),
        list);
    }

    function lessonCard(c, ch) {
      var title = t('catalog.' + c.key + '.title');
      var desc = t('catalog.' + c.key + '.desc');
      if (c.soon) {
        return h('div', { class: 'lesson-card soon' },
          h('div', { class: 'row' }, h('div', { class: 'num' }, c.code), h('span', { class: 'spacer' }),
            h('span', { class: 'badge' }, t('ui.comingSoon'))),
          h('h3', null, title),
          h('p', null, desc));
      }
      var p = GT.progress.get(c.id);
      var started = p.max !== undefined;
      var status = p.completed
        ? h('span', { class: 'badge ok' }, '✓ ' + t('home.completed'))
        : started ? h('span', { class: 'badge hot' }, t('home.inProgress')) : h('span', { class: 'badge' }, t('home.notStarted'));
      var pct = p.completed ? 100 : started ? Math.round((p.max + 1) / (c.pages + 1) * 100) : 0;
      var href = '#/lesson/' + c.id + '/' + (started && !p.completed ? (p.slide || 0) + 1 : 1);
      var card = h('a', { class: 'lesson-card featured', href: href, style: { '--ch-color': ch.accent || 'var(--primary)' } },
        h('div', { class: 'row' }, h('div', { class: 'num' }, c.code), h('span', { class: 'spacer' }), status),
        h('h3', null, title),
        h('p', null, desc),
        h('div', { class: 'meta' },
          h('span', null, t('home.pages', { n: c.pages })),
          p.quizBest !== undefined ? h('span', null, '· ⭐ ' + t('home.best', { n: p.quizBest })) : null,
          p.challengeBest !== undefined ? h('span', null, '· 🏆 ' + t('home.challengeBest', { n: p.challengeBest })) : null),
        h('div', { class: 'progress' }, h('i', { style: { width: pct + '%' } })));
      var menu = GT.W.Reset.menu(c, { onLesson: render, onQuiz: render });
      if (!menu) return card;
      return h('div', { class: 'lesson-card-wrap has-menu' }, card, menu);
    }

    render();
    return {
      relang: render,
      destroy: function () { stopAnim(); root.remove(); }
    };
  }

  GT.HomeView = { mount: mount };
})();
