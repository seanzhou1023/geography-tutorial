# 地理入门 · Geography Basics

An interactive, bilingual (English / 中文) **geography** tutorial for **absolute beginners**.
Each lesson is a short slide show with live, animated 3D diagrams you can spin, drag and tap,
hands-on practice on every page, and a quiz at the end. Want more? Every lesson also has
**Extra practice** (加练): fresh question sets of 10 / 25 / 50 that get harder as you go —
calculations, diagrams, and new places and dates. Progress is saved in the browser and can be
cleared per lesson, quiz (with practice), chapter or all at once (the `⋯` menus and the
*Your progress* panel).

It's a **pure static site** (HTML + CSS + vanilla JavaScript): no build step and no
dependencies. It runs on **GitHub Pages** as-is, and also works when you open `index.html`
directly from disk.

> Prototype status: the home page shows the whole planned curriculum. Two lessons are complete:
> **1.2 — Geocentric vs. Heliocentric (地心说与日心说)** and **3.3 — Solstices & Equinoxes (二分二至)**.

## Curriculum roadmap

| Chapter | Topic | Lessons | Status |
| --- | --- | --- | --- |
| 1 | The Universe & the Solar System (宇宙与太阳系) | 1.1 The Big Bang · **1.2 Geocentric vs. Heliocentric ✅** · 1.3 The Solar System | In progress |
| 2 | Earth & the Globe (地球与地球仪) | 2.1 Shape & size · 2.2 Poles, Equator & hemispheres · 2.3 Latitude · 2.4 Longitude & the grid | Planned |
| 3 | Earth's Motions (地球的运动) | 3.1 Rotation · 3.2 Revolution & tilt · **3.3 Solstices & Equinoxes ✅** · 3.4 Five heat zones · 3.5 Time zones | In progress |
| 4 | Reading Maps (地图) | 4.1 Scale, direction & legend · 4.2 Contour lines · 4.3 Map projections | Planned |
| 5 | Weather & Climate (天气与气候) | 5.1 Weather vs climate · 5.2 Temperature & rainfall · 5.3 Pressure belts & winds · 5.4 Climate types | Planned |
| 6 | Land & Water (陆地与海洋) | 6.1 Continents & oceans · 6.2 Plate tectonics · 6.3 Landforms · 6.4 Water cycle | Planned |

## Lesson 1.2 · Geocentric vs. Heliocentric

11 slides, a 12-question quiz, and Extra practice (`#/lesson/1-2/practice`):

| # | Slide | What the learner does |
| --- | --- | --- |
| 1 | Does the Sun go around Earth? | Play a day: the sky dome and a spinning globe side by side — the Sun "moves", but Earth turns |
| 2 | Earth-centered or Sun-centered? | Switch between the geocentric and heliocentric models; tap any body |
| 3 | Why people believed Earth was the center | Flip "it seemed true… but" cards |
| 4 | Aristotle | Flip cards on his reasoning; mini-question |
| 5 | Ptolemy and the puzzle of Mars | Play nine months of Mars against the stars and watch the retrograde loop |
| 6 | Ptolemy's fix: an orbit within an orbit | Animated deferent + epicycle drawing loops; tap the circles |
| 7 | Copernicus | Step through Earth overtaking Mars; sight lines show the loop among the faraway stars |
| 8 | Galileo's telescope | Night-by-night view of Jupiter's four moons; evidence flip cards |
| 9 | Books, a trial and an apology | 12-event timeline from Aristotle to 1992 with a guided tour |
| 10 | Sort it out | Sort 10 statements and people into the two theories |
| 11 | Summary | Comparison table and quiz button |

## Lesson 3.3 · Solstices & Equinoxes

16 slides, a 13-question quiz, and Extra practice (`#/lesson/3-3/practice`). The prerequisites are taught inside the lesson, so
learners can start here without any background:

| # | Slide | What the learner does |
| --- | --- | --- |
| 1 | Why are summer days so long? | Watch a year go by on the orbit; the daylight bar for their city grows and shrinks |
| 2 | Spin and orbit | Switch between rotation (1 day) and revolution (1 year); the circle of illumination |
| 3 | Earth is tilted | Drag Earth around its orbit; see the axis always points to the North Star; try "no tilt" |
| 4 | Five special lines | Guided tour (Auto/Stop, Prev/Next) of the Equator, tropics, polar circles and hemispheres |
| 5 | Direct rays are stronger | Lower the Sun and watch a beam of light spread out; flip "myth or fact" cards |
| 6 | Same sunlight, different angles | Earth cross-section: parallel rays, people standing along their own radius, each place's vertical, horizon and Sun angle; walk from pole to pole |
| 7 | Two solstices, two equinoxes | Guided tour around the orbit, date slider; Earth-fixed close-up where the sunlight angle (not the axis) changes, plus a chart of the direct rays' latitude through the year; word origins |
| 8–10 | Summer solstice · Winter solstice · Equinoxes | Fact cards highlight the globe; compare daylight at 9 latitudes; spin the Earth |
| 11 | The Sun's path across the sky | Sky dome with the high / middle / low Sun paths; play a day; noon shadow profile |
| 12 | Opposite seasons in the south | Compare a northern and a southern city on all four days |
| 13 | Perihelion & aphelion | Stretched / true-shape orbit, date slider with distance read-out; Greek word roots; distance is not the cause of the seasons |
| 14 | Read an orbit diagram | Worksheet-style A–D diagram: choose month, event and tilt; flip the diagram |
| 15 | Fill in the chart | Worksheet-style organizer: place 17 word-bank items in the solstice/equinox chart |
| 16 | Cheat sheet | Colour-coded summary table and quiz button |

The quiz uses all six question types: choice, true/false, multi-select, tap-the-diagram
(hotspot), watch-an-animation, and match.

Localization goes beyond translation. Each language uses its own example city
(New York vs 北京) and its own textbook dates (US: Mar 20 / Jun 21 / Sep 22 / Dec 21;
国内教材: 3月21日 / 6月22日 / 9月23日 / 12月22日). The Chinese version also explains the
astronomical seasons versus the traditional 立春 / 立夏 convention.

## Run locally

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

Opening `index.html` directly (`file://`) also works because the scripts are classic `<script>` tags.
Add `?lang=en` or `?lang=zh` to the URL to choose a language.

## Deploy to GitHub Pages

1. Push this folder to a GitHub repository.
2. **Settings → Pages → Build and deployment → Deploy from a branch → `main` / `(root)`**.
3. The site appears at `https://<user>.github.io/<repo>/`. All paths are relative, and `.nojekyll` is included.

## Project structure

```text
index.html                         app shell (top bar, language switch, script tags)
css/main.css                       design tokens, concept colours, layout, components
js/core/util.js                    DOM helpers, mini markup, localStorage, animation loop, toast, confetti
js/core/i18n.js                    language registry, t(key), English fallback, live switching
js/core/audio.js                   tiny Web Audio sound effects (no audio files)
js/core/world.js                   simplified coastlines (Natural Earth 1:110m, public domain)
js/core/earth.js                   geography engine: Sun/Earth maths + orbit, globe, sky & profile SVG views
js/core/cosmos.js                  astronomy views: geo/helio models, Mars retrograde sky, overtake, epicycle, Jupiter's moons
js/i18n/ui.{en,zh}.js              interface strings, curriculum titles, date formats
js/ui/widgets.js                   play toggle, segmented, slider, read-outs, day bar, flip cards, tips
js/ui/lesson-view.js               slide player, progress saving, term ↔ diagram highlighting
js/ui/quiz.js                      quiz engine (6 question types, results screen) + Extra practice sets
js/ui/home.js                      landing page with live orbit animation
js/app.js                          hash router (#/lesson/3-3/4, …/quiz, …/practice) & lazy loader
lessons/catalog.js                 chapters → lessons registry
lessons/ch01-universe/02-geocentric-heliocentric/  Lesson 1.2 (lesson.js + i18n.{en,zh}.js; practice.js + practice.{en,zh}.js)
lessons/ch03-earth-motions/03-solstice-equinox/    Lesson 3.3 (lesson.js + i18n.{en,zh}.js; practice.js + practice.{en,zh}.js)
tests/                             headless-Chrome checks (practice audit, practice play-through); not loaded by the site
```

### Adding a lesson

1. Create `lessons/ch<NN>-<chapter>/<NN>-<lesson>/` with a `lesson.js` that calls
   `GT.registerLesson({ id: '3-4', code: '3.4', chapter: 3, key: 'l3_4', slides: [...], quiz: [...] })`,
   plus `i18n.en.js` and `i18n.zh.js` for its text.
2. In `lessons/catalog.js`, give the lesson a `dir` and `pages` and remove `soon: true`.
3. Its title and description already live under `catalog.l3_4` in `js/i18n/ui.{en,zh}.js`.
4. Add Extra practice: generators in `practice.js` (at least 4 per level), texts in
   `practice.{en,zh}.js`, and `practice: true` in the catalog entry — see DESIGN.md §4b.
5. Run the checks: serve the repo (`python3 -m http.server 8771`), then
   `node tests/practice-audit.js` and `node tests/practice-e2e.js <id> desktop en`.

See [DESIGN.md](DESIGN.md) for the engine API, colour system and lesson conventions.

## Credits

Coastlines: [Natural Earth](https://www.naturalearthdata.com/) 1:110m land (public domain),
via the `world-atlas` package, simplified. The design system follows the music-tutorial
`DESIGN.md` blueprint.
