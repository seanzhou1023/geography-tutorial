/*
 * Lesson 1.2 texts — English.
 * Markup: **bold**, *italic*, `pill`, [[part|coloured term]] (part = geo, helio, epicycle, deferent),
 * blank line = new paragraph, "- " = bullet. {{x}} = value filled in by code.
 * Arrays must keep the same order in every language (the first option of a
 * mini-question is the correct one; quiz answers are given by index).
 */
GT.i18n.add('en', {
  l1_2: {
    city: { name: 'New York', lat: 40, lon: -74 },

    words: {
      checkYourself: 'Check yourself', N: 'N', E: 'E', S: 'S', W: 'W',
      sunrise: 'Sunrise', sunset: 'Sunset', sunlight: 'Sunlight', day: 'Day', night: 'Night',
      east: 'East', west: 'West'
    },

    planets: {
      earth: 'Earth', sun: 'Sun', moon: 'Moon', mercury: 'Mercury', venus: 'Venus', mars: 'Mars',
      jupiter: 'Jupiter', saturn: 'Saturn', stars: 'Sphere of stars', aria: 'Model of the solar system'
    },

    events: {
      aristotle: { year: '384–322 BC', short: '350 BC', title: 'Aristotle', text: 'The Greek thinker Aristotle puts a motionless Earth at the center of the universe, with the Moon, Sun, planets and stars circling it.' },
      ptolemy: { year: 'about AD 150', short: 'AD 150', title: 'Ptolemy’s great book', text: 'Ptolemy adds **mathematics** and **epicycles** to the Earth-centered model. His book (the *Almagest*) is used for about **1,400 years**.' },
      copernicus: { year: '1543', short: '1543', title: 'Copernicus publishes', text: 'The Polish astronomer Nicolaus Copernicus publishes *On the Revolutions of the Heavenly Spheres*: the **Sun** is at the center and Earth is one of the planets.' },
      bruno: { year: '1600', short: '1600', title: 'Giordano Bruno', text: 'The Italian thinker Giordano Bruno is burned at the stake in Rome for heresy. His beliefs included a Sun-centered, endless universe.' },
      telescope: { year: '1609–1610', short: '1609', title: 'Galileo’s telescope', text: 'Galileo builds telescopes and points them at the sky: mountains on the Moon, countless stars, and four moons circling **Jupiter**.' },
      messenger: { year: '1610', short: '1610', title: 'The Starry Messenger', text: 'Galileo publishes his discoveries in a short book called *The Starry Messenger*. It makes him famous all over Europe.' },
      ban: { year: '1616', short: '1616', title: 'The Church says no', text: 'The Catholic Church declares the Sun-centered idea false, bans Copernicus’s book until it is “corrected”, and warns Galileo not to support it.' },
      dialogue: { year: '1632', short: '1632', title: 'Galileo’s Dialogue', text: 'Galileo publishes *Dialogue Concerning the Two Chief World Systems* — written in Italian, as a lively conversation — which strongly favors Copernicus.' },
      trial: { year: '1633', short: '1633', title: 'Trial before the Inquisition', text: 'Galileo is put on trial, found “suspect of heresy”, forced to take back his ideas, and sentenced to **house arrest for the rest of his life**.' },
      death: { year: '1642', short: '1642', title: 'Galileo dies', text: 'Galileo dies under house arrest near Florence. The same year, Isaac Newton is born in England.' },
      newton: { year: '1687', short: '1687', title: 'Newton’s laws', text: 'Isaac Newton explains **gravity** and the laws of motion. They show why planets orbit the Sun — and why we don’t fly off a moving Earth. (Johannes Kepler had already shown in 1609 that orbits are ellipses.)' },
      apology: { year: '1992', short: '1992', title: 'The Church admits its mistake', text: 'Pope John Paul II formally admits the Church was wrong to condemn Galileo — **359 years** after his trial and 350 years after his death.' }
    },

    slides: {
      intro: {
        kicker: 'Lesson 1.2 · Welcome',
        title: 'Does the Sun go around Earth?',
        body: [
          'Every day the Sun rises in the east, crosses the sky and sets in the west. At night the stars wheel across the sky too. It really **looks** as if everything goes around us — while the ground under our feet feels perfectly still.',
          'For thousands of years, most people believed exactly that. Today we know that **Earth spins** once a day and travels around the Sun once a year.',
          'Press **Play a day**: on the left you see the sky from New York; on the right, the same day seen from space.'
        ],
        try: 'Press Play a day and compare the two views',
        ground: 'From the ground: the Sun moves',
        space: 'From space: Earth spins',
        clock: 'Sun time in {{city}}',
        play: 'Play a day',
        hint: 'Same day, two points of view. Which one is really moving?'
      },

      models: {
        kicker: 'Two big ideas',
        title: 'Earth-centered or Sun-centered?',
        body: [
          'People have explained the sky with two different models:',
          '- The [[geo|geocentric theory]] (*geo* = Earth): Earth sits still at the **center of the universe**, and the Moon, Sun, planets and stars all revolve around it.\n- The [[helio|heliocentric theory]] (*helios* = Sun): the **Sun** is at the center of our solar system, and Earth is one of the planets revolving around it.',
          'Switch between the two models and tap any planet.'
        ],
        try: 'Switch models and tap the planets',
        geoBtn: 'Geocentric · Earth at center',
        helioBtn: 'Heliocentric · Sun at center',
        geoTitle: 'Geocentric model',
        geoText: 'Earth is still, in the middle. Everything else — even the Sun — circles around it, inside a giant sphere of stars.',
        helioTitle: 'Heliocentric model',
        helioText: 'The Sun is in the middle. Earth is just the third planet, circling the Sun along with the others; only the Moon circles Earth.',
        atCenter: '{{name}} sits still at the center of this model.',
        goesAround: 'In this model, {{name}} goes around {{center}}.',
        starsText: 'The stars were thought to sit on a huge sphere around everything, turning once a day.',
        q: 'In the heliocentric model, what is at the center?',
        qOptions: ['The Sun', 'Earth', 'The Moon'],
        qRight: 'Yes — *helios* means Sun.',
        qWrong: 'Hint: *helios* is the Greek word for Sun.'
      },

      why: {
        kicker: 'Geocentric theory',
        title: 'Why did people believe Earth was the center?',
        body: [
          'The geocentric theory was not silly — it matched what people could see and feel:',
          '- We **can’t feel** Earth moving. If the ground were rushing along, wouldn’t we notice?\n- The Sun, Moon and stars all **seem to circle us** every day.\n- It fit the religious and philosophical beliefs of the time: Earth and humans were **special**, so they belonged at the center. The Catholic Church strongly supported this view.',
          'Tap the cards to see what scientists found out later.'
        ],
        try: 'Tap each card to flip it',
        cardsTitle: 'It seemed true… but',
        cards: [
          { tag: 'It seemed true', front: '“We would feel it if Earth moved.”', back: 'You don’t feel a smooth airplane moving either. Everything on Earth — air, oceans, you — moves **along with it**.' },
          { tag: 'It seemed true', front: '“Everything in the sky circles us.”', back: 'That is what Earth’s **spin** looks like from the ground. Spin around in a room and the walls seem to move!' },
          { tag: 'It seemed true', front: '“Earth is special, so it must be in the middle.”', back: 'Being special doesn’t decide where something is. Careful **observations** showed Earth is a planet circling the Sun.' }
        ]
      },

      aristotle: {
        kicker: 'Geocentric theory · Aristotle',
        title: 'Aristotle: reasoning it out',
        sub: '384–322 BC, ancient Greece',
        body: [
          'The Greek philosopher **Aristotle** built an early model with Earth at the **center** and the planets, Sun and stars moving around it in perfect, steady circles (**uniform circular motion**).',
          'In his time, if you could **reason** out why something happened, people felt you didn’t need to do **experiments** to check it. His reasoning went like this:',
          '- Heavy, “earthy” things naturally move toward the center of the universe. That’s why a dropped object falls — and why Earth itself sits at the center.\n- If Earth spun on its axis, we would **fly off** into space. We don’t, so Earth must be **stationary**.',
          'It took almost **1,900 years** before Galileo (and later Isaac Newton) explained *inertia* and *gravity*, which show why we don’t feel or fly off a moving Earth.'
        ],
        try: 'Flip the cards: Aristotle’s idea vs. what we know now',
        cardsTitle: 'Aristotle said… we now know',
        cards: [
          { tag: 'Aristotle said', front: 'Objects fall because they seek the **center of the universe**.', back: 'Objects fall because of **gravity**: Earth pulls things toward *its own* center.' },
          { tag: 'Aristotle said', front: 'If Earth spun, we would **fly off** into space.', back: '**Gravity** holds us down, and **inertia** carries us along with Earth’s spin.' },
          { tag: 'Aristotle said', front: 'Planets move in **perfect circles** around Earth.', back: 'Planets move in slightly stretched circles (**ellipses**) around the **Sun**.' }
        ],
        q: 'According to Aristotle, why must Earth be standing still?',
        qOptions: ['Because otherwise we would fly off into space', 'Because he measured it with a telescope', 'Because the Sun is too heavy to move'],
        qRight: 'Right — it was reasoning, not an experiment.',
        qWrong: 'Telescopes came almost 2,000 years later. What did he think would happen to us if Earth spun?'
      },

      mars: {
        kicker: 'Geocentric theory · Ptolemy',
        title: 'Ptolemy and the puzzle of Mars',
        sub: 'about AD 100–170, Alexandria',
        body: [
          'The astronomer **Ptolemy** improved the geocentric theory by adding **mathematics** so it could predict where the planets would be. His version was used for about **1,400 years**.',
          'But there was one piece of evidence that was hard to explain: the movement of **Mars**. Night after night Mars drifts slowly eastward past the stars… then about every two years it **slows down, goes backward** for a couple of months, and then moves forward again.',
          'This backward loop is called **retrograde motion**. Press **Play**: each number is one month.'
        ],
        try: 'Press Play and watch Mars against the stars',
        skyTitle: 'Mars against the background stars (about 9 months)',
        motion: 'Mars is moving',
        month: 'Month',
        forward: 'Forward (eastward)',
        backward: 'Backward! (retrograde)',
        play: 'Play',
        q: 'What is strange about how Mars moves across the sky?',
        qOptions: ['It sometimes seems to move backward for a while', 'It never moves at all', 'It moves only in the daytime'],
        qRight: 'Yes — that backward loop is called retrograde motion.',
        qWrong: 'Watch the animation again: what does Mars do in the middle?'
      },

      epicycles: {
        kicker: 'Geocentric theory · Ptolemy',
        title: 'Ptolemy’s fix: an orbit within an orbit',
        body: [
          'To explain Mars’s backward loops while keeping Earth in the middle, Ptolemy used **geometric models** made of circles on circles:',
          '- Mars rides around a small circle called an [[epicycle|epicycle]].\n- The center of that small circle travels around Earth on a big circle called the [[deferent|deferent]].',
          'An epicycle is an **orbit within an orbit**. When Mars is on the inner side of its epicycle, it swings backward — drawing a loop. Press **Play** and watch the loops appear.',
          'It worked well enough to predict the planets’ positions — but the model needed many circles and kept getting more complicated.'
        ],
        try: 'Press Play, then tap the circles',
        epicycle: 'Epicycle',
        deferent: 'Deferent',
        clear: 'Clear trail',
        tapHint: 'Tap the small purple circle (epicycle), the big red circle (deferent), Mars or Earth.',
        epicycleText: 'The small circle Mars rides on. It turns once a year — at the same pace as the Sun around Earth in this model.',
        deferentText: 'The big circle that carries the epicycle around Earth, once every 687 days.',
        marsText: 'Mars rides its epicycle. Adding the two circles together makes it trace loops.',
        earthText: 'In Ptolemy’s model Earth sits still at the center.',
        sunText: 'The Sun also circles Earth in this model.'
      },

      copernicus: {
        kicker: 'Heliocentric theory · Copernicus',
        title: 'Copernicus: the Sun at the center',
        sub: '1473–1543, Poland',
        body: [
          'The Polish astronomer **Nicolaus Copernicus** argued that the **Sun** is at the center and that Earth and the other planets revolve around it. In 1543 his book *On the Revolutions of the Heavenly Spheres* was finally published. The idea was **highly controversial**: Ptolemy’s model had been accepted in Europe for more than a thousand years.',
          'His model explains Mars’s loops simply. Earth is on a smaller, **faster** inside track. Every two years it **catches up with and passes** Mars — like a faster runner overtaking a slower one — and from Earth, Mars seems to slide backward against the faraway stars.',
          'Press **Play** or **Step** and follow the sight lines from Earth through Mars to the stars.'
        ],
        try: 'Step through and watch the dots on the star strip',
        stars: 'Where Mars appears among the faraway stars',
        play: 'Play',
        step: 'Step',
        hint: 'Numbers match: Earth (blue) and Mars (red) at the same moment, and where Mars appears among the stars. The stars are so far away that only the direction of the sight line matters: watch the lines tilt left, then right, then left again.',
        q: 'In Copernicus’s model, why does Mars sometimes seem to go backward?',
        qOptions: ['Earth, moving faster on an inner orbit, passes Mars', 'Mars really turns around and flies backward', 'The Sun pulls Mars backward once a year'],
        qRight: 'Exactly — it is like overtaking a slower car on the highway.',
        qWrong: 'Hint: follow Earth and Mars. Which one is faster?'
      },

      galileo: {
        kicker: 'Heliocentric theory · Galileo',
        title: 'Galileo’s telescope',
        sub: '1564–1642, Italy',
        body: [
          'The Italian scientist **Galileo Galilei** is often called the **founder of modern science**: he tested ideas with careful observations and experiments.',
          'In 1609–1610 he pointed a telescope at the sky — and found evidence that Ptolemy’s model could not explain. In January 1610 he spotted four little “stars” next to **Jupiter** that moved from night to night. They were **moons circling Jupiter**: not everything goes around Earth!',
          'He published his discoveries in *The Starry Messenger* (1610). Use **Next night** to see the moons move the way Galileo saw them.'
        ],
        try: 'Press Next night and watch Jupiter’s moons',
        scopeTitle: 'Jupiter through a small telescope',
        moons: { io: 'Io', europa: 'Europa', ganymede: 'Ganymede', callisto: 'Callisto' },
        night: 'Night {{n}}',
        play: 'Play nights',
        nextNight: 'Next night',
        hint: 'The four moons swing from side to side because we see their circular orbits edge-on.',
        cardsTitle: 'Galileo’s evidence',
        cards: [
          { tag: 'Jupiter', front: 'Four moons circle Jupiter', back: 'Here was something that clearly did **not** go around Earth.' },
          { tag: 'Venus', front: 'Venus has phases like the Moon', back: 'Venus showed a full set of phases (full, half, crescent). That only works if Venus goes around the **Sun**.' },
          { tag: 'The Moon', front: 'The Moon has mountains and craters', back: 'The heavens were not “perfect” spheres after all — the Moon is a rocky world like Earth.' }
        ]
      },

      timeline: {
        kicker: 'History',
        title: 'Books, a trial and an apology',
        body: [
          'Galileo wrote in **Italian** instead of Latin, so ordinary people could read his books, and he wrote them as lively **dialogues** rather than dry essays.',
          'The heliocentric theory made Earth — and humans — lose their special place at the center, so the Church strongly opposed it. Galileo was warned in 1616, then put on **trial** in 1633 and sentenced to **house arrest** for life.',
          'Take the guided tour, or tap the dots to explore 2,000 years of history.'
        ],
        try: 'Take the tour or tap each dot',
        legend: { geo: 'Geocentric', helio: 'Heliocentric', church: 'Church & trial', newton: 'After Galileo' },
        explored: 'Explored {{n}} / {{total}}',
        pick: 'Tap a dot on the timeline to read about that moment.',
        allDone: 'You explored the whole timeline! 🎉'
      },

      sort: {
        kicker: 'Practice',
        title: 'Sort it out: geocentric or heliocentric?',
        body: [
          'Tap a card, then tap the theory it belongs to. Each card belongs to exactly one theory.'
        ],
        try: 'Tap a card, then tap a box',
        bankTitle: 'Statements and people',
        geo: '🌍 Geocentric (Earth at center)',
        helio: '☀️ Heliocentric (Sun at center)',
        items: {
          center: 'Earth is the center of the universe',
          sunCenter: 'The Sun is the center of the solar system',
          aristotle: 'Aristotle',
          ptolemy: 'Ptolemy',
          copernicus: 'Copernicus',
          galileo: 'Galileo',
          epicycles: 'Epicycles explain Mars’s backward loops',
          overtake: 'Mars seems to go backward when Earth passes it',
          years: 'Accepted for about 1,400 years',
          moons: 'Supported by Jupiter’s moons and Venus’s phases'
        },
        hints: {
          center: 'Who put Earth in the middle?',
          sunCenter: '*Helios* means Sun.',
          aristotle: 'Aristotle said Earth must be stationary at the center.',
          ptolemy: 'Ptolemy added math and epicycles to the Earth-centered model.',
          copernicus: 'Copernicus put the Sun at the center in 1543.',
          galileo: 'Galileo’s telescope gave evidence for the Sun-centered model.',
          epicycles: 'Epicycles were invented to keep Earth in the middle.',
          overtake: 'Earth can only “pass” Mars if both go around the Sun.',
          years: 'Ptolemy’s model lasted from about AD 150 to the 1500s.',
          moons: 'Galileo’s telescope discoveries supported Copernicus.'
        },
        pickFirst: 'Pick a card first.',
        right: '“{{item}}” — correct!',
        wrong: '“{{item}}” doesn’t belong there.',
        placed: 'Sorted {{n}} / {{total}}',
        done: 'All sorted! You know the two theories.'
      },

      summary: {
        kicker: 'Summary',
        title: 'Two theories, one winner',
        body: [
          'For about 1,400 years people believed Earth was the center. Careful observations — Mars’s loops, Jupiter’s moons, Venus’s phases — finally showed that Earth is a planet circling the **Sun**.',
          'Ready? Take the quiz.'
        ],
        cols: { geo: 'Geocentric', helio: 'Heliocentric' },
        rows: { center: 'At the center', moves: 'What moves', people: 'Key people', mars: 'Mars’s backward loops', evidence: 'Evidence' },
        geo: {
          center: 'Earth',
          moves: 'The Moon, Sun, planets and stars circle a still Earth',
          people: 'Aristotle (384–322 BC), Ptolemy (about AD 150)',
          mars: '**Epicycles** — an orbit within an orbit',
          evidence: 'What people could see and feel; Earth seemed still'
        },
        helio: {
          center: 'The Sun',
          moves: 'Earth spins daily and circles the Sun yearly, like the other planets',
          people: 'Copernicus (1543), Galileo (1610, 1632)',
          mars: '**Earth overtakes Mars** on its faster inner orbit',
          evidence: 'Jupiter’s moons, Venus’s phases, later Newton’s gravity'
        },
        ideasTitle: 'Remember',
        ideas: [
          '*Geo* = Earth, *helios* = Sun.',
          'Copernicus’s book came out in **1543**; Galileo was put on trial in **1633** and pardoned by the Church in **1992**.',
          'Science changes when new **evidence** appears — even ideas believed for 1,400 years.'
        ],
        cta: 'Take the quiz'
      }
    },

    quiz: {
      q1: {
        prompt: 'This is the **geocentric** model, with the names hidden. Tap the object at its center.',
        explain: 'In the geocentric model **Earth** sits still at the center and everything else circles it.'
      },
      q2: {
        prompt: 'Who reasoned that Earth must be still because otherwise we would fly off into space?',
        options: ['Aristotle', 'Copernicus', 'Galileo', 'Newton'],
        explain: '**Aristotle** (384–322 BC) used reasoning, not experiments. Galileo and Newton later explained why we don’t fly off.'
      },
      q3: {
        prompt: 'What is an **epicycle**?',
        options: ['A small circle whose center moves along a bigger circle — an orbit within an orbit', 'A telescope Galileo built', 'The path of Earth around the Sun', 'A type of star'],
        explain: 'Ptolemy used epicycles to explain Mars’s backward loops while keeping Earth at the center.'
      },
      q4: {
        prompt: 'Watch Mars move against the stars over several months. What happens in the middle?',
        options: ['Mars moves backward for a while (retrograde motion)', 'Mars stops forever', 'Mars falls toward Earth'],
        explain: 'Mars loops backward for about two months — **retrograde motion** — then moves forward again.'
      },
      q5: {
        prompt: 'Copernicus was the first person to study the planets with a telescope.',
        explain: '**False.** Copernicus died in 1543. **Galileo** first pointed a telescope at the sky in 1609–1610.'
      },
      q6: {
        prompt: 'Match each person with their idea.',
        left: ['Aristotle', 'Ptolemy', 'Copernicus', 'Galileo'],
        right: ['Earth is still at the center; things fall toward the center', 'Added math and epicycles to the Earth-centered model', 'Put the Sun at the center in his 1543 book', 'Used a telescope to discover Jupiter’s moons'],
        explain: 'Aristotle and Ptolemy built the geocentric theory; Copernicus and Galileo championed the heliocentric theory.'
      },
      q7: {
        prompt: 'Which observations support the **heliocentric** model?',
        options: [
          'Jupiter has moons circling it',
          'Venus shows a full set of phases, like the Moon',
          'Mars’s backward loops happen when Earth passes it',
          'We can’t feel Earth moving',
          'Ptolemy’s epicycles',
          'Earthy things fall toward the center of the universe'
        ],
        explain: 'Jupiter’s moons, Venus’s phases and the simple explanation of Mars’s loops all point to a Sun-centered system. The others were arguments for the geocentric model.'
      },
      q8: {
        prompt: 'Why did most people long ago think Earth was standing still?',
        options: ['They couldn’t feel it moving, and the Sun and stars seemed to circle them', 'They had measured Earth’s speed as zero', 'Telescopes showed Earth was still', 'The Moon told them so'],
        explain: 'It matched everyday experience: no feeling of motion, and a sky that seems to turn around us.'
      },
      q9: {
        prompt: 'About how long was Ptolemy’s Earth-centered model accepted?',
        options: ['About 1,400 years', 'About 14 years', 'About 140 years', 'About 14,000 years'],
        explain: 'From about AD 150 until Copernicus and Galileo in the 1500s–1600s: roughly **1,400 years**.'
      },
      q10: {
        prompt: 'What happened to Galileo after his trial in 1633?',
        options: ['He was sentenced to house arrest for the rest of his life', 'He was made head of the Church', 'He moved to Poland to work with Copernicus', 'Nothing — he was found innocent'],
        explain: 'He was found “suspect of heresy” and lived the rest of his life under house arrest.'
      },
      q11: {
        prompt: 'In 1992, the Catholic Church admitted it had been wrong to condemn Galileo.',
        explain: '**True.** Pope John Paul II admitted the error 359 years after the trial.'
      },
      q12: {
        prompt: 'In the heliocentric model, why does Mars sometimes look like it is moving backward?',
        options: ['Earth, on a faster inner orbit, overtakes Mars', 'Mars rides on an epicycle around Earth', 'Mars changes direction every year', 'The stars move faster than Mars'],
        explain: 'Earth catches up with and passes Mars, so Mars appears to slide backward against the distant stars. (Epicycles were the geocentric explanation.)'
      }
    }
  }
});
