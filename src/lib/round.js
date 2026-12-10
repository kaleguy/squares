// How long a round runs and how many right answers pass it.
//
// One shape, since the thirds came off the level menu: every level is the
// whole of its nine facts, three turns at each of them, against the same
// clock. The iOS app keeps a longer clock for spoken answers and scales the
// time back onto this one; there is no microphone here, so there is nothing
// to scale.

export const ROUND_SECONDS = 70

// Right answers needed to pass: every square of the dot bar.
//
// Twenty-eight, not the twenty-seven it was. Three turns at each of the
// level's nine cards came to twenty-seven, which is what the round asked
// for as long as the squares were drawn nine to a row over three rows.
// They are two rows of fourteen now, and a row that stops one short reads
// as a square missing rather than as a round that is three nines long. So
// the round is the bar: twenty-eight, which is those three turns and one
// more card on the end.
export const ROUND_TARGET = 28
