// How many times each level has been passed, all time.
//
// Kept apart from the level records, which hold the scores. A score is a
// best and this is a tally, and the two want different lives: passing a
// level is a thing that happened, and nothing later unhappens it.
//
// Mirrors the `_passes` key in Records.swift and the tally in Store.swift,
// so the two apps read each other.
//
// Shape: "<TitleCased name>_passes" -> { "<op><level>": times passed }

import { titleCase, levelsKey } from './name'

export function passKey (name) {
  return titleCase(name) + '_passes'
}

export function passCounts (name) {
  return JSON.parse(localStorage.getItem(passKey(name))) || {}
}

export function savePassCounts (name, counts) {
  localStorage.setItem(passKey(name), JSON.stringify(counts))
}

// The tally, with anything it has never seen counted from the scores.
//
// The tally is newer than the records, and a record keeps one dated entry
// per pass, so a level played before there was a tally can say how many
// times it was passed. That is the best there is for a record already in a
// browser, and it is better than starting everybody at nothing. Only the
// keys the tally has never held are filled, so a count can never be written
// down by a record the scores have since lost.
export function loadPassCounts (name) {
  if (!name) { return {} }
  const kept = passCounts(name)
  const records = JSON.parse(localStorage.getItem(levelsKey(name))) || {}
  const tally = {}
  let added = false
  Object.keys(kept).forEach(function (key) { tally[key] = kept[key] })
  Object.keys(records).forEach(function (key) {
    if (tally[key] != null) { return }
    tally[key] = Object.keys(records[key] || {}).length
    added = true
  })
  if (added) { savePassCounts(name, tally) }
  return tally
}

// One more pass on the tally, written through to storage.
export function countPass (name, levelKey) {
  if (!name) { return 0 }
  const counts = passCounts(name)
  const next = (counts[levelKey] || 0) + 1
  counts[levelKey] = next
  savePassCounts(name, counts)
  return next
}
