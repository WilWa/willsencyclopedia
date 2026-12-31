<script setup lang="ts">
import { computed, ref } from 'vue'
import { INK_STYLE } from '../inkStyle'
import {
  CRUST_SOURCE,
  MARS_SOURCE,
  MOON_SOURCE,
  SHADE_LEVELS,
  type Setting,
  type Source,
  UNIVERSE_SOURCE,
  shadeLevel,
} from './abundance'
import { ELEMENTS, type Element, MARKED } from './elements'

const CELL = 42
const GAP = 4
const NUMBER_INSET = 5
const LEFT = 70
const TOP = 24
const ROWS = 7
const COLUMNS = 18
const SERIES_GAP = 18
const SERIES_FIRST_COLUMN = 4
const SERIES_LABELS = ['57–71', '89–103']
const SHADE_OPACITY = [0.5, 0.34, 0.21, 0.11, 0.045]
const SETTINGS: Setting[] = ['universe', 'crust', 'moon', 'mars']
const SETTING_TITLE: Record<Setting, string> = { universe: 'Universe', crust: 'Earth', moon: 'Moon', mars: 'Mars' }
const SETTING_PHRASE: Record<Setting, string> = {
  universe: 'the universe',
  crust: "Earth's crust, the part we can reach",
  moon: "the Moon's surface",
  mars: "Mars's surface",
}
const SHORT_SOURCE: Record<Setting, string> = {
  universe: 'Lodders 2021',
  crust: 'Rudnick & Gao 2014',
  moon: 'Lunar Sourcebook, Apollo 16 soil',
  mars: 'Curiosity rover, Rocknest soil',
}
const SOURCES: Record<Setting, Source> = {
  universe: UNIVERSE_SOURCE,
  crust: CRUST_SOURCE,
  moon: MOON_SOURCE,
  mars: MARS_SOURCE,
}

const setting = ref<Setting>('universe')

const step = CELL + GAP
const seriesTop = TOP + ROWS * step + SERIES_GAP
const width = LEFT + COLUMNS * step + 20
const height = seriesTop + 2 * step + 30
const columnX = (column: number) => LEFT + (column - 1) * step
const rowY = (row: number) => TOP + (row - 1) * step

function corner(element: Element): { x: number; y: number } {
  const { place } = element
  if ('column' in place) return { x: columnX(place.column), y: rowY(place.row) }
  return { x: columnX(SERIES_FIRST_COLUMN + place.seriesIndex), y: seriesTop + (place.row - 6) * step }
}

const cells = computed(() =>
  ELEMENTS.map((element) => {
    const level = element.firstMadeInALab ? undefined : shadeLevel(setting.value, element.symbol)
    const marked = (MARKED as readonly string[]).includes(element.symbol)
    return {
      ...element,
      ...corner(element),
      shade: level === undefined ? 0 : SHADE_OPACITY[level]!,
      ink: marked ? INK_STYLE.accent : INK_STYLE.ink,
      strokeWidth: marked ? 2.4 : 1.2,
    }
  }),
)
const placeholders = [6, 7].map((row, index) => ({ x: columnX(3), y: rowY(row), label: SERIES_LABELS[index] }))
const headX = columnX(3) + 6
const legend = Array.from({ length: SHADE_LEVELS }, (_, level) => ({
  x: headX + level * (CELL * 0.7 + 4),
  opacity: SHADE_OPACITY[level],
}))
</script>

<template>
  <div class="periodic">
    <svg
      class="draft"
      :viewBox="`0 0 ${width} ${height}`"
      role="img"
      :aria-label="`The periodic table, shaded by how common each element is in ${SETTING_PHRASE[setting]}`"
    >
      <rect :width="width" :height="height" :fill="INK_STYLE.paper" />
      <defs>
        <filter id="table-wobble">
          <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="4" />
          <feDisplacementMap in="SourceGraphic" scale="2.2" />
        </filter>
      </defs>

      <g class="row-labels" :fill="INK_STYLE.ink">
        <text v-for="row in ROWS" :key="row" :x="LEFT - 10" :y="rowY(row) + CELL / 2 + 4" text-anchor="end">
          shell {{ row }}
        </text>
      </g>

      <g filter="url(#table-wobble)">
        <rect
          v-for="cell in cells"
          :key="cell.atomicNumber"
          :x="cell.x"
          :y="cell.y"
          :width="CELL"
          :height="CELL"
          rx="3"
          :fill="INK_STYLE.ink"
          :fill-opacity="cell.shade"
          :stroke="cell.ink"
          :stroke-width="cell.strokeWidth"
          :stroke-dasharray="cell.firstMadeInALab ? '3 3' : undefined"
        />
        <rect
          v-for="spot in placeholders"
          :key="spot.label"
          :x="spot.x"
          :y="spot.y"
          :width="CELL"
          :height="CELL"
          rx="3"
          fill="none"
          :stroke="INK_STYLE.ink"
          stroke-width="0.8"
          stroke-dasharray="1 3"
        />
      </g>

      <g v-for="cell in cells" :key="`t${cell.atomicNumber}`" :fill="cell.ink">
        <text class="number" :x="cell.x + NUMBER_INSET" :y="cell.y + NUMBER_INSET + 8">{{ cell.atomicNumber }}</text>
        <text class="symbol" :x="cell.x + CELL / 2" :y="cell.y + CELL / 2 + 11" text-anchor="middle">
          {{ cell.symbol }}
        </text>
      </g>
      <text
        v-for="spot in placeholders"
        :key="`p${spot.label}`"
        class="number"
        :x="spot.x + CELL / 2"
        :y="spot.y + CELL / 2 + 3"
        text-anchor="middle"
        :fill="INK_STYLE.ink"
      >
        {{ spot.label }}
      </text>

      <g :fill="INK_STYLE.ink">
        <text class="setting" :x="headX" :y="TOP + 22">How common in {{ SETTING_PHRASE[setting] }}</text>
        <rect
          v-for="swatch in legend"
          :key="swatch.x"
          :x="swatch.x"
          :y="TOP + 36"
          :width="CELL * 0.7"
          height="14"
          rx="2"
          :fill="INK_STYLE.ink"
          :fill-opacity="swatch.opacity"
          :stroke="INK_STYLE.ink"
          stroke-width="0.8"
        />
        <text class="small" :x="headX" :y="TOP + 68">
          by weight · darkest is most common · each step 100 times rarer
        </text>
        <text class="small" :x="headX" :y="TOP + 84">dashed: first made in a lab · blank: no figure</text>
      </g>
      <text class="small" :x="width - 20" :y="height - 10" text-anchor="end" :fill="INK_STYLE.ink">
        Source: {{ SHORT_SOURCE[setting] }}
      </text>
    </svg>

    <div class="choose" role="group" aria-label="Shade by">
      <button
        v-for="option in SETTINGS"
        :key="option"
        type="button"
        :aria-pressed="setting === option"
        @click="setting = option"
      >
        {{ SETTING_TITLE[option] }}
      </button>
    </div>
    <p v-for="option in SETTINGS" :key="option" class="sources">
      <strong>{{ SETTING_TITLE[option] }}</strong> ({{ SOURCES[option].label }}): {{ SOURCES[option].citation }}
    </p>
  </div>
</template>

<style scoped>
.draft {
  width: 100%;
  max-width: 1100px;
  border-radius: 6px;
}
.symbol {
  font:
    600 17px/1 system-ui,
    sans-serif;
}
.number {
  font:
    400 9.5px/1 system-ui,
    sans-serif;
}
.small,
.row-labels {
  font:
    400 11px/1 system-ui,
    sans-serif;
}
.setting {
  font:
    600 16px/1 system-ui,
    sans-serif;
}
.choose {
  display: flex;
  gap: 8px;
  margin-top: 8px;
}
.choose button {
  border: 1px solid #2a2622;
  border-radius: 4px;
  padding: 2px 10px;
  background: v-bind('INK_STYLE.paper');
  color: #2a2622;
}
.choose button[aria-pressed='true'] {
  background: #2a2622;
  color: v-bind('INK_STYLE.paper');
}
.sources {
  font-size: 13px;
  margin: 4px 0;
}
</style>
