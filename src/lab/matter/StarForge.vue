<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { INK_STYLE } from '../inkStyle'
import { animate } from '../orbit'
import { BINDING, STAR_LAYERS, hydrogenPerHelium, tightestBound } from './origins'

const BIG_BANG_SECONDS = 5
const STAR_SECONDS = 8
const BURST_SECONDS = 6
const CYCLE_SECONDS = BIG_BANG_SECONDS + STAR_SECONDS + BURST_SECONDS
const FADE_SECONDS = 0.6
const STAR = { x: -125, y: 0, r: 100 }
const LAYER_NAMES: Record<string, string> = {
  H: 'hydrogen',
  He: 'helium',
  C: 'carbon',
  O: 'oxygen',
  Si: 'silicon',
  Fe: 'iron',
}
const HELIUM_COUNT = 4
// Scattered through the field; every 13th place would line them up on one arm of the spiral.
const HELIUM_PLACES = new Set([4, 19, 30, 46])
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5))
const PLOT = { x: 20, bottom: -20, width: 200, height: 120, maxMass: 240, maxKev: 9000 }
const BURST_REACH = 105
const BURST_ATOMS = ['O', 'C', 'Si', 'Ne', 'O', 'Mg', 'Fe', 'C', 'O', 'S', 'Ca', 'O', 'Si', 'Fe']
const CHIP_SILICON = 2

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
const bigBang = computed(() => beatOpacity(0, BIG_BANG_SECONDS))
const star = computed(() => beatOpacity(BIG_BANG_SECONDS, STAR_SECONDS))
const burst = computed(() => beatOpacity(BIG_BANG_SECONDS + STAR_SECONDS, BURST_SECONDS))

const hydrogenRatio = Math.round(hydrogenPerHelium())
const nuclei = Array.from({ length: HELIUM_COUNT * (hydrogenRatio + 1) }, (_, index) => {
  const radius = 9 * Math.sqrt(index + 1)
  return {
    x: STAR.x + radius * Math.cos(index * GOLDEN_ANGLE),
    y: STAR.y + radius * Math.sin(index * GOLDEN_ANGLE),
    helium: HELIUM_PLACES.has(index),
  }
})
const jiggle = computed(() => Math.sin(seconds.value * 3) * 1.5)

const layerRadii = STAR_LAYERS.map((_, index) => STAR.r * (1 - index / STAR_LAYERS.length))
const layersShown = computed(() => {
  const into = inCycle.value - BIG_BANG_SECONDS
  return Math.min(STAR_LAYERS.length, Math.floor(into / 0.7) + 1)
})
function layerLabelY(index: number): number {
  const inner = layerRadii[index + 1] ?? 0
  return STAR.y - (layerRadii[index]! + inner) / 2 + 4
}

const plotX = (massNumber: number) => PLOT.x + (massNumber / PLOT.maxMass) * PLOT.width
const plotY = (kev: number) => PLOT.bottom - (kev / PLOT.maxKev) * PLOT.height
const curve = BINDING.map((nucleus) => `${plotX(nucleus.massNumber)},${plotY(nucleus.kevPerParticle)}`).join(' ')
const LABELLED = new Set(['H', 'He', 'Si', 'U'])
const tightest = tightestBound()

const burstProgress = computed(() => {
  const into = inCycle.value - BIG_BANG_SECONDS - STAR_SECONDS
  const linear = Math.min(1, Math.max(0, into / (BURST_SECONDS * 0.6)))
  return 1 - (1 - linear) ** 3
})
const flying = computed(() =>
  BURST_ATOMS.map((symbol, index) => {
    const angle = (index / BURST_ATOMS.length) * Math.PI * 2 + 0.2
    const reach = 14 + (BURST_REACH - 14) * burstProgress.value * (0.75 + (0.25 * ((index * 7) % 4)) / 3)
    return {
      symbol,
      x: STAR.x + reach * Math.cos(angle),
      y: STAR.y + reach * Math.sin(angle),
      chip: index === CHIP_SILICON,
    }
  }),
)
const chipAtom = computed(() => flying.value[CHIP_SILICON]!)
</script>

<template>
  <svg
    class="draft"
    viewBox="-240 -180 480 360"
    role="img"
    aria-label="Where atoms come from: the Big Bang, a big star, and the burst that scatters its atoms"
  >
    <rect x="-240" y="-180" width="480" height="360" :fill="INK_STYLE.paper" />

    <g v-if="bigBang > 0" :opacity="bigBang">
      <circle
        v-for="(nucleus, i) in nuclei"
        :key="i"
        :cx="nucleus.x + (i % 2 ? jiggle : -jiggle)"
        :cy="nucleus.y + (i % 3 ? -jiggle : jiggle)"
        :r="nucleus.helium ? 7 : 3.5"
        :fill="nucleus.helium ? INK_STYLE.ink : INK_STYLE.paper"
        :fill-opacity="nucleus.helium ? 0.45 : 1"
        :stroke="INK_STYLE.ink"
        stroke-width="1.4"
      />
      <g class="facts" :fill="INK_STYLE.ink">
        <text x="20" y="-90" class="headline">After the Big Bang</text>
        <text x="20" y="-58">Only two kinds of atom:</text>
        <circle cx="28" cy="-35" r="3.5" :fill="INK_STYLE.paper" :stroke="INK_STYLE.ink" stroke-width="1.4" />
        <text x="42" y="-30">hydrogen</text>
        <circle
          cx="28"
          cy="-12"
          r="7"
          :fill="INK_STYLE.ink"
          fill-opacity="0.45"
          :stroke="INK_STYLE.ink"
          stroke-width="1.4"
        />
        <text x="42" y="-7">helium</text>
        <text x="20" y="30">About {{ hydrogenRatio }} hydrogen for each</text>
        <text x="20" y="48">helium; by weight, about 3 to 1.</text>
        <text x="20" y="84">Everything heavier came later,</text>
        <text x="20" y="102">from stars.</text>
      </g>
    </g>

    <g v-if="star > 0" :opacity="star">
      <circle
        v-for="(radius, i) in layerRadii.slice(0, layersShown)"
        :key="i"
        :cx="STAR.x"
        :cy="STAR.y"
        :r="radius"
        :fill="i === STAR_LAYERS.length - 1 ? INK_STYLE.accent : INK_STYLE.ink"
        :fill-opacity="i === STAR_LAYERS.length - 1 ? 0.35 : 0.05"
        :stroke="INK_STYLE.ink"
        stroke-width="1.6"
      />
      <text
        v-for="(symbol, i) in STAR_LAYERS.slice(0, layersShown)"
        :key="symbol"
        class="small"
        :x="STAR.x"
        :y="layerLabelY(i)"
        text-anchor="middle"
        :fill="i === STAR_LAYERS.length - 1 ? INK_STYLE.accent : INK_STYLE.ink"
      >
        {{ LAYER_NAMES[symbol] }}
      </text>
      <text :x="STAR.x" :y="STAR.y + STAR.r + 26" class="facts" text-anchor="middle" :fill="INK_STYLE.ink">
        A big star, late in life
      </text>

      <g :stroke="INK_STYLE.ink" fill="none" stroke-width="1.2">
        <path :d="`M${PLOT.x} ${PLOT.bottom - PLOT.height - 6} V${PLOT.bottom} H${PLOT.x + PLOT.width}`" />
        <polyline :points="curve" stroke-width="1.8" />
      </g>
      <circle
        v-for="nucleus in BINDING"
        :key="nucleus.symbol"
        :cx="plotX(nucleus.massNumber)"
        :cy="plotY(nucleus.kevPerParticle)"
        r="2.5"
        :fill="INK_STYLE.ink"
      />
      <g class="small" :fill="INK_STYLE.ink">
        <text
          v-for="nucleus in BINDING.filter((candidate) => LABELLED.has(candidate.symbol))"
          :key="nucleus.symbol"
          :x="plotX(nucleus.massNumber) + 5"
          :y="plotY(nucleus.kevPerParticle) + 14"
        >
          {{ nucleus.symbol }}
        </text>
        <text :x="PLOT.x" :y="PLOT.bottom - PLOT.height - 14">held tighter ↑</text>
        <text :x="PLOT.x + PLOT.width" :y="PLOT.bottom + 16" text-anchor="end">heavier →</text>
      </g>
      <circle
        :cx="plotX(tightest.massNumber)"
        :cy="plotY(tightest.kevPerParticle)"
        r="6"
        fill="none"
        :stroke="INK_STYLE.accent"
        stroke-width="2"
      />
      <text
        class="small"
        :x="plotX(tightest.massNumber) + 4"
        :y="plotY(tightest.kevPerParticle) + 22"
        :fill="INK_STYLE.accent"
      >
        iron: held tightest
      </text>
      <g class="facts" :fill="INK_STYLE.ink">
        <text x="20" y="30">Fusing light nuclei, up to iron,</text>
        <text x="20" y="48">gives off energy: that's starlight.</text>
        <text x="20" y="76">Past iron, fusing costs energy,</text>
        <text x="20" y="94">so the core fills up with iron.</text>
      </g>
    </g>

    <g v-if="burst > 0" :opacity="burst">
      <circle
        :cx="STAR.x"
        :cy="STAR.y"
        :r="STAR.r * 0.2 + BURST_REACH * burstProgress"
        :fill="INK_STYLE.ink"
        :fill-opacity="0.06 * (1 - burstProgress)"
        :stroke="INK_STYLE.ink"
        stroke-width="1.4"
        stroke-dasharray="3 5"
        :stroke-opacity="1 - burstProgress"
      />
      <g v-for="(atom, i) in flying" :key="i">
        <circle
          :cx="atom.x"
          :cy="atom.y"
          r="10"
          :fill="INK_STYLE.paper"
          :stroke="atom.chip ? INK_STYLE.accent : INK_STYLE.ink"
          :stroke-width="atom.chip ? 2.4 : 1.4"
        />
        <text
          class="small"
          :x="atom.x"
          :y="atom.y + 4"
          text-anchor="middle"
          :fill="atom.chip ? INK_STYLE.accent : INK_STYLE.ink"
        >
          {{ atom.symbol }}
        </text>
      </g>
      <text
        v-if="burstProgress > 0.8"
        class="small"
        :x="chipAtom.x - 14"
        :y="chipAtom.y + 26"
        text-anchor="middle"
        :fill="INK_STYLE.accent"
      >
        the silicon in a chip
      </text>
      <g class="facts" :fill="INK_STYLE.ink">
        <text x="20" y="-90" class="headline">The burst</text>
        <text x="20" y="-58">The star explodes and throws out</text>
        <text x="20" y="-40">what it made.</text>
        <text x="20" y="-4">Atoms heavier than iron: about</text>
        <text x="20" y="14">half are made slowly in dying</text>
        <text x="20" y="32">giant stars, the rest in bursts</text>
        <text x="20" y="50">and colliding neutron stars.</text>
        <text x="20" y="90" class="total" :fill="INK_STYLE.accent">The silicon in a chip</text>
        <text x="20" y="108" class="total" :fill="INK_STYLE.accent">was made in a star.</text>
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
    600 11px/1 system-ui,
    sans-serif;
}
</style>
