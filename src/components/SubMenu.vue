<template>
  <div class="page">
    <div class="level-screen">
      <div class="level-head">
        <!-- The operator says which table this is better than a name does,
             so it takes the middle of the row. The empty box on the right
             keeps the room the points ball used to take, so the glyph stays
             over the middle of the levels. -->
        <div class="v-operator"><span>{{glyph}}</span></div>
      </div>

      <!-- Nine tiles, three to a row: the eight levels, and the whole table
           in the corner they end at. Every tile is a whole level; a third of
           a level is a smaller thing to pass than the screen made it look,
           and three of them in front of every level made a table read as
           twenty-four things to learn rather than eight. -->
      <div class="level-grid">
        <button type="button" v-for="level in levels" :key="level"
                class="level-tile" :class="{ passed: passed(level) }"
                @click="goto(level)"
                :aria-label="name + ' ' + level.charAt(0) + said(passes(level))"
          ><span class="level-digit">{{level.charAt(0)}}</span
          ><crown v-if="passes(level)" class="level-crown"
                  v-bind:class="{ landing: won === operator + level }"
                  :count="passes(level)"
                  :hole="passed(level) ? 'var(--answer)' : 'var(--tile)'"></crown
        ></button>
        <button type="button" class="level-tile" :class="{ passed: tableCount > 0 }"
                @click="table"
                :aria-label="'The whole table' + said(tableCount)"
          ><span class="level-digit">all</span
          ><crown v-if="tableCount" class="level-crown"
                  v-bind:class="{ landing: won === operator + 'all' }"
                  :count="tableCount"
                  :hole="tableCount ? 'var(--answer)' : 'var(--tile)'"></crown
        ></button>
      </div>

      <!-- The way out, at the foot with the rest of the chrome rather than
           in the head beside the operator, where it read as part of the
           heading. A level menu is as far in as the app goes without being
           inside a round, so the way out of it is the way home. -->
      <div class="level-foot">
        <button type="button" class="level-home" @click="menu" aria-label="Menu">
          <svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"
               aria-hidden="true" focusable="false">
            <path d="M12 3 2.5 11.2h2.6V21h5.1v-5.6h3.6V21h5.1v-9.8h2.6L12 3z"/>
          </svg>
        </button>
      </div>
    </div>

    <!-- Outside the centred column: the page centres what is on it, and a
         total that moves with the tiles is a thing to go looking for. In the
         corner it is always the same corner. Small and grey on purpose - it
         is not a target and nothing is scored off it. -->
    <div class="level-clock" :aria-label="'Time on this table'">{{clock}}</div>
  </div>
</template>

<script>
import LeftArrow from './LeftArrow'
import Crown from './Crown'
import { titleCase } from '../lib/name'
import { gridRecords } from '../lib/grid'
import { WHOLE_TABLE } from '../lib/practice'
import { MENU_LEVELS, OPERATORS, glyphFor } from '../lib/levels'
import { readout, seconds } from '../lib/study'

const vm = {
  name: 'submenu',
  components: {
    leftarrow: LeftArrow,
    crown: Crown
  },
  data () {
    // Read back once a second, since the clock it comes from runs whether
    // this screen is looking or not.
    // `won` is the tile this screen was returned to with: the level just
    // passed, whose crown is a number higher than it was, or new
    // altogether. It is read once, here, and the store's copy cleared with
    // it, so coming back to the menu later is a quiet screen again.
    return { total: 0, ticker: null, won: null }
  },
  methods: {
    menu () {
      this.$router.replace('/main/')
    },
    goto (level) {
      this.$router.replace('/choice/' + this.operator + '/' + level)
    },
    table () {
      this.$router.replace('/choice/' + this.operator + '/' + WHOLE_TABLE)
    },
    passed (level) {
      return !!this.$store.state.passedLevels[this.operator + level]
    },
    // The crown's number: how many times this level has been passed, all
    // time. Nothing is drawn until it has been passed once - a crown saying
    // nought is a crown saying nothing.
    passes (level) {
      return this.$store.state.passCounts[this.operator + level] || 0
    },
    // What the crown says, for a reader who cannot see it.
    said (count) {
      if (!count) { return '' }
      return count === 1 ? ', passed once' : ', passed ' + count + ' times'
    }
  },
  computed: {
    levels () {
      return MENU_LEVELS
    },
    operator () {
      return this.$route.params.operator || '+'
    },
    glyph () {
      return glyphFor(this.operator)
    },
    name () {
      const found = OPERATORS.filter(op => op.id === this.operator)[0]
      return found ? found.name : this.operator
    },
    // The whole table is never passed, only filled, so its tile goes green
    // on the first finished board - the same thing the ninth square on the
    // operator menu says. Its crown counts the boards finished; a board is
    // only ever added to the record, never taken away, so the count of
    // them is already a tally.
    tableCount () {
      const board = gridRecords(this.$store.state.username)[this.operator]
      return board ? Object.keys(board).length : 0
    },
    username () {
      return titleCase(this.$store.state.username)
    },
    // How long has gone into this table, all time, counting the visit open
    // now. The clock itself is kept in lib/study.js, where the router winds
    // it on; this only reads it.
    clock () {
      return readout(this.total)
    }
  },
  mounted () {
    this.won = this.$store.state.justWon
    if (this.won) { this.$store.commit('SETJUSTWON', null) }
    if (!this.username) {
      this.$router.replace('/')
      return
    }
    const me = this
    const read = function () {
      me.total = seconds(me.operator, me.$store.state.username)
    }
    read()
    this.ticker = window.setInterval(read, 1000)
  },
  beforeDestroy () {
    if (this.ticker) { window.clearInterval(this.ticker) }
  }
}

export default vm
</script>

<style lang="sass" scoped>
.level-screen
  width: 342px
.level-head
  display: flex
  align-items: center
  gap: 4px
  width: 342px
  // Room for the tallest glyph to clear the levels: the divide sign hangs
  // lowest. The same height is left empty below the grid by .level-foot, so
  // what the page centres is the grid of levels, not the head and the grid.
  height: 94px
  box-sizing: border-box
// What the operator hangs above its own head block. The sign is drawn at
// 140 in a box of 74 and is not clipped, so the ink on the screen starts
// higher than the block does. The page centres the blocks, but what reads
// as the margin at the top of the page is the ink, so the foot gives the
// same back and the two margins come out level.
.level-foot
  display: flex
  justify-content: center
  align-items: flex-start
  height: 76px
  padding-top: 22px
.level-home
  display: flex
  align-items: center
  justify-content: center
  box-sizing: border-box
  width: 52px
  height: 52px
  padding: 0
  border: 2px solid var(--line)
  border-radius: 26px
  box-shadow: 0 3px 0 var(--lip)
  background: var(--answer)
  color: #fff
  cursor: pointer
  &:active
    transform: translateY(2px)
    box-shadow: 0 1px 0 var(--lip)
.level-clock
  position: fixed
  left: 24px
  bottom: 16px
  font-size: 15px
  font-weight: 400
  font-variant-numeric: tabular-nums
  color: var(--muted)
.v-operator
  flex: 1
  display: flex
  align-items: center
  justify-content: center
  height: 74px
  font-size: 140px
  // The sign is drawn heavy here, the way it is on the menu before this
  // one. It used to inherit the weight from a wrapper that is gone, and
  // came out in the book weight: a thin sign over nine heavy digits.
  font-weight: 700
  line-height: 1
  cursor: default
  pointer-events: none
  SPAN
    display: block
    line-height: 1
    transform: translateY(-11px)
// Nine tiles with a digit each have room the four big signs on the menu
// before them do not, and this screen was mostly paper: the tiles take some
// of it, and the digits take the tiles.
.level-grid
  display: grid
  grid-template-columns: repeat(3, 106px)
  gap: 12px
  justify-content: center
.level-tile
  position: relative
  box-sizing: border-box
  width: 106px
  height: 106px
  padding: 0 6px
  border: 2px solid var(--line)
  border-radius: 8px
  box-shadow: 0 3px 0 var(--lip)
  background: var(--tile)
  color: var(--ink)
  font-family: inherit
  // Sixty-six, not the seventy-four the iOS app sets. Atkinson is a wider
  // face than the Avenir the port falls back to, and at the same size its
  // "all" took 87 of the tile's 106 where Avenir's takes 78. This is the
  // size at which the two screens read alike.
  font-size: 66px
  font-weight: 700
  line-height: 1
  cursor: pointer
  user-select: none
  &.passed
    background: var(--answer)
    color: #fff
  // The crown sits in the corner the digit leaves empty, and overlaps it:
  // it takes the tile's own colour, and carries a gap in the tile's fill
  // around itself so the two do not run together. Room is left for that
  // gap, which reaches outside the crown - any less and the tile's rounded
  // corner clips the mark.
  .level-crown
    position: absolute
    right: 2px
    bottom: 1px
    pointer-events: none
  // The crown on the tile just won, landing as the menu comes back. It is
  // the one thing on this screen that is not as it was a minute ago, and
  // the card that said so is gone by the time the screen is looked at. The
  // beat of delay is the screen settling first: a mark that lands while
  // the page is still arriving is a mark nobody sees land.
  .level-crown.landing
    animation: crown-land 0.44s ease-out 0.14s backwards
  &:active
    transform: translateY(2px)
    box-shadow: 0 1px 0 var(--lip)
@keyframes crown-land
  0%
    transform: scale(2.2) rotate(-14deg)
    opacity: 0
  55%
    transform: scale(0.9) rotate(0deg)
    opacity: 1
  100%
    transform: scale(1) rotate(0deg)
@media (prefers-reduced-motion: reduce)
  .level-crown.landing
    animation: none
</style>
