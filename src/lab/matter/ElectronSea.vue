<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { INK_STYLE, accentName } from '../inkStyle'
import { animate } from '../orbit'
import FlatAtom from './FlatAtom.vue'
import { SODIUM } from './bonds'
import { SODIUM_NEIGHBOUR_NM, looseElectronCount, sodiumCores, wander } from './metals'
import { shellCounts } from './shells'

const COLUMNS = 4
const ROWS = 3
const PX_PER_NM = 260
const CORE_SCALE = 0.62
const CENTRE_Y = -40
const MARGIN = 34
const ELECTRON_RADIUS = 4.6
const SPEED = 1.6

const seconds = ref(0)
let stop = () => undefined as void
onMounted(() => {
  stop = animate((elapsed) => {
    seconds.value = elapsed
  })
})
onBeforeUnmount(() => stop())

const spacing = SODIUM_NEIGHBOUR_NM * PX_PER_NM
const cores = sodiumCores(COLUMNS, ROWS).map((core) => ({
  x: (core.column - (COLUMNS - 1) / 2) * spacing,
  y: (core.row - (ROWS - 1) / 2) * spacing + CENTRE_Y,
}))
const sodiumInner = shellCounts(SODIUM).slice(0, -1)
const electronCount = looseElectronCount(sodiumCores(COLUMNS, ROWS))
const bounds = {
  left: cores[0]!.x - MARGIN,
  top: cores[0]!.y - MARGIN,
  width: (COLUMNS - 1) * spacing + 2 * MARGIN,
  height: (ROWS - 1) * spacing + 2 * MARGIN,
}
const electrons = computed(() =>
  Array.from({ length: electronCount }, (_, index) => {
    const at = wander(index, seconds.value * SPEED)
    return { x: bounds.left + at.x * bounds.width, y: bounds.top + at.y * bounds.height }
  }),
)
</script>

<template>
  <svg
    class="draft"
    viewBox="-240 -180 480 360"
    role="img"
    aria-label="Sodium metal: atom cores in a grid, with their outer electrons wandering between them"
  >
    <rect x="-240" y="-180" width="480" height="360" :fill="INK_STYLE.paper" />
    <g v-for="(core, i) in cores" :key="i" :transform="`translate(${core.x} ${core.y}) scale(${CORE_SCALE})`">
      <FlatAtom symbol="Na" :inner-shells="sodiumInner" :outer-ring="false" />
      <text class="sign" x="34" y="-26" :fill="INK_STYLE.ink">+</text>
    </g>
    <circle
      v-for="(electron, i) in electrons"
      :key="i"
      :cx="electron.x"
      :cy="electron.y"
      :r="ELECTRON_RADIUS"
      :fill="INK_STYLE.accent"
    />
    <g class="facts" :fill="INK_STYLE.ink" text-anchor="middle">
      <text x="0" y="104" class="headline">Sodium metal</text>
      <text x="0" y="128">Each atom's one outer electron ({{ accentName }}) comes loose.</text>
      <text x="0" y="148">
        {{ cores.length }} cores (+) and {{ electronCount }} loose electrons (−): still neutral.
      </text>
      <text x="0" y="170" class="total" :fill="INK_STYLE.accent">They belong to no single atom.</text>
    </g>
  </svg>
</template>

<style scoped>
.draft {
  width: 100%;
  max-width: 720px;
  border-radius: 6px;
}
.sign {
  font:
    700 22px/1 system-ui,
    sans-serif;
}
.facts {
  font:
    400 14px/1 system-ui,
    sans-serif;
}
.headline,
.total {
  font-weight: 600;
}
.headline {
  font-size: 17px;
}
</style>
