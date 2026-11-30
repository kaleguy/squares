<template>
  <!-- A level's two ways in.
       Tapping a level used to open the timed round, with a switch on the
       card for dropping into practice part way through. That put the choice
       behind the thing it chooses between, and made practice something you
       fell into rather than something you went to. Now the level asks. -->
  <div class="page">
    <div class="choice-screen">
      <levelhead :operator="operator" :level="level" :back="false"></levelhead>

      <div class="choice-list">
        <button type="button" class="choice-tile" @click="practice">Practice</button>
        <button type="button" class="choice-tile" @click="test">Test</button>
      </div>

      <!-- The way out, at the foot with the rest of the chrome rather than
           in the head beside the operator, where it read as part of the
           heading. -->
      <button type="button" class="foot-back" @click="menu" aria-label="Back">
        <leftarrow width="46" tight></leftarrow>
      </button>
    </div>
  </div>
</template>

<script>
import LevelHead from './LevelHead'
import LeftArrow from './LeftArrow'
import { testPath } from '../lib/practice'

const vm = {
  name: 'levelchoice',
  components: { levelhead: LevelHead, leftarrow: LeftArrow },
  methods: {
    menu () {
      this.$router.replace('/menu/' + this.operator)
    },
    practice () {
      this.$router.replace('/practice/' + this.operator + '/' + this.level)
    },
    test () {
      this.$router.replace(testPath(this.operator, this.level))
    }
  },
  computed: {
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
.choice-screen
  width: 342px
  margin: 0 auto
.choice-list
  display: flex
  flex-direction: column
  gap: 12px
// A word needs the room three digits had, so a tile is the width of the
// level grid rather than a third of it.
.choice-tile
  box-sizing: border-box
  width: 342px
  height: 106px
  padding: 0 12px
  border: 2px solid var(--line)
  border-radius: 8px
  box-shadow: 0 3px 0 var(--lip)
  background: var(--tile)
  color: var(--ink)
  font-family: inherit
  font-size: 48px
  font-weight: 700
  line-height: 1
  cursor: pointer
  user-select: none
  &:active
    transform: translateY(2px)
    box-shadow: 0 1px 0 var(--lip)
</style>
