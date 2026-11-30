<template>
  <!-- A round of flash cards out of one box.
       Modelled on the kana app's review screen: a card to tap, a flip, and
       three circles to grade it with. The grade is the whole of what
       happens to a card - it says which box the fact goes back to, and
       that is where it will be next time. -->
  <div class="page">
    <div class="cards-screen">
      <levelhead :operator="operator" :level="level" @back="trays"></levelhead>

      <div v-if="card" class="flip" :class="{ flipped: flipped }" @click="flip">
        <div class="flip-inner">
          <div class="flip-face flip-front">
            <div class="card-sum">
              <div>{{card.top}}</div>
              <div>{{glyph}} {{card.level}}</div>
              <div class="card-rule"></div>
              <div class="card-answer">&nbsp;</div>
            </div>
            <div class="flip-hint">Tap to flip</div>
          </div>
          <div class="flip-face flip-back">
            <div class="card-sum">
              <div>{{card.top}}</div>
              <div>{{glyph}} {{card.level}}</div>
              <div class="card-rule"></div>
              <div class="card-answer">{{card.answer}}</div>
            </div>
          </div>
        </div>
      </div>

      <div v-else class="tray-empty">
        <div class="empty-title">Nothing in This Tray</div>
        <div class="empty-note">Cards you mark {{box}} will wait here.</div>
      </div>

      <!-- The grades can only be used once the answer has been seen. -->
      <div class="grade-row" v-if="card" :class="{ ready: flipped }">
        <button type="button" class="grade" v-for="g in boxes" :key="g"
                :style="{ background: color(g) }"
                @click="grade(g)"
                :aria-label="'Put in ' + g">
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import LevelHead from './LevelHead'
import { glyphFor } from '../lib/levels'
import { BOXES, BOX_COLORS, cardsIn, grade } from '../lib/practice'

const vm = {
  name: 'practicecards',
  components: { levelhead: LevelHead },
  data () {
    return { queue: [], index: 0, flipped: false, grading: false }
  },
  methods: {
    trays () {
      this.$router.replace('/practice/' + this.operator + '/' + this.level)
    },
    flip () {
      this.flipped = !this.flipped
    },
    color (box) {
      return BOX_COLORS[box]
    },
    grade (box) {
      if (this.grading || !this.card) { return }
      this.grading = true
      const all = grade(this.$store.state.username, this.operator, this.card, box)
      this.$store.commit('SETBOXES', { boxes: all })
      if (this.index + 1 >= this.queue.length) {
        this.trays()
        return
      }
      this.index = this.index + 1
      this.flipped = false
      this.grading = false
    }
  },
  computed: {
    boxes () {
      return BOXES
    },
    card () {
      return this.queue[this.index]
    },
    glyph () {
      return glyphFor(this.operator)
    },
    operator () {
      return this.$route.params.operator || '+'
    },
    level () {
      return this.$route.params.level || '2'
    },
    box () {
      return this.$route.params.box || 'red'
    }
  },
  mounted () {
    if (!this.$store.state.username) {
      this.$router.replace('/')
      return
    }
    this.queue = cardsIn(
      this.box, this.operator, this.level, this.$store.state.practiceBoxes)
  }
}

export default vm
</script>

<style lang="sass" scoped>
.cards-screen
  width: 342px
  margin: 0 auto
// Two faces on one card, turning about the middle. The face looking away
// is hidden outright rather than drawn backwards, so no digit is ever
// mirrored on screen.
.flip
  width: 342px
  height: 380px
  perspective: 1200px
  cursor: pointer
.flip-inner
  position: relative
  width: 100%
  height: 100%
  transition: transform 0.45s ease-in-out
  transform-style: preserve-3d
.flip.flipped .flip-inner
  transform: rotateY(180deg)
.flip-face
  position: absolute
  inset: 0
  display: flex
  align-items: center
  justify-content: center
  box-sizing: border-box
  border: 2px solid var(--line)
  border-radius: 14px
  box-shadow: 0 3px 0 var(--lip)
  background: var(--tile)
  backface-visibility: hidden
  -webkit-backface-visibility: hidden
.flip-back
  transform: rotateY(180deg)
.card-sum
  width: 180px
  text-align: right
  font-size: 64px
  font-weight: 700
  line-height: 76px
  color: var(--ink)
.card-rule
  height: 6px
  margin-top: 6px
  background: var(--ink)
.card-answer
  padding-top: 3px
.flip-hint
  position: absolute
  left: 0
  right: 0
  bottom: 18px
  text-align: center
  font-size: 16px
  font-weight: 400
  color: var(--muted)
.tray-empty
  width: 342px
  height: 380px
  display: flex
  flex-direction: column
  align-items: center
  justify-content: center
  gap: 12px
  text-align: center
.empty-title
  font-size: 26px
  font-weight: 700
  color: var(--ink)
.empty-note
  font-size: 18px
  font-weight: 400
  color: var(--muted)
.grade-row
  display: flex
  justify-content: center
  gap: 26px
  margin-top: 28px
  opacity: 0
  pointer-events: none
  transition: opacity 0.2s ease-out
.grade-row.ready
  opacity: 1
  pointer-events: auto
.grade
  width: 64px
  height: 64px
  padding: 0
  border: 2px solid var(--line)
  border-radius: 50%
  cursor: pointer
  &:active
    transform: scale(0.92)
// A card that does not turn, for anyone who would rather it did not.
@media (prefers-reduced-motion: reduce)
  .flip-inner
    transition: transform 0.16s linear
</style>
