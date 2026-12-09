/* ------------------------------------------------------------------ */
/* Extra practice texts (DESIGN.md §4b) — loaded with practice.js */
/* Generator texts (l1_2.practice.*) and the hand-written questions   */
/* (practice.fixed.*; the first option of a choice question is correct). */
/* ------------------------------------------------------------------ */
GT.i18n.add('en', {
  l1_2: {
    practice: {
      termNames: { geo: 'Geocentric', helio: 'Heliocentric', epicycle: 'Epicycle', deferent: 'Deferent', retro: 'Retrograde motion' },
      termDefs: {
        geo: 'Earth is at the center',
        helio: 'The Sun is at the center',
        epicycle: 'A small circle riding on a bigger one — an orbit within an orbit',
        deferent: 'The big circle that carries an epicycle around Earth',
        retro: 'A planet seeming to move backward against the stars for a while'
      },
      term: 'What does **{{term}}** mean?',
      termRev: 'Which word means: **{{def}}**?',
      termExplain: {
        geo: '*Geo* is Greek for Earth: the **geocentric** model puts Earth at the center.',
        helio: '*Helios* is Greek for Sun: the **heliocentric** model puts the Sun at the center.',
        epicycle: 'An **epicycle** is a small circle whose center moves along a bigger circle — Ptolemy’s fix for Mars’s loops.',
        deferent: 'The **deferent** is the big circle around Earth; the epicycle rides on it.',
        retro: '**Retrograde motion** is the backward loop a planet like Mars seems to make against the stars.'
      },
      theory: { geo: 'The geocentric theory (Earth at the center)', helio: 'The heliocentric theory (Sun at the center)' },
      sort: 'Which theory does this belong to? **{{item}}**',
      sortAnswer: { geo: 'It belongs to the **geocentric** theory.', helio: 'It belongs to the **heliocentric** theory.' },
      model: {
        geoCenter: 'In the **geocentric** model, what is at the center?',
        helioCenter: 'In the **heliocentric** model, what is at the center?',
        geoSun: 'In the **geocentric** model, what does the Sun go around?',
        helioEarth: 'In the **heliocentric** model, what does Earth go around?',
        helioMoon: 'In the **heliocentric** model, what does the Moon go around?',
        geoMoon: 'In the **geocentric** model, what does the Moon go around?'
      },
      modelExplain: {
        geoCenter: 'Geocentric means Earth-centered: **Earth** sits still in the middle.',
        helioCenter: 'Heliocentric means Sun-centered: the **Sun** is in the middle.',
        geoSun: 'In the geocentric model even the Sun circles **Earth**.',
        helioEarth: 'In the heliocentric model Earth is a planet circling the **Sun**.',
        helioMoon: 'In both models the Moon circles **Earth**; in the heliocentric model Earth then carries it around the Sun.',
        geoMoon: 'In the geocentric model everything circles **Earth** — the Moon is the closest.'
      },
      people: { aristotle: 'Aristotle', ptolemy: 'Ptolemy', copernicus: 'Copernicus', galileo: 'Galileo', newton: 'Isaac Newton' },
      homes: { greece: 'Ancient Greece', alexandria: 'Alexandria (Egypt)', poland: 'Poland', italy: 'Italy', england: 'England' },
      lived: { aristotle: '384–322 BC', ptolemy: 'About AD 100–170', copernicus: '1473–1543', galileo: '1564–1642', newton: '1642–1727' },
      home: 'Where did **{{who}}** live and work?',
      homeRev: 'Which of these people lived and worked in **{{where}}**?',
      homeExplain: '**{{who}}**: {{where}}, {{when}}.',
      livedQ: 'When did **{{who}}** live?',
      livedRev: 'Who lived **{{when}}**?',
      works: {
        almagest: 'The *Almagest*',
        revolutions: '*On the Revolutions of the Heavenly Spheres*',
        messenger: '*The Starry Messenger*',
        dialogue: '*Dialogue Concerning the Two Chief World Systems*',
        principia: '*Principia* — the laws of motion and gravity'
      },
      workYear: { almagest: 'about AD 150', revolutions: '1543', messenger: '1610', dialogue: '1632', principia: '1687' },
      work: 'Which of these did **{{who}}** write?',
      workRev: 'Who wrote {{work}}?',
      workExplain: '{{work}} is by **{{who}}** ({{year}}).',
      event: {
        aristotle: 'Aristotle puts a still Earth at the center of the universe',
        ptolemy: 'Ptolemy writes the *Almagest*, adding epicycles',
        copernicus: 'Copernicus publishes his Sun-centered book',
        bruno: 'Giordano Bruno is burned at the stake in Rome',
        telescope: 'Galileo first points a telescope at the sky',
        messenger: 'Galileo publishes *The Starry Messenger*',
        ban: 'The Church bans the Sun-centered idea and warns Galileo',
        dialogue: 'Galileo publishes his *Dialogue* in Italian',
        trial: 'Galileo is put on trial and sentenced to house arrest',
        death: 'Galileo dies — and Isaac Newton is born',
        newton: 'Newton explains gravity and the laws of motion',
        apology: 'The Church admits it was wrong to condemn Galileo'
      },
      when: {
        aristotle: 'about 350 BC', ptolemy: 'about AD 150', copernicus: '1543', bruno: '1600', telescope: '1609', messenger: '1610',
        ban: '1616', dialogue: '1632', trial: '1633', death: '1642', newton: '1687', apology: '1992'
      },
      year: 'When did this happen? {{what}}.',
      yearExplain: '{{what}}: **{{when}}**.',
      orderFirst: 'Which of these happened **first**?',
      orderLast: 'Which of these happened **last**?',
      orderExplain: 'In order: {{list}}. So the answer is: {{ans}}.',
      ideas: {
        aristotle: 'Heavy things fall because they seek the center of the universe — so Earth must sit still in the middle.',
        ptolemy: 'Mars rides on a small circle, which travels around Earth on a big circle.',
        copernicus: 'The Sun is at the center, and Earth is just one of the planets going around it.',
        galileo: 'Through my telescope I saw four moons circling Jupiter.',
        newton: 'Gravity is the force that keeps the planets in their orbits around the Sun.'
      },
      quote: 'Whose idea is this? “{{idea}}”',
      quoteExplain: {
        aristotle: '**Aristotle** (384–322 BC) reasoned that earthy things seek the center of the universe.',
        ptolemy: '**Ptolemy** explained Mars’s loops with an epicycle riding on a deferent.',
        copernicus: '**Copernicus** put the Sun at the center in his 1543 book.',
        galileo: '**Galileo** discovered Jupiter’s four moons in January 1610.',
        newton: '**Newton** explained gravity in 1687.'
      },
      years: '{{n}} years',
      between: 'How many years passed between these two events? First: {{a}}. Then: {{b}}.',
      betweenExplain: '{{ya}} → {{yb}}: {{yb}} − {{ya}} = **{{n}} years**.',
      centuries: {
        c4bc: '4th century BC', c2: '2nd century AD', c15: '15th century', c16: '16th century', c17: '17th century',
        c18: '18th century', c20: '20th century'
      },
      century: 'In which century did this happen? {{what}} ({{when}}).',
      centuryExplain: {
        c4bc: 'The 4th century BC covers the years 400–301 BC, so {{when}} is in the **4th century BC**.',
        c2: 'The 2nd century AD covers the years 101–200, so {{when}} is in the **2nd century AD**.',
        c16: 'The 16th century covers the years 1501–1600, so {{when}} is in the **16th century** (the century number is one more than the first two digits).',
        c17: 'The 17th century covers the years 1601–1700, so {{when}} is in the **17th century** (the century number is one more than the first two digits).',
        c20: 'The 20th century covers the years 1901–2000, so {{when}} is in the **20th century**.'
      },
      evidence: {
        helio: 'Which of these support the **heliocentric** model?',
        geo: 'Which of these were arguments for the **geocentric** model?'
      },
      evidenceItems: {
        jupiter: 'Four moons circle Jupiter',
        venus: 'Venus shows a full set of phases, like the Moon',
        marsPass: 'Mars loops backward exactly when Earth passes it',
        gravity: 'Newton’s gravity explains why planets orbit the Sun',
        noFeel: 'We can’t feel Earth moving',
        skyCircles: 'The Sun, Moon and stars seem to circle us every day',
        fallCenter: 'Heavy things fall toward the center of the universe',
        epicycles: 'Epicycles could predict where the planets would be'
      },
      evidenceExplain: {
        helio: 'Jupiter’s moons, Venus’s phases, Mars’s loops happening as Earth overtakes it, and Newton’s gravity all point to a **Sun-centered** system. The others were arguments for the geocentric model.',
        geo: 'Not feeling any motion, a sky that seems to turn around us, Aristotle’s “falling to the center” and Ptolemy’s working epicycles all seemed to support an **Earth-centered** universe. The others are evidence for the heliocentric model.'
      },
      fixed: {
        c1: {
          prompt: 'What does **geocentric** mean?',
          options: ['Earth-centered', 'Sun-centered', 'Moon-centered', 'Star-centered'],
          explain: '*Geo* is Greek for **Earth** (as in *geography*). The geocentric model puts Earth at the center.'
        },
        c2: {
          prompt: '*Heliocentric* comes from the Greek word *helios*. What does *helios* mean?',
          options: ['Sun', 'Earth', 'Sky', 'Planet'],
          explain: '*Helios* means **Sun**, so the heliocentric model is the Sun-centered model.'
        },
        c3: {
          prompt: 'In the heliocentric model, the Moon still goes around Earth.',
          explain: '**True.** The planets circle the Sun, and the **Moon circles Earth** while Earth circles the Sun.'
        },
        c4: {
          prompt: 'In the geocentric model, what was thought to surround everything?',
          options: ['A giant sphere of stars that turned once a day', 'A great ocean', 'Nothing at all — empty space forever', 'A ring of moons'],
          explain: 'The stars were imagined as fixed on a huge **sphere** around Earth, turning once a day — that explained why the whole starry sky wheels overhead each night.'
        },
        c5: {
          prompt: 'What really causes the Sun to rise in the east and set in the west every day?',
          options: ['Earth spinning on its axis', 'The Sun circling Earth once a day', 'Earth traveling around the Sun', 'The Moon pulling the Sun across the sky'],
          explain: 'Earth **spins** once a day from west to east, so the Sun (and the stars) seem to move across the sky from east to west.'
        },
        c6: {
          prompt: 'The way the Sun moves across the sky each day proves that the Sun goes around Earth.',
          explain: '**False.** A spinning Earth produces exactly the same view. What we see from the ground can’t tell the two apart — that is why people believed the geocentric model for so long.'
        },
        c7: {
          prompt: 'In the heliocentric model, how long does Earth take to go around the Sun once?',
          options: ['About a year (365¼ days)', 'One day', 'One month', 'About two years'],
          explain: 'One trip around the Sun is a **year**. One spin on its axis is a **day**.'
        },
        c8: {
          prompt: 'Why did most people for so long believe Earth was the center?',
          options: ['We can’t feel Earth moving', 'The Sun, Moon and stars seem to circle us every day', 'It fit the belief that Earth and humans were special', 'Telescopes showed that Earth was still', 'Photos from space showed it', 'Newton’s laws proved it'],
          explain: 'Everyday experience and beliefs supported it. Telescopes came only in 1609, photos from space much later — and both, like Newton’s laws, supported the **Sun-centered** model.'
        },
        c9: {
          prompt: 'Why don’t we feel Earth moving?',
          options: ['Everything on Earth — air, oceans and us — moves smoothly along with it', 'Earth only moves at night', 'Earth is too small to move fast', 'We do feel it: that is what wind is'],
          explain: 'It’s like sitting in a smoothly flying airplane: you, your seat and the air all move together, so you feel nothing. Only **changes** in motion can be felt.'
        },
        c10: {
          prompt: 'In Galileo’s time, which powerful institution strongly supported the geocentric view?',
          options: ['The Catholic Church', 'The Royal Society of London', 'The ancient Egyptian priests', 'NASA'],
          explain: 'The **Catholic Church** taught that Earth and humans had a special place at the center, so a Sun-centered universe was seen as a threat.'
        },
        c11: {
          prompt: 'When and where did Aristotle live?',
          options: ['384–322 BC, ancient Greece', 'About AD 100–170, Alexandria', '1473–1543, Poland', '1564–1642, Italy'],
          explain: '**Aristotle** was a Greek philosopher in the 300s BC. The other dates belong to Ptolemy, Copernicus and Galileo.'
        },
        c12: {
          prompt: 'According to Aristotle, why does a dropped stone fall?',
          options: ['Heavy, “earthy” things naturally move toward the center of the universe', 'Earth’s gravity pulls it', 'The wind pushes it down', 'The Sun pulls it away from the sky'],
          explain: 'Aristotle thought earthy things **seek the center of the universe** — which, for him, was also why Earth sat there. Today we know it’s **gravity** pulling toward Earth’s own center.'
        },
        c13: {
          prompt: 'How did Aristotle think the planets, Sun and stars moved?',
          options: ['In perfect, steady circles around Earth', 'In stretched circles (ellipses) around the Sun', 'In straight lines', 'Randomly'],
          explain: 'He believed in **uniform circular motion** — perfect, steady circles. Much later we learned planets move in slightly stretched circles (**ellipses**) around the Sun.'
        },
        c14: {
          prompt: 'Aristotle tested his ideas about Earth with careful experiments before accepting them.',
          explain: '**False.** In his time, a good **reason** was considered enough — experiments weren’t thought necessary. Testing ideas carefully became the rule much later, with scientists like Galileo.'
        },
        c15: {
          prompt: 'What really keeps us from flying off the spinning Earth?',
          options: ['Gravity holds us down, and inertia carries us along with Earth', 'Earth isn’t really spinning', 'The air presses us down', 'Magnetism from Earth’s core'],
          explain: 'Galileo described **inertia** and Newton explained **gravity** — almost 2,000 years after Aristotle. Together they show why we don’t notice or fly off a moving Earth.'
        },
        c16: {
          prompt: 'Where and when did Ptolemy work?',
          options: ['Alexandria, about AD 100–170', 'Athens, about 350 BC', 'Rome, about AD 1600', 'Poland, about AD 1500'],
          explain: 'Ptolemy was an astronomer in **Alexandria** (in Egypt) in the second century AD.'
        },
        c17: {
          prompt: 'What did Ptolemy add to the geocentric model?',
          options: ['Mathematics, so it could predict where the planets would be', 'Telescope observations', 'The law of gravity', 'The Sun at the center'],
          explain: 'Ptolemy added **mathematics** — including epicycles — so the Earth-centered model could predict planet positions. That’s why it was used for about 1,400 years.'
        },
        c18: {
          prompt: 'What is the name of Ptolemy’s great astronomy book?',
          options: ['The *Almagest*', '*The Starry Messenger*', '*On the Revolutions of the Heavenly Spheres*', '*Dialogue Concerning the Two Chief World Systems*'],
          explain: 'The ***Almagest*** (about AD 150). *The Starry Messenger* and the *Dialogue* are Galileo’s; *On the Revolutions* is Copernicus’s.'
        },
        c19: {
          prompt: 'What is **retrograde motion**?',
          options: ['A planet such as Mars seeming to move backward against the stars for a while', 'A planet spinning backward on its axis', 'A planet falling toward the Sun', 'A planet disappearing behind the Moon'],
          explain: 'Normally Mars drifts eastward past the stars. During **retrograde motion** it seems to slow down, go backward (westward) for a while, then move forward again — drawing a loop.'
        },
        c20: {
          prompt: 'About how often does Mars make its backward loop?',
          options: ['About every two years', 'Every night', 'Every month', 'About once a century'],
          explain: 'About **every two years** — each time Earth catches up with and passes Mars.'
        },
        c21: {
          prompt: 'How long does Mars keep moving backward each time?',
          options: ['A couple of months', 'A few hours', 'About ten years', 'Just one night'],
          explain: 'The backward part lasts **a couple of months**; then Mars moves forward again.'
        },
        c22: {
          prompt: 'Ptolemy’s epicycles predicted planet positions fairly well, but the model needed more and more circles.',
          explain: '**True.** It worked well enough to be used for centuries, but it kept getting more complicated. Copernicus’s model explained the loops much more simply.'
        },
        c23: {
          prompt: 'In Ptolemy’s model, when does Mars appear to move backward?',
          options: ['When it is on the inner side of its epicycle, nearest Earth', 'When the deferent stops turning', 'When the Sun passes behind Earth', 'Only in winter'],
          explain: 'On the **inner side** of the epicycle, Mars’s motion around the small circle runs opposite to its motion along the big circle, so it swings backward and draws a loop.'
        },
        c24: {
          prompt: 'Which country was Nicolaus Copernicus from?',
          options: ['Poland', 'Italy', 'Greece', 'Egypt'],
          explain: 'Copernicus (1473–1543) was a **Polish** astronomer.'
        },
        c25: {
          prompt: 'What was the book in which Copernicus put the Sun at the center?',
          options: ['*On the Revolutions of the Heavenly Spheres*', 'The *Almagest*', '*The Starry Messenger*', '*Principia*'],
          explain: '***On the Revolutions of the Heavenly Spheres*** came out in **1543**.'
        },
        c26: {
          prompt: 'Copernicus’s book came out in 1543, the year he died.',
          explain: '**True.** Copernicus lived from 1473 to 1543; his book was finally published the year he died.'
        },
        c27: {
          prompt: 'Why was Copernicus’s idea so controversial?',
          options: ['It overturned a model accepted for over a thousand years and took Earth out of the center', 'He had secretly used a telescope', 'It said the Moon goes around the Sun instead of Earth', 'It was written in Italian'],
          explain: 'Ptolemy’s Earth-centered model had been accepted for **more than 1,000 years**, and moving Earth (and humans) away from the center clashed with the beliefs of the time.'
        },
        c28: {
          prompt: 'In Copernicus’s model, why does Earth catch up with and pass Mars?',
          options: ['Earth is on a smaller, faster inside track', 'Mars stops every two years', 'Mars is closer to the Sun than Earth', 'Earth moves backward'],
          explain: 'Earth’s orbit is **smaller** and Earth moves **faster**, so like a runner on an inside lane it regularly overtakes Mars.'
        },
        c29: {
          prompt: 'Which everyday situation is most like Mars’s backward loop in the heliocentric model?',
          options: ['Passing a slower car on the highway: for a moment it seems to slide backward', 'A ball bouncing on the floor', 'A spinning top slowing down', 'An elevator going up and down'],
          explain: 'When you overtake a slower car, it seems to **move backward** against the faraway hills — even though it is still going forward. Mars does the same when Earth passes it.'
        },
        c30: {
          prompt: 'Which of these are part of the **heliocentric** model?',
          options: ['The Sun is at the center', 'Earth spins once a day', 'Earth goes around the Sun once a year', 'The Sun goes around Earth once a day', 'Epicycles keep Earth at the center', 'Earth stands perfectly still'],
          explain: 'In the heliocentric model the Sun is at the center and Earth both **spins** (a day) and **revolves** (a year). The others belong to the geocentric model.'
        },
        c31: {
          prompt: 'When did Galileo first point a telescope at the sky?',
          options: ['1609–1610', '1543', '1633', '1687'],
          explain: 'In **1609–1610**. 1543 is Copernicus’s book, 1633 Galileo’s trial and 1687 Newton’s laws.'
        },
        c32: {
          prompt: 'Why were Jupiter’s moons a problem for the geocentric model?',
          options: ['They showed that not everything goes around Earth', 'They proved that Earth spins', 'They showed Jupiter is the center of the universe', 'They were bigger than our Moon'],
          explain: 'Four moons clearly circling **Jupiter** meant there was another center of motion — not everything in the sky goes around Earth.'
        },
        c33: {
          prompt: 'Galileo saw Venus go through a **full set of phases** (full, half, crescent). What does that show?',
          options: ['Venus goes around the Sun', 'Venus goes around Earth', 'Venus makes its own light', 'Venus is flat'],
          explain: 'A full set of phases — including a **full** Venus — is only possible if Venus travels around the **Sun**, sometimes on the far side of it.'
        },
        c34: {
          prompt: 'What did Galileo see when he looked at the Moon through his telescope?',
          options: ['Mountains and craters', 'Oceans of water', 'A perfectly smooth surface', 'Cities and roads'],
          explain: '**Mountains and craters**: the heavens weren’t made of perfect spheres after all. The Moon is a rocky world, like Earth.'
        },
        c35: {
          prompt: 'In which book did Galileo first publish his telescope discoveries (1610)?',
          options: ['*The Starry Messenger*', '*Dialogue Concerning the Two Chief World Systems*', 'The *Almagest*', '*On the Revolutions of the Heavenly Spheres*'],
          explain: '***The Starry Messenger*** (1610) made him famous across Europe. His *Dialogue* came later, in 1632.'
        },
        c36: {
          prompt: 'Why did Galileo write his *Dialogue* (1632) in Italian instead of Latin?',
          options: ['So ordinary people, not just scholars, could read it', 'Latin had been banned', 'He couldn’t write Latin', 'The Pope asked him to'],
          explain: 'Scholars wrote in Latin. Writing in **Italian** — as a lively conversation — let ordinary people read his arguments for Copernicus.'
        },
        c37: {
          prompt: 'What happened in **1616**?',
          options: ['The Church declared the Sun-centered idea false, banned Copernicus’s book until “corrected”, and warned Galileo', 'Galileo died under house arrest', 'Copernicus published his book', 'Newton explained gravity'],
          explain: 'In **1616** the Church ruled against the heliocentric idea and warned Galileo not to support it.'
        },
        c38: {
          prompt: 'Which of these events came **first**?',
          options: ['Copernicus publishes his Sun-centered book', 'Galileo points a telescope at the sky', 'Galileo is put on trial', 'Newton explains gravity'],
          explain: 'Copernicus (**1543**) → Galileo’s telescope (1609–1610) → Galileo’s trial (1633) → Newton’s laws (1687).'
        },
        c39: {
          prompt: 'Who was burned at the stake in Rome in **1600** for heresy, and believed in a Sun-centered, endless universe?',
          options: ['Giordano Bruno', 'Galileo Galilei', 'Nicolaus Copernicus', 'Isaac Newton'],
          explain: '**Giordano Bruno**, an Italian thinker. His execution showed how dangerous these ideas could be.'
        },
        c40: {
          prompt: 'Who explained **gravity** and the laws of motion in 1687, showing why planets orbit the Sun?',
          options: ['Isaac Newton', 'Galileo Galilei', 'Ptolemy', 'Aristotle'],
          explain: '**Isaac Newton**. His laws also explain why we don’t fly off a moving Earth.'
        },
        c41: {
          prompt: 'In 1992 the Catholic Church admitted it had been wrong to condemn Galileo. How many years after his trial was that?',
          options: ['359 years', 'About 100 years', 'About 50 years', 'About 1,000 years'],
          explain: 'The trial was in 1633: 1992 − 1633 = **359 years**.'
        },
        c42: {
          prompt: 'Galileo died in 1642 — the same year Isaac Newton was born.',
          explain: '**True.** Galileo died under house arrest near Florence in 1642, and Newton was born in England that same year.'
        },
        c43: {
          prompt: 'This is the **heliocentric** model with the names hidden. Tap the object at its center.',
          explain: 'In the heliocentric model the **Sun** is at the center, and the planets circle it.'
        },
        c44: {
          prompt: 'This is the **geocentric** model with the names hidden. Tap the body that circles **closest** to Earth.',
          explain: 'In the geocentric model the **Moon** was the closest body to Earth, followed by Mercury, Venus, the Sun, Mars, Jupiter and Saturn.'
        },
        c45: {
          prompt: 'Heliocentric model, names hidden. Tap **Earth** — the third planet from the Sun.',
          explain: 'Counting outward from the Sun: Mercury, Venus, then **Earth** (blue), then Mars (red).'
        },
        c46: {
          prompt: 'This is Ptolemy’s model of Mars, without labels. Tap the **deferent**.',
          explain: 'The **deferent** is the big circle around Earth that carries the small circle (the epicycle) on which Mars rides.'
        },
        c47: {
          prompt: 'Watch Earth (blue) catch up with and pass Mars (red). While Earth passes it, what does Mars seem to do among the faraway stars?',
          options: ['It slides backward for a while, then moves forward again', 'It stops and never moves again', 'It keeps moving steadily forward the whole time', 'It jumps to the other side of the sky'],
          explain: 'As Earth overtakes Mars, the sight line to Mars swings back for a while, so Mars seems to move **backward** against the stars — retrograde motion, explained without epicycles.'
        },
        c48: {
          prompt: 'Watch Jupiter through a small telescope, night after night. What are the little dots next to it?',
          options: ['Moons circling Jupiter', 'Faraway stars that Jupiter passes', 'Specks of dust on the lens', 'Other planets circling the Sun'],
          explain: 'They stay with Jupiter but swing from side to side: they are **moons circling Jupiter**, seen edge-on — exactly what Galileo saw in January 1610.'
        },
        c49: {
          prompt: 'Match each term with its meaning.',
          left: ['Geocentric', 'Heliocentric', 'Retrograde motion', 'Epicycle'],
          right: ['Earth at the center', 'Sun at the center', 'A planet’s backward loop against the stars', 'An orbit within an orbit'],
          explain: 'Geocentric = Earth-centered, heliocentric = Sun-centered, retrograde motion = the backward loop, epicycle = a small circle riding on a bigger one.'
        },
        c50: {
          prompt: 'Match each person with their famous book or work.',
          left: ['Ptolemy', 'Copernicus', 'Galileo', 'Newton'],
          right: ['The *Almagest* (about AD 150)', '*On the Revolutions of the Heavenly Spheres* (1543)', '*The Starry Messenger* (1610)', 'The laws of motion and gravity (1687)'],
          explain: 'Ptolemy → *Almagest*; Copernicus → *On the Revolutions*; Galileo → *The Starry Messenger*; Newton → gravity and the laws of motion.'
        }
      }
    }
  }
});
