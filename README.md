# squares

> Memorize basic math facts quickly.

[Squares](https://www.trilog.app/squares) is a drill for the facts of the four
tables. Answer a set of problems without a mistake, inside a set time, and the
set is passed; pass them all and the facts are there for instant recall.

There is an iOS port in `../squares-ios`, built from this app and kept in step
with it. Scores are stored under the same keys and the same JSON shape in both,
so a record exported from a browser drops straight into the phone.

## The screens

- **A name** is the whole of signing in: no password, nothing sent anywhere,
  every score kept in this browser. Whoever played last is written to
  `localStorage` under `lastUser`, and the app opens on them. The field is
  shown only when the device knows no names; after that it is a list to tap,
  with **Add a name** to bring the field back. Five names is as many as it
  keeps: a sixth is answered with how to make room rather than with a rule
  standing there before anybody has met it. A name is swiped to the left to
  delete, which asks first, because it deletes that name's scores with it.
- **The operator menu** is the top of the app: the app's own name, the
  player's name on a bar, the four signs, and three circles - help, the
  scores, and the gear that sets the colours and keeps the names. Each sign is
  stamped on nine squares, which are the level menu behind it in miniature:
  the eight levels and the whole table, each lit as it is won.
- **A level menu** is nine tiles, three to a row: levels 2 to 9, each the
  whole of that number's facts, and `all`, which is the whole table in one
  sitting. One is left out, since adding, taking away, multiplying or dividing
  by one is already in the number itself. A tile that has been won wears a
  crown in its corner with the number of times it has been passed, kept under
  `<Name>_passes` by `lib/passes.js`. The crown on a level just passed lands
  on its tile as the menu comes back, a beat after the screen arrives: the
  card that said so is gone by the time anyone is looking here, and that
  tile is the one thing on the screen that is not as it was. The store holds
  which one under `justWon`, and the menu reads it once and clears it. That is a tally and not a best, and it
  is kept apart from the scores for the reason it has to be: a miss used to
  take the level back and delete its record, and a count read off those
  records would have gone with them. A miss costs the run and nothing else
  now. In the corner, how long this table
  has had altogether, under `<Name>_time`: a best time says how fast one round
  was and nothing about how much of the week went into it. `lib/study.js`
  keeps it, wound on from the router, where the app already knows which table
  a screen belongs to; every screen of a table counts, the menu included, and
  a hidden tab counts for nothing.
- **A round** is twenty-eight answers, no mistakes, in seventy seconds - two
  rows of fourteen squares, which is three turns at each of the level's nine
  cards and one more to even the rows up. The
  squares along the top count the answers and the lower of the two bars under
  them is the clock. The bright one above it, with a crown at its end, is how
  far the best run at that level ever got, kept under `<Name>_runs` by
  `lib/runs.js` and drawn by `BestBar.vue`: a level scores nothing until all
  twenty-eight land, so a round that got to twenty-four and then dropped a
  digit had nothing at all to show for itself. It is a high-water mark, so a
  miss leaves it standing, and a level already passed is filled in at
  full from the pass tally the first time it is read.
  Each square pops as it fills, and the crown jumps once, the moment a run
  passes where it was sitting; both are off under `prefers-reduced-motion`.
  A wrong answer stops the round and puts up a card with the fact written
  twice - once as it was answered, struck through, and once as it is, on the
  same columns so the only thing that moves is the answer. The two ways on
  are practising the level or starting the round over, which asks that same
  fact first; either way the run goes back to nought, and that fact comes
  round more often afterwards. The boxes beside the problem are the
  clock and the last two scores there; touching them says what a score is.
  The deck never deals the same card twice running: coming round more often
  means extra copies of that card, and a plain shuffle used to put two of them
  side by side often enough that a twentieth of all deals repeated the problem
  just answered. `spread` in `src/store/index.js` reshuffles until nothing
  sits beside another of itself and the deck does not open on the card on
  show, so a restart on the clock and a wrap to a new order both come up on
  something else. The whole table is cheaper, holding every fact once: its
  `reset` only moves the opener to the back.
- **A level's two ways in** (`/choice/:operator/:level`): practice or test.
  Tapping a level used to open the timed round, with a switch on the card for
  dropping into practice part way through, which put the choice behind the
  thing it chooses between.
- **A level's two ways in** also serve the ninth tile: `all` opens the same
  choice screen, where Test is the whole-table board and practice is the same
  three trays over every fact in the table. The grades are the same grades - a
  fact is named by the pair, so 6x3 is one fact whether it is met in level 3
  or in the table - and the table practises exactly what the board tests.
  `testPath` in `lib/practice.js` owns where Test goes, because two screens
  offer it and they disagreed once.
- **Practice** (`/practice/:operator/:level`) is modelled on the trays in the
  kana app: a fact sits in one of three boxes, tapping a tray deals its cards
  (`/cards/:operator/:level/:box`), and a card flips to its answer and takes a
  grade of red, orange or green. The boxes are the whole of the scheduling -
  no intervals and no due dates, only how well a fact is known and which box
  is being studied - and a fact nobody has graded is red. Kept under
  `<Name>_boxes` by `lib/practice.js`. The three colours are fixed in every
  theme: a grade is a reading of how well a fact is known, and two of the six
  themes lighten the app's own miss colour into coral.
- **The whole table** (`/gridcard/:operator`) deals every fact once against a
  200 second clock, over a ten by ten board, and keeps its best apart from the
  levels' under `<Name>_grid`. A wrong answer reds its square and puts up the
  card about the fact, as a level's round does; the two ways on are starting
  over, which asks the missed fact first, and **Review Missed**
  (`/gridcard/:operator/review`), which drills what this sitting has got
  wrong, each fact both ways round. That list lives on the store, so it
  outlives a trip out to the practice screen and back, and opening the board
  for a round starts it again where opening it for a review does not. It used
  to be the ten most recent misses kept under `<Name>_gridmiss`, so a board
  opened today drilled what went wrong last week: what is wanted there is the
  sitting's own, and what is wanted over weeks is the practice trays. Nothing
  writes `_gridmiss` any more.
- **Scores** (`/scores`) is the record over the days: levels won out of 36,
  points, days played, and a chart with two tabs. Only the 36 the menus can
  win are counted; a record can hold more, from before the thirds and level
  one came off the menu.

A level used to split into its three thirds, four tiles to a row, which made a
table read as twenty-four things to learn rather than eight. The thirds are
gone from the menus and from the code: one deck, one round length, one shape.

## Build Setup

``` bash
# install dependencies
npm install

# serve with hot reload at localhost:8080
npm run dev

# build for production with minification
npm run build

# build for production and view the bundle analyzer report
npm run build --report

# run unit tests
npm run unit

# run e2e tests
npm run e2e

# run all tests
npm test
```

For detailed explanation on how things work, checkout the [guide](http://vuejs-templates.github.io/webpack/) and [docs for vue-loader](http://vuejs.github.io/vue-loader).

## Deploying

The app is served by Netlify at
[msquares.netlify.app](https://msquares.netlify.app/), rebuilt on every push to
the production branch. `netlify.toml` holds the whole of it: the build runs
`build/build.js` and the site is whatever lands in `dist`.

[trilog.app/squares](https://www.trilog.app/squares) is a different thing - the
page that describes the app, in the `trilog-netlify` repository. It is not this
app and does not serve it.

It used to be published from GitHub Pages as well, out of a `docs/` folder that
`npm run build` kept in step by copying `dist` over it on every build. A second
built copy of the app in the repository was one too many, and Netlify had been
serving the real thing for a while, so the copy is gone.

`docs/` still exists, holding one file: a page that redirects to
msquares.netlify.app, carrying the hash route over so an old bookmark of a
particular table still lands on that table. GitHub Pages stays switched on to
serve it, and <https://kaleguy.github.io/squares/> forwards rather than
breaking. Nothing regenerates that folder now: the `deploy` script that did
went out with the copy, so do not point a build at it.

The help page's screenshots are in `static/help`, shot from this app in the
default theme and cropped to the content, at twice the size they are shown at:
a screenshot taken at 1:1 is soft on any retina screen. `tools/help-shots.mjs`
takes them - a headless window sized to each screen, so no screen is taller
than its window and none has to be captured in passes and joined. Its header
says how to run it.

They are PNG. The first set was JPEG, which puts ringing around every edge of
flat colour under hard-edged type, and that is what made them look soft. PNG
through `pngquant` came out a quarter of the size as well.

[Icons by Real Favicon Generator](https://realfavicongenerator.net)

## Between screens

One screen at a time, sliding the way the move went: in from the right going
deeper into the app, in from the left coming back out, over 0.22s. `App.vue`
holds the depth of each screen and compares the two on every route change;
the screen leaving only fades, and is taken out of the flow while it does,
so the two are never stacked one above the other. `prefers-reduced-motion`
turns the lot off.
