<script setup lang="ts">
import { INK_STYLE } from '../inkStyle'
import { contrastOf } from './contrast'

const { paper, ink, accent } = INK_STYLE
const swatches = [
  { name: 'Paper', colour: paper, text: ink, note: 'the background' },
  { name: 'Ink', colour: ink, text: paper, note: `${contrastOf(ink, paper).toFixed(1)}:1 on paper` },
  { name: 'Accent', colour: accent, text: paper, note: `${contrastOf(accent, paper).toFixed(1)}:1 on paper` },
]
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
