<script setup lang="ts">
import { computed } from 'vue'
import { INK_STYLE } from './inkStyle'
import { electronAt, ORBITS } from './orbit'

// With `only` set to a part's name, just that part is drawn, as the tracing page shows it.
const props = defineProps<{ seconds: number; boilSeed?: number; only?: string }>()
const shows = (name: string) => props.only === undefined || props.only === name

const TRAIL_POINTS = 18
const TRAIL_STEP_SECONDS = 1 / 60
const NUCLEUS_SCALE = 1.25
const NUCLEUS = [
  { x: -12, y: -8, filled: true },
  { x: 11, y: -9, filled: false },
  { x: -2, y: 11, filled: true },
  { x: 14, y: 9, filled: false },
  { x: -15, y: 8, filled: false },
  { x: 1, y: -1, filled: true },
  { x: 6, y: 2, filled: false },
]

const filterId = `ink-wobble-${Math.random().toString(36).slice(2)}`
const orbits = computed(() =>
  ORBITS.map((orbit, index) => ({ orbit, index })).filter(({ index }) => shows(`orbit-${index + 1}`)),
)
// The electron is traced once and copied, so tracing shows only the first.
const electronCount = computed(() => (props.only === undefined ? ORBITS.length : props.only === 'electron' ? 1 : 0))
const electrons = computed(() =>
  ORBITS.slice(0, electronCount.value).map((orbit) => ({
    head: electronAt(orbit, props.seconds),
    trail: Array.from({ length: TRAIL_POINTS }, (_, step) =>
      electronAt(orbit, props.seconds - (TRAIL_POINTS - 1 - step) * TRAIL_STEP_SECONDS),
    )
      .map(({ x, y }) => `${x.toFixed(1)},${y.toFixed(1)}`)
      .join(' '),
  })),
)
</script>

<template>
  <g>
    <defs>
      <filter :id="filterId">
        <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" :seed="boilSeed ?? 1" />
        <feDisplacementMap in="SourceGraphic" scale="4" />
      </filter>
    </defs>
    <g :filter="`url(#${filterId})`" fill="none" :stroke="INK_STYLE.ink" stroke-linecap="round" stroke-linejoin="round">
      <ellipse
        v-for="{ orbit, index } in orbits"
        :key="index"
        :rx="orbit.radiusX"
        :ry="orbit.radiusY"
        :transform="`rotate(${(orbit.tilt * 180) / Math.PI})`"
        stroke-width="1.8"
      />
      <circle
        v-for="(particle, index) in shows('nucleus') ? NUCLEUS : []"
        :key="`n${index}`"
        :cx="particle.x * NUCLEUS_SCALE"
        :cy="particle.y * NUCLEUS_SCALE"
        r="12"
        stroke-width="2.4"
        :fill="particle.filled ? INK_STYLE.ink : INK_STYLE.paper"
      />
      <polyline
        v-for="(electron, index) in only === undefined ? electrons : []"
        :key="`t${index}`"
        :points="electron.trail"
        :stroke="INK_STYLE.accent"
        stroke-width="4"
        opacity="0.45"
      />
      <circle
        v-for="(electron, index) in electrons"
        :key="`e${index}`"
        :cx="electron.head.x"
        :cy="electron.head.y"
        r="7.5"
        :fill="INK_STYLE.accent"
        :stroke="INK_STYLE.accent"
      />
    </g>
  </g>
</template>
