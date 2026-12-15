<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { INK_STYLE } from '../inkStyle'
import { animate } from '../orbit'
import { electricOverGravityForHydrogen, pullGrowthWhenCloser } from './charges'

const PULL_SECONDS = 5
const PUSH_SECONDS = 4.5
const COMPARE_SECONDS = 6.5
const CYCLE_SECONDS = PULL_SECONDS + PUSH_SECONDS + COMPARE_SECONDS
const FADE_SECONDS = 0.5
const MOVE_SECONDS = 3.8
const CHARGE_RADIUS = 16
const FAR = 300
const NEAR = 120
const REFERENCE_SEPARATION = 240
const ARROW_AT_REFERENCE = 14
const LONGEST_ARROW = 56
const ARROW_ABOVE = 30
const SUPERSCRIPT_DIGITS = '⁰¹²³⁴⁵⁶⁷⁸⁹'
const ROW_Y = -20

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
function beatProgress(start: number): number {
  return Math.min(1, Math.max(0, (inCycle.value - start) / MOVE_SECONDS))
}

const pulling = computed(() => beatOpacity(0, PULL_SECONDS))
const pushing = computed(() => beatOpacity(PULL_SECONDS, PUSH_SECONDS))
const comparing = computed(() => beatOpacity(PULL_SECONDS + PUSH_SECONDS, COMPARE_SECONDS))

// The pull grows as the gap closes, so they speed up: ease in. Pushed apart, they slow down: ease out.
const pullGap = computed(() => FAR - (FAR - NEAR) * beatProgress(0) ** 2)
const pushGap = computed(() => NEAR + (FAR - NEAR) * (1 - (1 - beatProgress(PULL_SECONDS)) ** 2))

function arrowLength(separation: number): number {
  return Math.min(LONGEST_ARROW, ARROW_AT_REFERENCE * (REFERENCE_SEPARATION / separation) ** 2)
}
// Drawn above the charge, from its centre, so arrows never cross when the charges are close.
function arrow(x: number, chargeY: number, length: number, direction: 1 | -1): string {
  const y = chargeY - ARROW_ABOVE
  const tip = x + direction * length
  return `M${x} ${y - 6} v12 M${x} ${y} H${tip} M${tip} ${y} l${-direction * 7} -5 M${tip} ${y} l${-direction * 7} 5`
}
function superscript(value: number): string {
  return [...String(value)].map((digit) => SUPERSCRIPT_DIGITS[Number(digit)]).join('')
}

const growth = Math.round(pullGrowthWhenCloser(2))
const exponent = Math.floor(Math.log10(electricOverGravityForHydrogen()))
</script>

<template>
  <svg
    class="draft"
    viewBox="-240 -180 480 360"
    role="img"
    aria-label="Opposite charges pull together, like charges push apart, and the pull grows fast as they get closer"
  >
    <rect x="-240" y="-180" width="480" height="360" :fill="INK_STYLE.paper" />

    <template
      v-for="scene in [
        {
          show: pulling,
          gap: pullGap,
          left: '+',
          right: '−',
          inward: true,
          caption: 'Opposite charges pull together.',
          more: 'The closer they get, the harder they pull.',
        },
        {
          show: pushing,
          gap: pushGap,
          left: '−',
          right: '−',
          inward: false,
          caption: 'Like charges push apart.',
          more: 'Two minuses (or two pluses) repel.',
        },
      ]"
      :key="scene.caption"
    >
      <g v-if="scene.show > 0" :opacity="scene.show">
        <g v-for="side in [-1, 1] as const" :key="side">
          <circle
            :cx="(side * scene.gap) / 2"
            :cy="ROW_Y"
            :r="CHARGE_RADIUS"
            :fill="(side < 0 ? scene.left : scene.right) === '+' ? INK_STYLE.ink : INK_STYLE.paper"
            :fill-opacity="(side < 0 ? scene.left : scene.right) === '+' ? 0.25 : 1"
            :stroke="INK_STYLE.ink"
            stroke-width="1.8"
          />
          <text class="sign" :x="(side * scene.gap) / 2" :y="ROW_Y + 6" text-anchor="middle" :fill="INK_STYLE.ink">
            {{ side < 0 ? scene.left : scene.right }}
          </text>
          <path
            :d="arrow((side * scene.gap) / 2, ROW_Y, arrowLength(scene.gap), (scene.inward ? -side : side) as 1 | -1)"
            :stroke="INK_STYLE.accent"
            stroke-width="2.2"
            fill="none"
          />
        </g>
        <g class="facts" :fill="INK_STYLE.ink" text-anchor="middle">
          <text x="0" y="70" class="headline">{{ scene.caption }}</text>
          <text x="0" y="96">{{ scene.more }}</text>
        </g>
      </g>
    </template>

    <g v-if="comparing > 0" :opacity="comparing">
      <g
        v-for="row in [
          { y: -110, gap: REFERENCE_SEPARATION, label: 'distance d' },
          { y: -20, gap: REFERENCE_SEPARATION / 2, label: 'half of d' },
        ]"
        :key="row.y"
      >
        <g v-for="side in [-1, 1] as const" :key="side">
          <circle
            :cx="(side * row.gap) / 2"
            :cy="row.y"
            :r="CHARGE_RADIUS"
            :fill="side < 0 ? INK_STYLE.ink : INK_STYLE.paper"
            :fill-opacity="side < 0 ? 0.25 : 1"
            :stroke="INK_STYLE.ink"
            stroke-width="1.8"
          />
          <text class="sign" :x="(side * row.gap) / 2" :y="row.y + 6" text-anchor="middle" :fill="INK_STYLE.ink">
            {{ side < 0 ? '+' : '−' }}
          </text>
          <path
            :d="arrow((side * row.gap) / 2, row.y, arrowLength(row.gap), -side as 1 | -1)"
            :stroke="INK_STYLE.accent"
            stroke-width="2.2"
            fill="none"
          />
        </g>
        <path
          :d="`M${-row.gap / 2} ${row.y + 30} v-5 M${-row.gap / 2} ${row.y + 28} H${row.gap / 2} M${row.gap / 2} ${row.y + 30} v-5`"
          :stroke="INK_STYLE.ink"
          stroke-width="1"
          fill="none"
        />
        <text class="small" x="0" :y="row.y + 44" text-anchor="middle" :fill="INK_STYLE.ink">{{ row.label }}</text>
      </g>
      <g class="facts" :fill="INK_STYLE.ink" text-anchor="middle">
        <text x="0" y="62" class="headline">Half the distance: {{ growth }} times the pull.</text>
        <text x="0" y="104">Between a proton and an electron, this pull is</text>
        <text x="0" y="124">about 10{{ superscript(exponent) }} times stronger than gravity.</text>
        <text x="0" y="150" class="total" :fill="INK_STYLE.accent">This pull holds electrons to their atom.</text>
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
.sign {
  font:
    700 18px/1 system-ui,
    sans-serif;
}
.facts {
  font:
    400 14px/1 system-ui,
    sans-serif;
}
.total,
.headline {
  font-weight: 600;
}
.headline {
  font-size: 17px;
}
.small {
  font:
    600 12px/1 system-ui,
    sans-serif;
}
</style>
