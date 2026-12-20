<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import TracePage from './TracePage.vue'
import { TRACE_STEPS } from './traceScenes'
import { stepIndexFrom } from './traceStep'

const stepIndex = ref(0)
const page = ref<InstanceType<typeof TracePage>>()
const step = computed(() => TRACE_STEPS[stepIndex.value]!)
// Switching rebuilds the page around the new scene, so unsaved strokes would be lost.
const locked = computed(() => page.value?.unsaved ?? false)

onMounted(() => {
  stepIndex.value = stepIndexFrom(window.location.search, TRACE_STEPS.length)
  document.title = step.value.title
})

function pick(index: number): void {
  stepIndex.value = index
  const address = new URL(window.location.href)
  address.searchParams.set('step', String(index + 1))
  window.history.replaceState(window.history.state, '', address)
  document.title = step.value.title
}
</script>

<template>
  <TracePage :key="step.scene.name" ref="page" :scene="step.scene">
    <template #bar-start>
      <select
        :value="stepIndex"
        aria-label="Step"
        class="step"
        :disabled="locked"
        :title="locked ? 'Save before switching steps' : undefined"
        @change="pick(Number(($event.target as HTMLSelectElement).value))"
      >
        <option v-for="(choice, index) in TRACE_STEPS" :key="choice.scene.name" :value="index">
          {{ choice.title }}
        </option>
      </select>
    </template>
  </TracePage>
</template>

<style scoped>
.step {
  max-width: 100%;
  min-height: 36px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  padding: 0 8px;
}
</style>
