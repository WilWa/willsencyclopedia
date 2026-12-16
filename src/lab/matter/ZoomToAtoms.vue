<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { INK_STYLE } from '../inkStyle'
import { animate } from '../orbit'
import { ZOOM_STEPS, lengthLabel } from './scale'
import ZoomPart from './ZoomPart.vue'
import { FIELD_UNITS, ZOOM_PARTS, zoomAt, type ZoomPartName } from './zoomScene'

const BAR_STEPS = [1, 2, 5]

const seconds = ref(0)
let stop = () => undefined as void
onMounted(() => {
  stop = animate((elapsed) => {
    seconds.value = elapsed
  })
})
onBeforeUnmount(() => stop())

const zoom = computed(() => zoomAt(seconds.value))
const field = computed(() => ZOOM_STEPS[0].field * 10 ** -zoom.value)
const nearest = computed(() => ZOOM_STEPS[Math.round(zoom.value)]!)
const LINE_LENGTH = 18
const seesLines = computed(() =>
  nearest.value.sees.split(' ').reduce<string[]>((lines, word) => {
    const last = lines.at(-1)
    if (last !== undefined && `${last} ${word}`.length <= LINE_LENGTH) lines[lines.length - 1] = `${last} ${word}`
    else lines.push(word)
    return lines
  }, []),
)

const copies = computed(() =>
  ZOOM_PARTS.flatMap((part) =>
    part.placementsAt(seconds.value).map((placement) => ({ part: part.name as ZoomPartName, ...placement })),
  ).filter(({ opacity }) => (opacity ?? 1) > 0),
)

const bar = computed(() => {
  const target = field.value / 4
  const decade = 10 ** Math.floor(Math.log10(target))
  const multiple = [...BAR_STEPS].reverse().find((candidate) => candidate * decade <= target) ?? 1
  const metres = multiple * decade
  return { length: (metres / field.value) * FIELD_UNITS, label: lengthLabel(metres) }
})
</script>

<template>
  <svg
    class="draft"
    viewBox="-240 -180 480 360"
    role="img"
    aria-label="Zooming into a pencil tip, ten times closer each step, down to carbon atoms"
  >
    <rect x="-240" y="-180" width="480" height="360" :fill="INK_STYLE.paper" />
    <defs>
      <clipPath id="zoom-window"><rect x="-150" y="-150" width="300" height="300" rx="6" /></clipPath>
      <filter id="zoom-wobble">
        <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="3" />
        <feDisplacementMap in="SourceGraphic" scale="2.5" />
      </filter>
    </defs>
    <g transform="translate(-70 0)">
      <g clip-path="url(#zoom-window)">
        <g filter="url(#zoom-wobble)" :stroke="INK_STYLE.ink" fill="none" stroke-linecap="round">
          <g
            v-for="(copy, index) in copies"
            :key="index"
            :transform="`scale(${copy.scale}) translate(${copy.x} ${copy.y})`"
            :opacity="copy.opacity"
            :stroke-width="1.6 / (copy.scale ?? 1)"
          >
            <ZoomPart :part="copy.part" />
          </g>
        </g>
      </g>
      <rect x="-150" y="-150" width="300" height="300" rx="6" fill="none" :stroke="INK_STYLE.ink" stroke-width="1.6" />
      <g :transform="`translate(-136 134)`">
        <rect x="-4" y="-16" :width="bar.length + 8" height="24" rx="3" :fill="INK_STYLE.paper" fill-opacity="0.85" />
        <line x1="0" y1="0" :x2="bar.length" y2="0" :stroke="INK_STYLE.accent" stroke-width="3" />
        <text class="bar" x="0" y="-5" :fill="INK_STYLE.accent">{{ bar.label }}</text>
      </g>
    </g>
    <g :fill="INK_STYLE.ink">
      <text class="field" x="96" y="-110">{{ lengthLabel(nearest.field) }} across</text>
      <text class="sees" x="96" y="-84">
        <tspan v-for="(line, i) in seesLines" :key="i" x="96" :dy="i === 0 ? 0 : 19">{{ line }}</tspan>
      </text>
    </g>
  </svg>
</template>

<style scoped>
.draft {
  width: 100%;
  max-width: 720px;
  border-radius: 6px;
}
.field {
  font:
    600 18px/1 system-ui,
    sans-serif;
}
.sees {
  font:
    400 14px/1 system-ui,
    sans-serif;
}
.bar {
  font:
    600 12px/1 system-ui,
    sans-serif;
}
</style>
