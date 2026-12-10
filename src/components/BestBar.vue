<template>
  <div class="bestbar" role="img" :aria-label="label">
    <div class="bestbar-fill" :style="{ width: width + 'px' }"></div>
    <div v-if="best" class="bestbar-mark" :style="{ left: crownLeft + 'px' }">
      <crown class="bestbar-crown" v-bind:class="{ bouncing: bouncing }"
             :width="crownWidth" hole="var(--paper)"></crown>
    </div>
  </div>
</template>

<script>
import Crown from './Crown'
import { ROUND_TARGET } from '../lib/round'

// The same width as the clock below it: the two bars are read as one thing
// in two layers, and layers that do not line up are two things.
const BAR = 290
// Wide enough to be a crown rather than a speck, narrow enough that it is
// still mostly bar at the beginning, where a run of one square has to show
// as a run of one square. It stands a little taller than the bar it rides.
const CROWN = 40

// How far the best run at this level ever got, drawn over the same 28
// squares the dots above count out.
//
// It is the one mark here that a bad round cannot touch. The clock under it
// winds back to nothing at a wrong answer and the dots empty with it; this
// stays where it was, and the next run has to get past it to move it. A
// level needs all 28 in one go to count for anything else in the app, which
// leaves nothing at all to show for the rounds that got to 24.
const vm = {
  name: 'bestbar',
  components: {
    crown: Crown
  },
  data () {
    return {
      // Where the crown stood when this run began, whether this run has
      // already got past it, and whether it is jumping about it now. The
      // bar creeps along every answer once it is in front; the overtaking
      // happens once, and once is what is worth marking.
      mark: 0,
      beaten: false,
      bouncing: false
    }
  },
  watch: {
    count (now) {
      // A round that starts again - a miss, or the clock running out -
      // takes the mark as it now stands, so a second overtaking in the
      // same sitting is marked too.
      if (now === 0) {
        this.mark = this.stored
        this.beaten = false
        return
      }
      if (this.beaten || !this.mark || now <= this.mark) { return }
      this.beaten = true
      this.bouncing = true
      // Long enough for the jump to finish; the class comes off so a
      // later round can set it again.
      window.setTimeout(() => { this.bouncing = false }, 560)
    }
  },
  mounted () {
    this.mark = this.stored
    this.beaten = false
  },
  computed: {
    count () {
      return this.$store.state.count
    },
    // The mark as it is written down, which is what a new run has to get
    // past; `best` is that or the run on now, whichever is further.
    stored () {
      return this.$store.state.bestRuns[this.levelKey] || 0
    },
    crownWidth () {
      return CROWN
    },
    levelKey () {
      const level = this.$store.state.currentLevel
      return level.op + level.index
    },
    // The run on now is the best there has been the moment it passes the
    // one that was: the bar is live, not a record of earlier sittings.
    best () {
      return Math.min(ROUND_TARGET, Math.max(this.stored, this.count))
    },
    width () {
      return Math.round(BAR * this.best / ROUND_TARGET)
    },
    // The crown rides the end of the bar, and is kept inside it: half a
    // crown hanging off either end reads as a drawing mistake rather than
    // as a mark.
    crownLeft () {
      return Math.min(BAR - CROWN, Math.max(0, this.width - CROWN / 2))
    },
    label () {
      return 'Best run here: ' + this.best + ' of ' + ROUND_TARGET
    }
  }
}

export default vm
</script>

<style lang="sass">
.bestbar
  position: relative
  width: 290px
  height: 28px
  margin: 0 auto
  background: var(--track)
.bestbar-fill
  height: 100%
  width: 0
  background: var(--best)
  transition: width 0.18s ease-out
// The crown is held in this, and jumps inside it: the centring is a
// transform too, and one transform cannot do both jobs.
.bestbar-mark
  position: absolute
  top: 50%
  transform: translateY(-50%)
  transition: left 0.18s ease-out
.bestbar-crown
  color: var(--best)
// Up, and down again, the moment the run goes past where the crown was
// sitting: the whole point of the bar, and otherwise the one thing on the
// screen that does not happen.
.bestbar-crown.bouncing
  animation: crown-jump 0.52s ease-out
@keyframes crown-jump
  0%
    transform: translateY(0) scale(1)
  34%
    transform: translateY(-7px) scale(1.5)
  70%
    transform: translateY(0) scale(0.96)
  100%
    transform: translateY(0) scale(1)
@media (prefers-reduced-motion: reduce)
  .bestbar-crown.bouncing
    animation: none
</style>
