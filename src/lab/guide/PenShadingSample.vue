<script setup lang="ts">
import type { PenShading, ShadedArea, Spot } from '../../draw/penShading'
import PenShadingFill from '../../steps/PenShadingFill.vue'
import { usePenShading } from '../../steps/penShadingPictures'
import { INK_STYLE } from '../inkStyle'

const SHADES: { name: string; shading: PenShading }[] = [
  { name: 'Light', shading: { shadow: 'right', lightest: 0.05, darkest: 0.35, angle: 82 } },
  { name: 'Middle', shading: { shadow: 'right', lightest: 0.4, darkest: 0.75, angle: 82 } },
  { name: 'Dark', shading: { shadow: 'right', lightest: 0.75, darkest: 1, angle: 82 } },
  { name: 'Graphite', shading: { shadow: 'right', lightest: 0.6, darkest: 1.6, angle: 82, spacing: 1.2, length: 8 } },
]
const SQUARE: Spot[] = [
  [0, 0],
  [80, 0],
  [80, 80],
  [0, 80],
]
const samples = SHADES.map(({ name, shading }): { name: string; area: ShadedArea } => ({
  name,
  area: { loop: SQUARE, shading },
}))
const pictures = usePenShading(samples.map(({ area }) => area))
</script>

<template>
  <div class="shades">
    <figure v-for="{ name, area } in samples" :key="name">
      <svg viewBox="0 0 80 80" role="img" :aria-label="`${name} pen shading`">
        <PenShadingFill :area="area" :picture="pictures.get(area)" />
        <rect x="1" y="1" width="78" height="78" fill="none" :stroke="INK_STYLE.ink" stroke-width="2" />
      </svg>
      <figcaption>{{ name }}</figcaption>
    </figure>
  </div>
</template>

<style scoped>
.shades {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 16px;
}
figure {
  margin: 0;
}
svg {
  display: block;
  width: 100%;
}
figcaption {
  margin-top: 6px;
  font-size: 14px;
}
</style>
