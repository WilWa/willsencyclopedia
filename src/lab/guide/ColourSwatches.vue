<script setup lang="ts">
import { computed } from 'vue'
import { INK_STYLE } from '../inkStyle'
import { contrastOf } from './contrast'

const { paper, body, ink } = INK_STYLE
const onPaper = (colour: string) => `${contrastOf(colour, paper).toFixed(1)}:1 on paper`
const swatches = computed(() => [
  { name: 'Paper', colour: paper, text: ink, note: 'the background' },
  { name: 'Body', colour: body, text: ink, note: 'inside a thing' },
  { name: 'Ink', colour: ink, text: paper, note: onPaper(ink) },
  { name: 'Accent', colour: INK_STYLE.accent, text: paper, note: onPaper(INK_STYLE.accent) },
])
</script>

<template>
  <div class="swatches">
    <div
      v-for="swatch in swatches"
      :key="swatch.name"
      class="swatch"
      :style="{ background: swatch.colour, color: swatch.text }"
    >
      <strong>{{ swatch.name }}</strong>
      <span>{{ swatch.colour }}</span>
      <span>{{ swatch.note }}</span>
    </div>
  </div>
</template>

<style scoped>
.swatches {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}
.swatch {
  display: grid;
  flex: 1 1 140px;
  padding: 14px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  font-size: 14px;
  line-height: 1.5;
}
</style>
