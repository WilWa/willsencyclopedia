<script setup lang="ts">
import { computed } from 'vue'
import { INK_STYLE } from '../inkStyle'
import { NUCLEUS_RADIUS, element, shellCounts, shellRadius } from './shells'
import { SHELL_CAPACITIES } from './shells'
import { fillOrder, hazePoints, project } from './sphere'

const props = withDefaults(
  defineProps<{
    atomicNumber: number
    /** How many electrons have arrived so far, for the filling animation; all of them when left out. */
    arrived?: number
    /** 0 to 1: how far the newest electron has dropped in onto its place. */
    landing?: number
    /** The turn about the upright axis, in radians. */
    spin?: number
    highlightOuter?: boolean
    boilSeed?: number
    nucleusRadius?: number
  }>(),
  { arrived: undefined, landing: 1, spin: 0, highlightOuter: false, boilSeed: 1, nucleusRadius: NUCLEUS_RADIUS },
)

// Tipped a little toward the viewer, so the shells read as round and electrons pass in front and behind.
const TILT = 0.38
const ELECTRON_RADIUS = 6
const DEPTH_SIZE = 0.3
const BACK_OPACITY = 0.35
const DROP_DISTANCE = 90
// Each shell's cloud: a light stipple of where its electrons are likely to be.
const HAZE_POINTS_PER_SHELL = [90, 170, 230, 260]
const HAZE_SPREAD = 0.12
const HAZE_DOT = 1.4
const HAZE_OPACITY = 0.3

const filterId = `sphere-wobble-${Math.random().toString(36).slice(2)}`
const current = computed(() => Math.max(1, props.arrived ?? props.atomicNumber))
const shells = computed(() => shellCounts(current.value))
const outerShell = computed(() => shells.value.length - 1)
const symbol = computed(() => element(current.value).symbol)
const filling = computed(() => props.arrived !== undefined && props.landing < 1)

const electrons = computed(() =>
  shells.value
    .flatMap((count, shell) =>
      fillOrder(SHELL_CAPACITIES[shell] ?? 8)
        .slice(0, count)
        .map((point, index) => {
          const isNewest = filling.value && shell === outerShell.value && index === count - 1
          const radius = shellRadius(shell) + (isNewest ? (1 - props.landing) * DROP_DISTANCE : 0)
          const at = project(point, radius, props.spin, TILT)
          return {
            ...at,
            size: ELECTRON_RADIUS * (1 + DEPTH_SIZE * at.depth),
            opacity: at.depth < 0 ? BACK_OPACITY + (1 - BACK_OPACITY) * (1 + at.depth) : 1,
            fill: props.highlightOuter && shell === outerShell.value ? INK_STYLE.accent : INK_STYLE.ink,
          }
        }),
    )
    .sort((a, b) => a.depth - b.depth),
)
const haze = computed(() =>
  shells.value.map((_, shell) => {
    const radius = shellRadius(shell)
    const dots = hazePoints(HAZE_POINTS_PER_SHELL[shell] ?? 200, HAZE_SPREAD, shell + 1).map(
      ({ direction, distance }) => project(direction, radius * distance, props.spin, TILT),
    )
    const path = (keep: (depth: number) => boolean) =>
      dots
        .filter(({ depth }) => keep(depth))
        .map(({ x, y }) => `M${x.toFixed(1)} ${y.toFixed(1)}h0`)
        .join('')
    return { back: path((depth) => depth < 0), front: path((depth) => depth >= 0), ink: shellInk(shell) }
  }),
)
const behind = computed(() => electrons.value.filter((electron) => electron.depth < 0))
const inFront = computed(() => electrons.value.filter((electron) => electron.depth >= 0))
const shellInk = (shell: number) =>
  props.highlightOuter && shell === outerShell.value ? INK_STYLE.accent : INK_STYLE.ink
</script>

<template>
  <g>
    <defs>
      <filter :id="filterId">
        <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" :seed="boilSeed" />
        <feDisplacementMap in="SourceGraphic" scale="3.5" />
      </filter>
    </defs>
    <g :filter="`url(#${filterId})`" stroke-linecap="round">
      <path
        v-for="(cloud, shell) in haze"
        :key="`hb${shell}`"
        :d="cloud.back"
        :stroke="cloud.ink"
        :stroke-width="HAZE_DOT"
        :opacity="HAZE_OPACITY * BACK_OPACITY"
      />
      <circle
        v-for="electron in behind"
        :key="`b${electron.x}${electron.y}`"
        :cx="electron.x"
        :cy="electron.y"
        :r="electron.size"
        :fill="electron.fill"
        :opacity="electron.opacity"
      />
      <g v-for="(_, shell) in shells" :key="`s${shell}`" fill="none" :stroke="shellInk(shell)">
        <circle :r="shellRadius(shell)" stroke-width="1.8" />
        <ellipse :rx="shellRadius(shell)" :ry="shellRadius(shell) * Math.sin(TILT)" stroke-width="1" opacity="0.45" />
      </g>
      <path
        v-for="(cloud, shell) in haze"
        :key="`hf${shell}`"
        :d="cloud.front"
        :stroke="cloud.ink"
        :stroke-width="HAZE_DOT"
        :opacity="HAZE_OPACITY"
      />
      <circle
        :r="nucleusRadius"
        :fill="INK_STYLE.paper"
        :stroke="INK_STYLE.ink"
        :stroke-width="Math.min(2.4, nucleusRadius / 2)"
      />
      <circle
        v-for="electron in inFront"
        :key="`f${electron.x}${electron.y}`"
        :cx="electron.x"
        :cy="electron.y"
        :r="electron.size"
        :fill="electron.fill"
      />
    </g>
    <text v-if="nucleusRadius >= NUCLEUS_RADIUS" class="symbol" y="7" text-anchor="middle" :fill="INK_STYLE.ink">{{
      symbol
    }}</text>
  </g>
</template>

<style scoped>
.symbol {
  font:
    600 19px/1 system-ui,
    sans-serif;
}
</style>
