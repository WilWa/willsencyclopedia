<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { INK_STYLE } from '../inkStyle'
import { animate } from '../orbit'
import SphereAtom from './SphereAtom.vue'
import {
  ATOM_CENTRE,
  BALL_RADIUS,
  CARBON_NUMBER,
  INSET,
  NUCLEUS_BALLS as balls,
  atTrueScaleAt,
  nucleusRadiusAt,
  openAmountAt,
  shrinkAt,
  spinAt,
} from './insideScene'
import { CARBON, PROTON_TO_ELECTRON_MASS, atomToNucleus, nucleusAtWidth } from './scale'
import { NUCLEUS_RADIUS } from './shells'

const ATOM_X = ATOM_CENTRE.x
const FACTS_X = 20
const STADIUM_METRES = 200

const seconds = ref(0)
let stop = () => undefined as void
onMounted(() => {
  stop = animate((elapsed) => {
    seconds.value = elapsed
  })
})
onBeforeUnmount(() => stop())

const spin = computed(() => spinAt(seconds.value))
const openAmount = computed(() => openAmountAt(seconds.value))
const shrink = computed(() => shrinkAt(seconds.value))
const nucleusRadius = computed(() => nucleusRadiusAt(seconds.value))
const atTrueScale = computed(() => atTrueScaleAt(seconds.value))

const ratio = Math.round(atomToNucleus() / 1000) * 1000
const stadiumMillimetres = (nucleusAtWidth(STADIUM_METRES) * 1000).toFixed(1)
</script>

<template>
  <svg
    class="draft"
    viewBox="-240 -180 480 360"
    role="img"
    aria-label="Inside a carbon atom: protons, neutrons and electrons, then the nucleus at true scale"
  >
    <rect x="-240" y="-180" width="480" height="360" :fill="INK_STYLE.paper" />
    <g :transform="`translate(${ATOM_X} ${ATOM_CENTRE.y})`">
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
        <g :transform="`translate(${ATOM_X} ${ATOM_CENTRE.y})`" :stroke="INK_STYLE.accent" fill="none" stroke-width="2">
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
