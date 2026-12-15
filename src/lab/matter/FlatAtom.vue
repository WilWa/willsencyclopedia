<script setup lang="ts">
import { INK_STYLE } from '../inkStyle'
import { flatRingRadius } from './bonds'

const props = withDefaults(
  defineProps<{
    symbol: string
    /** Electrons per shell, innermost first, for the shells drawn with their electrons. */
    innerShells: readonly number[]
    /** Draw an empty ring for the outer shell; the parent places its electrons. */
    outerRing?: boolean
    outerHighlight?: boolean
    outerOpacity?: number
    charge?: string
  }>(),
  { outerRing: true, outerHighlight: false, outerOpacity: 1, charge: '' },
)

const NUCLEUS_RADIUS = 12
const INNER_ELECTRON_RADIUS = 2.6

function dots(count: number, shell: number): { x: number; y: number }[] {
  const radius = flatRingRadius(shell)
  return Array.from({ length: count }, (_, index) => {
    const angle = (index / count) * Math.PI * 2 + shell * 0.4
    return { x: radius * Math.cos(angle), y: radius * Math.sin(angle) }
  })
}
const outerShell = props.innerShells.length
</script>

<template>
  <g>
    <g v-for="(count, shell) in innerShells" :key="shell">
      <circle :r="flatRingRadius(shell)" fill="none" :stroke="INK_STYLE.ink" stroke-width="1" stroke-opacity="0.5" />
      <circle
        v-for="(dot, i) in dots(count, shell)"
        :key="i"
        :cx="dot.x"
        :cy="dot.y"
        :r="INNER_ELECTRON_RADIUS"
        :fill="INK_STYLE.ink"
      />
    </g>
    <circle
      v-if="outerRing"
      :r="flatRingRadius(outerShell)"
      fill="none"
      :stroke="outerHighlight ? INK_STYLE.accent : INK_STYLE.ink"
      :stroke-width="outerHighlight ? 2.2 : 1.4"
      :opacity="outerOpacity"
    />
    <circle :r="NUCLEUS_RADIUS" :fill="INK_STYLE.paper" :stroke="INK_STYLE.ink" stroke-width="1.8" />
    <text class="symbol" y="4.5" text-anchor="middle" :fill="INK_STYLE.ink">{{ symbol }}</text>
    <text
      v-if="charge"
      class="charge"
      :x="flatRingRadius(outerShell) * 0.75"
      :y="-flatRingRadius(outerShell) * 0.75"
      :fill="INK_STYLE.ink"
    >
      {{ charge }}
    </text>
  </g>
</template>

<style scoped>
.symbol {
  font:
    700 12px/1 system-ui,
    sans-serif;
}
.charge {
  font:
    700 22px/1 system-ui,
    sans-serif;
}
</style>
