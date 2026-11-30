<template>
  <!-- What a wrong answer says.
       The round used to turn the typed digits red and hold the problem
       until they were corrected, which told the learner that something was
       wrong and nothing about what was right. This says both, by drawing
       the fact twice: once as it was answered and once as it is.

       The two lines are the same face at the same size on the same sum, so
       they fall into the same columns on their own and the only thing that
       moves between them is the answer, at the end of the line. The line
       the eye lands on last is the true one. -->
  <div class="miss-scrim">
    <div class="miss-card">
      <div class="miss-title">Missed</div>

      <div class="miss-lines">
        <div class="miss-line typed">
          <span>{{fact.top}}</span>
          <span>{{glyph}}</span>
          <span>{{fact.bottom}}</span>
          <span>=</span>
          <span class="wrong">{{fact.typed}}</span>
        </div>
        <div class="miss-line">
          <span>{{fact.top}}</span>
          <span>{{glyph}}</span>
          <span>{{fact.bottom}}</span>
          <span>=</span>
          <span class="right">{{fact.answer}}</span>
        </div>
      </div>

      <div class="miss-buttons">
        <button type="button" class="miss-button"
                @click="$emit('practice')">{{practiseLabel}}</button>
        <button type="button" class="miss-button filled" @click="$emit('again')">Start Over</button>
      </div>
    </div>
  </div>
</template>

<script>
import { glyphFor } from '../lib/levels'

const vm = {
  name: 'misscard',
  props: {
    fact: Object,
    // What the other way on is called here: a level offers its trays, the
    // whole table offers the facts this sitting has missed.
    practiseLabel: { type: String, default: 'Practice' }
  },
  computed: {
    glyph () {
      return glyphFor(this.fact.op)
    }
  }
}

export default vm
</script>

<style lang="sass" scoped>
.miss-scrim
  position: fixed
  inset: 0
  z-index: 40
  display: flex
  align-items: center
  justify-content: center
  background: rgba(0, 0, 0, 0.45)
.miss-card
  box-sizing: border-box
  width: 330px
  padding: 24px
  border: 2px solid var(--line)
  border-radius: 8px
  box-shadow: 0 3px 0 var(--lip)
  background: var(--tile)
  text-align: center
.miss-title
  font-size: 30px
  font-weight: 700
  color: var(--ink)
.miss-lines
  display: inline-flex
  flex-direction: column
  align-items: flex-start
  gap: 6px
  margin: 16px 0
// The sum is drawn in the page's own ink on both lines: colouring it would
// say the sum was wrong, and it is the answer that was wrong.
.miss-line
  display: flex
  align-items: baseline
  gap: 9px
  font-size: 36px
  font-weight: 700
  line-height: 1.1
  color: var(--ink)
// The answered line is said once and done with; the true one is what the
// card is for, and its answer is the biggest thing on it.
.miss-line.typed
  opacity: 0.72
.wrong
  color: var(--miss)
  text-decoration: line-through
  text-decoration-thickness: 3px
.right
  font-size: 48px
  color: var(--answer)
.miss-buttons
  display: flex
  justify-content: center
  gap: 10px
  margin-top: 2px
.miss-button
  box-sizing: border-box
  width: 133px
  height: 48px
  padding: 0 8px
  white-space: nowrap
  padding: 0
  border: 2px solid var(--line)
  border-radius: 8px
  box-shadow: 0 3px 0 var(--lip)
  background: var(--tile)
  color: var(--ink)
  font-family: inherit
  font-size: 19px
  font-weight: 700
  cursor: pointer
  &:active
    transform: translateY(2px)
    box-shadow: 0 1px 0 var(--lip)
.miss-button.filled
  background: var(--ink)
  color: var(--tile)
</style>
