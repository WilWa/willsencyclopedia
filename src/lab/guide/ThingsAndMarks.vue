<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import type { BakedPart } from '../../draw/bake'
import type { ViewBox } from '../../draw/drawing'
import type { ScenePart } from '../../draw/scene'
import SceneFrame from '../../steps/SceneFrame.vue'
import type { StepScene } from '../../steps/stepScene'
import { ZOOM_STEP } from '../../steps/zoomStep'
import { INK_STYLE } from '../inkStyle'
import { animate } from '../orbit'

const props = defineProps<{ art: BakedPart[] }>()

const SLIDE_UNITS = 30
const ATOM_VIEW: ViewBox = [-24, -24, 48, 48]
const PENCIL_VIEW: ViewBox = [-110, -150, 220, 220]

const indexOf = (name: string) => ZOOM_STEP.parts.findIndex((part) => part.name === name)
const artOf = (...names: string[]) => names.map((name) => props.art[indexOf(name)]!)

function sceneOf(viewBox: ViewBox, xOfPart: Record<string, (seconds: number) => number>): StepScene {
  const parts = Object.entries(xOfPart).map(([name, xAt]): ScenePart => ({
    ...ZOOM_STEP.parts[indexOf(name)]!,
    placementsAt: (seconds) => [{ x: xAt(seconds), y: 0 }],
  }))
  return { ...ZOOM_STEP, viewBox, parts }
}

const pencil = sceneOf(PENCIL_VIEW, { paper: () => 0, pencil: (seconds) => SLIDE_UNITS * Math.sin(seconds) })
const atom = sceneOf(ATOM_VIEW, { carbon: () => 0 })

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
  <div class="kinds">
    <figure>
      <SceneFrame
        :scene="pencil"
        :art="artOf('paper', 'pencil')"
        :seconds="seconds"
        label="A pencil sliding on paper"
      />
      <figcaption><strong>A thing at rest.</strong> Body, steady lines. It can still slide.</figcaption>
    </figure>
    <figure>
      <SceneFrame :scene="atom" :art="artOf('carbon')" :seconds="seconds" label="A carbon atom whose line wobbles" />
      <figcaption><strong>A thing that never stops.</strong> Body and wobble.</figcaption>
    </figure>
    <figure>
      <svg viewBox="-50 -50 100 100" role="img" aria-label="A dashed shell line, an arrow and a scale bar">
        <rect x="-50" y="-50" width="100" height="100" :fill="INK_STYLE.paper" />
        <g fill="none" stroke-linecap="round" stroke-linejoin="round">
          <circle cy="-6" r="28" :stroke="INK_STYLE.ink" stroke-width="1" stroke-dasharray="3 3" />
          <path d="M-14 -6 H10 M4 -11 L10 -6 L4 -1" :stroke="INK_STYLE.accent" stroke-width="1.6" />
          <path d="M-40 40 H-15" :stroke="INK_STYLE.accent" stroke-width="1.6" />
        </g>
      </svg>
      <figcaption><strong>Our marks.</strong> Bare and still.</figcaption>
    </figure>
  </div>
  <button type="button" @click="playing ? pause() : play()">{{ playing ? 'Pause' : 'Play' }}</button>
</template>

<style scoped>
.kinds {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}
figure {
  flex: 1 1 180px;
  margin: 0;
}
svg {
  display: block;
  width: 100%;
  border-radius: 6px;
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
