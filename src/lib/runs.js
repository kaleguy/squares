// How far the best run at each level ever got: the most right answers in a
// row, counted from the top of a round.
//
// A level is 28 right answers against the clock, and until the last one
// lands there is nothing to show for it: the score is a pass or nothing, so
// a round that got to 24 and then dropped a digit is recorded as the same
// as a round that got to none. This is the other half of that. It is a
// high-water mark rather than a score - it goes up and never down, and a
// miss leaves it where it stands - and it is what the bright bar above the
// clock is drawing.
//
// Mirrors the `_runs` key in Records.swift and the bests in Store.swift, so
// the two apps read each other.
//
// Shape: "<TitleCased name>_runs" -> { "<op><level>": squares }

import { titleCase } from './name'
import { ROUND_TARGET } from './round'

export function runKey (name) {
  return titleCase(name) + '_runs'
}

export function bestRuns (name) {
  return JSON.parse(localStorage.getItem(runKey(name))) || {}
}

export function saveBestRuns (name, runs) {
  localStorage.setItem(runKey(name), JSON.stringify(runs))
}

// The bests, with anything they have never seen counted from the passes.
//
// The bar is newer than the record it draws, and a level that has been
// passed was a run of the whole bar by definition. Filling those in is the
// difference between a player opening a level they have known for months
// and finding the bar empty, and finding it where they left it. Only keys
// the bests have never held are filled, so a mark can never be written down
// by a tally that has since moved on.
export function loadBestRuns (name, passCounts) {
  if (!name) { return {} }
  const kept = bestRuns(name)
  const counts = passCounts || {}
  const runs = {}
  let added = false
  Object.keys(kept).forEach(function (key) { runs[key] = kept[key] })
  Object.keys(counts).forEach(function (key) {
    if (runs[key] != null || !counts[key]) { return }
    runs[key] = ROUND_TARGET
    added = true
  })
  if (added) { saveBestRuns(name, runs) }
  return runs
}

// How far this run has got, if it is further than any before it. Written
// through as it happens rather than at the end of the round, because a run
// has no end: it stops at a wrong answer, or at the player putting the
// phone down, and both of those have to count.
export function noteRun (name, levelKey, count) {
  const best = bestRuns(name)
  const was = best[levelKey] || 0
  if (!name || count <= was) { return was }
  best[levelKey] = count
  saveBestRuns(name, best)
  return count
}
