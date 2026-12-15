<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { INK_STYLE } from '../inkStyle'
import { animate } from '../orbit'
import SphereAtom from './SphereAtom.vue'
import { CARBON, PROTON_TO_ELECTRON_MASS, atomToNucleus, nucleusAtWidth } from './scale'
import { NUCLEUS_RADIUS, shellRadius } from './shells'

const ATOM_SECONDS = 3
const OPEN_SECONDS = 5.5
const SHRINK_SECONDS = 2
const TRUE_SCALE_SECONDS = 4.5
const CYCLE_SECONDS = ATOM_SECONDS + OPEN_SECONDS + SHRINK_SECONDS + TRUE_SCALE_SECONDS
const SECONDS_PER_TURN = CYCLE_SECONDS
const CARBON_NUMBER = 6
const ATOM_X = -110
const INSET = { x: 120, y: -40, r: 62 }
const BALL_RADIUS = 13
const FACTS_X = 20
const STADIUM_METRES = 200
// Which of the packed places hold protons, so they spread through the nucleus.
const PROTON_PLACES = new Set([0, 2, 4, 6, 9, 11])

const seconds = ref(0)
let stop = () => undefined as void
onMounted(() => {
  stop = animate((elapsed) => {
    seconds.value = elapsed
  })
})
onBeforeUnmount(() => stop())

const inCycle = computed(() => seconds.value % CYCLE_SECONDS)
const spin = computed(() => (seconds.value / SECONDS_PER_TURN) * Math.PI * 2)
const openAmount = computed(() => {
  const into = inCycle.value - ATOM_SECONDS
  if (into < 0) return 0
  const fadeOut = inCycle.value - ATOM_SECONDS - OPEN_SECONDS
  return Math.min(1, into / 0.6) * (1 - Math.min(1, Math.max(0, fadeOut / 0.4)))
})
const shrink = computed(() => {
  const into = inCycle.value - ATOM_SECONDS - OPEN_SECONDS
  return Math.min(1, Math.max(0, into / SHRINK_SECONDS))
})
// The whole atom, edge to edge, is the outer shell here.
const atomRadius = shellRadius(1)
const trueNucleusRadius = atomRadius / atomToNucleus()
// Shrink by powers of ten, so the eye can follow it.
const nucleusRadius = computed(() => NUCLEUS_RADIUS * (trueNucleusRadius / NUCLEUS_RADIUS) ** shrink.value)
const atTrueScale = computed(() => shrink.value >= 1)

const ratio = Math.round(atomToNucleus() / 1000) * 1000
const stadiumMillimetres = (nucleusAtWidth(STADIUM_METRES) * 1000).toFixed(1)

// Twelve balls packed in a hexagonal pattern, nearest the middle first.
const balls = Array.from({ length: 7 }, (_, row) =>
  Array.from({ length: 7 }, (_, column) => ({
    x: (column - 3 + (row % 2) / 2) * BALL_RADIUS * 1.9,
    y: (row - 3) * BALL_RADIUS * 1.65,
  })),
)
  .flat()
  .sort((a, b) => Math.hypot(a.x, a.y) - Math.hypot(b.x, b.y))
  .slice(0, CARBON.protons + CARBON.neutrons)
  .map((ball, index) => ({ ...ball, proton: PROTON_PLACES.has(index) }))
</script>

<template>
  <svg
    class="draft"
    viewBox="-240 -180 480 360"
    role="img"
    aria-label="Inside a carbon atom: protons, neutrons and electrons, then the nucleus at true scale"
  >
    <rect x="-240" y="-180" width="480" height="360" :fill="INK_STYLE.paper" />
    <g :transform="`translate(${ATOM_X} -10)`">
      <SphereAtom :atomic-number="CARBON_NUMBER" :spin="spin" :nucleus-radius="nucleusRadius" />
    </g>

    <g v-if="openAmount > 0" :opacity="openAmount">
      <line
        :x1="ATOM_X + NUCLEUS_RADIUS"
        y1="-14"
        :x2="INSET.x - INSET.r"
        :y2="INSET.y"
        :stroke="INK_STYLE.ink"
        stroke-width="1.2"
        stroke-dasharray="4 4"
      />
      <circle
        :cx="INSET.x"
        :cy="INSET.y"
        :r="INSET.r"
        :fill="INK_STYLE.paper"
        :stroke="INK_STYLE.ink"
        stroke-width="2"
      />
      <g :transform="`translate(${INSET.x} ${INSET.y})`">
        <g v-for="(ball, i) in balls" :key="i">
          <circle
            :cx="ball.x"
            :cy="ball.y"
            :r="BALL_RADIUS"
            :fill="ball.proton ? INK_STYLE.ink : INK_STYLE.paper"
            :fill-opacity="ball.proton ? 0.25 : 1"
            :stroke="INK_STYLE.ink"
            stroke-width="1.6"
          />
          <text v-if="ball.proton" class="sign" :x="ball.x" :y="ball.y + 5" text-anchor="middle" :fill="INK_STYLE.ink">
            +
          </text>
        </g>
      </g>
      <g class="facts" :fill="INK_STYLE.ink">
        <text :x="FACTS_X" y="52">{{ CARBON.protons }} protons: +1 each</text>
        <text :x="FACTS_X" y="72">{{ CARBON.neutrons }} neutrons: no charge</text>
        <text :x="FACTS_X" y="92">{{ CARBON.electrons }} electrons: −1 each</text>
        <text class="total" :x="FACTS_X" y="118" :fill="INK_STYLE.accent">+6 and −6: the atom is neutral</text>
        <text :x="FACTS_X" y="142">A proton weighs as much as</text>
        <text :x="FACTS_X" y="160">{{ Math.round(PROTON_TO_ELECTRON_MASS) }} electrons.</text>
      </g>
    </g>

    <g v-if="shrink > 0 && openAmount === 0" :fill="INK_STYLE.ink" class="facts">
      <text x="20" y="-90" class="headline">The nucleus, to scale</text>
      <text x="20" y="-62">It is about {{ ratio.toLocaleString('en-GB') }} times</text>
      <text x="20" y="-44">smaller across than the atom.</text>
      <template v-if="atTrueScale">
        <text x="20" y="-8">If the atom were a stadium</text>
        <text x="20" y="10">{{ STADIUM_METRES }} m across, the nucleus</text>
        <text x="20" y="28">would be {{ stadiumMillimetres }} mm: a peppercorn</text>
        <text x="20" y="46">on the centre spot.</text>
        <g :transform="`translate(${ATOM_X} -10)`" :stroke="INK_STYLE.accent" fill="none" stroke-width="2">
          <path d="M44 -84 L6 -6 M6 -6 L17 -12 M6 -6 L6 -19" />
        </g>
        <text :x="ATOM_X + 30" y="-100" class="small" :fill="INK_STYLE.accent">nucleus here</text>
      </template>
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
    700 16px/1 system-ui,
    sans-serif;
}
.facts {
  font:
    400 14px/1 system-ui,
    sans-serif;
}
.total,
.headline {
  font-weight: 600;
}
.headline {
  font-size: 17px;
}
.small {
  font:
    600 12px/1 system-ui,
    sans-serif;
}
</style>
