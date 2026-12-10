// Reshoot the help page's screenshots from the running app.
//
//   npm i --no-save puppeteer-core
//   node tools/help-shots.mjs [baseUrl]     # default: https://msquares.netlify.app
//   pngquant --quality=70-95 --speed 1 --ext .png --force tools/help-out/*.png
//   cp tools/help-out/*.png static/help/
//
// Point it at http://localhost:8080 to shoot a branch before it ships.
//
// The first set was shot by hand. Every screen was taller than the window at
// the zoom they wanted, so each was captured in two or three passes and
// joined, and the joins are visible in the files. They were saved as JPEG
// too, which is the worst thing to do to flat colour under hard-edged type:
// the ringing around every digit was what "blurry" turned out to mean. A
// headless window has no height to be shorter than the screen, so each shot
// here is one pass, lossless, at twice the size it is shown at.
//
// The states are posed rather than played. Answering twenty-eight problems
// through the keypad would be slower, would need the answers worked out, and
// would still land on whatever the dealer felt like showing; setting the
// store and the board directly puts the same pixels on the screen every run.
// Nothing here is faked that the app would not draw itself: the seed below
// goes through localStorage exactly as a few weeks of playing would leave it.

import puppeteer from 'puppeteer-core';
import { mkdir } from 'node:fs/promises';

const BASE = process.argv[2] || 'https://msquares.netlify.app';
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const OUT = './tools/help-out';
const NAME = 'Joe';

// A plausible few weeks, so the menu's little squares, the level tiles and
// the scores chart all have something true to draw. Dates are the record's
// own "yyyy-MM-dd-mm-ss" with the ticks left on the clock as the score.
const WON = [
  ['+2', '2026-10-28-14-22', 41], ['+3d', '2026-10-28-14-31', 47],
  ['+4d', '2026-10-30-19-04', 52], ['+5d', '2026-11-02-20-12', 44],
  ['+6d', '2026-11-04-20-40', 38], ['+7d', '2026-11-06-21-05', 33],
  ['-2', '2026-11-02-18-10', 45], ['-3d', '2026-11-04-18-44', 39],
  ['-4d', '2026-11-07-19-30', 36],
  ['X2', '2026-11-08-20-02', 49], ['X3d', '2026-11-09-20-25', 43],
  ['X4d', '2026-11-10-20-51', 40], ['X5d', '2026-11-11-21-14', 35],
  ['X6d', '2026-11-12-21-02', 31],
  ['/2', '2026-11-12-19-15', 42],
];

const SEED = {
  nameList: JSON.stringify({ [NAME]: 1 }),
  lastUser: NAME,
  'squares-theme': 'chalk',
  [NAME + '_levels']: JSON.stringify(
    WON.reduce((all, [key, day, ticks]) => ({ ...all, [key]: { [day]: ticks } }), {})),
  [NAME + '_grid']: JSON.stringify({ '+': { '2026-11-06-21-19': 164 },
                                     X: { '2026-11-12-21-30': 121 } }),
  [NAME + '_time']: JSON.stringify({ '+': 4120, '-': 1890, X: 2655, '/': 410 }),
  [NAME + '_passes']: JSON.stringify({ '+2': 4, '+3d': 2, '+4d': 1, '+5d': 3,
                                      X2: 6, X3d: 3, X4d: 2, X5d: 4, X6d: 2 }),
  // A level reached but never finished: the bright bar on the round is a
  // high-water mark, and one standing short of the end is what it is for.
  [NAME + '_runs']: JSON.stringify({ X7d: 19 }),
  [NAME + '_boxes']: JSON.stringify({ 'X6:2': 'green', 'X6:3': 'green',
                                      'X6:5': 'orange', 'X6:9': 'orange',
                                      'X6:7': 'red' }),
  // Facts owed practice: the ones that make the dots and the red rings show.
  [NAME + '_facts']: JSON.stringify({ 'X7:8': 2, 'X7:6': 2, 'X7:4': 1, 'X8:7': 2 }),
  [NAME + '_gridmiss']: JSON.stringify({ X: [[7, 8], [6, 7], [4, 7], [9, 7]] }),
};

// Every shot: where to go, what to pose once there, and what to call it.
const SHOTS = [
  { file: 'menu', url: '#/main/' },
  { file: 'levels', url: '#/menu/X' },
  { file: 'drill', url: '#/card/X/7d',
    // Part way through a round, with the clock run down a little. Posed
    // through the store rather than by answering twenty-eight problems: the
    // screen is the same either way and this one cannot mistype.
    pose: { count: 13, ticks: 16 }, bar: 0.23 },
  // The board keeps its own record of what has been answered, so it is posed
  // on the component rather than through the store.
  { file: 'practice', url: '#/practice/X/6d' },
  { file: 'cards', url: '#/cards/X/6d/orange', flip: true },
  { file: 'grid', url: '#/gridcard/X', board: { filled: 47, elapsed: 58 } },
  { file: 'facts', url: '#/facts/X/7d' },
  { file: 'scores', url: '#/scores' },
];

// What the screen actually drew, ignoring anything pinned to the viewport:
// the clock in the corner is fixed, so counting it would make every shot as
// tall as the window and mostly empty.
const MEASURE = `(() => {
  let l = Infinity, t = Infinity, r = -Infinity, b = -Infinity;
  document.querySelectorAll('#app *').forEach(el => {
    const q = el.getBoundingClientRect();
    if (!q.width || !q.height) return;
    const s = getComputedStyle(el);
    if (s.visibility === 'hidden' || s.display === 'none') return;
    if (s.position === 'fixed') return;
    if (q.width >= innerWidth * 0.95) return;
    l = Math.min(l, q.left); t = Math.min(t, q.top);
    r = Math.max(r, q.right); b = Math.max(b, q.bottom);
  });
  return { left: l, top: t, right: r, bottom: b };
})()`;

const WIDTH = 440;
const PAD = 18;

async function shoot(page, shot) {
  await page.setViewport({ width: WIDTH, height: 1400, deviceScaleFactor: 2 });
  await page.goto(BASE + '/' + shot.url, { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 900));
  // The clock first, because it is what would undo everything after it: the
  // bar runs off the real clock and writes the width and the tick count
  // every second, so a round posed before it was stopped was reset under
  // the shutter. Stopping every timer on the page is the whole of it;
  // nothing here needs to keep running.
  //
  // `.timebar` is the track inside the component, and Vue hangs __vue__ on
  // the component's root element, which is the div around it: the old look-up
  // found nothing and set nothing, which is why the clock came out empty in
  // every shot it was posed for.
  if (shot.bar !== undefined) {
    await page.evaluate(fraction => {
      const top = setInterval(() => {}, 1 << 30);
      for (let i = 1; i <= top; i++) { clearInterval(i); }
      let vm = null;
      const walk = node => {
        if (!node) { return; }
        if (node.$options.name === 'timebar') { vm = vm || node; }
        (node.$children || []).forEach(walk);
      };
      walk(document.querySelector('#app').__vue__);
      if (vm) { vm.width = Math.round(285 * fraction); }
    }, shot.bar);
    await new Promise(r => setTimeout(r, 400));
  }
  if (shot.pose) {
    await page.evaluate(pose => {
      const state = document.querySelector('#app').__vue__.$store.state;
      Object.entries(pose).forEach(([k, v]) => { state[k] = v; });
    }, shot.pose);
    await new Promise(r => setTimeout(r, 700));
  }
  // A card on its answer, which is the side worth photographing.
  if (shot.flip) {
    await page.click('.flip');
    await new Promise(r => setTimeout(r, 700));
  }
  if (shot.board) {
    await page.evaluate(board => {
      const top = setInterval(() => {}, 1 << 30);
      for (let i = 1; i <= top; i++) { clearInterval(i); }
      // The component that owns the board: the one holding `filled`.
      let vm = null;
      const walk = node => {
        if (!node) { return; }
        if (node.filled !== undefined && node.squareClass) { vm = vm || node; }
        (node.$children || []).forEach(walk);
      };
      walk(document.querySelector('#app').__vue__);
      if (!vm) { return 'no board'; }
      // Every square the table actually asks, in reading order, and the
      // first so many marked answered.
      const keys = [];
      for (let r = 1; r <= 9; r++) {
        for (let c = 1; c <= 9; c++) {
          if (vm.squareClass(r, c) !== 'skip') { keys.push(r + 'x' + c); }
        }
      }
      // Spread rather than a solid block, so it reads as a round in progress
      // rather than a board filled top to bottom.
      const want = Math.min(board.filled, keys.length);
      const stride = keys.length / want;
      const next = {};
      for (let i = 0; i < want; i++) { next[keys[Math.floor(i * stride)]] = true; }
      vm.filled = next;
      vm.elapsed = board.elapsed;
      return keys.length;
    }, shot.board);
    await new Promise(r => setTimeout(r, 400));
  }
  // Shrink the window onto the content, so the corner clock comes to rest
  // just under it rather than a thousand pixels below. The app centres what
  // it draws, so the height to fit is the content's own, not where it
  // happens to end in a tall window - measuring that and resizing to it would
  // only move the content down again.
  const first = await page.evaluate(MEASURE);
  const height = Math.ceil(first.bottom - first.top + PAD * 2);
  await page.setViewport({ width: WIDTH, height, deviceScaleFactor: 2 });
  await new Promise(r => setTimeout(r, 500));
  const box = await page.evaluate(MEASURE);
  const x = Math.max(0, Math.floor(box.left - PAD));
  const clip = { x, y: 0, width: Math.min(WIDTH - x, Math.ceil(box.right - box.left + PAD * 2)), height };
  await page.screenshot({ path: `${OUT}/${shot.file}.png`, clip });
  console.log(`${shot.file}.png  ${clip.width}x${clip.height} css -> ${clip.width * 2}x${clip.height * 2} px`);
}

await mkdir(OUT, { recursive: true });
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new',
  userDataDir: './tools/help-out/.profile', args: ['--no-sandbox', '--hide-scrollbars'] });
const page = await browser.newPage();
await page.setViewport({ width: WIDTH, height: 1400, deviceScaleFactor: 2 });
await page.goto(BASE + '/', { waitUntil: 'networkidle2' });
await page.evaluate(seed => {
  localStorage.clear();
  Object.entries(seed).forEach(([k, v]) => localStorage.setItem(k, v));
}, SEED);
await page.reload({ waitUntil: 'networkidle2' });
for (const shot of SHOTS) { await shoot(page, shot); }
await browser.close();
