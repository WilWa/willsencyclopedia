<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { INK_STYLE } from '../inkStyle'
import { electronsPerShell } from './electronConfig'
import { ELEMENTS } from './elements'
import { shellRadius } from './shells'
import { ATOM_TURNS_PER_SECOND } from './sphere'
import SphereAtom from './SphereAtom.vue'

const props = defineProps<{ atomicNumber: number; size: number; litShell?: number }>()

const MARGIN = 18

const spin = ref(0)
let frame = 0
let startedAt = 0

const counts = computed(() => electronsPerShell(props.atomicNumber))
const half = computed(() => shellRadius(counts.value.length - 1) + MARGIN)
const symbol = computed(() => ELEMENTS[props.atomicNumber - 1]!.symbol)

function tick(now: number): void {
  spin.value = 2 * Math.PI * ATOM_TURNS_PER_SECOND * ((now - startedAt) / 1000)
  frame = requestAnimationFrame(tick)
}

onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  startedAt = performance.now()
  frame = requestAnimationFrame(tick)
})
onBeforeUnmount(() => cancelAnimationFrame(frame))
</script>

<template>
  <svg
    :viewBox="`${-half} ${-half} ${2 * half} ${2 * half}`"
    :style="{ width: `${size}px`, height: `${size}px` }"
    role="img"
    :aria-label="`Shell model: ${counts.join(', ')} electrons per shell`"
  >
    <rect :x="-half" :y="-half" :width="2 * half" :height="2 * half" :fill="INK_STYLE.paper" />
    <SphereAtom :atomic-number="atomicNumber" :counts="counts" :symbol="symbol" :lit-shell="litShell" :spin="spin" />
  </svg>
</template>

<style scoped>
svg {
  display: block;
  border: 2px solid var(--vp-c-text-1);
  border-radius: 4px;
}
</style>
