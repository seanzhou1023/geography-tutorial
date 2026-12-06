# 地理入门 · Geography Basics

An interactive, bilingual (English / 中文) **geography** tutorial for **absolute beginners**.
Each lesson is a short slide show with live, animated 3D diagrams you can spin, drag and tap,
hands-on practice on every page, and a quiz at the end.

It's a **pure static site** (HTML + CSS + vanilla JavaScript): no build step and no
dependencies. It runs on **GitHub Pages** as-is, and also works when you open `index.html`
directly from disk.

> Prototype status: the home page shows the whole planned curriculum. **Lesson 2.3 —
> Solstices & Equinoxes (二分二至)** is complete.

## Curriculum roadmap

| Chapter | Topic | Lessons | Status |
| --- | --- | --- | --- |
| 1 | Earth & the Globe (地球与地球仪) | 1.1 Shape & size · 1.2 Poles, Equator & hemispheres · 1.3 Latitude · 1.4 Longitude & the grid | Planned |
| 2 | Earth's Motions (地球的运动) | 2.1 Rotation · 2.2 Revolution & tilt · **2.3 Solstices & Equinoxes ✅** · 2.4 Five heat zones · 2.5 Time zones | In progress |
| 3 | Reading Maps (地图) | 3.1 Scale, direction & legend · 3.2 Contour lines · 3.3 Map projections | Planned |
| 4 | Weather & Climate (天气与气候) | 4.1 Weather vs climate · 4.2 Temperature & rainfall · 4.3 Pressure belts & winds · 4.4 Climate types | Planned |
| 5 | Land & Water (陆地与海洋) | 5.1 Continents & oceans · 5.2 Plate tectonics · 5.3 Landforms · 5.4 Water cycle | Planned |

## Lesson 2.3 · Solstices & Equinoxes

15 slides plus a 12-question quiz. The prerequisites are taught inside the lesson, so
learners can start here without any background:

| # | Slide | What the learner does |
| --- | --- | --- |
| 1 | Why are summer days so long? | Watch a year go by on the orbit; the daylight bar for their city grows and shrinks |
| 2 | Spin and orbit | Switch between rotation (1 day) and revolution (1 year) |
| 3 | Earth is tilted | Drag Earth around its orbit; see the axis always points to the North Star; try "no tilt" |
| 4 | Five special lines | Guided tour (Auto/Stop, Prev/Next) of the Equator, tropics, polar circles and hemispheres |
| 5 | Direct rays are stronger | Lower the Sun and watch a beam of light spread out; flip "myth or fact" cards |
| 6 | Same sunlight, different angles | Earth cross-section: parallel rays, people standing along their own radius, each place's vertical, horizon and Sun angle; walk from pole to pole |
| 7 | Two solstices, two equinoxes | Guided tour around the orbit, date slider; Earth-fixed close-up where the sunlight angle (not the axis) changes, plus a chart of the direct rays' latitude through the year |
| 8–10 | Summer solstice · Winter solstice · Equinoxes | Fact cards highlight the globe; compare daylight at 9 latitudes; spin the Earth |
| 11 | The Sun's path across the sky | Sky dome with the high / middle / low Sun paths; play a day; noon shadow profile |
| 12 | Opposite seasons in the south | Compare a northern and a southern city on all four days |
| 13 | Read an orbit diagram | Worksheet-style A–D diagram: choose month, event and tilt; flip the diagram |
| 14 | Fill in the chart | Worksheet-style organizer: place 17 word-bank items in the solstice/equinox chart |
| 15 | Cheat sheet | Colour-coded summary table and quiz button |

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
js/i18n/ui.{en,zh}.js              interface strings, curriculum titles, date formats
js/ui/widgets.js                   play toggle, segmented, slider, read-outs, day bar, flip cards, tips
js/ui/lesson-view.js               slide player, progress saving, term ↔ diagram highlighting
js/ui/quiz.js                      quiz engine (6 question types, results screen)
js/ui/home.js                      landing page with live orbit animation
js/app.js                          hash router (#/lesson/2-3/4, #/lesson/2-3/quiz) & lazy loader
lessons/catalog.js                 chapters → lessons registry
lessons/ch02-earth-motions/03-solstice-equinox/   Lesson 2.3 (lesson.js + i18n.{en,zh}.js)
```

### Adding a lesson

1. Create `lessons/ch<NN>-<chapter>/<NN>-<lesson>/` with a `lesson.js` that calls
   `GT.registerLesson({ id: '2-4', code: '2.4', chapter: 2, key: 'l2_4', slides: [...], quiz: [...] })`,
   plus `i18n.en.js` and `i18n.zh.js` for its text.
2. In `lessons/catalog.js`, give the lesson a `dir` and `pages` and remove `soon: true`.
3. Its title and description already live under `catalog.l2_4` in `js/i18n/ui.{en,zh}.js`.

See [DESIGN.md](DESIGN.md) for the engine API, colour system and lesson conventions.

## Credits

Coastlines: [Natural Earth](https://www.naturalearthdata.com/) 1:110m land (public domain),
via the `world-atlas` package, simplified. The design system follows the music-tutorial
`DESIGN.md` blueprint.
