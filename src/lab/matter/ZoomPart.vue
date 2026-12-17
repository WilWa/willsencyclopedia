<script setup lang="ts">
import { INK_STYLE } from '../inkStyle'
import {
  ATOM_DOT_RADIUS,
  CARBON_RADIUS,
  fibres,
  fineLayers,
  flake,
  forkArms,
  smearStreaks,
  terraces,
  type ZoomPartName,
} from './zoomScene'

defineProps<{ part: ZoomPartName }>()
</script>

<template>
  <line v-if="part === 'paper'" x1="-160" y1="0" x2="160" y2="0" />
  <template v-else-if="part === 'pencil'">
    <path d="M-150 -260 L0 0 L95 -260" :fill="INK_STYLE.paper" />
    <path d="M-38 -66 L0 0 L24 -66 Z" :fill="INK_STYLE.ink" fill-opacity="0.55" />
  </template>
  <template v-else-if="part === 'fibres'">
    <g v-for="(fibre, i) in fibres" :key="i">
      <path :d="fibre.top" />
      <path :d="fibre.bottom" />
    </g>
  </template>
  <template v-else-if="part === 'smear'">
    <path v-for="(streak, i) in smearStreaks" :key="i" :d="streak" stroke-width="3" />
  </template>
  <template v-else-if="part === 'flake'">
    <path :d="flake" :fill="INK_STYLE.ink" fill-opacity="0.12" />
    <path d="M-90 -20 L60 -70 M-60 50 L95 0 M-20 95 L110 40" stroke-opacity="0.5" />
  </template>
  <template v-else-if="part === 'edge'">
    <path
      v-for="(y, i) in terraces"
      :key="i"
      :d="`M-160 ${y} L${-20 + (i % 3) * 30} ${y} L${-20 + (i % 3) * 30} ${y + 12} L160 ${y + 12}`"
    />
  </template>
  <template v-else-if="part === 'layers'">
    <line v-for="y in fineLayers" :key="y" x1="-160" :x2="160" :y1="y" :y2="y" stroke-opacity="0.6" />
  </template>
  <circle v-else-if="part === 'atom'" :r="ATOM_DOT_RADIUS" :fill="INK_STYLE.ink" stroke="none" />
  <template v-else-if="part === 'fork'">
    <line v-for="(arm, i) in forkArms" :key="i" x1="0" y1="0" :x2="arm.x" :y2="arm.y" />
  </template>
  <g v-else>
    <circle :r="CARBON_RADIUS" :fill="INK_STYLE.paper" />
    <text class="carbon" y="4" text-anchor="middle" :fill="INK_STYLE.ink" stroke="none">C</text>
  </g>
</template>

<style scoped>
.carbon {
  font:
    600 11px/1 system-ui,
    sans-serif;
}
</style>
