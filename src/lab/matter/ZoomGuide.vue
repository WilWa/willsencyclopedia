<script setup lang="ts">
import { computed } from 'vue'
import { penScaleOf } from '../../draw/scene'
import { INK_STYLE } from '../inkStyle'
import ZoomPart from './ZoomPart.vue'
import { ZOOM_PARTS, ZOOM_VIEW_BOX, type ZoomPartName } from './zoomScene'

const DRAFT_LINE = 1.6

const props = defineProps<{ only: string; seconds: number }>()
const part = computed(() => ZOOM_PARTS.find((candidate) => candidate.name === props.only))
const lineWidth = computed(() => DRAFT_LINE * (part.value ? penScaleOf(part.value, ZOOM_VIEW_BOX) : 1))
</script>

<template>
  <g v-if="part" :stroke="INK_STYLE.ink" fill="none" stroke-linecap="round" :stroke-width="lineWidth">
    <ZoomPart :part="part.name as ZoomPartName" />
  </g>
</template>
