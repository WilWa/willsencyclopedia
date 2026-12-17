<script setup lang="ts">
import { computed } from 'vue'
import { penScaleOf } from '../../draw/scene'
import { INK_STYLE } from '../inkStyle'
import ZoomPart from './ZoomPart.vue'
import { ZOOM_PARTS, ZOOM_VIEW_BOX, type ZoomPartName } from './zoomScene'

const DRAFT_LINE = 1.6
const SHOWN_UNDER = 0.35
// Shading only makes sense over what it shades.
const SHADES: Partial<Record<ZoomPartName, ZoomPartName>> = { smear: 'fibres' }

const props = defineProps<{ only: string; seconds: number }>()
const part = computed(() => ZOOM_PARTS.find((candidate) => candidate.name === props.only))
const lineWidth = computed(() => DRAFT_LINE * (part.value ? penScaleOf(part.value, ZOOM_VIEW_BOX) : 1))
const under = computed(() => SHADES[props.only as ZoomPartName])
</script>

<template>
  <g v-if="part" :stroke="INK_STYLE.ink" fill="none" stroke-linecap="round" :stroke-width="lineWidth">
    <g v-if="under" :opacity="SHOWN_UNDER"><ZoomPart :part="under" /></g>
    <ZoomPart :part="part.name as ZoomPartName" />
  </g>
</template>
