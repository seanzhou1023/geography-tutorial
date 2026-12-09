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
> This section follows music-tutorial `DESIGN.md` §5.1 *Extra Practice* (commits `5e5eccb` and
> `b235e1e`), so the two projects share one design and code can move between them. It replaced
> the earlier fixed "Challenge" banks (`#/lesson/<id>/challenge`; old links still open Extra
> practice).

Beyond the fixed quiz, every lesson offers **Extra practice** (`#/lesson/<id>/practice`; Chinese
name 加练) for learners who want more:

- **Fresh every time.** Questions come from **generators**, so learners can't memorize a fixed
  set. The learner picks **10** (*Quick warm-up* · 快速热身), **25** (*Solid workout* · 扎实巩固)
  or **50** (*For advanced learners* · 进阶挑战). There is no "all" option.
- **Gets harder as you go.** Every generator has a level: `1` basic, `2` harder, `3` advanced.
  `buildPractice` picks the **level first**, with fixed odds per band, then a random generator
  of that level (not the same one twice in a row when there's a choice). The ramp is therefore
  the same whatever the number of generators per level:

  | Position in the set | Level odds |
  | --- | --- |
  | first 30% | basic only |
  | 30–65% | 70% harder, 30% basic |
  | last 35% | 70% advanced, 20% harder, 10% basic |

  - A level with no generators falls back to the next lower level.
  - A question's `sig` keeps identical questions out of a set.
  - Each question shows a level tag: `● Basic`, `●● Harder` or `●●● Advanced` (基础 / 提高 /
    挑战).
  - Results show the score per level and list **only the mistakes** (or a "No mistakes"
    message), with a *Show all answers* toggle to re-read every explanation.
- **Separate record.** `practiceBest` / `practiceLast` are saved per lesson. They never change
  lesson completion. The quiz reset — labelled *Clear quiz & practice scores* when the lesson has
  practice — clears them too, and its confirmation says so (§5).
- **Entry points.**
  - a `🎯 Extra practice` button in the quiz title row, on every quiz screen;
  - a `🎯 Extra practice` button on the quiz results screen;
  - a button next to *Take the quiz* on the lesson's summary slide;
  - `🎯 Practice best N%` on the home lesson card.

  Mark the lesson's catalog entry with `practice: true`, so the home page knows about practice
  before the lesson's files are loaded.

### Writing generators

Practice lives in two extra files per lesson, **loaded only when the practice page opens**
(each lesson's bank is ~25 KB of texts per language plus ~13 KB of generators, so learners who
never open practice don't download it):

- `practice.js` registers the generators: `GT.registerPractice('3-3', [ /* generators */ ])`.
  Helpers it needs from the lesson (e.g. `tk`, `fmtLat`, `lineName`) are passed with
  `GT.registerLesson({ …, helpers: { … } })` and read as `lesson.helpers`.
- `practice.<lang>.js` holds the texts under `<lesson key>.practice.*` (and `practice.fixed.*`).
- `app.js` loads the lesson first, then both practice files, on `#/lesson/<id>/practice`. The
  catalog's `practice: true` lets the home card, the quiz title row and the reset menu offer
  practice before these files are loaded.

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
- **Hand-written questions.** Facts that can't be generated (history, misconception checks,
  "watch this clip") join as **one generator per level that picks from a fixed bank**, as music's
  §5.1 recommends. One generator per fixed question would crowd out the generated questions:

  ```js
  P.fixed(K, 'fixedHarder', 2, [ { id: 'c12', type: 'truefalse', answer: false }, /* … */
                                 { id: 'c44', type: 'hotspot', answer: 'dec', diagram: quizQ('q1').diagram } ])
  ```

  Texts live under `<key>.practice.fixed.<id>`; a question's id is its `sig`, so it appears at
  most once per set. The 100 former Challenge questions are wired in this way (levels 1–3).
  *(`P.fixed` is a geography helper. Music deferred adding it (M8); copy it over if music adds
  hand-written questions.)*
- **Where texts live.** All texts go under `<lesson key>.practice.*` in `practice.<lang>.js`,
  with keys identical across languages.
- **Loading on demand.** Music's §5.1 says to load practice separately once the texts pass
  roughly 20–30 KB per lesson. Geography's banks are past that, so geography does it now; music
  deferred it (M10c) because its banks are still small.
- **Enough generators per level.** Aim for **at least 4 generators per level**, so a 50-question
  set doesn't keep cycling through the same few question types (`sig` only prevents identical
  questions). The audit fails a lesson with fewer.
- **QA rule.** Audit **≥ 5,000 generated questions per lesson in every language**:
  - **Structure:** no raw keys or `{{…}}` placeholders; options unique; `answer` in range;
    hotspot targets exist in the diagram.
  - **Facts, recomputed independently of the generator:**
    - noon height = 90° − |φ − δ|;
    - "Sun overhead" only when |φ| ≤ 23.5°;
    - polar day or night when |φ| ≥ 66.5° on the right solstice;
    - longer daylight on the hemisphere tilted toward the Sun;
    - year differences and event order match the lesson timeline.
  - **Ramp:** 300 sets of 50 keep every level inside its band, and the last third is about 70%
    advanced.
  - `tests/practice-audit.js` does all of this (§7).

### Generators in the lessons

| Lesson | Level | Generators |
| --- | --- | --- |
| 3.3 | 1 | `rays` (day ↔ direct-ray line), `tilt`, `season` (north/south city), `keyDate` (day ↔ date), `fixedBasic` |
| 3.3 | 2 | `noonHeight`, `sunrise`, `overhead` (real cities, multi-select), `polar`, `dayCompare`, `fixedHarder` |
| 3.3 | 3 | `latFromNoon`, `noonDiff`, `shadow`, `noonCompare`, `fixedAdvanced` (diagrams) |
| 1.2 | 1 | `term` (word ↔ meaning), `sort` (geo/helio statement), `model`, `home` (person ↔ place), `fixedBasic` |
| 1.2 | 2 | `work` (person ↔ book), `lived`, `year`, `order` (first / last of four events), `quote`, `fixedHarder` |
| 1.2 | 3 | `between` (years between two events), `century`, `evidence` (multi-select), `fixedAdvanced` (watch questions) |

## 5. Resetting progress

Same design as the music-tutorial. Learners can clear progress at four levels. Every reset
asks for confirmation first (`GT.W.confirm`: focus starts on **Cancel**; Esc and the backdrop
also cancel), then re-renders and shows a toast.

| Level | Where | What is cleared |
| --- | --- | --- |
| **Lesson** | `⋯` menu on a started lesson card, next to the page counter on every lesson page, or next to the quiz title → *Restart lesson* | Page progress, quiz and practice scores, and any unfinished quiz or practice set |
| **Quiz** | Same `⋯` menu → *Clear quiz score*, labelled *Clear quiz & practice scores* when the lesson has Extra practice. Always listed; greyed out with "No quiz score yet" / "No scores yet" until there is something to clear | `quizBest`, `quizLast`, `completed`, `practiceBest`, `practiceLast`, plus unfinished quiz and practice sets. Page progress is kept. On the quiz page the quiz restarts at question 1; on the practice page you're back to choosing a length. The confirmation says practice scores are cleared too. |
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
  - results show the score per level, list only the mistakes, and *Show all answers* lists every question;
  - `practiceBest` is saved and `completed` is unchanged;
  - the practice files load only when the practice page opens.
- **Practice audit:** passes for the lesson (§4b QA rule).
- Switching language mid-slide, mid-quiz and mid-practice keeps state.
- The home page shows the completion badge and the practice best.
- Each reset level asks first, Cancel keeps everything, and Reset clears only what it says
  (including practice scores for *Clear quiz score*).

Also check that the `en`/`zh` dictionaries have identical keys and array lengths.

The scripts live in `tests/` (never loaded by the site; Node 22+ and Chrome only, no npm
packages):

- `tests/practice-audit.js` runs the §4b audit for every lesson.
- `tests/practice-e2e.js <id> [desktop|mobile] [en|zh] [10|25|50]` plays a set through the UI:
  entry points, levels, results, the toggle, language switching, saved score, reset label and
  confirmation, old links, and on-demand loading.

Serve the repo root (`python3 -m http.server 8771`) first. Both scripts exit with code 1 on any
problem; screenshots go to `tests/shots/` (git-ignored).

## 8. History: Challenge banks → Extra practice

Before Extra practice, lessons 1.2 and 3.3 had fixed 50-question **Challenge** banks
(`#/lesson/<id>/challenge`, sizes 10 / 20 / all, `challengeBest`). They were migrated to this
design following the alignment review with music-tutorial:

- The 100 hand-written questions now sit in the `fixedBasic` / `fixedHarder` / `fixedAdvanced`
  generators (§4b), next to 13 (3.3) and 12 (1.2) parameterized generators.
- Old `#/lesson/<id>/challenge` links open Extra practice.
- A saved `challengeBest` / `challengeLast` is renamed to `practiceBest` / `practiceLast` the
  first time progress is read (`lesson-view.js`).

Status of the suggestions made to music-tutorial during the review (M1–M11; that document has since been
addressed and removed from the music repo):
M1 (level-first bands), M9 (the *Clear quiz & practice scores* label) and M10b (the *Show all
answers* toggle) landed in music `b235e1e` and are mirrored here. M8 (`P.fixed`) and M10a (time
estimates) were deferred by music. M10c (loading practice on demand) was also deferred by music,
but geography's banks are large enough that geography does it already (§4b).
