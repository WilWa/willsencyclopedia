<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { INK_STYLE } from './inkStyle'
import { animate, electronAt, ORBITS } from './orbit'

const { paper: PAPER, ink: INK, accent: ACCENT } = INK_STYLE
const TRAIL_LENGTH = 18
// The hand-drawn wobble changes a few times a second, like redrawn animation frames, not every frame.
const BOIL_EVERY_SECONDS = 0.15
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

const trails = ref<string[]>(ORBITS.map(() => ''))
const heads = ref(ORBITS.map(() => ({ x: 0, y: 0 })))
const boilSeed = ref(1)
let stop = () => undefined as void

onMounted(() => {
  const history: { x: number; y: number }[][] = ORBITS.map(() => [])
  stop = animate((seconds) => {
    boilSeed.value = 1 + (Math.floor(seconds / BOIL_EVERY_SECONDS) % 3)
    ORBITS.forEach((orbit, index) => {
      const point = electronAt(orbit, seconds)
      const trail = history[index] ?? []
      trail.push(point)
      if (trail.length > TRAIL_LENGTH) trail.shift()
      trails.value[index] = trail.map(({ x, y }) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')
      heads.value[index] = point
    })
  })
})
onBeforeUnmount(() => stop())
</script>

<template>
  <svg
    class="ink"
    viewBox="-240 -180 480 360"
    role="img"
    aria-label="An atom drawn in ink: blue electrons circling a nucleus"
  >
    <defs>
      <filter id="ink-wobble">
        <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" :seed="boilSeed" />
        <feDisplacementMap in="SourceGraphic" scale="4" />
      </filter>
    </defs>
    <rect x="-240" y="-180" width="480" height="360" :fill="PAPER" />
    <g filter="url(#ink-wobble)" fill="none" :stroke="INK" stroke-linecap="round" stroke-linejoin="round">
      <ellipse
        v-for="(orbit, index) in ORBITS"
        :key="index"
        :rx="orbit.radiusX"
        :ry="orbit.radiusY"
        :transform="`rotate(${(orbit.tilt * 180) / Math.PI})`"
        stroke-width="1.8"
      />
      <circle
        v-for="(particle, index) in NUCLEUS"
        :key="`n${index}`"
        :cx="particle.x * NUCLEUS_SCALE"
        :cy="particle.y * NUCLEUS_SCALE"
        r="12"
        stroke-width="2.4"
        :fill="particle.filled ? INK : PAPER"
      />
      <polyline
        v-for="(trail, index) in trails"
        :key="`t${index}`"
        :points="trail"
        :stroke="ACCENT"
        stroke-width="4"
        opacity="0.45"
      />
      <circle
        v-for="(head, index) in heads"
        :key="`e${index}`"
        :cx="head.x"
        :cy="head.y"
        r="7.5"
        :fill="ACCENT"
        :stroke="ACCENT"
      />
    </g>
  </svg>
</template>

<style scoped>
.ink {
  width: 100%;
  max-width: 640px;
  border-radius: 6px;
}
</style>
