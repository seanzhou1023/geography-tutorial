# Geography Tutorial — Design & Engine Notes

This project follows the **Interactive Tutorial Platform** blueprint from the music-tutorial
`DESIGN.md`:
- Zero-prerequisite pedagogy, with one idea per slide.
- An interactive action on every slide.
- A multi-format quiz at the end of each lesson, plus **Extra practice** (generated question
  sets that get harder as you go) for learners who want more.
- A pure static, zero-dependency site loaded with classic `<script>` tags.
- Each language reads natively ("pure target language" rule).
- Progress is saved in `localStorage` under the `geo.` prefix.

This document records what is **specific to geography**, so new lessons stay consistent.

---

## 1. Namespace & files

Everything hangs off `window.GT`:

| Global | Module | Purpose |
| --- | --- | --- |
| `GT.util` | `js/core/util.js` | `h()`, `s()`, `rich()`, `store`, `disposer()`, `loop()`, `toast()`, `confetti()` |
| `GT.i18n`, `GT.t` | `js/core/i18n.js` | dictionaries, `t(key, params)`, `setLang()`, `onChange()` |
| `GT.audio` | `js/core/audio.js` | `sfx('tap' \| 'correct' \| 'wrong' \| 'done' \| 'chime')`; silent until the first user gesture |
| `GT.Earth` | `js/core/earth.js` | astronomy maths + SVG views (below) |
| `GT.Cosmos` | `js/core/cosmos.js` | solar-system views for the Universe chapter (§3b) |
| `GT.W` | `js/ui/widgets.js` | UI building blocks |
| `GT.LessonView`, `GT.QuizView`, `GT.HomeView` | `js/ui/*.js` | views |

Slide `mount(stage, L)` functions must register every timer, loop and listener with
`L.dispose`, and keep interactive state in `L.state`. That way a language switch re-mounts
the slide without losing progress.

## 2. Concept colours

The core geographic concepts each have one colour, used everywhere (diagram, text terms,
chips, read-outs, tables):

| Token | Colour | Concepts |
| --- | --- | --- |
| `--c-jun` | `#e4572e` | June / summer solstice, **Tropic of Cancer**, "high" Sun path |
| `--c-dec` | `#2f80ed` | December / winter solstice, **Tropic of Capricorn**, "low" Sun path |
| `--c-equinox` / `--c-mar` | `#1e9e5a` | equinoxes, **Equator**, "middle" Sun path |
| `--c-sep` | `#c47f00` | September equinox |
| `--c-axis` | `#8e5cd9` | axis & tilt |
| `--c-arctic` | `#0891b2` | polar circles |
| `--c-sun` / `--c-direct` | `#f59e0b` / `#f08c00` | the Sun, direct rays |
| `--c-orbit`, `--c-rotation` | `#ef8a17`, `#d6457a` | revolution, rotation |
| `--c-nh`, `--c-sh` | `#b45309`, `#0f766e` | hemispheres |
| `geo` / `helio` parts | `#c47f00` / `#0d7f8c` | geocentric vs heliocentric theory (lesson 1.2) |
| `church`, `newton` parts | `#8e5cd9`, `#1e9e5a` | Church & trial, after Galileo (timeline categories) |

The colour pairs are deliberate: the Tropic of Cancer and the June solstice share a colour
because the direct rays sit on that line in June. The same holds for Capricorn and
December, and for the Equator and the equinoxes.

Text terms use `[[part|Label]]`. Add a `[data-part="…"] { --pc: … }` rule in `main.css`
for any new part name.

## 3. `GT.Earth` engine

### Maths (simplified for teaching: circular orbit, no atmospheric refraction)

```js
E.decl(f)                // latitude of the direct rays; f = year fraction (0 Mar eq · .25 Jun · .5 Sep · .75 Dec)
E.dayLength(lat, decl)   // hours of daylight (0–24)
E.noonAltitude(lat, decl)
E.sunLocal(lat, decl, H) // Sun direction [east, north, up] at hour angle H (deg, 0 = noon)
E.sunriseAzimuth(lat, decl), E.tiltState(decl) // 'toward' | 'away' | 'neither'
E.dates.fmt(doy), E.dates.fOfDoy(doy), E.dates.doyOfF(f), E.dates.fmtHours(h), E.dates.keyAt(f)
```

The calendar anchors come from the dictionary (`dates.anchors`), so each language shows
the dates its own textbooks use, while `f` stays language-independent.

### Views (all share the DESIGN.md §4.3D view contract)

```js
var v = E.orbit(host, { positions: ['mar','jun','sep','dec'], f, names, letters, tiltDir, northStar, ghost });
var v = E.globe(host, { decl, spin, lines, names, rays, night, hemis, pickLat, pickLon, cities, labels });
var v = E.sky(host,   { lat, paths: [{id, decl}], active, time, trail, names });
var v = E.profile(host, { lat, days, active, names });

v.svg, v.el, v.parts(names), v.focus(names, {box}), v.clearFocus(),
v.zoomTo(names|rect), v.zoomReset(), v.onPartClick(fn), v.bbox(el), v.toPixels(rect, host),
v.replay(), v.destroy()
// plus setters: orbit.setDate/setTilt, globe.setDecl/setSpin/setPickLat/update, sky.setActive/setTime/update
```

- All views use a small orthographic 3D camera. The globe projects real coastlines
  (`GT.WORLD`); parts hidden behind the globe are folded onto its outline.
- By default the globe has the Sun on the **left**, with the axis tilted toward the Sun by
  `decl`. The direct ray therefore always hits the leftmost point, which sits on the
  latitude `decl`.
- `frame: 'earth'` keeps the axis upright and turns the sunlight instead, so learners see
  the direct-ray point move between the tropics while the axis stays put. `directLat`
  marks the direct-ray latitude.
- The sky camera stands **south** of the observer, so east is on the right. This keeps
  the noon heights of the three Sun paths clearly separated.
- On screens narrower than 640 px, views switch to a narrower viewBox. `app.js`
  re-renders when the width crosses that breakpoint.
- Clickable parts carry `data-label` (used for `aria-label`). Thin lines get wide,
  invisible `path.ge-hit` strokes so they are easy to tap.

### 3b. `GT.Cosmos` views

Simplified, not-to-scale solar-system views (circular coplanar orbits; Mars's orbital
tilt exaggerated so the retrograde loop opens up). Time `t` is in years, with Mars at
opposition at `t = 0`.

```js
var v = C.models(host,   { mode: 'geo'|'helio', t, names, labels });   // v.setTime(t), v.setMode(m)
var v = C.sky(host,      { t0, t1, t, names, ghost, marks });          // Mars vs the stars; v.isRetro()
var v = C.overtake(host, { t0, t1, t, step, names });                  // Earth passes Mars, sight lines
var v = C.epicycle(host, { t, names, showSun, trailYears });           // v.clearTrail()
var v = C.jupiter(host,  { day, names });                              // Galilean moons; v.setTime(day)
v.parts(names), v.focus(names), v.clearFocus(), v.onPartClick(fn), v.range, v.destroy()
```

- `overtake` places Mars on the star strip by its **direction** from Earth (the stars are
  effectively infinitely far away). Intersecting the sight line with a nearby strip would
  hide the loop.

## 4. Lesson pattern (as used by Lesson 3.3)

1. **Hook**: an animated artefact (the orbit), playing on its own.
2. **Prep bridges** for every prerequisite: rotation/revolution, tilt, latitude lines,
   direct vs slanted rays.
3. **Overview with guided tour**: Auto/Stop plus Prev/Next. The step buttons are disabled
   while the tour runs, and an "Explored N/M" counter shows progress.
4. **Core concept slides**: the context diagram plus a sandbox and a quick check.
5. **Worksheet-style practice**: an orbit diagram A–D, and an organizer chart with a word bank.
6. **Summary** with a colour-coded table, a *Take the quiz* button and an *Extra practice* button.
7. **Quiz**: 12 questions covering all 6 types (`choice`, `truefalse`, `multi`, `hotspot`,
   `watch`, `match`).
8. **Extra practice**: generated question sets of 10 / 25 / 50 that get harder as you go (§4b).

## 4b. Extra practice (generated question sets)

> [!NOTE]
> This section follows music-tutorial `DESIGN.md` §5.1 *Extra Practice* (commit `5e5eccb`), so
> the two projects share one design and code can move between them. It **replaces** the earlier
> fixed "Challenge" banks (`#/lesson/<id>/challenge`). Until the migration in §8 is finished, the
> live site still runs the Challenge banks.

Beyond the fixed quiz, every lesson offers **Extra practice** (`#/lesson/<id>/practice`) for
learners who want more:

- **Fresh every time.** Questions come from **generators**, so learners can't memorize a fixed
  set. The learner picks **10** (*Quick warm-up* · 快速热身), **25** (*Solid workout* · 扎实练习)
  or **50** (*For advanced learners* · 进阶挑战). There is no "all" option.
- **Gets harder as you go.** Every generator has a level: `1` basic, `2` harder, `3` advanced.
  - The first ~30% of a set uses level 1 only.
  - Level 2 joins up to ~65%; after that every level can appear.
  - The current top level is weighted ×4, so the end of a set is mostly advanced. (Music's
    suggestion M1 may change this to "pick the level first, then the generator"; follow
    whichever algorithm music adopts.)
  - The same generator never appears twice in a row, and a question's `sig` keeps duplicates
    out of a set.
  - Each question shows a level tag: `● Basic`, `●● Harder` or `●●● Advanced` (基础 / 进阶 /
    挑战).
  - Results show the score per level and list **only the mistakes** (or a "No mistakes"
    message).
- **Separate record.** `practiceBest` / `practiceLast` are saved per lesson. They never change
  lesson completion, and *Clear quiz score* clears them too (§5).
- **Entry points.**
  - a `🎯 Extra practice` button in the quiz title row, on every quiz screen;
  - a call-to-action on the quiz results screen;
  - a button next to *Take the quiz* on the lesson's summary slide;
  - `🎯 Practice best N%` on the home lesson card.

### Writing generators

A lesson registers generators in `lesson.js`:

```js
GT.registerLesson({ id: '3-3', code: '3.3', chapter: 3, key: K, slides, quiz, practice: [ /* generators */ ] });
```

```js
// Lesson 3.3 · level 2: noon Sun height for a random latitude on a solstice.
{ id: 'noonHeight', level: 2, make: function () {
    var lat = P.pick([10, 20, 30, 40, 50, 60]), south = P.pick([true, false]), day = P.pick(['jun', 'dec']);
    var phi = south ? -lat : lat, decl = day === 'jun' ? 23.5 : -23.5;
    function noon(d) { return 90 - Math.abs(phi - d); }       // 90° − latitude difference
    return P.choice({                      // GT.Practice helpers: pick, int, sample, fmt, choice, truefalse, fixed
      correct: noon(decl),
      others: [noon(-decl), 90 - lat, lat + 23.5],               // typical mistakes: other solstice, forgot the tilt, added it
      sig: phi + day,                                            // keeps duplicates out of a set
      label: function (x) { return x + '°'; },
      prompt: function () { return pk('noonHeight', { lat: fmtLat(phi), day: dayName(day) }); },  // resolved at render time
      explain: function () { return pk('noonHeightExplain', { lat: fmtLat(phi), decl: fmtLat(decl), h: noon(decl) }); }
    });
} }
```

- **Any quiz type works.** A generated question uses any of the six quiz types. It carries its
  texts as `q.texts() -> { prompt, options | right, explain }`, which runs at render time, so a
  language switch re-renders it in place. Store **parameters** (latitude, day key, event id),
  never translated strings.
- **Language-specific values.** Dates come from `dates.anchors`, so each language shows its own
  textbook dates (US: Jun 21 · 国内教材: 6月22日). City examples follow the lesson's
  language-specific `city`. Format latitudes with one shared helper (`fmtLat`).
- **Pictures above options.** Optional `q.visual(el)` draws something above the options with
  `GT.Earth` / `GT.Cosmos`. Examples: a globe with one highlighted line ("Which line is this?"),
  or a sky dome with one Sun path ("Which day?"). Generated `hotspot` / `watch` questions supply
  `diagram` (and `play`) as in the quiz.
- **Hand-written questions.** `P.fixed(def)` wraps one curated, dictionary-based question as a
  generator: texts live under `<key>.practice.fixed.<id>`, and `def` carries `level`, `type`,
  answers and any `diagram`. The 100 former Challenge questions join the mix this way, next to
  the parameterized generators.
  *(`P.fixed` is a geography addition, proposed upstream as M8 in
  `music-tutorial/docs/suggestions-from-geography.md`.)*
- **Where texts live.** All texts go under `<lesson key>.practice.*` in the lesson's
  `i18n.<lang>.js`, with keys identical across languages.
- **Enough generators per level.** Each lesson needs **at least 4 generators per level**, so the
  ramp has variety and the duplicate check rarely runs out of options.
- **QA rule.** Audit **≥ 5,000 generated questions per lesson in every language**:
  - **Structure:** no raw keys or `{{…}}` placeholders; options unique; `answer` in range;
    hotspot targets exist in the diagram.
  - **Facts, recomputed independently of the generator:**
    - noon height = 90° − |φ − δ|;
    - "Sun overhead" only when |φ| ≤ 23.5°;
    - polar day or night when |φ| ≥ 66.5° on the right solstice;
    - longer daylight on the hemisphere tilted toward the Sun;
    - year differences and event order match the lesson timeline.
  - **Ramp:** a headless run of a 50-question set from start to end confirms that levels only
    ever go up within the bands above.

### Example generators

| Lesson | Level | Generators |
| --- | --- | --- |
| 3.3 | 1 | `rayLatByDay`, `tiltByDay`, `seasonByMonthHemi`, `keyDayDate`, fixed basics |
| 3.3 | 2 | `noonHeight`, `sunriseDir`, `overheadCity`, `polarDayNight`, `daylightCompare` |
| 3.3 | 3 | `latFromNoon`, `noonDiff`, `shadowDay`, `southernCityDay`, fixed advanced (diagrams) |
| 1.2 | 1 | `termMeaning`, `sortStatement`, `modelCenter`, fixed basics |
| 1.2 | 2 | `personToWork`, `personToDates`, `eventYear`, `whichFirst` |
| 1.2 | 3 | `yearsBetween`, `whichLast`, `evidenceSupports`, fixed advanced (watch / hotspot) |

## 5. Resetting progress

Same design as the music-tutorial. Learners can clear progress at four levels. Every reset
asks for confirmation first (`GT.W.confirm`: focus starts on **Cancel**; Esc and the backdrop
also cancel), then re-renders and shows a toast.

| Level | Where | What is cleared |
| --- | --- | --- |
| **Lesson** | `⋯` menu on a started lesson card, next to the page counter on every lesson page, or next to the quiz title → *Restart lesson* | Page progress, quiz and practice scores, and any unfinished quiz or practice set |
| **Quiz** | Same `⋯` menu → *Clear quiz score* (always listed; greyed out with "No quiz score yet" until there is a quiz or practice score or attempt) | `quizBest`, `quizLast`, `completed`, `practiceBest`, `practiceLast`, plus unfinished quiz and practice sets. Page progress is kept. On the quiz page the quiz restarts at question 1; on the practice page you're back to choosing a length. The confirmation text says practice scores are cleared too. |
| **Chapter** | *↺ Reset chapter* in the chapter header | Everything for every lesson in the chapter |
| **Everything** | *Your progress* panel at the bottom of the home page → *Reset all progress* | All lesson progress; language and sound settings are kept |

API: `GT.progress.clear(ids | null, 'all' | 'quiz')` and `GT.progress.has(id, 'any' | 'quiz')`.
`'quiz'` covers practice too. The shared helpers `GT.W.Reset.{lesson, quiz, chapter, course, menu}`
have confirmation and toast built in. Unfinished quiz and practice sets (kept in memory by
`quiz.js` under the keys `<id>` and `<id>:practice`) count as progress. Reset buttons only
appear when there is something to clear.

## 6. Routes & saved progress

Hash routes (`app.js`):

- `#/` — home
- `#/lesson/:id` — resume a lesson (e.g. `3-3`) at the last visited page
- `#/lesson/:id/:page` — open a 1-based page
- `#/lesson/:id/quiz` — the lesson quiz
- `#/lesson/:id/practice` — extra practice (generated sets)

`localStorage` (prefix `geo.`): `geo.lang`, `geo.muted`, and `geo.progress`:

```json
{
  "3-3": { "slide": 4, "max": 15, "quizBest": 92, "quizLast": 85, "completed": true,
           "practiceBest": 88, "practiceLast": 80 }
}
```

`completed` becomes `true` at `>= 60%` on the lesson **quiz** only.

## 7. QA checklist

Before shipping a lesson, run a headless-Chrome pass in **EN and ZH**, on desktop
(1280×860) and mobile (390×844):
- No console errors or warnings, including `[i18n] missing key`.
- Every slide renders, and no raw keys show on screen.
- The quiz runs end to end, including a wrong answer.
- **Extra practice:**
  - a 10-question and a 50-question set run end to end, including a wrong answer;
  - the levels ramp up within a set;
  - results show the score per level and list only the mistakes;
  - `practiceBest` is saved and `completed` is unchanged.
- **Practice audit:** passes for the lesson (§4b QA rule).
- Switching language mid-slide, mid-quiz and mid-practice keeps state.
- The home page shows the completion badge and the practice best.
- Each reset level asks first, Cancel keeps everything, and Reset clears only what it says
  (including practice scores for *Clear quiz score*).

Also check that the `en`/`zh` dictionaries have identical keys and array lengths.

## 8. Migration: Challenge banks → Extra practice

The live site (`c90f60a`) still ships the earlier fixed **Challenge** banks: 50 hand-written
questions per lesson, picked as 10 / 20 / all, under `#/lesson/<id>/challenge`. Steps to reach
§4b–§7 (from the alignment review, comments G1–G11):

| # | Step | Status |
| --- | --- | --- |
| 1 | Rename `challenge` → `practice` everywhere: route, `lesson.practice`, `practiceBest`/`practiceLast`, `quiz.practice*` strings, breadcrumb *Extra practice*, home card `🎯`. Map old `#/lesson/<id>/challenge` links to `practice`; copy `challengeBest` → `practiceBest` once when reading progress. | ☐ |
| 2 | Reset: remove *Clear challenge score*, `Reset.challenge` and the `'challenge'` clear mode; make `'quiz'` also clear and count practice; update `reset.quizMsg`. | ☐ |
| 3 | Move the bank into the lesson files: definitions into `lesson.js` (`practice: [...]`), texts into `i18n.<lang>.js` under `<key>.practice.*`; remove `challenge*.js`, `loadChallenge`, `GT.registerChallenge` and the catalog `challenge` count. | ☐ |
| 4 | Port music's practice engine (`buildPractice`, the level ramp, `sig` duplicate check, `GT.Practice` helpers, `q.texts()`, `q.visual()`), plus `P.fixed`. | ☐ |
| 5 | Wrap the 100 hand-written questions with `P.fixed` and the levels from the review (Appendix B); add the parameterized generators (§4b table), at least 4 per level. | ☐ |
| 6 | Entry points: quiz title row button, summary-slide button, keep the results call-to-action; remove the quiz-intro link. | ☐ |
| 7 | Setup and results: sizes 10 / 25 / 50 with music's labels, the level legend, level tags, score per level, mistakes-only list, `practiceMsg` tiers. | ☐ |
| 8 | QA: practice audit script (≥ 5,000 questions per lesson and language, with fact checks) and the headless ramp test; re-run the full EN/ZH × desktop/mobile pass. | ☐ |
| 9 | Docs: README ("Extra practice: 10 / 25 / 50 fresh questions that get harder as you go"); tick this table and delete it once done. | ☐ |
