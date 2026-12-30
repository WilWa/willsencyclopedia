<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import type { BakedPart } from '../../draw/bake'
import SceneFrame from '../../steps/SceneFrame.vue'
import type { StepScene } from '../../steps/stepScene'
import { ZOOM_STEP } from '../../steps/zoomStep'
import { animate } from '../orbit'

const props = defineProps<{ art: BakedPart[] }>()

const SWING_UNITS = 30
const carbon = ZOOM_STEP.parts.findIndex(({ name }) => name === 'carbon')
const art = [props.art[carbon]!]
const sceneOf = (xAt: (seconds: number) => number): StepScene => ({
  ...ZOOM_STEP,
  viewBox: [-60, -24, 120, 48],
  parts: [{ ...ZOOM_STEP.parts[carbon]!, placementsAt: (seconds) => [{ x: xAt(seconds), y: 0 }] }],
})
const moving = sceneOf((seconds) => SWING_UNITS * Math.sin(seconds * 1.5))
const still = sceneOf(() => 0)

const seconds = ref(0)
const playing = ref(false)
let stop = () => undefined as void

function play(): void {
  const from = seconds.value
  playing.value = true
  stop = animate((elapsed) => {
    seconds.value = from + elapsed
  })
}
function pause(): void {
  playing.value = false
  stop()
}
onMounted(() => {
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) play()
})
onBeforeUnmount(() => stop())
</script>

<template>
  <div class="pair">
    <figure>
      <SceneFrame :scene="moving" :art="art" :seconds="seconds" label="A moving atom whose line wobbles" />
      <figcaption>Moves, so it wobbles</figcaption>
    </figure>
    <figure>
      <SceneFrame :scene="still" :art="art" :seconds="0" label="A still atom with a steady line" />
      <figcaption>Still, so its line is steady</figcaption>
    </figure>
  </div>
  <button type="button" @click="playing ? pause() : play()">{{ playing ? 'Pause' : 'Play' }}</button>
</template>

<style scoped>
.pair {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}
figure {
  flex: 1 1 220px;
  margin: 0;
}
figcaption {
  margin-top: 6px;
  font-size: 14px;
}
button {
  margin-top: 12px;
  padding: 4px 14px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
}
</style>
