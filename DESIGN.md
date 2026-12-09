# Geography Tutorial — Design & Engine Notes

This project follows the **Interactive Tutorial Platform** blueprint from the music-tutorial
`DESIGN.md`:
- Zero-prerequisite pedagogy, with one idea per slide.
- An interactive action on every slide.
- A multi-format quiz at the end of each lesson.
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
6. **Summary** with a colour-coded table.
7. **Quiz**: 12 questions covering all 6 types (`choice`, `truefalse`, `multi`, `hotspot`,
   `watch`, `match`).
8. **Challenge** (optional): an extra bank of ~50 questions for learners who want more (§4b).

## 4b. Challenge banks (extra questions)

A lesson can ship an optional, larger question bank, opened at `#/lesson/<id>/challenge`:

- **Files**: `challenge.js` calls `GT.registerChallenge(id, [questions])` using the same six
  question types as the quiz; texts live in `challenge.<lang>.js` under `<key>.challenge.<qid>`.
  They are **lazy-loaded** only when the challenge opens. Add `challenge: <count>` to the
  lesson's catalog entry so the UI knows a bank exists.
- **Flow**: a start screen lets the learner pick **10 / 20 / all** questions, drawn at random
  (options are shuffled too), so every round differs. Results offer *New round* (same size,
  new draw) and *Change number of questions*. Rounds longer than 15 list only the missed
  questions first, with a *Show all* toggle.
- **Scores**: saved as `challengeBest` / `challengeLast`. They **never** change `completed`,
  which comes from the lesson quiz. The home card shows `🏆 Challenge N%`.
- **Entry points**: a link under the quiz intro and a call-to-action card on the quiz results.
- **Content**: a few warm-ups, then deeper questions — calculations, diagrams (diagram
  questions can reuse the lesson quiz's `diagram` functions via `GT.lessons[id].quiz`, or
  build views with `GT.Earth` / `GT.Cosmos`), and applying ideas to new places and dates.
  Every question needs an `explain` that teaches, in both languages.
- **Checks**: the correct choice option is listed first; keys and array lengths must match
  across languages.
## 5. Resetting progress

Same design as the music-tutorial. Learners can clear progress at four levels. Every reset
asks for confirmation first (`GT.W.confirm`: focus starts on **Cancel**; Esc and the backdrop
also cancel), then re-renders and shows a toast.

| Level | Where | What is cleared |
| --- | --- | --- |
| **Lesson** | `⋯` menu on a started lesson card, next to the page counter on every lesson page, or next to the quiz title → *Restart lesson* | Page progress + quiz score + unfinished quiz attempt |
| **Quiz** | Same `⋯` menu → *Clear quiz score* (greyed out until a quiz has been taken or started) | `quizBest`, `quizLast`, `completed` + unfinished attempt; page progress kept. On the quiz page, the quiz restarts at question 1 |
| **Challenge** | Same `⋯` menu → *Clear challenge score* (lessons with a challenge bank; greyed out until there is one) | `challengeBest`, `challengeLast` + unfinished challenge round |
| **Chapter** | *↺ Reset chapter* in the chapter header | Everything for every lesson in the chapter |
| **Everything** | *Your progress* panel at the bottom of the home page → *Reset all progress* | All lesson progress; language and sound settings are kept |

API: `GT.progress.clear(ids | null, 'all' | 'quiz' | 'challenge')`, `GT.progress.has(id, 'any' | 'quiz' | 'challenge')`,
and the shared helpers `GT.W.Reset.{lesson, quiz, challenge, chapter, course, menu}` (confirmation and
toast built in). An unfinished quiz attempt (kept in memory by `quiz.js`) counts as progress.
Reset buttons only appear when there is something to clear.

## 6. QA checklist

Before shipping a lesson, run a headless-Chrome pass in **EN and ZH**, on desktop
(1280×860) and mobile (390×844):
- No console errors or warnings, including `[i18n] missing key`.
- Every slide renders, and no raw keys show on screen.
- The quiz runs end to end, including a wrong answer.
- Switching language mid-slide and mid-quiz keeps state.
- The home page shows the completion badge.
- Each reset level asks first, Cancel keeps everything, and Reset clears only what it says.

Also check that the `en`/`zh` dictionaries have identical keys and array lengths.
