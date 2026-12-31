<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { INK_STYLE, accentName } from '../inkStyle'
import { animate } from '../orbit'
import SphereAtom from './SphereAtom.vue'
import { element } from './shells'

const ATOMS = [
  { atomicNumber: 11, x: -230, note: '1 outer electron' },
  { atomicNumber: 14, x: 0, note: '4 outer electrons' },
  { atomicNumber: 10, x: 230, note: 'outer shell full' },
]
const SCALE = 0.75
const BOIL_EVERY_SECONDS = 0.15
const SECONDS_PER_TURN = 14

const seconds = ref(0)
let stop = () => undefined as void
onMounted(() => {
  stop = animate((elapsed) => {
    seconds.value = elapsed
  })
})
onBeforeUnmount(() => stop())
const spin = computed(() => (seconds.value / SECONDS_PER_TURN) * Math.PI * 2)
const boilSeed = computed(() => 1 + (Math.floor(seconds.value / BOIL_EVERY_SECONDS) % 3))
</script>

<template>
  <svg
    class="draft"
    viewBox="-360 -150 720 300"
    role="img"
    :aria-label="`Sodium, silicon and neon side by side, outer shells in ${accentName}`"
  >
    <rect x="-360" y="-150" width="720" height="300" :fill="INK_STYLE.paper" />
    <g v-for="atom in ATOMS" :key="atom.atomicNumber" :transform="`translate(${atom.x} -15)`">
      <g :transform="`scale(${SCALE})`">
        <SphereAtom :atomic-number="atom.atomicNumber" highlight-outer :spin="spin" :boil-seed="boilSeed" />
      </g>
      <text class="name" y="105" text-anchor="middle" :fill="INK_STYLE.ink">{{ element(atom.atomicNumber).name }}</text>
      <text class="note" y="128" text-anchor="middle" :fill="INK_STYLE.accent">{{ atom.note }}</text>
    </g>
  </svg>
</template>

<style scoped>
.draft {
  width: 100%;
  max-width: 900px;
  border-radius: 6px;
}
.name {
  font:
    600 18px/1 system-ui,
    sans-serif;
}
.note {
  font:
    600 15px/1 system-ui,
    sans-serif;
}
</style>
