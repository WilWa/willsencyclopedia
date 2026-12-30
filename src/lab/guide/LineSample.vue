<script setup lang="ts">
import type { Point } from '../../draw/drawing'
import { PEN_SIZE, strokePath } from '../../draw/outline'
import { INK_STYLE } from '../inkStyle'

const LENGTH = 260
const POINTS = 40

const line = (y: number, pressureAt: (along: number) => number) =>
  strokePath({
    points: Array.from({ length: POINTS + 1 }, (_, index): Point => {
      const along = index / POINTS
      return [along * LENGTH, y + 3 * Math.sin(along * 7), pressureAt(along), index * 10]
    }),
  })

const samples = [
  { label: 'Light', d: line(20, () => 0.2) },
  { label: 'Light to hard', d: line(50, (along) => 0.1 + 0.9 * along) },
  { label: 'Hard', d: line(80, () => 1) },
]
</script>

<template>
  <svg viewBox="-20 0 400 100" role="img" :aria-label="`Pen lines, ${PEN_SIZE} units wide, at three pressures`">
    <rect x="-20" width="400" height="100" :fill="INK_STYLE.paper" />
    <g v-for="(sample, index) in samples" :key="sample.label" :fill="INK_STYLE.ink">
      <path :d="sample.d" />
      <text x="275" :y="24 + index * 30">{{ sample.label }}</text>
    </g>
  </svg>
</template>

<style scoped>
svg {
  display: block;
  width: 100%;
  max-width: 560px;
  border-radius: 6px;
}
text {
  font:
    400 14px/1 system-ui,
    sans-serif;
}
</style>
