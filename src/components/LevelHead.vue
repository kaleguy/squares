<template>
  <!-- The head every screen inside a level wears: the way back on the left
       and which level this is in the middle, over the same 74 the menus
       keep, so nothing jumps as the screens change. -->
  <div class="level-head-row">
    <button type="button" class="head-back" v-if="back"
            @click="$emit('back')" aria-label="Back">
      <leftarrow width="40" tight></leftarrow>
    </button>
    <!-- The width the arrow takes, held when the screen wears its way out
         at the foot instead, so the title stays over the middle. -->
    <div class="head-spacer" v-else></div>
    <div class="head-title">{{glyph}} {{digit}}</div>
    <!-- The width the arrow takes on the left, so the title stays over the
         middle of what is under it. -->
    <div class="head-spacer"></div>
  </div>
</template>

<script>
import LeftArrow from './LeftArrow'
import { glyphFor } from '../lib/levels'
import { WHOLE_TABLE } from '../lib/practice'

const vm = {
  name: 'levelhead',
  components: { leftarrow: LeftArrow },
  props: {
    operator: String,
    level: String,
    // Whether the way out stands here. The screens that wear it at the
    // foot, with the rest of the chrome, leave it out.
    back: { type: Boolean, default: true },
    // How much paper the head keeps under it. The practice screen has the
    // most to fit of any screen here and takes less of it.
    gap: { type: Number, default: 20 }
  },
  computed: {
    glyph () {
      return glyphFor(this.operator)
    },
    digit () {
      const level = String(this.level)
      return level === WHOLE_TABLE ? level : level.substring(0, 1)
    }
  }
}

export default vm
</script>

<style lang="sass" scoped>
.level-head-row
  display: flex
  align-items: center
  gap: 4px
  width: 342px
  height: 94px
  box-sizing: border-box
  padding-bottom: 20px
.head-back, .head-spacer
  display: flex
  align-items: center
  justify-content: center
  box-sizing: border-box
  width: 74px
  height: 74px
  padding: 0
  border: none
  background: transparent
  color: var(--ink)
  cursor: pointer
  DIV
    display: flex
    line-height: 0
.head-spacer
  cursor: default
.head-title
  flex: 1
  display: flex
  align-items: center
  justify-content: center
  height: 74px
  font-size: 64px
  font-weight: 700
  line-height: 1
  color: var(--ink)
  user-select: none
</style>
