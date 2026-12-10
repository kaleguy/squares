<template>
  <div class="page">
    <div class="card-screen">
      <div class="square-holder">
        <div class="clock-holder">
          <dots></dots>
          <div class="bars">
            <bestbar></bestbar>
            <timebar></timebar>
          </div>
        </div>
      </div>

      <div class="problem-row">
        <!-- The way out, and nothing else now. This column carried the
             clock's switch and the fact list beside it; practice is chosen
             before the card opens rather than switched into halfway
             through a round, so the switch has gone, and the fact list is
             going where practice is being rebuilt. -->
        <div class="problem-tools">
          <button type="button" class="tool-back" @click="back" aria-label="Back">
            <leftarrow width="46" tight></leftarrow>
          </button>
        </div>

        <div class="math" v-bind:class="errorStateClass">
          <div>{{num1}}</div>
          <div>{{visOperator}} {{num2}}</div>
          <div class="total">{{buffer}}</div>
        </div>

        <tickcounter @explain="tip = true"></tickcounter>
      </div>

      <numpad></numpad>
    </div>

    <scoretip v-if="tip" @close="tip = false"></scoretip>
    <misscard v-if="missed" :fact="missed"
              @practice="practice" @again="startOver"></misscard>
  </div>
</template>

<script>
import DotBar from './Dotbar'
import NumPad from './NumPad'
import TimeBar from './TImeBar'
import BestBar from './BestBar'
import TickCounter from './TickCounter'
import LeftArrow from './LeftArrow'
import ScoreTip from './ScoreTip'
import MissCard from './MissCard'
import { glyphFor } from '../lib/levels'

const vm = {
  name: 'testcard',
  components: {
    numpad: NumPad,
    dots: DotBar,
    timebar: TimeBar,
    bestbar: BestBar,
    tickcounter: TickCounter,
    leftarrow: LeftArrow,
    scoretip: ScoreTip,
    misscard: MissCard
  },
  data () {
    return {
      tip: false
    }
  },
  methods: {
    back: function () {
      this.$router.replace('/menu/' + this.operator)
    },
    // Go and practise the level instead of carrying on with the round.
    practice: function () {
      this.$store.commit('SETMISSED', null)
      this.$store.commit('CLEARERRORSTATE')
      this.$router.replace('/practice/' + this.operator + '/' + this.level)
    },
    // Another go at the level, from the top, starting on the fact that
    // ended the last one: being told the answer and then asked something
    // else is a poor way to be taught it.
    startOver: function () {
      const again = this.missed && this.missed.dealt
      this.$store.commit('SETMISSED', null)
      this.$store.commit('CLEARERRORSTATE')
      this.$store.commit('RESETALL')
      if (again != null) { this.$store.commit('REASK', { card: again }) }
    }
  },
  computed: {
    errorStateClass () {
      return this.$store.state.errorState ? 'error' : ''
    },
    missed () {
      return this.$store.state.missed
    },
    op () {
      return this.$store.state.currentLevel.op
    },
    // The card dealt is the answer for minus and divide, which read their
    // tables backwards, so what is shown first is built back up from it.
    num1 () {
      const card = this.$store.state.num1
      if (this.op === '-') { return card + +this.num2 }
      if (this.op === 'd') { return card * +this.num2 }
      return card
    },
    // The second operand comes from the level, not from the deck. The index
    // is a digit, or a digit and the d the records are kept under.
    num2 () {
      return this.$store.state.currentLevel.index.substring(0, 1)
    },
    buffer () {
      return this.$store.state.buffer
    },
    visOperator () {
      return glyphFor(this.operator)
    },
    operator () {
      return this.$route.params.operator || '+'
    },
    level () {
      return this.$route.params.level || '2'
    }
  },
  mounted () {
    const level = this.level
    const operator = this.operator
    this.$store.commit('RESETALL', { operator, level })
  }
}

export default vm
</script>

<style lang="sass">
.card-screen
  width: 358px
  margin: 0 auto
// Both side columns stand against the middle of the card rather than its
// top. They used to be a stack of three marks each, which filled the
// height; one mark and three boxes do not, and hung off the top edge with
// the air underneath.
.problem-row
  display: flex
  align-items: center
  justify-content: center
  gap: 20px
  padding-bottom: 4px
// Ten apart, not sixteen: at sixteen the three of them came to exactly the
// height of the card beside them, and the i finished flush against the top
// of the keypad.
.problem-tools
  display: flex
  flex-direction: column
  align-items: center
  width: 48px
.tool-back
  display: flex
  align-items: center
  justify-content: center
  width: 46px
  height: 44px
  padding: 0
  border: none
  background: transparent
  color: var(--ink)
  cursor: pointer
  DIV
    display: flex
    line-height: 0
// The numbers are the size they were; what came off is the air around them,
// and it went to the keys below. Three lines of 58 and the rule fit the sum
// in the card with the same gap above the first digit as below the last.
.math
  box-sizing: border-box
  width: 222px
  height: 200px
  padding: 7.5px 30px 0 30px
  border: 2px solid var(--line)
  border-radius: 8px
  box-shadow: 0 3px 0 var(--lip)
  background: var(--tile)
  color: var(--ink)
  font-size: 64px
  font-weight: 700
  font-variant-numeric: tabular-nums
  line-height: 58px
  overflow: hidden
  DIV
    height: 58px
    text-align: right
.total
  margin-top: 6px
  padding-top: 9px
  border-top: 6px solid var(--ink)
// The border turns red; the lip under it does not. The lip is a shadow, and
// a red one read as three more points of border along the bottom edge, which
// is the edge nearest the keys.
.math.error
  color: var(--miss)
  border-color: var(--miss)
  .total
    border-top-color: var(--miss)
.square-holder
  // The dots with their clock and the practice grid are different heights, so
  // the problem sat wherever the one on show happened to end. One slot of a
  // fixed height holds either, and it carries the gap down to the problem too,
  // which is why the row below adds none.
  //
  // The dots went from three rows to two, which gave up about sixty of it;
  // the two bars took twenty of that back by growing from eighteen to
  // twenty-eight, and the rest went to the keys.
  height: 130px
.clock-holder
  width: 340px
  height: 100%
  margin: 0 auto
  padding-top: 6px
  box-sizing: border-box
  display: flex
  flex-direction: column
  // The dots and the clock sit together just above the problem; the one
  // spring, above the dots, takes whatever the level does not need.
  > div:first-child
    margin-top: auto
  > div:last-child
    margin-top: 10px
    margin-bottom: 10px
// The clock, and the best run above it. Eight apart: close enough to read
// as one mark in two layers, far enough that the crown riding the top one
// is not sitting on the clock.
.bars
  display: flex
  flex-direction: column
  gap: 8px
  .timebar
    margin-bottom: 0
</style>
