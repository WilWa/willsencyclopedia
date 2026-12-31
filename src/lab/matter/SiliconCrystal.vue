<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { INK_STYLE, accentName } from '../inkStyle'
import { animate } from '../orbit'
import { wander } from './metals'
import { NEIGHBOURS, atomsPerLooseElectron, outerCountInCrystal } from './silicon'
import { project, type Vector } from './sphere'

const PYRAMID_SECONDS = 6
const CRYSTAL_SECONDS = 13
const CYCLE_SECONDS = PYRAMID_SECONDS + CRYSTAL_SECONDS
const FADE_SECONDS = 0.5
const PYRAMID_REACH = 95
const TILT = 0.35
const COLUMNS = 5
const ROWS = 3
const SPACING = 78
const GRID_Y = -60
const ATOM_RADIUS = 14
const STUB = 26
const BREAK_EVERY_SECONDS = 4
const LOOSE_SECONDS = 3
// Which bonds break, in turn: picked by hand to spread across the crystal.
const BREAKING_BONDS = [6, 13, 3, 17]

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
const pyramid = computed(() => beatOpacity(0, PYRAMID_SECONDS))
const crystal = computed(() => beatOpacity(PYRAMID_SECONDS, CRYSTAL_SECONDS))

const CORNERS: Vector[] = [
  [1, 1, 1],
  [1, -1, -1],
  [-1, 1, -1],
  [-1, -1, 1],
].map(([x, y, z]) => [x! / Math.sqrt(3), y! / Math.sqrt(3), z! / Math.sqrt(3)] as Vector)
const spin = computed(() => seconds.value * 0.6)
const corners = computed(() =>
  CORNERS.map((corner) => project(corner, PYRAMID_REACH, spin.value, TILT)).map((at) => ({ ...at, y: at.y - 30 })),
)
const edges = computed(() => corners.value.flatMap((a, i) => corners.value.slice(i + 1).map((b) => ({ a, b }))))

const atoms = Array.from({ length: ROWS }, (_, row) =>
  Array.from({ length: COLUMNS }, (_, column) => ({
    x: (column - (COLUMNS - 1) / 2) * SPACING,
    y: (row - (ROWS - 1) / 2) * SPACING + GRID_Y,
  })),
).flat()
interface Bond {
  x1: number
  y1: number
  x2: number
  y2: number
}
const half = SPACING / 2
const bonds: Bond[] = atoms.flatMap((atom, index) => {
  const column = index % COLUMNS
  const row = Math.floor(index / COLUMNS)
  const right = column < COLUMNS - 1 ? { x1: atom.x, y1: atom.y, x2: atom.x + SPACING, y2: atom.y } : null
  const down = row < ROWS - 1 ? { x1: atom.x, y1: atom.y, x2: atom.x, y2: atom.y + SPACING } : null
  const stubs = [
    column === 0 ? { x1: atom.x, y1: atom.y, x2: atom.x - STUB - half / 2, y2: atom.y } : null,
    column === COLUMNS - 1 ? { x1: atom.x, y1: atom.y, x2: atom.x + STUB + half / 2, y2: atom.y } : null,
    row === 0 ? { x1: atom.x, y1: atom.y, x2: atom.x, y2: atom.y - STUB - half / 2 } : null,
    row === ROWS - 1 ? { x1: atom.x, y1: atom.y, x2: atom.x, y2: atom.y + STUB + half / 2 } : null,
  ]
  return [right, down, ...stubs].filter((bond): bond is Bond => bond !== null)
})
function pair(bond: Bond): { x: number; y: number }[] {
  const full = Math.hypot(bond.x2 - bond.x1, bond.y2 - bond.y1)
  const along = Math.min(full, SPACING) / 2
  const ux = (bond.x2 - bond.x1) / full
  const uy = (bond.y2 - bond.y1) / full
  const mx = bond.x1 + ux * along
  const my = bond.y1 + uy * along
  return [-1, 1].map((side) => ({ x: mx - uy * side * 4, y: my + ux * side * 4 }))
}

const intoCrystal = computed(() => inCycle.value - PYRAMID_SECONDS)
const breakIndex = computed(() => Math.floor(Math.max(0, intoCrystal.value - 2) / BREAK_EVERY_SECONDS))
const breakAge = computed(() => Math.max(0, intoCrystal.value - 2) - breakIndex.value * BREAK_EVERY_SECONDS)
const broken = computed(() =>
  intoCrystal.value > 2 && breakAge.value < LOOSE_SECONDS
    ? BREAKING_BONDS[breakIndex.value % BREAKING_BONDS.length]!
    : -1,
)
const loose = computed(() => {
  if (broken.value < 0) return null
  const start = pair(bonds[broken.value]!)[1]!
  const roam = wander(broken.value, breakAge.value * 2)
  const away = Math.min(1, breakAge.value / 0.6)
  const bounds = { left: atoms[0]!.x, top: atoms[0]!.y, width: (COLUMNS - 1) * SPACING, height: (ROWS - 1) * SPACING }
  const target = { x: bounds.left + roam.x * bounds.width, y: bounds.top + roam.y * bounds.height }
  return { gap: start, x: start.x + (target.x - start.x) * away, y: start.y + (target.y - start.y) * away }
})
const fiveTrillion = Math.round(atomsPerLooseElectron() / 1e12)
</script>

<template>
  <svg
    class="draft"
    viewBox="-240 -180 480 360"
    role="img"
    aria-label="Silicon: each atom holds four neighbours; when warm, now and then an electron shakes loose and leaves a gap"
  >
    <rect x="-240" y="-180" width="480" height="360" :fill="INK_STYLE.paper" />

    <g v-if="pyramid > 0" :opacity="pyramid">
      <line
        v-for="(edge, i) in edges"
        :key="`e${i}`"
        :x1="edge.a.x"
        :y1="edge.a.y"
        :x2="edge.b.x"
        :y2="edge.b.y"
        :stroke="INK_STYLE.ink"
        stroke-width="1"
        stroke-dasharray="3 4"
        stroke-opacity="0.5"
      />
      <line
        v-for="(corner, i) in corners"
        :key="`b${i}`"
        x1="0"
        y1="-30"
        :x2="corner.x"
        :y2="corner.y"
        :stroke="INK_STYLE.accent"
        stroke-width="2.4"
      />
      <template v-for="(corner, i) in [...corners].sort((a, b) => a.depth - b.depth)" :key="`a${i}`">
        <circle
          :cx="corner.x"
          :cy="corner.y"
          :r="16 * (1 + 0.25 * corner.depth)"
          :fill="INK_STYLE.paper"
          :stroke="INK_STYLE.ink"
          stroke-width="1.6"
        />
        <text class="small" :x="corner.x" :y="corner.y + 4" text-anchor="middle" :fill="INK_STYLE.ink">Si</text>
      </template>
      <circle
        cx="0"
        cy="-30"
        r="18"
        :fill="INK_STYLE.ink"
        fill-opacity="0.2"
        :stroke="INK_STYLE.ink"
        stroke-width="1.8"
      />
      <text class="small" x="0" y="-26" text-anchor="middle" :fill="INK_STYLE.ink">Si</text>
      <g class="facts" :fill="INK_STYLE.ink" text-anchor="middle">
        <text x="0" y="110" class="headline">Silicon</text>
        <text x="0" y="136">Each atom holds {{ NEIGHBOURS }} neighbours, at the corners of a pyramid.</text>
        <text x="0" y="156">Every bond ({{ accentName }}) is a shared pair of electrons.</text>
      </g>
    </g>

    <g v-if="crystal > 0" :opacity="crystal">
      <line
        v-for="(bond, i) in bonds"
        :key="`l${i}`"
        :x1="bond.x1"
        :y1="bond.y1"
        :x2="bond.x2"
        :y2="bond.y2"
        :stroke="INK_STYLE.ink"
        stroke-width="1.2"
        stroke-opacity="0.4"
      />
      <template v-for="(bond, i) in bonds" :key="`p${i}`">
        <circle
          v-for="(dot, j) in pair(bond)"
          v-show="!(i === broken && j === 1)"
          :key="j"
          :cx="dot.x"
          :cy="dot.y"
          r="3"
          :fill="INK_STYLE.ink"
        />
      </template>
      <g v-for="(atom, i) in atoms" :key="`a${i}`">
        <circle
          :cx="atom.x"
          :cy="atom.y"
          :r="ATOM_RADIUS"
          :fill="INK_STYLE.paper"
          :stroke="INK_STYLE.ink"
          stroke-width="1.6"
        />
        <text class="small" :x="atom.x" :y="atom.y + 4" text-anchor="middle" :fill="INK_STYLE.ink">Si</text>
      </g>
      <template v-if="loose">
        <circle
          :cx="loose.gap.x"
          :cy="loose.gap.y"
          r="4.5"
          fill="none"
          :stroke="INK_STYLE.ink"
          stroke-width="1.4"
          stroke-dasharray="2 2"
        />
        <text class="small" :x="loose.gap.x + 8" :y="loose.gap.y - 8" :fill="INK_STYLE.ink">gap</text>
        <circle :cx="loose.x" :cy="loose.y" r="4.6" :fill="INK_STYLE.accent" />
      </template>
      <g class="facts" :fill="INK_STYLE.ink" text-anchor="middle">
        <text x="0" y="86">4 own electrons + 4 shared = {{ outerCountInCrystal() }}: full, no loose ones.</text>
        <text x="0" y="110">Warm, now and then one shakes loose ({{ accentName }}) and leaves a gap.</text>
        <text x="0" y="130">Really about 1 per {{ fiveTrillion }} trillion atoms (drawn far more often).</text>
        <text x="0" y="150">Copper has 1 per atom.</text>
        <text x="0" y="172" class="total" :fill="INK_STYLE.accent">
          A little conduction, and it can be tuned: chapter 3.
        </text>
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
.headline,
.total {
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
