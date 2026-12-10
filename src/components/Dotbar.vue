<template>
  <div class="dotbar">
    <div class="dot-row" v-for="row, index in rows" :key="index">
      <div v-for="dot in row"
           v-bind:class="[dot <= count ? 'ball' : '', dot === count ? 'pop' : '', 'dot']">
      </div>
    </div>
  </div>
</template>

<script>
import { ROUND_TARGET } from '../lib/round'

// Two rows, not three. Nine to a row drew squares big enough to count at a
// glance, which is not what they are for: nobody counts them, they are
// watched filling. Half as tall gives the height to the two bars under
// them, which are the things actually read while answering.
//
// Fourteen and fourteen. The round was twenty-seven - three turns at each
// of the level's nine cards - which halves into thirteen and a half, and a
// row that stops one short reads as a square missing rather than as a
// round three nines long. The round gives way to the bar here and asks for
// twenty-eight.
const TOP_ROW = 14

const vm = {
  name: 'dots',
  computed: {
    // The squares as two rows of numbers, counting from one, so a square
    // knows whether the count has reached it without any arithmetic in the
    // template.
    rows () {
      const first = []
      const second = []
      for (let i = 1; i <= ROUND_TARGET; i++) {
        (i <= TOP_ROW ? first : second).push(i)
      }
      return [first, second]
    },
    count () {
      return this.$store.state.count
    }
  }
}

export default vm

</script>

<style lang="sass" scoped>
// Fourteen of these and their thirteen gaps come to the 290 the bars below
// are, so the squares, the clock and the best run all stand in one column.
$size: 17px
$gap: 4px
.dot
  width: $size
  height: $size
  border-radius: 3px
  border: 2px solid var(--line)
  background: var(--tile)
  box-sizing: border-box
.dot-row
  display: flex
  gap: $gap
  & + &
    margin-top: $gap
.dotbar
  width: 14 * $size + 13 * $gap
  margin: 0 auto
.ball
  background: var(--answer)
  border-color: var(--answer)
// The square that just filled. A right answer is twenty-eight of a round's
// twenty-eight events, and the only mark it left was a square quietly
// turning green, which is a thing noticed afterwards rather than a thing
// that happens. The jump is instant and only the settle is drawn, so the
// square is already big by the time the eye arrives; the dip under one on
// the way back is what keeps it from reading as a slow swell.
.pop
  animation: dot-pop 0.32s ease-out
@keyframes dot-pop
  0%
    transform: scale(1.5)
  62%
    transform: scale(0.94)
  100%
    transform: scale(1)
@media (prefers-reduced-motion: reduce)
  .pop
    animation: none
</style>
