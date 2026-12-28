<script setup lang="ts">
import { computed } from 'vue'
import { INK_STYLE } from '../lab/inkStyle'
import { ZOOM_STEPS, lengthLabel } from '../lab/matter/scale'
import { FIELD_UNITS, zoomAt } from '../lab/matter/zoomScene'

const props = defineProps<{ seconds: number }>()

const BAR_STEPS = [1, 2, 5]

const bar = computed(() => {
  const field = ZOOM_STEPS[0].field * 10 ** -zoomAt(props.seconds)
  const target = field / 4
  const decade = 10 ** Math.floor(Math.log10(target))
  const multiple = [...BAR_STEPS].reverse().find((candidate) => candidate * decade <= target) ?? 1
  const metres = multiple * decade
  return { length: (metres / field) * FIELD_UNITS, label: lengthLabel(metres) }
})
</script>

<template>
  <g transform="translate(-136 134)">
    <rect x="-4" y="-16" :width="bar.length + 8" height="24" rx="3" :fill="INK_STYLE.paper" fill-opacity="0.85" />
    <line x1="0" y1="0" :x2="bar.length" y2="0" :stroke="INK_STYLE.accent" stroke-width="3" />
    <text class="bar" x="0" y="-5" :fill="INK_STYLE.accent">{{ bar.label }}</text>
  </g>
</template>

<style scoped>
.bar {
  font:
    600 12px/1 system-ui,
    sans-serif;
}
</style>
