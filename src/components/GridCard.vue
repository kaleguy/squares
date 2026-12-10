<template>
  <div class="page">
    <div class="grid-round">
      <!-- The switch and the counter flank the board, the way they flank the
           problem on a Steps card. The board is the tallest thing here, and
           the room beside it was empty. -->
      <div class="grid-top">
        <!-- Centred on the board rather than hung from its top edge. -->
        <!-- The way out, and nothing else. It stood over a switch that
             turned the board into a review of what had been missed, and a
             switch with no word on it is a switch nobody can be expected to
             read: the card about a missed fact offers that review by name,
             at the moment there is something to review.

             In a review it is the way back to the round rather than the way
             off the screen: a review is a side trip from a board that is
             still there to be finished. -->
        <div class="grid-tools" :style="{ height: boardSize + 'px' }">
          <button type="button" class="tool-back" @click="leave"
                  :aria-label="practising ? 'Back to the round' : 'Back'">
            <leftarrow width="46" tight></leftarrow>
          </button>
        </div>

        <div class="grid-middle" :style="{ width: boardSize + 'px' }">
          <div class="grid-nothing" v-if="practising && !practice.length"
               :style="{ height: boardSize + 'px' }">
            Review Missed goes over what you have got wrong at this table,
            each fact both ways round. Nothing has been missed yet this time
            round.
          </div>
          <div class="grid-board" v-else :style="{ '--gcell': cell + 'px' }">
            <div class="grid-row">
              <div class="grid-corner">{{visOperator}}</div>
              <div class="grid-head" v-for="c in side" :key="'c' + c">{{c}}</div>
            </div>
            <div class="grid-row" v-for="r in side" :key="'r' + r">
              <div class="grid-head">{{r}}</div>
              <div v-for="c in side" :key="'s' + r + '-' + c"
                   class="grid-square"
                   :class="squareClass(r, c)"></div>
            </div>
          </div>

          <!-- Practice is not timed, so there is no clock to show. Its room
               is kept, so that the problem and the keypad stay where they
               were when the switch moves. -->
          <div class="grid-clock" :class="{ hidden: practising }">
            <div class="grid-clock-fill"
                 :class="{ error: errorState }"
                 :style="{ width: clockWidth }"></div>
          </div>
        </div>

        <button type="button" class="grid-counter" @click="tip = true"
                :style="{ height: boardSize + 'px' }"
                :aria-label="remaining + ' seconds left. What the scores are.'">
          <div>{{practising ? ' ' : remaining}}</div>
          <div>{{recent[0] === undefined ? ' ' : recent[0]}}</div>
          <div>{{recent[1] === undefined ? ' ' : recent[1]}}</div>
        </button>
      </div>

      <!-- Nothing to answer shows nothing, but keeps its room: the keypad
           stays where it is when practice has nothing to drill. -->
      <div class="grid-problem" :class="{ error: errorState, blank: !current }">
        <span v-if="current">{{firstNum}} {{visOperator}} {{current.b}} =</span>
        <span class="grid-answer">{{buffer}}</span>
      </div>

      <keypad @digit="onDigit" @clear="clearBuffer"></keypad>
    </div>

    <scoretip v-if="tip" :seconds="200" @close="tip = false"></scoretip>
    <misscard v-if="missCard" :fact="missCard" practise-label="Review Missed"
              @practice="reviewMissed" @again="startOver"></misscard>

    <passcard v-if="passed"
              title="Full Board"
              :score="score"
              :detail="passDetail"
              :is-best="isBest"
              again="Again"
              @again="restart"
              @done="done"></passcard>
  </div>
</template>

<script>
import * as analytics from '../lib/analytics'
/* global playAudio */
// A Grid round: the whole table in one sitting, against a 200 second clock,
// with a square for every fact. A wrong answer halts the run on that fact
// until the right answer is given, and then starts it over, the way a missed
// card does in Steps. The switch beside the board drops out of the timing and
// into practice, which drills only what was missed lately.
import Keypad from './Keypad'
import PassCard from './PassCard'
import LeftArrow from './LeftArrow'
import ScoreTip from './ScoreTip'
import MissCard from './MissCard'
import { titleCase } from '../lib/name'
import {
  GRID_SECONDS, GRID_SIDE, shuffledFacts, firstOf, answerOf, factKey,
  factCounts, gridRecords, saveGridRecords, gridBest, reviewFacts
} from '../lib/grid'

const moment = require('moment')
// The board is the same size in both modes. Growing it for practice moved
// every square under the finger that had just tapped one.
const CELL = 22

const vm = {
  name: 'gridcard',
  components: {
    keypad: Keypad,
    passcard: PassCard,
    leftarrow: LeftArrow,
    scoretip: ScoreTip,
    misscard: MissCard
  },
  data () {
    return {
      tip: false,
      mode: 't',
      facts: [],
      dealt: 0,
      filled: {},
      missed: null,
      // The card about the fact just missed, while it is up.
      missCard: null,
      elapsed: 0,
      buffer: '',
      passed: false,
      score: 0,
      isBest: false,
      side: GRID_SIDE,
      timer: null,
      // The wrong answer is left on show. The next digit pressed clears it,
      // as it does on a Steps card.
      clearOnNextPress: false,
      // Practice: the facts to drill, both ways round, and how each stands.
      practice: [],
      practiceIndex: 0,
      right: {},
      wrong: {}
    }
  },
  methods: {
    // Back to an empty board and a full clock, with the facts in a new
    // order - one that does not open on the fact now on show. A run starts
    // over when the fact it halted on is answered, and asking that same fact
    // again as the first of the new run is asking what was just answered.
    // The table holds every fact once, so moving the opener to the back is
    // the whole of it.
    reset: function () {
      this.clearTimers()
      const showing = this.current
      this.facts = shuffledFacts(this.op)
      if (showing && this.facts.length > 1 &&
          this.facts[0].a === showing.a && this.facts[0].b === showing.b) {
        this.facts.push(this.facts.shift())
      }
      this.dealt = 0
      this.filled = {}
      this.missed = null
      this.clearOnNextPress = false
      this.elapsed = 0
      this.buffer = ''
      this.passed = false
      const me = this
      this.timer = window.setInterval(function () { me.tick() }, 1000)
    },
    clearTimers: function () {
      if (this.timer) { window.clearInterval(this.timer); this.timer = null }
    },
    tick: function () {
      if (this.mode !== 't') { return }
      this.elapsed += 1
      // Out of time is not a miss: nothing was got wrong, so nothing is
      // marked. The run simply starts again.
      if (this.elapsed >= GRID_SECONDS) { this.reset() }
    },
    restart: function () {
      this.reset()
    },
    // Another go at the table, from an empty board, starting on the fact
    // that halted the last one: being told an answer and then asked
    // something else is a poor way to be taught it.
    startOver: function () {
      const again = this.missCard
      this.missCard = null
      this.reset()
      if (!again) { return }
      const at = this.facts.findIndex(f => f.a === again.dealt && f.b === again.bottom)
      if (at > 0) { this.facts.unshift(this.facts.splice(at, 1)[0]) }
    },
    // The other way on from that card: drill what this sitting has missed.
    reviewMissed: function () {
      this.missCard = null
      this.setMode('p')
    },
    setMode: function (next) {
      if (next === this.mode) { return }
      this.mode = next
      this.buffer = ''
      this.clearOnNextPress = false
      this.missed = null
      this.missCard = null
      if (next === 'p') {
        this.clearTimers()
        this.practice = reviewFacts(this.op, this.$store.state.boardMisses)
        this.practiceIndex = 0
        this.right = {}
        this.wrong = {}
      } else {
        this.reset()
      }
    },
    done: function () {
      this.$router.replace('/menu/' + this.op)
    },
    leave: function () {
      if (this.practising) { this.setMode('t'); return }
      this.$router.replace('/menu/' + this.op)
    },
    // Timing: filled green as the facts come good, and red on the one the run
    // went wrong at. Practice: amber for a fact waiting to be drilled, then
    // green or red for how it has just been answered.
    squareClass: function (r, c) {
      const fact = { a: r, b: c }
      if (!factCounts(this.op, fact)) { return 'skip' }
      const key = factKey(fact)
      if (this.practising) {
        if (this.right[key]) { return 'done' }
        if (this.wrong[key]) { return 'missed' }
        return this.pending[key] ? 'pending' : ''
      }
      if (this.missed && this.missed.a === r && this.missed.b === c) { return 'missed' }
      return this.filled[key] ? 'done' : ''
    },
    onDigit: function (num) {
      if (!this.current) { return }
      if (this.clearOnNextPress) { this.buffer = ''; this.clearOnNextPress = false }
      if (this.buffer.length >= 2) { return }
      this.buffer += num
      this.check()
    },
    clearBuffer: function () {
      this.buffer = ''
      this.clearOnNextPress = false
    },
    check: function () {
      const fact = this.current
      if (!fact) { return }
      const total = answerOf(this.op, fact)
      const entered = +this.buffer
      // A two digit answer needs its second digit before it is judged.
      if (entered < 10 && total > 9) { return }

      if (this.practising) {
        // Nothing is timed and nothing is lost here. A right answer greens
        // that square and moves on; a wrong one reds it and waits, and the
        // whole list comes round again either way.
        if (entered === total) {
          this.$delete(this.wrong, factKey(fact))
          this.$set(this.right, factKey(fact), true)
          this.buffer = ''
          this.practiceIndex = (this.practiceIndex + 1) % this.practice.length
        } else {
          this.$delete(this.right, factKey(fact))
          this.$set(this.wrong, factKey(fact), true)
          this.clearOnNextPress = true
        }
        return
      }

      if (entered === total) {
        this.$set(this.filled, factKey(fact), true)
        this.dealt += 1
        this.buffer = ''
        if (Object.keys(this.filled).length === this.facts.length) { this.finish() }
      } else {
        // The run halts here and says what the fact was, the way a level's
        // round does. It used to redden the answer in place and wait for the
        // right one, which told the learner that something was wrong and
        // nothing about what was right.
        this.missed = fact
        this.clearOnNextPress = true
        this.$store.commit('ADDBOARDMISS', { fact: fact })
        this.missCard = {
          op: this.op,
          dealt: fact.a,
          top: firstOf(this.op, fact),
          bottom: fact.b,
          typed: entered,
          answer: total
        }
        if (this.timer) { window.clearInterval(this.timer); this.timer = null }
      }
    },
    // The board is full. Score what is left of the clock, keep it if it is
    // this table's best, and say so.
    finish: function () {
      this.clearTimers()
      this.score = Math.max(0, GRID_SECONDS - this.elapsed)
      playAudio('yay')
      const name = this.$store.state.username
      if (name) {
        const all = gridRecords(name)
        this.isBest = this.score > gridBest(name, this.op, GRID_SECONDS)
        const mine = all[this.op] || {}
        mine[moment().format('YYYY-MM-DD-HH-mm-ss')] = this.elapsed
        all[this.op] = mine
        saveGridRecords(name, all)
      }
      this.passed = true
      this.$store.commit('SETJUSTWON', { key: this.op + 'all' })
      analytics.capture('board filled', {
        operator: this.op,
        seconds: this.elapsed,
        score: this.score,
        best: this.isBest
      })
    }
  },
  computed: {
    op () {
      return this.$route.params.operator || '+'
    },
    // Opened on the review of what this sitting has missed, rather than on
    // a new board against the clock.
    reviewing () {
      return /\/review$/.test(this.$route.path)
    },
    practising () {
      return this.mode === 'p'
    },
    // A wrong answer reddens the problem as well as its square, the way a
    // missed card does, so the mistake is read where it was made.
    errorState () {
      if (this.practising) {
        return !!(this.current && this.wrong[factKey(this.current)])
      }
      return !!this.missed
    },
    cell () {
      return CELL
    },
    boardSize () {
      return this.cell * (GRID_SIDE + 1)
    },
    pending () {
      const marks = {}
      this.practice.forEach(f => { marks[factKey(f)] = true })
      return marks
    },
    current () {
      if (this.practising) {
        if (!this.practice.length) { return null }
        return this.practice[this.practiceIndex % this.practice.length]
      }
      return this.dealt < this.facts.length ? this.facts[this.dealt] : null
    },
    firstNum () {
      return this.current ? firstOf(this.op, this.current) : ''
    },
    remaining () {
      return Math.max(0, GRID_SECONDS - this.elapsed)
    },
    // The scores of the two most recent rounds at this table.
    recent () {
      if (!this.username) { return [] }
      const mine = gridRecords(this.username)[this.op] || {}
      return Object.keys(mine).sort().reverse()
        .map(d => Math.max(0, GRID_SECONDS - mine[d]))
    },
    clockWidth () {
      const done = Math.min(1, this.elapsed / GRID_SECONDS)
      return Math.round(this.boardSize * done) + 'px'
    },
    passDetail () {
      const taken = GRID_SECONDS - this.score
      const mm = Math.floor(taken / 60)
      const ss = taken % 60
      return 'All ' + this.facts.length + ' facts in ' + mm + ':' + (ss < 10 ? '0' : '') + ss
    },
    visOperator () {
      if (this.op === 'd') { return '÷' }
      if (this.op === 'X') { return '×' }
      if (this.op === '-') { return '−' }
      return this.op
    },
    username () {
      return titleCase(this.$store.state.username)
    }
  },
  mounted () {
    if (!this.username) {
      this.$router.replace('/')
      return
    }
    // A sitting is one visit to the board for a round: what was missed on
    // the way in last time is not what is wanted now. A review is the same
    // sitting seen again - it is opened to go over that very list - so it
    // keeps it.
    if (this.reviewing) {
      this.facts = shuffledFacts(this.op)
      this.mode = 'p'
      this.practice = reviewFacts(this.op, this.$store.state.boardMisses)
      this.practiceIndex = 0
      this.right = {}
      this.wrong = {}
      return
    }
    this.$store.commit('CLEARBOARDMISSES')
    this.reset()
  },
  beforeDestroy () {
    this.clearTimers()
  }
}

export default vm
</script>

<style lang="sass">
.grid-round
  width: 360px
  margin-left: auto
  margin-right: auto
.grid-top
  display: flex
  align-items: flex-start
  justify-content: center
  gap: 12px
  margin-bottom: 12px
.grid-tools
  display: flex
  flex-direction: column
  align-items: center
  justify-content: center
  gap: 10px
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
.grid-toggle
  position: relative
  width: 40px
  height: 80px
  margin: 0
.grid-toggle-rot
  position: absolute
  width: 80px
  height: 40px
  left: 50%
  top: 50%
  transform: translate(-50%, -50%) rotate(90deg)
.grid-counter
  display: flex
  flex-direction: column
  justify-content: center
  gap: 8px
  width: 48px
  padding: 0
  border: none
  background: transparent
  font-family: inherit
  cursor: pointer
  DIV
    box-sizing: border-box
    width: 44px
    height: 44px
    border: 2px solid var(--line)
    border-radius: 8px
    box-shadow: 0 2px 0 var(--lip)
    background: var(--tile)
    color: var(--ink)
    font-size: 18px
    font-weight: 700
    line-height: 40px
    text-align: center
.grid-nothing
  display: flex
  align-items: center
  justify-content: center
  box-sizing: border-box
  padding: 0 8px
  color: var(--ink)
  font-size: 17px
  line-height: 1.35
  text-align: center
.grid-board
  margin: 0 auto
.grid-row
  display: flex
.grid-corner, .grid-head
  display: flex
  align-items: center
  justify-content: center
  box-sizing: border-box
  width: var(--gcell)
  height: var(--gcell)
  font-size: 13px
  font-weight: 700
  line-height: 1
.grid-corner
  background: var(--ink)
  color: var(--tile)
  font-size: 15px
.grid-head
  background: var(--operand)
  color: #1A2744
.grid-square
  box-sizing: border-box
  width: calc(var(--gcell) - 2px)
  height: calc(var(--gcell) - 2px)
  margin: 1px
  border: 1.5px solid var(--line)
  border-radius: 2px
  background: var(--tile)
  &.done
    border-color: var(--answer)
    background: var(--answer)
  &.missed
    border-color: var(--miss)
    background: var(--miss)
  &.pending
    border-color: var(--operand)
    background: var(--operand)
  // The ones the table leaves out: there, but not in play.
  &.skip
    border-color: var(--track)
    background: var(--track)
.grid-clock
  height: 18px
  margin: 10px 0 0
  background: var(--track)
  &.hidden
    visibility: hidden
.grid-clock-fill
  height: 100%
  width: 0
  background: var(--answer)
  &.error
    background: var(--miss)
.grid-problem
  display: flex
  align-items: center
  justify-content: center
  gap: 10px
  box-sizing: border-box
  width: 300px
  height: 76px
  margin: 0 auto 8px
  border: 2px solid var(--line)
  border-radius: 8px
  box-shadow: 0 3px 0 var(--lip)
  background: var(--tile)
  color: var(--ink)
  font-size: 44px
  font-weight: 700
  font-variant-numeric: tabular-nums
  line-height: 1
  &.error
    color: var(--miss)
    border-color: var(--miss)
    box-shadow: 0 3px 0 var(--miss)
  &.blank
    visibility: hidden
.grid-answer
  min-width: 54px
  text-align: left
</style>
