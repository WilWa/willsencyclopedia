<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { INK_STYLE } from '../inkStyle'
import { animate } from '../orbit'
import { GRAPHITE_BOND_NM, GRAPHITE_LAYER_NM, ZOOM_STEPS, graphiteLayer, lengthLabel } from './scale'

const HOLD_SECONDS = 1.8
const ZOOM_SECONDS = 1.4
const FINAL_HOLD_SECONDS = 3
const LAST_STEP = ZOOM_STEPS.length - 1
const CYCLE_SECONDS = LAST_STEP * (HOLD_SECONDS + ZOOM_SECONDS) + FINAL_HOLD_SECONDS
// Each scene is drawn with its field of view this many units wide.
const FIELD_UNITS = 300
const FADE_IN = [0.1, 0.35]
const FADE_OUT = [3, 9]
const BAR_STEPS = [1, 2, 5]

const seconds = ref(0)
let stop = () => undefined as void
onMounted(() => {
  stop = animate((elapsed) => {
    seconds.value = elapsed
  })
})
onBeforeUnmount(() => stop())

/** How many tens of times we have zoomed in so far, 0 to 6. */
const zoom = computed(() => {
  const inCycle = seconds.value % CYCLE_SECONDS
  const stepLength = HOLD_SECONDS + ZOOM_SECONDS
  const step = Math.min(LAST_STEP, Math.floor(inCycle / stepLength))
  if (step === LAST_STEP) return LAST_STEP
  const moving = Math.max(0, inCycle - step * stepLength - HOLD_SECONDS) / ZOOM_SECONDS
  const eased = moving < 0.5 ? 2 * moving * moving : 1 - (-2 * moving + 2) ** 2 / 2
  return step + eased
})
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

function ramp(value: number, [from, to]: number[]): number {
  return Math.min(1, Math.max(0, (value - from!) / (to! - from!)))
}

const scenes = computed(() =>
  ZOOM_STEPS.map((step, index) => {
    const scale = 10 ** (zoom.value - index)
    const opacity = ramp(scale, FADE_IN) * (1 - ramp(scale, FADE_OUT))
    return { index, scale, opacity }
  }).filter(({ opacity }) => opacity > 0),
)

const bar = computed(() => {
  const target = field.value / 4
  const decade = 10 ** Math.floor(Math.log10(target))
  const multiple = [...BAR_STEPS].reverse().find((candidate) => candidate * decade <= target) ?? 1
  const metres = multiple * decade
  return { length: (metres / field.value) * FIELD_UNITS, label: lengthLabel(metres) }
})

// Scene drawings, each in units where its field of view is FIELD_UNITS wide.
const fibres = [-110, -60, -5, 45, 100].map((offset, index) => {
  const wave = (x: number) => offset + 14 * Math.sin(x / 40 + index * 1.7)
  const edge = (shift: number) =>
    Array.from({ length: 13 }, (_, i) => -180 + i * 30)
      .map((x, i) => `${i === 0 ? 'M' : 'L'}${x} ${(wave(x) + shift).toFixed(1)}`)
      .join('')
  return { top: edge(-11), bottom: edge(11) }
})
const flake = 'M-120 -40 L-70 -105 L35 -118 L118 -62 L128 28 L70 104 L-40 112 L-112 60 Z'
const terraces = Array.from({ length: 9 }, (_, i) => -100 + i * 25)
// True spacing at 100 nm would be 300 lines; one line stands for every ten layers.
const LAYERS_PER_LINE = 10
const lineSpacingAt100nm = ((GRAPHITE_LAYER_NM * LAYERS_PER_LINE) / 100) * FIELD_UNITS
const fineLayers = Array.from(
  { length: Math.floor(FIELD_UNITS / lineSpacingAt100nm) + 1 },
  (_, i) => -FIELD_UNITS / 2 + i * lineSpacingAt100nm,
)
const unitsPerNmAt10 = FIELD_UNITS / 10
const atomRows = Array.from({ length: Math.floor(10 / GRAPHITE_LAYER_NM) }, (_, row) => {
  const y = -FIELD_UNITS / 2 + (row + 0.5) * GRAPHITE_LAYER_NM * unitsPerNmAt10
  const across = GRAPHITE_BOND_NM * Math.sqrt(3) * unitsPerNmAt10
  const shift = row % 2 === 0 ? 0 : across / 2
  return Array.from({ length: Math.floor(FIELD_UNITS / across) }, (_, i) => ({
    x: -FIELD_UNITS / 2 + shift + i * across,
    y,
  }))
}).flat()
const unitsPerNmAt1 = FIELD_UNITS / 1
const lattice = graphiteLayer(1.1).map(({ x, y }) => ({ x: x * unitsPerNmAt1, y: y * unitsPerNmAt1 }))
const bondUnits = GRAPHITE_BOND_NM * unitsPerNmAt1
const bonds = lattice.flatMap((a, i) =>
  lattice
    .slice(i + 1)
    .filter((b) => Math.abs(Math.hypot(a.x - b.x, a.y - b.y) - bondUnits) < 1)
    .map((b) => ({ a, b })),
)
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
            v-for="scene in scenes"
            :key="scene.index"
            :transform="`scale(${scene.scale})`"
            :opacity="scene.opacity"
            :stroke-width="1.6 / scene.scale"
          >
            <template v-if="scene.index === 0">
              <line x1="-160" y1="0" x2="160" y2="0" />
              <path d="M-150 -260 L0 0 L95 -260" :fill="INK_STYLE.paper" />
              <path d="M-38 -66 L0 0 L24 -66 Z" :fill="INK_STYLE.ink" fill-opacity="0.55" />
            </template>
            <template v-else-if="scene.index === 1">
              <g v-for="(fibre, i) in fibres" :key="i">
                <path :d="fibre.top" />
                <path :d="fibre.bottom" />
              </g>
              <ellipse rx="70" ry="45" :fill="INK_STYLE.ink" fill-opacity="0.18" stroke="none" />
              <ellipse rx="18" ry="13" :fill="INK_STYLE.ink" fill-opacity="0.35" stroke="none" />
            </template>
            <template v-else-if="scene.index === 2">
              <path :d="flake" :fill="INK_STYLE.ink" fill-opacity="0.12" />
              <path d="M-90 -20 L60 -70 M-60 50 L95 0 M-20 95 L110 40" stroke-opacity="0.5" />
            </template>
            <template v-else-if="scene.index === 3">
              <path
                v-for="(y, i) in terraces"
                :key="i"
                :d="`M-160 ${y} L${-20 + (i % 3) * 30} ${y} L${-20 + (i % 3) * 30} ${y + 12} L160 ${y + 12}`"
              />
            </template>
            <template v-else-if="scene.index === 4">
              <line v-for="y in fineLayers" :key="y" x1="-160" :x2="160" :y1="y" :y2="y" stroke-opacity="0.6" />
            </template>
            <template v-else-if="scene.index === 5">
              <circle
                v-for="(atom, i) in atomRows"
                :key="i"
                :cx="atom.x"
                :cy="atom.y"
                r="2.6"
                :fill="INK_STYLE.ink"
                stroke="none"
              />
            </template>
            <template v-else>
              <line v-for="(bond, i) in bonds" :key="i" :x1="bond.a.x" :y1="bond.a.y" :x2="bond.b.x" :y2="bond.b.y" />
              <circle
                v-for="(atom, i) in lattice"
                :key="`a${i}`"
                :cx="atom.x"
                :cy="atom.y"
                r="12"
                :fill="INK_STYLE.paper"
              />
              <text
                v-for="(atom, i) in lattice"
                :key="`t${i}`"
                class="carbon"
                :x="atom.x"
                :y="atom.y + 4"
                text-anchor="middle"
                :fill="INK_STYLE.ink"
                stroke="none"
              >
                C
              </text>
            </template>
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
.carbon {
  font:
    600 11px/1 system-ui,
    sans-serif;
}
</style>
