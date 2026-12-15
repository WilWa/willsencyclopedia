<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { INK_STYLE } from '../inkStyle'
import { animate } from '../orbit'
import { copperConductsBetterBy, driftDirection, wrap } from './conductors'
import { wander } from './metals'

const WIRE = { left: -195, top: -140, width: 390, height: 90 }
const CORE_COLUMNS = 8
const CORE_ROWS = 2
const DRIFT_PX_PER_SECOND = 28
const JIGGLE_SPEED = 1.6
const CHAIN_Y = 30
const CHAIN_CARBONS = 11
const CHAIN_STEP = 34
const ZIG = 12
const H_REACH = 24
const ELECTRON_RADIUS = 4

const seconds = ref(0)
let stop = () => undefined as void
onMounted(() => {
  stop = animate((elapsed) => {
    seconds.value = elapsed
  })
})
onBeforeUnmount(() => stop())

const cores = Array.from({ length: CORE_ROWS }, (_, row) =>
  Array.from({ length: CORE_COLUMNS }, (_, column) => ({
    x: WIRE.left + ((column + 0.5) / CORE_COLUMNS) * WIRE.width,
    y: WIRE.top + ((row + 0.5) / CORE_ROWS) * WIRE.height,
  })),
).flat()
const direction = driftDirection('right')
const wireElectrons = computed(() =>
  cores.map((_, index) => {
    const at = wander(index, seconds.value * JIGGLE_SPEED)
    const drifted =
      at.x * WIRE.width * 0.35 + (index / cores.length) * WIRE.width + direction * DRIFT_PX_PER_SECOND * seconds.value
    return { x: WIRE.left + wrap(drifted, WIRE.width), y: WIRE.top + 8 + at.y * (WIRE.height - 16) }
  }),
)

const carbons = Array.from({ length: CHAIN_CARBONS }, (_, index) => ({
  x: (index - (CHAIN_CARBONS - 1) / 2) * CHAIN_STEP,
  y: CHAIN_Y + (index % 2 === 0 ? -ZIG : ZIG),
  up: index % 2 === 0,
}))
const bonds = [
  ...carbons.slice(1).map((carbon, index) => ({ a: carbons[index]!, b: carbon })),
  ...carbons.flatMap((carbon) =>
    [-1, 1].map((side) => ({
      a: carbon,
      b: { x: carbon.x + side * 9, y: carbon.y + (carbon.up ? -H_REACH : H_REACH) },
    })),
  ),
]
const tremble = computed(() => Math.sin(seconds.value * 11) * 0.8)
function pairDots(bond: { a: { x: number; y: number }; b: { x: number; y: number } }, index: number) {
  const mx = (bond.a.x + bond.b.x) / 2
  const my = (bond.a.y + bond.b.y) / 2
  const length = Math.hypot(bond.b.x - bond.a.x, bond.b.y - bond.a.y)
  const nx = -(bond.b.y - bond.a.y) / length
  const ny = (bond.b.x - bond.a.x) / length
  const shake = index % 2 ? tremble.value : -tremble.value
  return [-1, 1].map((side) => ({ x: mx + side * nx * 3.2 + shake, y: my + side * ny * 3.2 }))
}
const exponent = Math.floor(Math.log10(copperConductsBetterBy()))
const SUPERSCRIPT_DIGITS = '⁰¹²³⁴⁵⁶⁷⁸⁹'
const superscript = (value: number) => [...String(value)].map((digit) => SUPERSCRIPT_DIGITS[Number(digit)]).join('')
</script>

<template>
  <svg
    class="draft"
    viewBox="-240 -180 480 360"
    role="img"
    aria-label="The same push on a copper wire and on plastic: electrons drift in copper and stay put in plastic"
  >
    <rect x="-240" y="-180" width="480" height="360" :fill="INK_STYLE.paper" />

    <g class="ends" :fill="INK_STYLE.ink" text-anchor="middle">
      <text x="-218" :y="WIRE.top + WIRE.height / 2 + 8">−</text>
      <text x="218" :y="WIRE.top + WIRE.height / 2 + 8">+</text>
      <text x="-218" :y="CHAIN_Y + 8">−</text>
      <text x="218" :y="CHAIN_Y + 8">+</text>
    </g>

    <text class="label" :x="WIRE.left" :y="WIRE.top - 10" :fill="INK_STYLE.ink">Copper wire</text>
    <rect
      :x="WIRE.left"
      :y="WIRE.top"
      :width="WIRE.width"
      :height="WIRE.height"
      rx="10"
      fill="none"
      :stroke="INK_STYLE.ink"
      stroke-width="1.6"
    />
    <g v-for="(core, i) in cores" :key="i">
      <circle
        :cx="core.x"
        :cy="core.y"
        r="9"
        :fill="INK_STYLE.ink"
        fill-opacity="0.2"
        :stroke="INK_STYLE.ink"
        stroke-width="1.2"
      />
      <text class="small" :x="core.x" :y="core.y + 4" text-anchor="middle" :fill="INK_STYLE.ink">+</text>
    </g>
    <circle
      v-for="(electron, i) in wireElectrons"
      :key="`e${i}`"
      :cx="electron.x"
      :cy="electron.y"
      :r="ELECTRON_RADIUS"
      :fill="INK_STYLE.accent"
    />
    <text class="label" :x="WIRE.left + WIRE.width" :y="WIRE.top - 10" text-anchor="end" :fill="INK_STYLE.accent">
      loose electrons drift toward + →
    </text>

    <text class="label" :x="WIRE.left" :y="CHAIN_Y - 46" :fill="INK_STYLE.ink">Plastic (polyethylene)</text>
    <g :stroke="INK_STYLE.ink" stroke-width="1.3">
      <line
        v-for="(bond, i) in bonds"
        :key="`b${i}`"
        :x1="bond.a.x"
        :y1="bond.a.y"
        :x2="bond.b.x"
        :y2="bond.b.y"
        stroke-opacity="0.45"
      />
    </g>
    <template v-for="(bond, i) in bonds" :key="`p${i}`">
      <circle v-for="(dot, j) in pairDots(bond, i)" :key="j" :cx="dot.x" :cy="dot.y" r="2.4" :fill="INK_STYLE.ink" />
    </template>
    <g v-for="(carbon, i) in carbons" :key="`c${i}`">
      <circle :cx="carbon.x" :cy="carbon.y" r="7" :fill="INK_STYLE.paper" :stroke="INK_STYLE.ink" stroke-width="1.4" />
      <circle
        v-for="side in [-1, 1]"
        :key="side"
        :cx="carbon.x + side * 9"
        :cy="carbon.y + (carbon.up ? -H_REACH : H_REACH)"
        r="4"
        :fill="INK_STYLE.paper"
        :stroke="INK_STYLE.ink"
        stroke-width="1.1"
      />
    </g>
    <text class="small" x="0" :y="CHAIN_Y + 52" text-anchor="middle" :fill="INK_STYLE.ink">
      every electron stays in its bond (pairs of dots)
    </text>

    <g class="facts" :fill="INK_STYLE.ink" text-anchor="middle">
      <text x="0" y="122">The same push on both. Copper's loose electrons flow;</text>
      <text x="0" y="142">in plastic nothing can move, so nothing flows.</text>
      <text x="0" y="168" class="total" :fill="INK_STYLE.accent">
        Copper conducts more than 10{{ superscript(exponent) }} times better.
      </text>
    </g>
  </svg>
</template>

<style scoped>
.draft {
  width: 100%;
  max-width: 720px;
  border-radius: 6px;
}
.ends {
  font:
    700 24px/1 system-ui,
    sans-serif;
}
.label {
  font:
    600 14px/1 system-ui,
    sans-serif;
}
.facts {
  font:
    400 14px/1 system-ui,
    sans-serif;
}
.total {
  font-weight: 600;
}
.small {
  font:
    600 11px/1 system-ui,
    sans-serif;
}
</style>
