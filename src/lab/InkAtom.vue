<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import AtomDraft from './AtomDraft.vue'
import { INK_STYLE, accentName } from './inkStyle'
import { animate } from './orbit'

// The hand-drawn wobble changes a few times a second, like redrawn animation frames, not every frame.
const BOIL_EVERY_SECONDS = 0.15

const seconds = ref(0)
let stop = () => undefined as void

onMounted(() => {
  stop = animate((elapsed) => {
    seconds.value = elapsed
  })
})
onBeforeUnmount(() => stop())
</script>

<template>
  <svg
    class="ink"
    viewBox="-240 -180 480 360"
    role="img"
    :aria-label="`An atom drawn in ink: ${accentName} electrons circling a nucleus`"
  >
    <rect x="-240" y="-180" width="480" height="360" :fill="INK_STYLE.paper" />
    <AtomDraft :seconds="seconds" :boil-seed="1 + (Math.floor(seconds / BOIL_EVERY_SECONDS) % 3)" />
  </svg>
</template>

<style scoped>
.ink {
  width: 100%;
  max-width: 640px;
  border-radius: 6px;
}
</style>
