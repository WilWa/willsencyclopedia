<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { INK_STYLE } from '../inkStyle'
import { animate } from '../orbit'
import FlatAtom from './FlatAtom.vue'
import {
  CHLORINE,
  CHLORINE_BOND_NM,
  SALT_SPACING_NM,
  SODIUM,
  flatRingRadius,
  outerCount,
  outerCountWithOneSharedPair,
  saltGrid,
  tradeOneElectron,
} from './bonds'
import { shellCounts } from './shells'

const SHARE_SECONDS = 8
const TRADE_SECONDS = 9
const CRYSTAL_SECONDS = 6
const CYCLE_SECONDS = SHARE_SECONDS + TRADE_SECONDS + CRYSTAL_SECONDS
const FADE_SECONDS = 0.5
const PX_PER_NM = 400
const CRYSTAL_PX_PER_NM = 300
const ATOM_Y = -40
const OUTER_ELECTRON_RADIUS = 4.2
const DEGREES = Math.PI / 180

const seconds = ref(0)
let stop = () => undefined as void
onMounted(() => {
  stop = animate((elapsed) => {
    seconds.value = elapsed
  })
})
onBeforeUnmount(() => stop())

const inCycle = computed(() => seconds.value % CYCLE_SECONDS)
function beatOpacity(start: number, length: number): number {
  const into = inCycle.value - start
  if (into < 0 || into > length) return 0
  return Math.min(1, into / FADE_SECONDS, (length - into) / FADE_SECONDS)
}
function between(from: number, to: number, start: number, length: number): number {
  const progress = Math.min(1, Math.max(0, (inCycle.value - start) / length))
  return from + (to - from) * (1 - (1 - progress) ** 2)
}
const sharing = computed(() => beatOpacity(0, SHARE_SECONDS))
const trading = computed(() => beatOpacity(SHARE_SECONDS, TRADE_SECONDS))
const crystal = computed(() => beatOpacity(SHARE_SECONDS + TRADE_SECONDS, CRYSTAL_SECONDS))

const chlorineShells = shellCounts(CHLORINE)
const chlorineInner = chlorineShells.slice(0, -1)
const outerRadius = flatRingRadius(chlorineInner.length)
const bondPx = CHLORINE_BOND_NM * PX_PER_NM
const filledCount = outerCountWithOneSharedPair(CHLORINE)

// Sharing: the atoms close in, then each one's facing electron moves into the overlap.
const shareGap = computed(() => between(300, bondPx, 0.6, 3))
const pairing = computed(() => between(0, 1, 3.8, 1.2))
const shared = computed(() => pairing.value >= 1)
const BACK_ANGLES = [60, 108, 156, 204, 252, 300].map((degrees) => degrees * DEGREES)
function chlorineElectrons(centre: number, facing: 1 | -1, pairY: number) {
  const back = BACK_ANGLES.map((angle) => ({
    x: centre + facing * outerRadius * Math.cos(angle),
    y: ATOM_Y + outerRadius * Math.sin(angle),
  }))
  const ringX = centre + facing * outerRadius
  const front = {
    x: ringX + (0 - ringX) * pairing.value,
    y: ATOM_Y + pairY * pairing.value,
    front: true,
  }
  return [...back, front]
}
const sharingElectrons = computed(() => [
  ...chlorineElectrons(-shareGap.value / 2, 1, -7),
  ...chlorineElectrons(shareGap.value / 2, -1, 7),
])

// Trading: sodium's one outer electron jumps to chlorine's empty place, then the two ions pull together.
const { giver, taker } = tradeOneElectron(SODIUM, CHLORINE)
const sodiumInner = shellCounts(SODIUM).slice(0, -1)
const jump = computed(() => between(0, 1, SHARE_SECONDS + 1.2, 1.8))
const sodiumOuterFade = computed(() => 1 - between(0, 1, SHARE_SECONDS + 3.2, 0.8))
const charged = computed(() => inCycle.value > SHARE_SECONDS + 4)
const tradeGap = computed(() => between(240, SALT_SPACING_NM * PX_PER_NM, SHARE_SECONDS + 5, 2))
const chlorineSlots = Array.from({ length: outerCount(CHLORINE) }, (_, index) => (180 + (index + 1) * 45) * DEGREES)
const travelling = computed(() => {
  const from = -tradeGap.value / 2 + flatRingRadius(sodiumInner.length)
  const to = tradeGap.value / 2 - outerRadius
  return { x: from + (to - from) * jump.value, y: ATOM_Y - Math.sin(jump.value * Math.PI) * 30 }
})

const GRID_COLUMNS = 5
const GRID_ROWS = 3
const crystalSpacing = SALT_SPACING_NM * CRYSTAL_PX_PER_NM
const grid = saltGrid(GRID_COLUMNS, GRID_ROWS).map((ion) => ({
  ...ion,
  x: (ion.column - (GRID_COLUMNS - 1) / 2) * crystalSpacing,
  y: (ion.row - (GRID_ROWS - 1) / 2) * crystalSpacing - 50,
}))
const signText = (charge: number) => (charge > 0 ? '+' : '−')
const shellList = (shells: readonly number[]) => shells.join(', ')
</script>

<template>
  <svg
    class="draft"
    viewBox="-240 -180 480 360"
    role="img"
    aria-label="Atoms join up: chlorine atoms share a pair of electrons, sodium gives one to chlorine, and many make a salt crystal"
  >
    <rect x="-240" y="-180" width="480" height="360" :fill="INK_STYLE.paper" />

    <g v-if="sharing > 0" :opacity="sharing">
      <g v-for="side in [-1, 1]" :key="side" :transform="`translate(${(side * shareGap) / 2} ${ATOM_Y})`">
        <FlatAtom symbol="Cl" :inner-shells="chlorineInner" :outer-highlight="shared" />
      </g>
      <circle
        v-for="(electron, i) in sharingElectrons"
        :key="i"
        :cx="electron.x"
        :cy="electron.y"
        :r="OUTER_ELECTRON_RADIUS"
        :fill="'front' in electron && shared ? INK_STYLE.accent : INK_STYLE.ink"
      />
      <g class="facts" :fill="INK_STYLE.ink" text-anchor="middle">
        <template v-if="!shared">
          <text x="0" y="90" class="headline">Two chlorine atoms</text>
          <text x="0" y="116">{{ outerCount(CHLORINE) }} outer electrons each: one short of full.</text>
        </template>
        <template v-else>
          <text x="0" y="90" class="headline">They share one pair</text>
          <text x="0" y="116">The pair counts for both: each now has {{ filledCount }}, full.</text>
          <text x="0" y="138">That's a bond. Chlorine gas is made of these pairs,</text>
          <text x="0" y="158">their centres {{ CHLORINE_BOND_NM.toFixed(3) }} nm apart (drawn to scale).</text>
        </template>
      </g>
    </g>

    <g v-if="trading > 0" :opacity="trading">
      <g :transform="`translate(${-tradeGap / 2} ${ATOM_Y})`">
        <FlatAtom
          symbol="Na"
          :inner-shells="sodiumInner"
          :outer-opacity="sodiumOuterFade"
          :outer-highlight="false"
          :charge="charged ? signText(giver.charge) : ''"
          :outer-ring="sodiumOuterFade > 0"
        />
      </g>
      <g :transform="`translate(${tradeGap / 2} ${ATOM_Y})`">
        <FlatAtom
          symbol="Cl"
          :inner-shells="chlorineInner"
          :outer-highlight="charged"
          :charge="charged ? signText(taker.charge) : ''"
        />
        <circle
          v-for="(angle, i) in chlorineSlots"
          :key="i"
          :cx="outerRadius * Math.cos(angle)"
          :cy="outerRadius * Math.sin(angle)"
          :r="OUTER_ELECTRON_RADIUS"
          :fill="INK_STYLE.ink"
        />
      </g>
      <circle :cx="travelling.x" :cy="travelling.y" :r="OUTER_ELECTRON_RADIUS + 0.6" :fill="INK_STYLE.accent" />
      <g class="facts" :fill="INK_STYLE.ink" text-anchor="middle">
        <template v-if="!charged">
          <text x="0" y="90" class="headline">Sodium gives, chlorine takes</text>
          <text x="0" y="116">Sodium's one outer electron moves to chlorine.</text>
        </template>
        <template v-else>
          <text x="0" y="90" class="headline">Both full, both charged</text>
          <text x="0" y="116">
            Sodium: {{ shellList(giver.shells) }}, and +. Chlorine: {{ shellList(taker.shells) }}, and −.
          </text>
          <text x="0" y="138">Plus and minus pull together, {{ SALT_SPACING_NM.toFixed(3) }} nm apart:</text>
          <text x="0" y="158">table salt.</text>
        </template>
      </g>
    </g>

    <g v-if="crystal > 0" :opacity="crystal">
      <g v-for="(ion, i) in grid" :key="i" :transform="`translate(${ion.x} ${ion.y})`">
        <circle
          :r="ion.charge > 0 ? 15 : 22"
          :fill="ion.charge > 0 ? INK_STYLE.ink : INK_STYLE.paper"
          :fill-opacity="ion.charge > 0 ? 0.25 : 1"
          :stroke="ion.charge > 0 ? INK_STYLE.ink : INK_STYLE.accent"
          stroke-width="1.8"
        />
        <text class="sign" y="6" text-anchor="middle" :fill="INK_STYLE.ink">{{ signText(ion.charge) }}</text>
      </g>
      <g :stroke="INK_STYLE.ink" stroke-width="1" fill="none">
        <path
          :d="`M${grid[0]!.x} ${grid.at(-1)!.y + 36} v-5 M${grid[0]!.x} ${grid.at(-1)!.y + 33} H${grid[1]!.x} M${grid[1]!.x} ${grid.at(-1)!.y + 36} v-5`"
        />
      </g>
      <text
        class="small"
        :x="(grid[0]!.x + grid[1]!.x) / 2"
        :y="grid.at(-1)!.y + 50"
        text-anchor="middle"
        :fill="INK_STYLE.ink"
      >
        {{ SALT_SPACING_NM.toFixed(2) }} nm
      </text>
      <g class="facts" :fill="INK_STYLE.ink" text-anchor="middle">
        <text x="0" y="116" class="headline">Repeated in every direction: a crystal</text>
        <text x="0" y="142">Sodium (+) and chlorine (−) alternate.</text>
        <text x="0" y="162">Every neighbour is the opposite charge.</text>
      </g>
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
    700 18px/1 system-ui,
    sans-serif;
}
.facts {
  font:
    400 14px/1 system-ui,
    sans-serif;
}
.headline {
  font-weight: 600;
  font-size: 17px;
}
.small {
  font:
    600 12px/1 system-ui,
    sans-serif;
}
</style>
