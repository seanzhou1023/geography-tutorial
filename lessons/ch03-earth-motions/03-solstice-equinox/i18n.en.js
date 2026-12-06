/*
 * Lesson 3.3 texts — English.
 * Markup: **bold**, *italic*, `pill`, [[part|coloured term]] (part = jun, dec, mar, sep,
 * equinox, solstice, cancer, capricorn, equator, arctic, antarctic, nh, sh, axis, tilt,
 * np, sp, orbit, rotation, revolution, direct, slanted, high, mid, low, latitude),
 * blank line = new paragraph, "- " = bullet. {{x}} = value filled in by code.
 * Arrays must keep the same order in every language (the first option of a
 * mini-question is the correct one; quiz answers are given by index).
 */
GT.i18n.add('en', {
  l3_3: {
    // Example places used throughout the lesson (each language picks familiar cities).
    // Latitudes are rounded to 40°N so the numbers match the text (73° / 50° / 27°).
    city: { name: 'New York', lat: 40, lon: -74 },
    south: { name: 'Buenos Aires', lat: -34.6, lon: -58.4 },

    words: {
      sun: 'Sun', earth: 'Earth', n: 'N', s: 'S', np: 'North Pole', sp: 'South Pole', axis: 'Axis',
      directRays: 'Direct rays', sunlight: 'Sunlight', daySide: 'Day', nightSide: 'Night',
      terminator: 'Circle of illumination', pick: 'Your latitude',
      date: 'Date', time: 'Time', sunrise: 'Sunrise', sunset: 'Sunset', daylight: 'Daylight',
      noonHeight: 'Noon Sun height', lean: 'Northern Hemisphere',
      toward: 'Tilted toward the Sun', away: 'Tilted away from the Sun', neither: 'Neither toward nor away',
      tag: { toward: 'Northern Hemisphere tilted toward the Sun', away: 'Northern Hemisphere tilted away from the Sun', neither: 'Neither hemisphere tilted toward the Sun', noTilt: 'No tilt' },
      sunAngleHint: 'Purple angle: between the north end of the axis and the direction to the Sun. Less than 90° → the Northern Hemisphere is tilted toward the Sun; exactly 90° → neither; more than 90° → tilted away.',
      lat0: '0°', latN: '{{v}}°N', latS: '{{v}}°S',
      checkYourself: 'Check yourself',
      dirs: ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'],
      N: 'N', E: 'E', S: 'S', W: 'W', north: 'North', south: 'South', shadow: 'Your shadow',
      belowHorizon: 'Below the horizon', allDay: '24 h — the Sun never sets', noDay: '0 h — the Sun never rises',
      dayTime: 'daytime', nightTime: 'night', spin: 'Spin Earth',
      sunTimeNote: 'Times are “sun time”: the Sun is highest at 12:00. Real clocks can differ by about an hour (time zones, daylight saving).',
      seasons: { spring: 'spring', summer: 'summer', fall: 'fall', winter: 'winter' },
      seasonIcons: { spring: '🌱', summer: '☀️', fall: '🍂', winter: '❄️' },
      startOf: 'Start of {{season}}'
    },

    ev: {
      mar: { name: 'Spring equinox', alt: 'March equinox' },
      jun: { name: 'Summer solstice', alt: 'June solstice' },
      sep: { name: 'Fall equinox', alt: 'September equinox' },
      dec: { name: 'Winter solstice', alt: 'December solstice' },
      equinox: { name: 'Equinox' }
    },

    lines: {
      equator: { name: 'Equator', lat: '0°', desc: 'The middle line, halfway between the two poles. It splits Earth into the Northern and Southern Hemispheres.' },
      nh: { name: 'Northern Hemisphere', lat: 'N', desc: 'The half of Earth north of the Equator — home to most of the world’s land and people.' },
      sh: { name: 'Southern Hemisphere', lat: 'S', desc: 'The half of Earth south of the Equator, with Australia, most of South America and Antarctica.' },
      cancer: { name: 'Tropic of Cancer', lat: '23.5°N', desc: 'The farthest **north** the Sun can ever be straight overhead. That happens on the June solstice.' },
      capricorn: { name: 'Tropic of Capricorn', lat: '23.5°S', desc: 'The farthest **south** the Sun can ever be straight overhead. That happens on the December solstice.' },
      arctic: { name: 'Arctic Circle', lat: '66.5°N', desc: 'North of this line, the Sun stays up for 24 hours on the June solstice — and never rises on the December solstice.' },
      antarctic: { name: 'Antarctic Circle', lat: '66.5°S', desc: 'The southern twin of the Arctic Circle: 24-hour daylight in December, 24-hour darkness in June.' }
    },

    // The rows of the worksheet chart, for each key day.
    facts: {
      labels: { season: 'Season begins', date: 'Date', tilt: 'Northern Hemisphere tilt', daylight: 'Daylight (north)', rays: 'Direct rays', height: 'Sun’s path in the sky' },
      jun: { season: 'Summer', date: 'Around June 21', tilt: 'Toward the Sun', daylight: 'Longest day of the year', rays: 'Tropic of Cancer (23.5°N)', height: 'Highest' },
      dec: { season: 'Winter', date: 'Around December 21', tilt: 'Away from the Sun', daylight: 'Shortest day of the year', rays: 'Tropic of Capricorn (23.5°S)', height: 'Lowest' },
      equinox: { season: 'Spring (March) · Fall (September)', date: 'Around March 20 · September 22', tilt: 'Neither toward nor away', daylight: 'Equal day and night (12 h)', rays: 'Equator (0°)', height: 'Middle' },
      mar: { season: 'Spring', date: 'Around March 20', tilt: 'Neither toward nor away', daylight: 'Equal day and night (12 h)', rays: 'Equator (0°)', height: 'Middle' },
      sep: { season: 'Fall', date: 'Around September 22', tilt: 'Neither toward nor away', daylight: 'Equal day and night (12 h)', rays: 'Equator (0°)', height: 'Middle' }
    },

    slides: {
      intro: {
        kicker: 'Lesson 3.3 · Welcome',
        title: 'Why are summer days so long?',
        body: [
          'In **New York**, the Sun shines for almost **15 hours** on a day in late June — but only about **9 hours** in late December. Why does daylight change so much?',
          'The answer comes from Earth’s yearly trip around the Sun. Along the way there are **four special days**: two [[solstice|solstices]] and two [[equinox|equinoxes]]. They mark the start of the four seasons.',
          'Press **Play a year** and watch the daylight bar grow and shrink. Earth pauses on each special day.'
        ],
        try: 'Watch the daylight bar as Earth goes around',
        play: 'Play a year',
        hint: 'One year takes about 20 seconds.',
        daylight: 'Daylight in New York'
      },

      motions: {
        kicker: 'Get ready · 1',
        title: 'Earth spins and Earth orbits',
        body: [
          'Earth moves in two ways at the same time:',
          '- **Spin:** Earth turns around an imaginary line called its [[axis|axis]], which runs through the [[np|North Pole]] and the [[sp|South Pole]]. One full turn takes **1 day** (24 hours). The side facing the Sun has day; the other side has night. The line between them is the **circle of illumination**. This is called [[rotation|rotation]].\n- **Orbit:** at the same time, Earth travels around the Sun along a path called its [[orbit|orbit]]. One full trip takes **1 year** (about 365¼ days). This is called [[revolution|revolution]].',
          'Switch between the two motions and watch.'
        ],
        try: 'Switch between Spin and Orbit',
        spinBtn: '🌍 Spin · 1 day',
        orbitBtn: '☀️ Orbit · 1 year',
        clock: 'Sun time in {{city}}',
        q: 'How long does Earth take to travel once around the Sun?',
        qOptions: ['1 year (about 365¼ days)', '1 day (24 hours)', '1 month (about 30 days)'],
        qRight: 'Yes! One trip around the Sun is one year.',
        qWrong: 'Not quite. One **spin** is a day — how long is one full **trip** around the Sun?'
      },

      tilt: {
        kicker: 'Get ready · 2',
        title: 'Earth is tilted',
        body: [
          'Earth’s [[axis|axis]] is not straight up and down. It is tilted about **23.5°** — this is called Earth’s [[tilt|tilt]], or its **axial tilt** (scientists also say **obliquity**).',
          'Here is the key idea: as Earth revolves around the Sun, the axis **always points the same way in space**, toward the North Star ★. So:',
          '- For part of the year, the north end of the axis leans toward the Sun’s side: the [[nh|Northern Hemisphere]] is **tilted toward** the Sun.\n- Half a year later, Earth is on the other side of the Sun: the Northern Hemisphere is **tilted away** from the Sun (and the Southern Hemisphere is tilted toward it).\n- In between, **neither** hemisphere is tilted toward or away from the Sun.',
          'Drag Earth around its orbit and watch when the Northern Hemisphere is tilted toward the Sun. Then try **No tilt**.'
        ],
        note: 'Careful: “tilted toward the Sun” does **not** mean the axis points at the Sun. The axis always points at the North Star, so a line drawn along it never passes through the Sun. On the June solstice, the angle between the north end of the axis and the direction to the Sun is about 66.5° (90° − 23.5°). Whenever that angle is less than 90°, the Northern Hemisphere is tilted toward the Sun.',
        try: 'Drag the slider to move Earth',
        move: 'Move Earth along its orbit',
        tilted: 'Tilted 23.5°',
        noTilt: 'No tilt',
        play: 'Orbit',
        starNote: 'Every axis points to the same star ★, no matter where Earth is.',
        noTiltNote: 'With no tilt, sunlight would hit Earth the same way all year — there would be no seasons!',
        q: 'Half a year after the Northern Hemisphere is tilted toward the Sun, how is it tilted?',
        qOptions: ['Away from the Sun', 'Still toward the Sun', 'Not at all — the axis is straight up'],
        qRight: 'Right! The axis keeps pointing the same way, but now Earth is on the other side of the Sun.',
        qWrong: 'Look again: the axis keeps pointing at the North Star while Earth moves to the far side of the Sun.'
      },

      lines: {
        kicker: 'Get ready · 3',
        title: 'Five special lines on the globe',
        body: [
          'Mapmakers draw imaginary circles around the globe called lines of [[latitude|latitude]]. They are measured in degrees north (N) or south (S) of the [[equator|Equator]] (0°), which splits Earth into the [[nh|Northern]] and [[sh|Southern]] Hemispheres.',
          'Four more lines matter in this lesson:',
          '- [[cancer|Tropic of Cancer]] — 23.5°N\n- [[capricorn|Tropic of Capricorn]] — 23.5°S\n- [[arctic|Arctic Circle]] — 66.5°N\n- [[antarctic|Antarctic Circle]] — 66.5°S',
          'Notice **23.5** again? These lines exist because of Earth’s tilt!'
        ],
        try: 'Take the tour, or tap each line',
        pick: 'Tap a line or a name to learn about it.',
        explored: 'Explored {{n}} / {{total}}',
        allDone: 'You found all the special lines! 🎉'
      },

      rays: {
        kicker: 'Get ready · 4',
        title: 'Direct rays are stronger',
        body: [
          'When the Sun is **straight overhead** (90°), its light hits the ground head-on. We call this [[direct|direct rays]]. The energy is packed into a small patch, so the ground heats up a lot.',
          'When the Sun is **low** in the sky, the same beam of light spreads over a much bigger patch. These [[slanted|slanted rays]] give each square of ground much less heat.',
          'Lower the Sun and watch the patch of light stretch out. Each red dot is the same amount of energy.'
        ],
        try: 'Drag the slider or tap a preset',
        aria: 'A beam of sunlight hitting the ground',
        patch: 'Lit patch',
        slider: 'Sun height above the horizon',
        sunHeight: 'Sun height',
        area: 'Size of lit patch',
        heat: 'Heat per square',
        presets: { overhead: 'Overhead · 90°', summer: 'Summer noon · 73°', equinox: 'Equinox noon · 50°', winter: 'Winter noon · 27°' },
        cardsTitle: 'Myth or fact?',
        cards: [
          { tag: 'Myth?', front: 'It’s summer when Earth is closest to the Sun.', back: '**Myth!** Earth is closest to the Sun in early **January** — during winter in the north. The distance changes by only about 3%.' },
          { tag: 'Myth?', front: 'The whole world has summer at the same time.', back: '**Myth!** When it is summer in the Northern Hemisphere, it is winter in the Southern Hemisphere.' },
          { tag: 'Question', tagClass: 'q', front: 'So what really causes the seasons?', back: '**The tilt!** It changes how **direct** the sunlight is and how **long** the days are.' }
        ]
      },

      sphere: {
        kicker: 'Get ready · 5',
        title: 'Same sunlight, different angles',
        body: [
          'The Sun is about **93 million miles** (150 million km) away — so far that its rays reach Earth almost exactly **parallel** (see the small diagram).',
          'So if the rays are parallel, why is the Sun higher in the sky in some places than in others? Because **Earth is a sphere**:',
          '- Wherever you stand, “straight up” points along the line from Earth’s center through your feet — that is your [[vertical|vertical]].\n- Your [[horizon|horizon]] is at a right angle to that line: it just touches Earth’s curved surface.\n- Because the surface curves, “straight up” and the horizon point in a different direction at every latitude.',
          'So the same parallel rays meet each horizon at a different angle — the [[sunalt|Sun angle]] (the Sun’s height above the horizon). Only one place has the Sun straight overhead (90°): that is where the direct rays strike. The farther you are from it, the lower the Sun: **noon Sun angle = 90° − difference in latitude**.'
        ],
        try: 'Drag the slider, tap a place, or press Walk from pole to pole',
        aria: 'Cross-section of Earth with parallel sunlight striking different places',
        sunlight: 'Sunlight (parallel rays) →',
        center: 'Earth’s center',
        vertical: 'Vertical (straight up)',
        horizon: 'Horizon',
        you: 'You',
        dark: 'Night: the Sun is below the horizon',
        slider: 'Your latitude',
        walk: 'Walk from pole to pole',
        youLat: 'Your latitude',
        directAt: 'Direct rays at',
        diff: 'Difference in latitude',
        parTitle: 'Why are the Sun’s rays parallel?',
        distance: 'about 93 million miles (not to scale)',
        parText: 'The Sun is about **12,000 Earth-widths** away. Drawn to scale, Earth would be too small to see. Two rays from the Sun that hit opposite sides of Earth differ in direction by less than **0.01°** — so we treat sunlight reaching Earth as parallel.',
        q: 'At the same moment, sunlight arrives in parallel rays. Why is the noon Sun lower in New York than at the Equator?',
        qOptions: ['Earth is a sphere, so “straight up” and the horizon point in different directions', 'New York is farther from the Sun', 'Sunlight bends when it reaches New York'],
        qRight: 'Yes! The rays are parallel — it is each place’s vertical and horizon that point differently.',
        qWrong: 'Hint: the rays are parallel everywhere. Do people at different places on a ball all stand pointing the same way?'
      },

      four: {
        kicker: 'The big picture',
        title: 'Two solstices and two equinoxes',
        body: [
          'As Earth goes around the Sun, four days stand out. Their names come from the Northern Hemisphere:',
          '- [[mar|Spring equinox]] (around March 20): neither hemisphere is tilted toward or away from the Sun; the direct rays hit the Equator.\n- [[jun|Summer solstice]] (around June 21): the Northern Hemisphere is tilted **most toward** the Sun; the direct rays hit the Tropic of Cancer.\n- [[sep|Fall equinox]] (around September 22): again, neither hemisphere is tilted toward the Sun.\n- [[dec|Winter solstice]] (around December 21): the Northern Hemisphere is tilted **most away** from the Sun; the direct rays hit the Tropic of Capricorn.',
          '*Solstice* comes from Latin *sol* (Sun) + *sistere* (to stand still): around a solstice the Sun’s noon height seems to stop changing. *Equinox* comes from *aequus* (equal) + *nox* (night).'
        ],
        try: 'Take the tour, tap an Earth, or drag the date',
        note: 'The exact dates move by a day or so from year to year, so some books write March 21 or September 23.',
        closeUp: 'Held still: watch the direct rays move',
        frameNote: 'Earth’s axis never changes direction (see the orbit above). Here we hold the globe still and upright so you can see what really changes as Earth orbits: **the angle of the incoming sunlight**. The direct rays (orange dotted ring) move back and forth between the Tropic of Cancer and the Tropic of Capricorn.',
        chartTitle: 'Latitude of the direct rays through the year',
        chartHint: 'Tap anywhere on the chart to pick a date.',
        explored: 'Visited {{n}} / {{total}}',
        allDone: 'You visited all four special days! 🎉',
        between: '{{date}}: the direct rays are at {{lat}}. Northern Hemisphere: {{lean}}.'
      },

      keyday: {
        spinHint: 'Watch the white dot ride around the ring: yellow = day, dark = night.',
        listTitle: 'Daylight around the world on this day',
        dayAt: 'Daylight at {{place}}',
        overhead: '☀️ At noon the Sun is straight overhead here — these are the direct rays!',
        polarDay: '🌞 The Sun never sets here today — 24 hours of daylight.',
        polarNight: '🌑 The Sun never rises here today — 24 hours of darkness.'
      },

      june: {
        kicker: 'Key day · 1',
        title: 'The summer solstice',
        sub: 'Around June 21 · also called the June solstice',
        body: [
          '- The [[nh|Northern Hemisphere]] is tilted **toward** the Sun.\n- The Sun’s [[direct|direct rays]] hit the [[cancer|Tropic of Cancer]] (23.5°N) — the farthest north they ever go.\n- It is the **longest day** of the year in the north. The farther north you go, the longer the day. North of the [[arctic|Arctic Circle]], the Sun **never sets**!\n- The Sun takes its **highest** path across the sky.\n- It marks the **start of summer** in the north.',
          'Tap the facts to see them on the globe, and tap places in the list to compare their daylight.'
        ],
        try: 'Tap the facts and the places',
        q: 'On the summer solstice, where are the Sun’s direct rays?',
        qOptions: ['Tropic of Cancer (23.5°N)', 'Equator (0°)', 'Tropic of Capricorn (23.5°S)', 'North Pole'],
        qRight: 'Correct! In June the direct rays reach their farthest north: the Tropic of Cancer.',
        qWrong: 'Not quite. Follow the orange direct ray on the globe — which line does it hit?'
      },

      december: {
        kicker: 'Key day · 2',
        title: 'The winter solstice',
        sub: 'Around December 21 · also called the December solstice',
        body: [
          '- The [[nh|Northern Hemisphere]] is tilted **away** from the Sun.\n- The Sun’s [[direct|direct rays]] hit the [[capricorn|Tropic of Capricorn]] (23.5°S) — the farthest south they ever go.\n- It is the **shortest day** of the year in the north. North of the [[arctic|Arctic Circle]], the Sun **never rises**!\n- The Sun takes its **lowest** path across the sky.\n- It marks the **start of winter** in the north.',
          'Compare it with the summer solstice: everything is flipped.'
        ],
        try: 'Tap the facts and the places',
        q: 'What is special about daylight in the north on the winter solstice?',
        qOptions: ['It is the shortest day of the year', 'It is the longest day of the year', 'Day and night are equal'],
        qRight: 'Yes! The Northern Hemisphere is tilted away from the Sun, so its days are the shortest.',
        qWrong: 'Look at the daylight list: what happens to New York’s daylight on this day?'
      },

      equinox: {
        kicker: 'Key days · 3 & 4',
        title: 'The two equinoxes',
        sub: 'Around March 20 (spring) and September 22 (fall)',
        body: [
          '- **Neither** hemisphere is tilted toward or away from the Sun.\n- The Sun’s [[direct|direct rays]] hit the [[equator|Equator]] (0°).\n- Day and night are **equal** — about **12 hours** each, almost everywhere on Earth.\n- The Sun’s path is at a **middle** height.\n- The March equinox starts **spring** in the north; the September equinox starts **fall**.',
          'Seen from the Sun, both equinoxes look the same. The difference is where Earth is heading next: after March the Northern Hemisphere starts tilting toward the Sun; after September it starts tilting away.'
        ],
        try: 'Tap the places — notice they all get 12 hours',
        note: 'Measured carefully, equinox daylight is a little more than 12 hours: about **12 h 6½ min** at the Equator, **12 h 8 min** at 30° and **12 h 16 min** at 60°. Sunrise and sunset are timed by the *top edge* of the Sun, and the air bends sunlight, so we see the Sun a few minutes before it really rises and after it sets.',
        q: 'On an equinox, how long is daylight in most places?',
        qOptions: ['About 12 hours', 'About 24 hours', 'About 6 hours'],
        qRight: 'Exactly — “equinox” means “equal night”.',
        qWrong: 'Check the daylight list: the bars are all the same length today.'
      },

      sky: {
        kicker: 'From the ground',
        title: 'The Sun’s path across the sky',
        body: [
          'Now stand in New York (about 40°N) and face south. Every day the Sun rises in the east, climbs highest at **noon**, and sets in the west — but the **height** of its path changes with the seasons:',
          '- [[high|Summer solstice]]: the **highest** path (about 73° at noon). It rises in the northeast, sets in the northwest, and stays up about 15 hours.\n- [[mid|Equinox]]: a **middle** path (50°). It rises due east, sets due west: 12 hours.\n- [[low|Winter solstice]]: the **lowest** path (about 27°). It rises in the southeast, sets in the southwest: about 9 hours.',
          'Look at your shadow at noon: short in summer, long in winter.'
        ],
        try: 'Pick a day, then press Play a day',
        playDay: 'Play a day',
        profileTitle: 'The Sun at noon and your shadow',
        q: 'On which day is your noon shadow the longest?',
        qOptions: ['Winter solstice', 'Summer solstice', 'Equinox'],
        qRight: 'Right! The lower the Sun, the longer the shadow — and the winter Sun is the lowest.',
        qWrong: 'Hint: a low Sun makes a long shadow. On which day is the Sun lowest?'
      },

      apsis: {
        kicker: 'Myth buster',
        title: 'Closest to the Sun in January?!',
        body: [
          'Earth’s orbit is not a perfect circle — it is a slightly stretched circle called an **ellipse**. So Earth’s distance from the Sun changes a little during the year:',
          '- **Perihelion** — the point closest to the Sun (about 147 million km). It always happens in **early January**, about two weeks after the December solstice.\n- **Aphelion** — the point farthest from the Sun (about 152 million km). It always happens in **early July**, about two weeks after the June solstice.',
          'Notice: the Northern Hemisphere has **winter** when Earth is closest to the Sun! The distance changes by only about 3% — far too little to cause the seasons. The **tilt** is what matters.'
        ],
        try: 'Play a year, then switch to True shape',
        aria: 'Earth’s elliptical orbit with perihelion and aphelion',
        peri: 'Perihelion — closest',
        periSub: 'early January · ~147 million km',
        aph: 'Aphelion — farthest',
        aphSub: 'early July · ~152 million km',
        trueNote: 'True shape: Earth’s orbit is almost a perfect circle.',
        exNote: 'Stretched so you can see the difference (not to scale).',
        distance: 'Distance to the Sun',
        season: 'Season in the north',
        km: '{{m}} million km',
        exaggerated: 'Stretched (easier to see)',
        trueShape: 'True shape',
        play: 'Play a year',
        cardsTitle: 'Word origins (Ancient Greek)',
        cards: [
          { tag: 'helios', front: '**helios**', back: '**Sun** — as in *heliocentric* (Sun-centered).' },
          { tag: 'peri', front: '**peri-**', back: '**near, close** — *perihelion* = closest to the Sun.' },
          { tag: 'apo', front: '**apo-**', back: '**away, far** — *aphelion* = farthest from the Sun.' }
        ],
        q: 'When is Earth closest to the Sun?',
        qOptions: ['Early January (perihelion)', 'Early July (aphelion)', 'On the June solstice'],
        qRight: 'Right — and that is winter in the north, so distance cannot cause the seasons!',
        qWrong: 'Look at the diagram: where is the perihelion, and which month is it?'
      },

      south: {
        kicker: 'Down under',
        title: 'Flip it for the Southern Hemisphere',
        body: [
          'The [[sh|Southern Hemisphere]] always has the **opposite** season. When the Northern Hemisphere is tilted toward the Sun, the Southern Hemisphere is tilted away.',
          '- In **June**, New York starts summer while **Buenos Aires** (Argentina) starts winter.\n- In **December** it is the other way around. That is why people in Argentina and Australia celebrate New Year in summer!\n- The equinoxes swap too: March starts **fall** in the south, September starts **spring**.',
          'That is why scientists often say **June solstice** and **December solstice** instead of “summer” and “winter” solstice.'
        ],
        try: 'Switch between the four days',
        q: 'On the December solstice, which season begins in Buenos Aires?',
        qOptions: ['Summer', 'Winter', 'Spring', 'Fall'],
        qRight: 'Yes! In December the Southern Hemisphere is tilted toward the Sun, so summer begins there.',
        qWrong: 'Remember: the south always has the opposite season of the north.'
      },

      orbit: {
        kicker: 'Practice · 1',
        title: 'Read an orbit diagram',
        body: [
          'Worksheets often show Earth at four spots (A–D) around the Sun. For each spot, choose the **month**, the **event** and which way the **Northern Hemisphere** tilts.',
          'Tips:',
          '- Find the **N** end of each axis. If it leans toward the Sun’s side, the Northern Hemisphere is **tilted toward** the Sun → summer solstice (June). If it leans away → **tilted away** → winter solstice (December).\n- At the other two spots, **neither** hemisphere is tilted toward the Sun → equinoxes.\n- Follow the arrows: after June comes September (fall), after December comes March (spring).',
          'Finished? Press **New diagram** to practice with the picture flipped.'
        ],
        try: 'Answer the questions for A, B, C and D',
        flip: 'New diagram',
        earthLabel: 'Earth {{l}}',
        q: { month: 'Month', event: 'Event', tilt: 'Northern Hemisphere tilt' },
        months: { mar: 'March', jun: 'June', sep: 'September', dec: 'December' },
        tilts: { toward: 'Toward the Sun', away: 'Away from the Sun', neither: 'Neither' },
        right: 'Correct!',
        hints: {
          month: 'Summer solstice → June, winter solstice → December, spring equinox → March, fall equinox → September.',
          event: 'Tilted toward the Sun → summer solstice; tilted away → winter solstice; neither → an equinox. Follow the arrows to tell spring from fall.',
          tilt: 'Look at the **N** end of the axis. Does it lean toward the Sun’s side (tilted toward), away from it (tilted away), or neither?'
        },
        progress: 'Correct: {{n}} / {{total}}',
        done: 'Excellent! You can read an orbit diagram.',
        tableHead: ['Earth', 'Month', 'Event', 'N. Hemisphere tilt']
      },

      organizer: {
        kicker: 'Practice · 2',
        title: 'Fill in the solstice & equinox chart',
        body: [
          'Put it all together, just like the worksheet! Tap a word in the **word bank**, then tap the box where it belongs. Each word is used once.',
          'The **Equinox** column needs two seasons and two dates.'
        ],
        try: 'Tap a word, then tap its box',
        bankTitle: 'Word bank',
        items: {
          summer: 'Summer', fall: 'Fall', winter: 'Winter', spring: 'Spring',
          longest: 'Longest day of year', shortest: 'Shortest day of year', equal: 'Equal day and night',
          highest: 'Highest Sun height in sky', middle: 'Middle Sun height in sky', lowest: 'Lowest Sun height in sky',
          equator: 'Equator', cancer: 'Tropic of Cancer', capricorn: 'Tropic of Capricorn',
          dMar: 'March 20/21', dSep: 'September 22/23', dJun: 'June 21', dDec: 'December 21'
        },
        rows: {
          season: 'Marks the start of which season(s)',
          date: 'Specific date(s)',
          day: 'Describe daylight hours',
          rays: 'Sun’s most direct rays are located where?',
          sun: 'Height of the Sun’s path in the sky'
        },
        rowsSub: { date: 'for the Northern Hemisphere' },
        cols: { jun: 'Summer solstice', dec: 'Winter solstice', eq: 'Equinox' },
        pickFirst: 'Pick a word from the word bank first.',
        right: '“{{item}}” — correct!',
        wrong: '“{{item}}” doesn’t go there.',
        hints: {
          season: 'Summer starts at the summer solstice, winter at the winter solstice, spring and fall at the equinoxes.',
          date: 'June → summer solstice, December → winter solstice, March and September → equinoxes.',
          day: 'Summer solstice: longest day. Winter solstice: shortest day. Equinoxes: equal day and night.',
          rays: 'Direct rays: Tropic of Cancer in June, Tropic of Capricorn in December, the Equator on the equinoxes.',
          sun: 'The Sun’s path is highest at the summer solstice, lowest at the winter solstice, and in the middle on the equinoxes.'
        },
        needTwo: '+{{n}} more',
        placed: 'Placed {{n}} / {{total}}',
        done: 'Chart complete! You know your solstices and equinoxes.'
      },

      summary: {
        kicker: 'Summary',
        title: 'Your solstice & equinox cheat sheet',
        body: [
          'Earth’s **tilt** + its **trip around the Sun** = the seasons.',
          '- The tilt moves the **direct rays** between the Tropic of Cancer and the Tropic of Capricorn.\n- It also changes **how long** the days are and **how high** the Sun climbs.\n- The Southern Hemisphere always has the **opposite** season.',
          'Ready? Take the quiz to check what you learned.'
        ],
        cols: { jun: 'Summer solstice', dec: 'Winter solstice', equinox: 'Equinoxes' },
        ideasTitle: 'Remember',
        ideas: [
          '**Solstice** = one hemisphere is tilted *most* toward the Sun. **Equinox** = neither hemisphere is tilted toward the Sun; day = night.',
          'Direct rays: **Cancer** in June, **Equator** in March & September, **Capricorn** in December.',
          'Seasons come from the **tilt**, not from Earth’s distance to the Sun.'
        ],
        cta: 'Take the quiz'
      }
    },

    quiz: {
      q1: {
        prompt: 'This diagram is drawn the other way around. Which Earth shows the **summer solstice** for the Northern Hemisphere? Tap it.',
        explain: 'Look for the spot where the Northern Hemisphere is **tilted toward** the Sun (the **N** end of the axis leans toward the Sun’s side). Here the axes lean to the left, so that happens on the **right** side of the orbit.'
      },
      q2: {
        prompt: 'On the summer solstice, the Sun’s direct rays strike the…',
        options: ['Tropic of Cancer (23.5°N)', 'Equator (0°)', 'Tropic of Capricorn (23.5°S)', 'Arctic Circle (66.5°N)'],
        explain: 'In June the Northern Hemisphere is tilted toward the Sun, so the direct rays reach their farthest north: the **Tropic of Cancer**.'
      },
      q3: {
        prompt: 'We have summer because Earth is closest to the Sun then.',
        explain: '**False.** Earth is actually closest to the Sun in early January — winter in the north. Seasons come from Earth’s **tilt**.'
      },
      q4: {
        prompt: 'Around which date is the winter solstice in the Northern Hemisphere?',
        options: ['Around December 21', 'Around March 20', 'Around June 21', 'Around September 22'],
        explain: 'The winter solstice — the shortest day in the north — falls around **December 21**.'
      },
      q5: {
        prompt: 'Watch the Sun cross the sky over New York. Which day is it?',
        options: ['Winter solstice', 'Summer solstice', 'An equinox'],
        explain: 'The Sun rose in the **southeast**, stayed **low**, and set in the southwest after only about 9 hours — that is the **winter solstice**.'
      },
      q6: {
        prompt: 'On an equinox, how long is daylight in most places on Earth?',
        options: ['About 12 hours', 'About 24 hours', 'About 15 hours', 'About 9 hours'],
        explain: '*Equinox* means “equal night”: about 12 hours of day and 12 hours of night almost everywhere.'
      },
      q7: {
        prompt: 'This globe shows Earth on a solstice, with sunlight coming from the left. Tap the line of latitude that gets the **direct rays**.',
        explain: 'The direct ray hits Earth head-on. Here the Northern Hemisphere is tilted **away** from the Sun, so the direct rays fall on the **Tropic of Capricorn** — this is the December solstice.'
      },
      q8: {
        prompt: 'Match each Sun path with its day (as seen from New York).',
        leftAlt: ['High path', 'Middle path', 'Low path'],
        right: ['Summer solstice', 'Equinox', 'Winter solstice'],
        explain: 'Highest path → summer solstice; middle path → equinox; lowest path → winter solstice.'
      },
      q9: {
        prompt: 'Which of these are true on the June solstice?',
        options: [
          'The Northern Hemisphere is tilted toward the Sun',
          'It is the longest day of the year in the north',
          'Places north of the Arctic Circle have 24 hours of daylight',
          'Day and night are equal everywhere',
          'Winter begins in the Northern Hemisphere',
          'The Sun is straight overhead at the Equator at noon'
        ],
        explain: 'In June the Northern Hemisphere is tilted toward the Sun: the longest days, 24-hour daylight inside the Arctic Circle, and direct rays on the Tropic of Cancer — not the Equator.'
      },
      q10: {
        prompt: 'In Sydney, Australia (Southern Hemisphere), which season begins on the December solstice?',
        options: ['Summer', 'Winter', 'Spring', 'Fall'],
        explain: 'The Southern Hemisphere has the opposite season, so December brings **summer** to Australia.'
      },
      q11: {
        prompt: 'On the September equinox, the Northern Hemisphere is tilted…',
        options: ['Neither toward nor away from the Sun', 'Toward the Sun', 'Away from the Sun'],
        explain: 'On both equinoxes neither hemisphere is tilted toward or away from the Sun, and the direct rays fall on the Equator.'
      },
      q12: {
        prompt: 'On the December solstice, places north of the Arctic Circle get 24 hours of darkness.',
        explain: '**True.** The Northern Hemisphere is tilted away from the Sun, so everywhere inside the Arctic Circle stays dark all day.'
      },
      q13: {
        prompt: 'Earth is closest to the Sun at **perihelion**. When does that happen?',
        options: ['Early January', 'Early July', 'Around June 21', 'Around December 21'],
        explain: 'Perihelion is in **early January** — winter in the Northern Hemisphere. Aphelion (farthest) is in early July.'
      }
    }
  }
});
