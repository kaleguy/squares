<template>
  <!-- Practice: the three boxes of a level and what is in them.
       Modelled on the trays in the kana app. The boxes are the whole of the
       scheduling - a fact is in one of them, and tapping one deals its
       cards. A fact nobody has graded is in the red box, so a level opens
       with all nine of them there and the other two empty. -->
  <div class="page">
    <div class="practice-screen">
      <levelhead :operator="operator" :level="level" :back="false"></levelhead>

      <h1 class="practice-title">Practice Mode</h1>
      <p class="practice-note">Tap a tray. You will get a set of flash cards.
        Touch a card to flip. Mark a card red, orange or green depending on
        how confident you are.</p>

      <div class="tray-list">
        <!-- The number is all a tray says: what the colours mean is said
             once, above, rather than three times over on the trays. -->
        <button type="button" class="tray" v-for="box in boxes" :key="box"
                :style="{ background: color(box), color: ink(box) }"
                @click="open(box)"
                :aria-label="label(box)">{{counts[box]}}</button>
      </div>

      <!-- The way on from practice is the round, so it has the row to
           itself and the app's filled face: the two under it are things to
           do instead of going, and a reader picking one button off this
           screen should pick this one. -->
      <button type="button" class="to-test main" @click="test">Go to Test</button>

      <!-- The table, and - at the whole table, which is the only one that
           keeps such a list - a review of what this sitting has missed.
           Side by side, since the screen has no room for another
           full-width row. -->
      <div class="practice-row">
        <button type="button" class="to-test" :class="{ half: whole }"
                @click="table">{{tableName}}</button>
        <button type="button" class="to-test half" v-if="whole"
                @click="review">Review Missed</button>
      </div>

      <!-- The way out, at the foot with the rest of the chrome rather than
           in the head beside the operator, where it read as part of the
           heading. -->
      <button type="button" class="foot-back" @click="choice" aria-label="Back">
        <leftarrow width="46" tight></leftarrow>
      </button>
    </div>
  </div>
</template>

<script>
import LevelHead from './LevelHead'
import LeftArrow from './LeftArrow'
import {
  BOXES, BOX_COLORS, BOX_INK, WHOLE_TABLE, counts, testPath, reviewPath
} from '../lib/practice'

const vm = {
  name: 'practice',
  components: { levelhead: LevelHead, leftarrow: LeftArrow },
  methods: {
    choice () {
      this.$router.replace('/choice/' + this.operator + '/' + this.level)
    },
    test () {
      this.$router.replace(testPath(this.operator, this.level))
    },
    review () {
      this.$router.replace(reviewPath(this.operator))
    },
    // The facts themselves, laid out and answered. They used to be behind
    // an i on the card, in the middle of a timed round, which is the one
    // moment nobody wants to stop and read a table.
    table () {
      this.$router.replace(this.whole
        ? '/gridfacts/' + this.operator
        : '/facts/' + this.operator + '/' + this.level)
    },
    open (box) {
      this.$router.replace('/cards/' + this.operator + '/' + this.level + '/' + box)
    },
    color (box) {
      return BOX_COLORS[box]
    },
    ink (box) {
      return BOX_INK[box]
    },
    label (box) {
      const n = this.counts[box]
      return box + ', ' + n + (n === 1 ? ' card' : ' cards')
    }
  },
  computed: {
    boxes () {
      return BOXES
    },
    // The ninth tile practises the whole table rather than a level.
    whole () {
      return this.level === WHOLE_TABLE
    },
    // What the table is called, in the words it is called by: a times table
    // and an addition table, not a Times table and a Plus table.
    tableName () {
      if (this.operator === 'X') { return 'Times Table' }
      if (this.operator === '+') { return 'Addition Table' }
      if (this.operator === '-') { return 'Subtraction Table' }
      return 'Division Table'
    },
    counts () {
      return counts(this.operator, this.level, this.$store.state.practiceBoxes)
    },
    operator () {
      return this.$route.params.operator || '+'
    },
    level () {
      return this.$route.params.level || '2'
    }
  },
  mounted () {
    if (!this.$store.state.username) { this.$router.replace('/') }
  }
}

export default vm
</script>

<style lang="sass" scoped>
.foot-back
  display: flex
  align-items: center
  justify-content: center
  width: 52px
  height: 52px
  margin: 22px auto 0
  padding: 0
  border: none
  background: transparent
  cursor: pointer
  DIV
    display: flex
    line-height: 0
.practice-screen
  width: 342px
  margin: 0 auto
.practice-title
  margin: 0 0 10px
  text-align: left
  font-size: 30px
  font-weight: 700
  line-height: 1.1
  color: var(--ink)
.practice-note
  margin: 0 0 14px
  text-align: left
  font-size: 18px
  font-weight: 400
  line-height: 1.4
  color: var(--ink)
.tray-list
  display: flex
  flex-direction: column
  gap: 10px
.practice-row
  display: flex
  gap: 10px
  margin-top: 10px
.to-test
  box-sizing: border-box
  width: 342px
  height: 62px
  margin-top: 14px
  padding: 0
  border: 2px solid var(--line)
  border-radius: 8px
  box-shadow: 0 3px 0 var(--lip)
  background: var(--tile)
  color: var(--ink)
  font-family: inherit
  font-size: 30px
  font-weight: 700
  cursor: pointer
  user-select: none
  &:active
    transform: translateY(2px)
    box-shadow: 0 1px 0 var(--lip)
// Half the row, less the gap, when two of them share it.
.to-test.half
  width: 166px
  margin-top: 0
  padding: 0 6px
  font-size: 21px
  white-space: nowrap
.practice-row .to-test
  margin-top: 0
// The app's filled face, for the one button on the screen worth picking.
.to-test.main
  background: var(--ink)
  color: var(--tile)
.tray
  box-sizing: border-box
  width: 342px
  height: 74px
  padding: 0
  border: 2px solid var(--line)
  border-radius: 8px
  box-shadow: 0 3px 0 var(--lip)
  font-family: inherit
  font-size: 44px
  font-weight: 700
  line-height: 1
  cursor: pointer
  user-select: none
  &:active
    transform: translateY(2px)
    box-shadow: 0 1px 0 var(--lip)
</style>
