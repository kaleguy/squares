<template>
  <!-- Lucide's crown, with a deeper body, drawn as the rounded polygon its
       path actually draws. Mirrors CrownShape in Chrome.swift.

       The icon set is not a dependency: one icon is not worth a package,
       and the shape is read off lucide's crown.svg (ISC licensed), whose
       outline is a seven-cornered polygon with a small arc filleting every
       corner. Coordinates are lucide's own 24x24 box, so they can be
       checked against the file.

       Two deliberate departures from it, both to make room for a number:

       - The base is dropped from y17 to y19.5, down the same slopes the
         sides already ran at, so the crown keeps its taper and its
         silhouette but its body is nine and a half units deep rather than
         seven. Seven left a digit sitting on the bottom edge.
       - Lucide's second subpath, the band `M5 21h14`, is not drawn at all.
         A line fills to nothing, so it never showed in the filled crown,
         but it did show in the gap stroked around it. -->
  <svg class="crown" xmlns="http://www.w3.org/2000/svg"
       :width="width" :height="height" :viewBox="viewBox"
       focusable="false" aria-hidden="true">
    <!-- The gap held around the whole mark, in the tile's own colour. The
         crown overlaps the tile's digit and the two are the same colour;
         without this they run together into one shape. -->
    <path :d="outline" fill="none" :stroke="hole" :stroke-width="gap"
          stroke-linejoin="round"></path>
    <path :d="outline" fill="currentColor"></path>
    <text v-if="count != null" :x="12" :y="numberY" :fill="hole"
          :font-size="fontSize" font-weight="700" text-anchor="middle"
          dominant-baseline="central">{{count}}</text>
  </svg>
</template>

<script>
// Clockwise from the middle point of the crown: where each corner is, and
// the radius the little arc there rounds it by.
const CORNERS = [
  { x: 12.000, y: 2.434, r: 0.5 }, // the middle point
  { x: 15.968, y: 9.968, r: 1.0 }, // the dip right of it
  { x: 22.417, y: 4.443, r: 0.5 }, // the right point
  { x: 18.252, y: 19.500, r: 1.0 }, // bottom right
  { x: 5.748, y: 19.500, r: 1.0 }, // bottom left
  { x: 1.583, y: 4.443, r: 0.5 }, // the left point
  { x: 8.032, y: 9.968, r: 1.0 } // the dip left of it
]

// What those corners cover, so the drawing fills the box it is given
// instead of lucide's square one with its empty margins.
const BOX = { x: 1.583, y: 2.434, w: 20.834, h: 17.066 }

// Where the body begins: the dips either side of the middle point. The
// number goes between here and the base.
const SHOULDER = 9.968

function unit (from, to) {
  const dx = to.x - from.x
  const dy = to.y - from.y
  const length = Math.sqrt(dx * dx + dy * dy)
  return { x: dx / length, y: dy / length }
}

// The polygon above with every corner filleted: the same shape the SVG's
// little arc commands draw, worked out here so the radii stay readable.
// At each corner the arc leaves the incoming edge and meets the outgoing
// one at the distance a circle of that radius is tangent at.
function outlinePath () {
  let path = ''
  for (let i = 0; i < CORNERS.length; i++) {
    const corner = CORNERS[i]
    const before = CORNERS[(i + CORNERS.length - 1) % CORNERS.length]
    const after = CORNERS[(i + 1) % CORNERS.length]
    const inward = unit(before, corner)
    const onward = unit(corner, after)
    // Half the turn at this corner says how far back from it the arc has
    // to start for a circle of radius r to touch both edges.
    const turn = Math.acos(Math.max(-1, Math.min(1,
      -(inward.x * onward.x + inward.y * onward.y))))
    const back = corner.r / Math.tan(turn / 2)
    const start = { x: corner.x - inward.x * back, y: corner.y - inward.y * back }
    const end = { x: corner.x + onward.x * back, y: corner.y + onward.y * back }
    // Which way the arc bends: the sign of the turn from one edge to the next.
    const sweep = inward.x * onward.y - inward.y * onward.x > 0 ? 1 : 0
    path += (i === 0 ? 'M' : 'L') + start.x.toFixed(3) + ' ' + start.y.toFixed(3)
    path += 'A' + corner.r + ' ' + corner.r + ' 0 0 ' + sweep + ' ' +
      end.x.toFixed(3) + ' ' + end.y.toFixed(3)
  }
  return path + 'Z'
}

const OUTLINE = outlinePath()

const vm = {
  name: 'crown',
  props: {
    // What the tile is filled with: it colours the count cut out of the
    // crown and the gap held around the mark.
    hole: { type: String, default: 'var(--tile)' },
    // What is written in the crown's body. Left out, nothing is: the mark
    // at the end of the best-run bar is a crown and no more than that.
    count: { type: Number, default: null },
    // How wide the whole mark is drawn, in pixels, the gap around it
    // included: the crown itself comes out about six narrower. Big enough
    // to write two digits in, small enough that the tile's own digit still
    // reads through the gap. The iOS app sizes the crown rather than the
    // mark, so 50 here is its 44.
    width: { type: Number, default: 50 }
  },
  computed: {
    outline () {
      return OUTLINE
    },
    // The gap reaches outside the crown, so the box has to be bigger than
    // the shape by half of it at every edge.
    gap () {
      return 2.6
    },
    viewBox () {
      const pad = this.gap / 2
      return (BOX.x - pad) + ' ' + (BOX.y - pad) + ' ' +
        (BOX.w + this.gap) + ' ' + (BOX.h + this.gap)
    },
    height () {
      return Math.round(this.width * (BOX.h + this.gap) / (BOX.w + this.gap))
    },
    // The middle of the body, which sits below the middle of the crown.
    numberY () {
      return (SHOULDER + BOX.y + BOX.h) / 2
    },
    // Two thirds of the body's depth, which leaves a sixth of it as air
    // above the digits and a sixth below.
    fontSize () {
      return ((BOX.y + BOX.h - SHOULDER) * 0.66 / 0.72).toFixed(2)
    }
  }
}

export default vm
</script>

<style lang="sass" scoped>
.crown
  display: block
  overflow: visible
</style>
