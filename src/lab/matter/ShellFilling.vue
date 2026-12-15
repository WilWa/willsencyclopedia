<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { INK_STYLE } from '../inkStyle'
import { animate } from '../orbit'
import SphereAtom from './SphereAtom.vue'
import { element, shellCounts } from './shells'

const LAST_ELEMENT = 14
const SECONDS_PER_ELECTRON = 0.7
const LANDING_SECONDS = 0.45
const HOLD_AT_END_SECONDS = 3
const CYCLE_SECONDS = LAST_ELEMENT * SECONDS_PER_ELECTRON + HOLD_AT_END_SECONDS
const BOIL_EVERY_SECONDS = 0.15
// One turn per fill, so the loop joins up.
const SECONDS_PER_TURN = CYCLE_SECONDS

const seconds = ref(0)
let stop = () => undefined as void
onMounted(() => {
  stop = animate((elapsed) => {
    seconds.value = elapsed
  })
})
onBeforeUnmount(() => stop())

const inCycle = computed(() => seconds.value % CYCLE_SECONDS)
const arrived = computed(() => Math.min(LAST_ELEMENT, Math.floor(inCycle.value / SECONDS_PER_ELECTRON) + 1))
const landing = computed(() => {
  if (inCycle.value >= LAST_ELEMENT * SECONDS_PER_ELECTRON) return 1
  const intoThis = inCycle.value % SECONDS_PER_ELECTRON
  const progress = Math.min(1, intoThis / LANDING_SECONDS)
  return 1 - (1 - progress) ** 3
})
const name = computed(() => element(arrived.value).name)
const counts = computed(() => shellCounts(arrived.value).join(', '))
const spin = computed(() => (seconds.value / SECONDS_PER_TURN) * Math.PI * 2)
const boilSeed = computed(() => 1 + (Math.floor(seconds.value / BOIL_EVERY_SECONDS) % 3))
</script>

<template>
  <svg
    class="draft"
    viewBox="-240 -180 480 360"
    role="img"
    aria-label="Electrons filling shells one by one, from hydrogen to silicon"
  >
    <rect x="-240" y="-180" width="480" height="360" :fill="INK_STYLE.paper" />
    <g transform="translate(-50 0)">
      <SphereAtom :atomic-number="arrived" :arrived="arrived" :landing="landing" :spin="spin" :boil-seed="boilSeed" />
    </g>
    <text class="name" x="150" y="-20" text-anchor="middle" :fill="INK_STYLE.ink">{{ name }}</text>
    <text class="counts" x="150" y="16" text-anchor="middle" :fill="INK_STYLE.accent">{{ counts }}</text>
  </svg>
</template>

<style scoped>
.draft {
  width: 100%;
  max-width: 720px;
  border-radius: 6px;
}
.name {
  font:
    600 22px/1 system-ui,
    sans-serif;
}
.counts {
  font:
    600 26px/1 system-ui,
    sans-serif;
}
</style>
