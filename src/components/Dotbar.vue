<template>
  <div class="dotbar">
    <div class="dot-row" v-for="row, index in rows" :key="index">
      <div v-for="dot in row"
           v-bind:class="[dot <= count ? 'ball' : '', 'dot']">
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
// Twenty-seven is nine facts three times each, so it does not halve: the
// top row takes fourteen and the second the thirteen that are left. The
// row that comes up one short is the lower one, which is also the one that
// is still filling, so the short end is where the eye already is.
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
</style>
