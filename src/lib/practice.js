// Practice: three boxes and the facts in them.
//
// Mirrors Practice.swift. Modelled on the trays in the kana app: a fact
// sits in one of three boxes, and which box it is in is the whole of the
// scheduling - no intervals and no due dates, only how well a fact is known
// and which box is being studied. A fact nobody has graded yet sits in the
// red box, because that is what not knowing it looks like.
//
// Shape: "<TitleCased name>_boxes" -> { "<op><level>:<card>": "red|orange|green" }

import { titleCase } from './name'
import { factKey } from './facts'
import { everyFact } from './grid'

export const BOXES = ['red', 'orange', 'green']

// The kana app's three, and the same three in every theme. These do not
// take a theme the way the rest of the app does: a grade is the person's
// own reading of how well they know a fact, and red has to mean red. A
// theme that lightened it into coral - which two of the six do to the app's
// own miss colour - would be changing what the mark says.
export const BOX_COLORS = {
  red: '#C83230',
  orange: '#F07818',
  green: '#187A43'
}

// What reads on that colour: the middle one is light, the other two are not.
export const BOX_INK = {
  red: '#FFFFFF',
  orange: '#1A2744',
  green: '#FFFFFF'
}

export function boxKey (name) {
  return titleCase(name) + '_boxes'
}

export function boxes (name) {
  return JSON.parse(localStorage.getItem(boxKey(name))) || {}
}

export function saveBoxes (name, all) {
  localStorage.setItem(boxKey(name), JSON.stringify(all))
}

// What the ninth tile asks for: every fact in the table rather than one
// level's nine. The same word the tile wears.
export const WHOLE_TABLE = 'all'

// One fact, drawn the way the round draws it. Minus and divide read their
// tables backwards - the card dealt is what the answer comes to, and the sum
// is built up from it.
function card (op, n, dealt) {
  if (op === 'X') { return { dealt, level: n, top: dealt, answer: dealt * n } }
  if (op === '+') { return { dealt, level: n, top: dealt, answer: dealt + n } }
  if (op === '-') { return { dealt, level: n, top: dealt + n, answer: dealt } }
  return { dealt, level: n, top: dealt * n, answer: dealt }
}

// Every fact a screen practises, in order: a level's nine, or the whole
// table's.
//
// The whole table practises what the board tests, which leaves out the facts
// that teach nothing - anything times or plus one - so the tile's `all` means
// the same thing on both sides of the screen that asks which way in.
export function cards (op, level) {
  if (String(level) === WHOLE_TABLE) {
    // The board's row is the card dealt and its column is the level, which
    // is how the level screens name the same fact.
    return everyFact(op).map(fact => card(op, fact.b, fact.a))
  }
  const n = +String(level).substring(0, 1)
  const out = []
  for (let dealt = 1; dealt <= 9; dealt++) { out.push(card(op, n, dealt)) }
  return out
}

// Where the test is. The ninth tile's test is the whole-table board and a
// level's is its round, and two screens offer the way in - the one that asks
// which way, and the practice screen's Go to Test. They decided it
// separately once, disagreed, and Go to Test opened a level round for a
// level called all.
export function testPath (op, level) {
  return String(level) === WHOLE_TABLE
    ? '/gridcard/' + op
    : '/card/' + op + '/' + level
}

// Where the review of this sitting's misses is: the board, opened on them.
// Only the whole table keeps such a list.
export function reviewPath (op) {
  return '/gridcard/' + op + '/review'
}

// A fact is one card of one table, so 3x7 is the same fact whether it was met
// in level 3, in 3d, or in the whole table. The same key the fact weights
// use, which is what lets a level and the table share one set of grades.
export function keyOf (op, card) {
  return factKey(op, String(card.level), card.dealt)
}

// Which box a fact is in. Anything ungraded is red.
export function boxOf (all, op, card) {
  const box = all[keyOf(op, card)]
  return BOXES.indexOf(box) > -1 ? box : 'red'
}

// The cards of a level sitting in one box, shuffled, since a box studied in
// the same order every time is a box learned in order.
export function cardsIn (box, op, level, all) {
  const mine = cards(op, level).filter(card => boxOf(all, op, card) === box)
  for (let i = mine.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const swap = mine[i]
    mine[i] = mine[j]
    mine[j] = swap
  }
  return mine
}

// How many of a level's facts are in each box.
export function counts (op, level, all) {
  const out = { red: 0, orange: 0, green: 0 }
  cards(op, level).forEach(card => {
    out[boxOf(all, op, card)] += 1
  })
  return out
}

// Where a fact sits after it has been graded.
export function grade (name, op, card, box) {
  const all = boxes(name)
  all[keyOf(op, card)] = box
  saveBoxes(name, all)
  return all
}
