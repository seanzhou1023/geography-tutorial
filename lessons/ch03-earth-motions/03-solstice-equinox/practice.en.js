/* ------------------------------------------------------------------ */
/* Extra practice texts (DESIGN.md §4b) — loaded with practice.js */
/* Generator texts (l3_3.practice.*) and the hand-written questions   */
/* (practice.fixed.*; the first option of a choice question is correct). */
/* ------------------------------------------------------------------ */
GT.i18n.add('en', {
  l3_3: {
    practice: {
      days: { mar: 'March equinox', jun: 'June solstice', sep: 'September equinox', dec: 'December solstice' },
      dates: { mar: 'March 20', jun: 'June 21', sep: 'September 22', dec: 'December 21' },
      hemiN: 'Northern Hemisphere', hemiS: 'Southern Hemisphere',
      skyS: 'southern', skyN: 'northern',
      listSep: ', ',
      eitherEquinox: 'An equinox (March or September)',
      dir: { E: 'Due east', NE: 'Northeast', SE: 'Southeast', SW: 'Southwest' },
      places: {
        quito: 'Quito', singapore: 'Singapore', nairobi: 'Nairobi', lima: 'Lima', bangkok: 'Bangkok', mumbai: 'Mumbai',
        hongkong: 'Hong Kong', rio: 'Rio de Janeiro', cairo: 'Cairo', delhi: 'New Delhi', sydney: 'Sydney',
        capetown: 'Cape Town', tokyo: 'Tokyo', newyork: 'New York', beijing: 'Beijing', london: 'London', moscow: 'Moscow'
      },
      rayLat: 'On the **{{day}}**, the Sun’s direct rays strike…',
      rayDay: 'Today the Sun’s direct rays are on the **{{line}}**. Which day is it?',
      rayExplain: {
        cancer: 'In June the Northern Hemisphere is tilted toward the Sun, so the direct rays reach their farthest point north: the **Tropic of Cancer** (23.5°N), on the June solstice.',
        capricorn: 'In December the Southern Hemisphere is tilted toward the Sun, so the direct rays reach their farthest point south: the **Tropic of Capricorn** (23.5°S), on the December solstice.',
        equator: 'On the March and September equinoxes neither hemisphere is tilted toward the Sun, so the direct rays hit the **Equator**.'
      },
      tilt: 'On the **{{day}}**, the {{hemi}} is…',
      tiltOpts: { toward: 'Tilted toward the Sun', away: 'Tilted away from the Sun', neither: 'Neither toward nor away' },
      tiltExplain: {
        toward: 'On the {{day}} the {{hemi}} leans **toward** the Sun: the direct rays are on its side of the Equator, and its days are long.',
        away: 'On the {{day}} the {{hemi}} leans **away** from the Sun: the direct rays are on the other side of the Equator, and its days are short.',
        neither: 'On an equinox **neither** hemisphere leans toward the Sun. The direct rays are on the Equator, and day and night are about equal everywhere.'
      },
      season: 'On the **{{day}}**, which season begins in **{{place}}**?',
      seasonExplainN: '{{place}} is in the Northern Hemisphere, so the {{day}} starts **{{season}}** there.',
      seasonExplainS: '{{place}} is in the Southern Hemisphere, where the seasons are reversed: the {{day}} starts **{{season}}** there.',
      keyDate: 'Around which date is the **{{day}}**?',
      keyDay: 'Which special day falls around **{{date}}**?',
      keyDateExplain: 'The {{day}} is around **{{date}}** (the exact date moves by a day or so from year to year).',
      noonHeight: 'What is the noon Sun height at **{{lat}}** on the **{{day}}**?',
      noonHeightExplain: 'The direct rays are at {{ray}}. {{lat}} is {{diff}} away, so the noon Sun is 90° − {{diff}} = **{{h}}**.',
      sunrise: 'Where does the Sun rise in **{{place}}** on the **{{day}}**?',
      sunriseExplain: {
        E: 'On an equinox the Sun rises **due east** and sets due west, everywhere except right at the poles.',
        NE: 'On the {{day}} the Sun rises in the **northeast** and sets in the northwest — in both hemispheres (outside the polar regions).',
        SE: 'On the {{day}} the Sun rises in the **southeast** and sets in the southwest — in both hemispheres (outside the polar regions).'
      },
      overhead: 'At which of these places is the Sun ever straight overhead at noon?',
      overheadExplain: 'Only places between the tropics (23.5°N to 23.5°S) ever get the Sun straight overhead. Here: **{{list}}**.',
      polar: 'What is it like at **{{lat}}** on the **{{day}}**?',
      polarOpts: { day24: '24 hours of daylight (polar day)', night24: '24 hours of darkness (polar night)', both: 'Both day and night' },
      polarExplain: {
        day24: '{{lat}} is inside a polar circle, and on the {{day}} the {{hemi}} is tilted toward the Sun: the Sun never sets (**polar day**).',
        night24: '{{lat}} is inside a polar circle, and on the {{day}} the {{hemi}} is tilted away from the Sun: the Sun never rises (**polar night**).',
        both: '{{lat}} is outside the polar circles (66.5°), so the Sun rises and sets every day — the day is just long or short.'
      },
      dayCompare: 'On the **{{day}}**, which place has the **longer** day: {{a}} or {{b}}?',
      sameDay: 'About the same (about 12 hours each)',
      dayCompareExplain: {
        same: 'On an equinox every place on Earth has about 12 hours of daylight.',
        jun: 'In June the north is tilted toward the Sun, so the farther north you go, the longer the day: **{{win}}** wins.',
        dec: 'In December the south is tilted toward the Sun, so the farther south you go, the longer the day: **{{win}}** wins.'
      },
      latFromNoon: 'On an equinox, the noon Sun is **{{h}}** high, in the **{{dir}}** part of the sky. What is the latitude?',
      latFromNoonExplain: 'On an equinox, noon height = 90° − latitude, so the latitude is 90° − {{h}} = {{v}}. The Sun is in the {{dir}} sky, so the answer is **{{lat}}**.',
      noonDiff: 'At **{{lat}}**, how much higher is the noon Sun on its highest day of the year than on its lowest?',
      noonDiffExplain: 'At {{lat}} the noon Sun is {{hi}} at its highest and {{lo}} at its lowest: a difference of **47°** — twice the axial tilt (2 × 23.5°). That is true everywhere outside the tropics.',
      shadowLong: 'At **{{lat}}**, on which day is the noon shadow of a flagpole the **longest**?',
      shadowShort: 'At **{{lat}}**, on which day is the noon shadow of a flagpole the **shortest**?',
      shadowLongExplain: 'The lower the Sun, the longer the shadow. In the {{hemi}} the noon Sun is lowest on the **{{day}}**.',
      shadowShortExplain: 'The higher the Sun, the shorter the shadow. In the {{hemi}} the noon Sun is highest on the **{{day}}**.',
      noonCompare: 'On the **{{day}}**, where is the noon Sun **higher**: {{a}} or {{b}}?',
      sameHeight: 'The same height',
      noonCompareExplain: 'On the {{day}} the direct rays are at {{ray}}. Noon heights: {{a}} → **{{ha}}**, {{b}} → **{{hb}}**. The closer a place is to the direct rays, the higher the noon Sun.',
      fixed: {
        c1: {
          prompt: 'On the **December solstice**, the Sun’s direct rays strike…',
          options: ['the Tropic of Capricorn (23.5°S)', 'the Tropic of Cancer (23.5°N)', 'the Equator (0°)', 'the Antarctic Circle (66.5°S)'],
          explain: 'In December the Southern Hemisphere is tilted toward the Sun, so the direct rays reach their farthest point south: the **Tropic of Capricorn**.'
        },
        c2: {
          prompt: 'On the **March and September equinoxes**, the Sun’s direct rays strike…',
          options: ['the Equator', 'the Tropic of Cancer', 'the Tropic of Capricorn', 'the North Pole'],
          explain: 'On the equinoxes neither hemisphere is tilted toward the Sun, so the direct rays hit the **Equator**.'
        },
        c3: {
          prompt: 'We have seasons because Earth’s axis is tilted, so during the year the Sun’s direct rays shift north and south of the Equator.',
          explain: '**True.** The tilt (not the distance to the Sun) moves the direct rays between the two tropics and changes the length of the day.'
        },
        c4: {
          prompt: 'About how far is Earth’s axis tilted (its **axial tilt**, or obliquity)?',
          options: ['About 23.5°', '0° — it stands straight up', 'About 45°', 'About 66.5°'],
          explain: 'The axis leans about **23.5°**. That number shows up again and again: the tropics are at 23.5° and the polar circles at 90° − 23.5° = 66.5°.'
        },
        c5: {
          prompt: 'Wherever Earth is in its orbit, its axis keeps pointing at the North Star (Polaris).',
          explain: '**True.** The axis always points the same way in space. That is exactly why the Northern Hemisphere leans toward the Sun in June and away from it in December.'
        },
        c6: {
          prompt: 'Which date do US textbooks usually give for the **spring (March) equinox**?',
          options: ['March 20', 'June 21', 'September 22', 'December 21'],
          explain: 'The spring equinox is around **March 20** (some years March 21). June 21 is the summer solstice, September 22 the fall equinox and December 21 the winter solstice.'
        },
        c7: {
          prompt: 'When it is winter in the Northern Hemisphere, it is summer in Argentina and Australia.',
          explain: '**True.** In December the Southern Hemisphere is tilted toward the Sun, so its seasons are the opposite of ours.'
        },
        c8: {
          prompt: '*Solstice* comes from Latin *sol* + *sistere*. What does it mean?',
          options: ['“The Sun stands still”', '“Equal night”', '“The Sun is closest”', '“The longest year”'],
          explain: 'Around a solstice the Sun’s noon height seems to **stop changing** for a few days before it turns back. (*Equinox* means “equal night”.)'
        },
        c9: {
          prompt: 'The **Arctic Circle** is at about…',
          options: ['66.5°N', '23.5°N', '90°N', '45°N'],
          explain: 'The Arctic Circle is at **66.5°N** (90° − 23.5°). North of it there is at least one day of 24-hour daylight and one of 24-hour darkness each year.'
        },
        c10: {
          prompt: 'Why is the Arctic Circle at 66.5°N and not somewhere else?',
          options: ['It is 90° − 23.5°: the axial tilt decides how far past the pole sunlight reaches', 'It is where the ocean freezes in winter', 'It is exactly halfway between the Equator and the North Pole', 'It is where the Sun is overhead in June'],
          explain: 'On the June solstice sunlight reaches 23.5° *beyond* the North Pole, all the way down to 90° − 23.5° = **66.5°N**. Everything inside that circle has 24 hours of daylight.'
        },
        c11: {
          prompt: 'What is the farthest **south** the Sun’s direct rays ever reach?',
          options: ['The Tropic of Capricorn', 'The Antarctic Circle', 'The South Pole', 'The Equator'],
          explain: 'The direct rays only travel between the two tropics. Their southern limit is the **Tropic of Capricorn** (23.5°S), on the December solstice.'
        },
        c12: {
          prompt: 'On the June solstice, the Sun is straight overhead at noon in New York (about 40°N).',
          explain: '**False.** The direct rays never go farther north than the Tropic of Cancer (23.5°N). New York’s highest noon Sun is about 90° − (40° − 23.5°) ≈ **73°**.'
        },
        c13: {
          prompt: 'Between the June solstice and the September equinox, the direct rays move…',
          options: ['south, from the Tropic of Cancer back to the Equator', 'north, from the Equator to the Tropic of Cancer', 'south, from the Equator to the Tropic of Capricorn', 'nowhere — they stay on the Tropic of Cancer'],
          explain: 'After the June solstice the direct rays head **south**; they reach the Equator on the September equinox and the Tropic of Capricorn in December.'
        },
        c14: {
          prompt: 'In which month do the direct rays cross the Equator heading **north**?',
          options: ['March', 'September', 'June', 'December'],
          explain: 'On the **March** equinox the direct rays cross the Equator on their way north. In September they cross it again, heading south.'
        },
        c15: {
          prompt: 'At which of these places is the Sun ever straight overhead at noon?',
          options: ['Quito, Ecuador (0°)', 'Singapore (1°N)', 'Rio de Janeiro, Brazil (23°S)', 'London (51°N)', 'New York (40°N)', 'Moscow (56°N)'],
          explain: 'Only places **between the tropics** (23.5°N to 23.5°S) ever get the Sun straight overhead. London, New York and Moscow are all farther north.'
        },
        c16: {
          prompt: 'A town lies exactly on the Tropic of Cancer. How often is the Sun straight overhead at noon there?',
          options: ['Once a year, on the June solstice', 'Twice a year', 'Never', 'On both equinoxes'],
          explain: 'The direct rays touch the Tropic of Cancer only on the **June solstice**, then turn back. Places *between* the tropics get the overhead Sun twice a year.'
        },
        c17: {
          prompt: 'Which rule gives the **noon Sun height** at a place?',
          options: ['90° minus the difference between the place’s latitude and the latitude of the direct rays', 'The place’s latitude plus 23.5°', '90° plus the place’s latitude', 'It is always equal to the place’s latitude'],
          explain: 'Where the direct rays hit, the noon Sun is at 90°. Every degree of latitude away from there lowers it by one degree: **height = 90° − difference in latitude**.'
        },
        c18: {
          prompt: 'What is the noon Sun height at **40°N** on an **equinox**?',
          options: ['50°', '40°', '73°', '27°'],
          explain: 'On an equinox the direct rays are at the Equator (0°). The difference is 40°, so the noon Sun is 90° − 40° = **50°**.'
        },
        c19: {
          prompt: 'What is the noon Sun height at **40°N** on the **June solstice**?',
          options: ['About 73°', '50°', 'About 27°', '90°'],
          explain: 'The direct rays are at 23.5°N. The difference is 40° − 23.5° = 16.5°, so the noon Sun is 90° − 16.5° ≈ **73°**.'
        },
        c20: {
          prompt: 'What is the noon Sun height at **40°N** on the **December solstice**?',
          options: ['About 27°', 'About 73°', '50°', '0°'],
          explain: 'The direct rays are at 23.5°S — on the other side of the Equator — so the difference is 40° + 23.5° = 63.5°, and the noon Sun is 90° − 63.5° ≈ **27°**.'
        },
        c21: {
          prompt: 'What is the noon Sun height at the **Equator** on an **equinox**?',
          options: ['90° — straight overhead', '66.5°', '45°', '0°'],
          explain: 'On an equinox the direct rays hit the Equator, so the Sun is **straight overhead** (90°) there at noon.'
        },
        c22: {
          prompt: 'What is the noon Sun height at the **Equator** on the **June solstice**?',
          options: ['About 66.5°', '90°', 'About 23.5°', '45°'],
          explain: 'The direct rays are 23.5° away, at the Tropic of Cancer: 90° − 23.5° = **66.5°**, in the northern part of the sky.'
        },
        c23: {
          prompt: 'What is the noon Sun height at the **North Pole** on an **equinox**?',
          options: ['0° — right on the horizon', 'About 23.5°', 'About 66.5°', '90°'],
          explain: 'The pole is 90° from the Equator, where the direct rays are: 90° − 90° = **0°**. The Sun circles along the horizon all day.'
        },
        c24: {
          prompt: 'In a city at 40°N, how much higher is the noon Sun on the June solstice than on the December solstice?',
          options: ['About 47°', 'About 23.5°', '40°', '90°'],
          explain: 'About 73° in June and about 27° in December: a difference of about **47°** — twice the axial tilt (2 × 23.5°). This works for any place outside the tropics.'
        },
        c25: {
          prompt: 'On an equinox, the noon Sun in a city is **60°** high, in the **southern** part of the sky. What is the city’s latitude?',
          options: ['30°N', '60°N', '30°S', '23.5°N'],
          explain: 'On an equinox, noon height = 90° − latitude, so the latitude is 90° − 60° = 30°. The Sun is in the south, so the city is **north** of the Equator: **30°N**.'
        },
        c26: {
          prompt: 'On the June solstice, where is the noon Sun the **highest**?',
          options: ['On the Tropic of Cancer (23.5°N)', 'On the Equator', 'In New York (40°N)', 'In Sydney (34°S)'],
          explain: 'That day the direct rays hit the **Tropic of Cancer**, where the noon Sun is at 90°. The Equator gets about 66.5°, New York about 73° and Sydney only about 32°.'
        },
        c27: {
          prompt: 'On the June solstice, which place has **24 hours of daylight**?',
          options: ['The North Pole', 'The Equator', 'The Tropic of Capricorn', 'New York'],
          explain: 'Everything north of the Arctic Circle — including the **North Pole** — stays in sunlight all day on the June solstice (the *midnight Sun*).'
        },
        c28: {
          prompt: 'On the December solstice, which places have **24 hours of darkness**?',
          options: ['The North Pole', 'Svalbard, Norway (78°N)', 'The South Pole', 'The Equator', 'The Tropic of Cancer'],
          explain: 'In December the Arctic is tilted away from the Sun, so everything north of the Arctic Circle (like **Svalbard** and the **North Pole**) has polar night. The South Pole has 24 hours of daylight.'
        },
        c29: {
          prompt: 'How long is daylight at the **Equator** on the June solstice?',
          options: ['About 12 hours', 'About 24 hours', 'About 15 hours', 'About 9 hours'],
          explain: 'At the Equator day and night are always about **12 hours** each, all year round. Only the Sun’s angle changes.'
        },
        c30: {
          prompt: 'On the December solstice, days in the Southern Hemisphere are longer than 12 hours.',
          explain: '**True.** In December the Southern Hemisphere is tilted toward the Sun — it is the longest day of the year in places like Sydney and Buenos Aires.'
        },
        c31: {
          prompt: 'On the June solstice, what happens to daylight as you travel north from the Equator to the Arctic Circle?',
          options: ['It gets longer and longer, from 12 hours up to 24 hours', 'It gets shorter', 'It stays at 12 hours', 'It gets longer, then shorter again'],
          explain: 'The Northern Hemisphere leans toward the Sun, so the farther north you go, the more of each circle of latitude is in sunlight: **12 h at the Equator, 24 h at the Arctic Circle**.'
        },
        c32: {
          prompt: 'Measured carefully, daylight on an equinox is a few minutes **more** than 12 hours. Why?',
          options: ['Sunrise and sunset are timed by the top edge of the Sun, and the air bends sunlight', 'Earth spins faster on the equinoxes', 'The axis points straight at the Sun', 'Earth is closest to the Sun then'],
          explain: 'We count the Sun as “up” as soon as its **top edge** appears, and the atmosphere **bends** light over the horizon. Together they add several minutes (about 12 h 6½ min at the Equator).'
        },
        c33: {
          prompt: 'On the equinoxes, the circle of illumination (the line between day and night) passes through both poles.',
          explain: '**True.** When neither hemisphere tilts toward the Sun, the day–night line runs from pole to pole, cutting every latitude in half: 12 hours of day, 12 of night.'
        },
        c34: {
          prompt: 'On an equinox, where does the Sun rise?',
          options: ['Due east (and it sets due west)', 'In the northeast', 'In the southeast', 'In the south'],
          explain: 'On the equinoxes the Sun rises **due east** and sets **due west** everywhere on Earth (except right at the poles).'
        },
        c35: {
          prompt: 'In New York on the June solstice, where does the Sun rise?',
          options: ['In the northeast', 'Due east', 'In the southeast', 'Due south'],
          explain: 'In June the Sun rises in the **northeast**, climbs high (about 73° at noon) and sets in the northwest — a long, high path of about 15 hours.'
        },
        c36: {
          prompt: 'In the Northern Hemisphere’s middle latitudes, what is the Sun’s path like on the December solstice?',
          options: ['Low and short: it rises in the southeast and sets in the southwest', 'High and long: it rises in the northeast', 'Medium: it rises due east', 'It passes straight overhead'],
          explain: 'In December the Sun takes its **lowest, shortest** path: up in the southeast, low across the southern sky, down in the southwest.'
        },
        c37: {
          prompt: 'In a city at 40°N, on which day is the noon shadow of a flagpole the **longest**?',
          options: ['The December solstice', 'The June solstice', 'The March equinox', 'The September equinox'],
          explain: 'The lower the Sun, the longer the shadow. At 40°N the noon Sun is lowest (about 27°) on the **December solstice**.'
        },
        c38: {
          prompt: 'In Sydney, Australia (34°S), the noon Sun is in the **northern** part of the sky.',
          explain: '**True.** South of the Tropic of Capricorn the direct rays are always to the north, so the noon Sun is in the northern sky — the opposite of New York.'
        },
        c39: {
          prompt: 'In Buenos Aires, Argentina (35°S), the longest day of the year is around…',
          options: ['December 21', 'June 21', 'March 20', 'September 22'],
          explain: 'Seasons are reversed in the Southern Hemisphere: the longest day there is around **December 21**, when the Southern Hemisphere is tilted toward the Sun.'
        },
        c40: {
          prompt: 'On the March equinox, spring begins in the Northern Hemisphere. What begins in Australia?',
          options: ['Fall (autumn)', 'Spring', 'Summer', 'Winter'],
          explain: 'Seasons are opposite in the two hemispheres, so the March equinox starts **fall** in Australia, South America and southern Africa.'
        },
        c41: {
          prompt: 'When is Earth **farthest** from the Sun (aphelion)?',
          options: ['Early July', 'Early January', 'Late March', 'Late September'],
          explain: 'Aphelion is in **early July** (about 152 million km) — during the Northern Hemisphere’s summer. Distance is not what causes the seasons.'
        },
        c42: {
          prompt: 'Earth’s distance from the Sun changes by only about 3% during the year — far too little to cause the seasons.',
          explain: '**True.** It varies between about 147 and 152 million km. The seasons come from the **tilt**: if distance were the cause, both hemispheres would have summer at the same time.'
        },
        c43: {
          prompt: 'Which statements are true for **Sydney, Australia (34°S)** on the **June solstice**?',
          options: ['It is Sydney’s shortest day of the year', 'Sydney’s noon Sun is at its lowest of the year', 'The Sun is straight overhead in Sydney at noon', 'Sydney’s day is longer than 12 hours', 'Summer begins in Sydney'],
          explain: 'In June the Southern Hemisphere is tilted **away** from the Sun: Sydney has its **shortest day** and **lowest noon Sun**, and winter begins. The Sun is never overhead in Sydney (it is outside the tropics).'
        },
        c44: {
          prompt: 'This orbit is drawn the other way around. Tap the Earth that shows the Northern Hemisphere’s **winter solstice**.',
          explain: 'Look for the spot where the **N** end of the axis leans **away** from the Sun. In this drawing the axes lean to the left, so that happens on the **left** side of the orbit.'
        },
        c45: {
          prompt: 'This globe is on the December solstice, with sunlight coming from the left. Tap the **Tropic of Cancer**.',
          explain: 'The Tropic of Cancer is the line at **23.5°N**, between the Equator and the Arctic Circle. Today the direct rays are on the other tropic: the Tropic of Capricorn.'
        },
        c46: {
          prompt: 'Same globe, same December day. Tap the line **north of which the Sun does not rise at all** today.',
          explain: 'That is the **Arctic Circle** (66.5°N). The Arctic is tilted away from the Sun, so everything inside the circle stays in the night all day long.'
        },
        c47: {
          prompt: 'Watch the Sun cross the sky at 40°N on this day. About how long is the Sun up?',
          options: ['About 9 hours', 'About 12 hours', 'About 15 hours'],
          explain: 'The Sun rises in the southeast, stays low and sets in the southwest after only about **9 hours** — this is the December solstice.'
        },
        c48: {
          prompt: 'Watch the Sun cross the sky at 40°N. Which day is it?',
          options: ['The June (summer) solstice', 'The December (winter) solstice', 'An equinox'],
          explain: 'The Sun rises in the **northeast**, climbs very high (about 73°) and sets in the northwest after about 15 hours: the **June solstice**.'
        },
        c49: {
          prompt: 'Match each day with the latitude of the Sun’s direct rays.',
          left: ['June solstice', 'December solstice', 'March & September equinoxes'],
          right: ['Tropic of Cancer (23.5°N)', 'Tropic of Capricorn (23.5°S)', 'Equator (0°)'],
          explain: 'June → Tropic of Cancer, December → Tropic of Capricorn, equinoxes → Equator.'
        },
        c50: {
          prompt: 'Match each place with its daylight on the **June solstice**.',
          left: ['North Pole', 'Equator', 'South Pole'],
          right: ['24 hours', 'About 12 hours', '0 hours'],
          explain: 'In June the north is tilted toward the Sun: the North Pole never sees the Sun set, the South Pole never sees it rise, and the Equator has its usual 12 hours.'
        }
      }
    }
  }
});
