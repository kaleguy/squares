<template>
  <div class="bestbar" role="img" :aria-label="label">
    <div class="bestbar-fill" :style="{ width: width + 'px' }"></div>
    <crown v-if="best" class="bestbar-crown" :width="crownWidth"
           hole="var(--paper)" :style="{ left: crownLeft + 'px' }"></crown>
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

// How far the best run at this level ever got, drawn over the same 27
// squares the dots above count out.
//
// It is the one mark here that a bad round cannot touch. The clock under it
// winds back to nothing at a wrong answer and the dots empty with it; this
// stays where it was, and the next run has to get past it to move it. A
// level needs all 27 in one go to count for anything else in the app, which
// leaves nothing at all to show for the rounds that got to 24.
const vm = {
  name: 'bestbar',
  components: {
    crown: Crown
  },
  computed: {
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
      const kept = this.$store.state.bestRuns[this.levelKey] || 0
      return Math.min(ROUND_TARGET, Math.max(kept, this.$store.state.count))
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
.bestbar-crown
  position: absolute
  // Centred on the bar, which it stands a little taller than.
  top: 50%
  transform: translateY(-50%)
  color: var(--best)
  transition: left 0.18s ease-out
</style>
