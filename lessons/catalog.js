/*
 * catalog.js — curriculum structure: Chapters -> Lessons.
 *
 * To add a lesson:
 *   1. Create lessons/ch<NN-chapter>/<NN-lesson>/ with lesson.js plus one
 *      i18n.<lang>.js per language.
 *   2. Add `dir` and `pages` to its entry below and remove `soon: true`
 *      (also remove `soon` from the chapter if it is its first lesson).
 *   3. Its title & description live in js/i18n/ui.<lang>.js under `catalog.<key>`.
 *   4. Extra practice: put the generators in practice.js (GT.registerPractice) and their texts in
 *      practice.<lang>.js — both load only when the practice page opens — and add `practice: true`
 *      here, so the home and quiz pages know about it before those files load (DESIGN.md §4b).
 *
 * Lesson files are lazy-loaded on demand the first time the lesson is opened.
 */
(function () {
  'use strict';
  var GT = window.GT;

  GT.lessons = {};
  GT.registerLesson = function (lesson) { GT.lessons[String(lesson.id)] = lesson; };
  // Extra practice generators (practice.js), loaded on demand after the lesson itself.
  GT.registerPractice = function (id, generators) { GT.lessons[String(id)].practice = generators; };

  GT.chapters = [
    {
      id: 1, key: 'ch1', accent: '#8e5cd9',
      lessons: [
        { id: '1-1', code: '1.1', key: 'l1_1', soon: true },
        { id: '1-2', code: '1.2', key: 'l1_2', dir: 'lessons/ch01-universe/02-geocentric-heliocentric/', pages: 11, practice: true },
        { id: '1-3', code: '1.3', key: 'l1_3', soon: true }
      ]
    },
    {
      id: 2, key: 'ch2', accent: '#2f80ed', soon: true,
      lessons: [
        { id: '2-1', code: '2.1', key: 'l2_1', soon: true },
        { id: '2-2', code: '2.2', key: 'l2_2', soon: true },
        { id: '2-3', code: '2.3', key: 'l2_3', soon: true },
        { id: '2-4', code: '2.4', key: 'l2_4', soon: true }
      ]
    },
    {
      id: 3, key: 'ch3', accent: '#0d7f8c',
      lessons: [
        { id: '3-1', code: '3.1', key: 'l3_1', soon: true },
        { id: '3-2', code: '3.2', key: 'l3_2', soon: true },
        { id: '3-3', code: '3.3', key: 'l3_3', dir: 'lessons/ch03-earth-motions/03-solstice-equinox/', pages: 16, practice: true },
        { id: '3-4', code: '3.4', key: 'l3_4', soon: true },
        { id: '3-5', code: '3.5', key: 'l3_5', soon: true }
      ]
    },
    {
      id: 4, key: 'ch4', accent: '#e4572e', soon: true,
      lessons: [
        { id: '4-1', code: '4.1', key: 'l4_1', soon: true },
        { id: '4-2', code: '4.2', key: 'l4_2', soon: true },
        { id: '4-3', code: '4.3', key: 'l4_3', soon: true }
      ]
    },
    {
      id: 5, key: 'ch5', accent: '#c47f00', soon: true,
      lessons: [
        { id: '5-1', code: '5.1', key: 'l5_1', soon: true },
        { id: '5-2', code: '5.2', key: 'l5_2', soon: true },
        { id: '5-3', code: '5.3', key: 'l5_3', soon: true },
        { id: '5-4', code: '5.4', key: 'l5_4', soon: true }
      ]
    },
    {
      id: 6, key: 'ch6', accent: '#1e9e5a', soon: true,
      lessons: [
        { id: '6-1', code: '6.1', key: 'l6_1', soon: true },
        { id: '6-2', code: '6.2', key: 'l6_2', soon: true },
        { id: '6-3', code: '6.3', key: 'l6_3', soon: true },
        { id: '6-4', code: '6.4', key: 'l6_4', soon: true }
      ]
    }
  ];

  // Flat list of all lessons (with back-reference to their parent chapter).
  GT.catalog = [];
  GT.chapters.forEach(function (ch) {
    ch.lessons.forEach(function (l) {
      l.chapter = ch;
      GT.catalog.push(l);
    });
  });

  GT.findLesson = function (id, includeSoon) {
    return GT.catalog.filter(function (l) {
      return l.id === String(id) && (includeSoon || !l.soon);
    })[0] || null;
  };

  GT.firstActiveLesson = function () {
    return GT.catalog.filter(function (l) { return !l.soon; })[0] || GT.catalog[0];
  };
})();
