<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import type { BakedPart } from '../draw/bake'
import SceneFrame from './SceneFrame.vue'
import type { StepScene } from './stepScene'

/** Plays a step's scene, with a slider that stops on each of its stops and a caption for each. */
const props = defineProps<{ scene: StepScene; art: BakedPart[]; captions: string[] }>()
defineSlots<{ overlay?(props: { seconds: number }): unknown }>()

const seconds = ref(props.scene.stopSeconds[0] ?? 0)
const playing = ref(false)
let frame = 0
let lastNow = 0

function tick(now: number): void {
  seconds.value = (seconds.value + (now - lastNow) / 1000) % props.scene.cycleSeconds
  lastNow = now
  frame = requestAnimationFrame(tick)
}

function play(): void {
  playing.value = true
  lastNow = performance.now()
  frame = requestAnimationFrame(tick)
}

function pause(): void {
  playing.value = false
  cancelAnimationFrame(frame)
}

function showStop(chosen: number): void {
  pause()
  seconds.value = props.scene.stopSeconds[chosen] ?? 0
}

onMounted(() => {
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) play()
})
onBeforeUnmount(() => cancelAnimationFrame(frame))

const stopCount = computed(() => props.scene.stopSeconds.length)
const stop = computed(() => props.scene.stopAt(seconds.value))
const heading = computed(() => props.scene.headingAt?.(stop.value))
const caption = computed(() => props.captions[stop.value] ?? '')
</script>

<template>
  <figure class="player">
    <SceneFrame :scene="scene" :art="art" :seconds="seconds" :label="`${scene.title}, step ${stop + 1}: ${caption}`">
      <slot name="overlay" :seconds="seconds" />
    </SceneFrame>
    <figcaption>
      <strong v-if="heading">{{ heading }}:</strong> {{ caption }}
    </figcaption>
    <div class="controls">
      <button type="button" @click="playing ? pause() : play()">{{ playing ? 'Pause' : 'Play' }}</button>
      <label>
        Step {{ stop + 1 }} of {{ stopCount }}
        <input
          type="range"
          min="0"
          :max="stopCount - 1"
          :value="stop"
          @input="showStop(Number(($event.target as HTMLInputElement).value))"
        />
      </label>
    </div>
  </figure>
</template>

<style scoped>
.player {
  max-width: 560px;
  margin: 24px auto;
}
figcaption {
  margin-top: 10px;
  min-height: 3em;
}
.controls {
  display: flex;
  gap: 16px;
  align-items: center;
}
.controls button {
  padding: 4px 14px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
}
.controls label {
  display: flex;
  flex: 1;
  gap: 10px;
  align-items: center;
}
.controls input {
  flex: 1;
}
</style>
