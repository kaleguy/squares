<template>
  <div>
    <keypad @digit="onDigit" @clear="clear"></keypad>
    <passcard v-if="passed"
              title="Level Passed"
              :score="score"
              :detail="passDetail"
              :is-best="isBest"
              @done="done"></passcard>
  </div>
</template>


<script>
  import * as analytics from '../lib/analytics'
  /* global playAudio */
  import Keypad from './Keypad'
  import PassCard from './PassCard'
  import { levelsKey } from '../lib/name'
  import { countPass } from '../lib/passes'
  import { noteRun } from '../lib/runs'
  import { ROUND_TARGET, ROUND_SECONDS } from '../lib/round'
  import { noteFact } from '../lib/facts'

  const moment = require('moment')
  const keyBus = {
    key: ''
  }
  document.onkeypress = function (e) {
    keyBus.key = e.key
  }
  const vm = {
    name: 'numpad',
    components: {
      keypad: Keypad,
      passcard: PassCard
    },
    props: {},
    data () {
      return {
        passed: false,
        score: 0,
        isBest: false,
        passDetail: ''
      }
    },
    methods: {
      best: function (levelRecord) {
        if (!levelRecord) { return 0 }
        const times = Object.values(levelRecord).map(Number).filter(n => !isNaN(n))
        if (!times.length) { return 0 }
        return Math.max(0, 70 - times.sort((a, b) => a - b)[0])
      },
      done: function () {
        this.passed = false
        this.$router.replace('/menu/' + this.op)
      },
      recordPass: function (levelKey) {
        // The tally first, and apart from the record below: a miss throws
        // the level's scores away, and must not throw this away with them.
        this.$store.commit('SETPASSCOUNT',
          { key: levelKey, count: countPass(this.username, levelKey) })
        const time = this.$store.state.ticks
        const recordKey = levelsKey(this.username)
        let record = JSON.parse(localStorage.getItem(recordKey))
        if (!record) { record = {} }
        // What the round just passed was worth, and whether it beat the best.
        this.score = Math.max(0, ROUND_SECONDS - time)
        this.isBest = this.score > this.best(record[levelKey])
        this.passDetail = ROUND_TARGET + ' answers in ' + time +
          (time === 1 ? ' second' : ' seconds')
        let levelRecord = record[levelKey]
        if (!levelRecord) {
          levelRecord = {}
          record[levelKey] = levelRecord
        }
        // With no hour in it, two rounds an hour apart to the minute and
        // second overwrote each other, and the later one was lost.
        let dateKey = moment().format('YYYY-MM-DD-HH-mm-ss')
        levelRecord[dateKey] = time
        localStorage.setItem(recordKey, JSON.stringify(record))
      },
      submit: function () {
      },
      warn: function (message, event) {
      },
      clear: function () {
        this.$store.commit('CLEARBUFFER')
      },
      onDigit: function (num) {
        if (this.$store.state.errorState) {
          this.$store.commit('CLEARERRORSTATE')
        }
        this.$store.commit('ADDTOBUFFER', {num})
        return this.checkTotal()
      },
      menu: function () {
        this.$router.replace('/menu/' + this.op)
      },
      // The first line of the sum as the card draws it. Minus and divide
      // read their tables backwards - the card dealt is what the answer
      // comes to, and the sum is built up from it.
      shownNum1Of: function (card, n) {
        if (this.op === '-') { return card + n }
        if (this.op === 'd') { return card * n }
        return card
      },
      checkTotal: function () {
        // The level's own number is one side of every fact; the card dealt
        // is the other. Minus and divide read their tables backwards - the
        // card is shown as the answer and the sum built up from it - so for
        // those two the card dealt is what the answer comes to. This used to
        // assemble a sum out of two operands and an operation and eval it,
        // from when the counting level dealt its own pair; nothing deals a
        // pair any more.
        const level = this.$store.state.currentLevel
        const card = +this.$store.state.num1
        const n = +level.index.substring(0, 1)
        let total = card
        if (this.op === 'X') { total = card * n }
        if (this.op === '+') { total = card + n }
        const buffer = this.$store.state.buffer
        if (buffer < 10 && total > 9) {
          return
        }
        if (+total === +buffer) {
          noteFact(this.username, this.op, level.index, card, true)
          this.$store.commit('INCCOUNT')
          this.$store.commit('RESET')
          const count = this.$store.state.count
          const levelKey = this.op + level.index
          // The high-water mark, if this run has just passed it. Written
          // as it happens: a run has no end to write it at, it just stops.
          if (count > (this.$store.state.bestRuns[levelKey] || 0)) {
            this.$store.commit('SETBESTRUN',
              { key: levelKey, count: noteRun(this.username, levelKey, count) })
          }
          if (+count === ROUND_TARGET) {
            this.$store.commit('SETPASS', {key: levelKey})
            this.$store.commit('SETJUSTWON', {key: levelKey})
            this.recordPass(levelKey)
            analytics.capture('level passed', {
              operator: this.op,
              level: level.index,
              seconds: this.$store.state.ticks,
              score: this.score,
              best: this.isBest,
              spoken: false
            })
            playAudio('yay')
            this.passed = true
          } else {
          }
        } else {
          noteFact(this.username, this.op, level.index, card, false)
          // What the fact was, held while the card about it is up: the
          // round starts over behind it, and by the time the card is read
          // the deck has moved on.
          this.$store.commit('SETMISSED', {
            missed: {
              op: this.op,
              dealt: card,
              top: this.shownNum1Of(card, n),
              bottom: n,
              typed: +buffer,
              answer: +total
            }
          })
          // The round starts again from the top, which is what the mistake
          // costs. It used to cost the level as well - the green off the
          // tile and the scores with it - which made going back to a level
          // already won a thing to lose rather than a thing to do. What
          // has been won stays won.
          this.$store.commit('SETERRORSTATE')
        }
      }
    },
    mounted () {
      if (!this.username) {
        this.$router.replace('/')
      }
    },
    computed: {
      op () {
        return this.$store.state.currentLevel.op
      },
      username () {
        return this.$store.state.username
      },
      errorState () {
        return this.$store.state.errorState
      }
    }
  }

  export default vm

</script>

<!-- Add "scoped" attribute to limit CSS to this component only -->
