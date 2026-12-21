<script setup lang="ts">
import { computed } from 'vue'
import { penScaleOf } from '../../draw/scene'
import { INK_STYLE } from '../inkStyle'
import {
  ATOM_CENTRE,
  BALL_RADIUS,
  INSET,
  INSIDE_PARTS,
  INSIDE_VIEW_BOX,
  SPECK_RADIUS,
  type InsidePartName,
} from './insideScene'
import { NUCLEUS_RADIUS, shellRadius } from './shells'
import { ATOM_TILT, ELECTRON_RADIUS } from './sphere'

const DRAFT_LINE = 1.6
const OUTER_SHELL_RADIUS = shellRadius(1)
const POINTER = 'M44 -84 L6 -6 M6 -6 L17 -12 M6 -6 L6 -19'

const props = defineProps<{ only: string; seconds: number }>()
const part = computed(() => INSIDE_PARTS.find((candidate) => candidate.name === props.only))
const name = computed(() => part.value?.name as InsidePartName | undefined)
const lineWidth = computed(() => DRAFT_LINE * (part.value ? penScaleOf(part.value, INSIDE_VIEW_BOX) : 1))
</script>

<template>
  <g v-if="part" :stroke="INK_STYLE.ink" fill="none" stroke-linecap="round" :stroke-width="lineWidth">
    <template v-if="name === 'shell'">
      <circle :r="OUTER_SHELL_RADIUS" />
      <ellipse :rx="OUTER_SHELL_RADIUS" :ry="OUTER_SHELL_RADIUS * Math.sin(ATOM_TILT)" opacity="0.45" />
    </template>
    <circle v-else-if="name === 'electron'" :r="ELECTRON_RADIUS" :fill="INK_STYLE.ink" />
    <circle v-else-if="name === 'nucleus'" :r="NUCLEUS_RADIUS" />
    <template v-else-if="name === 'magnifier'">
      <line
        :x1="ATOM_CENTRE.x + NUCLEUS_RADIUS"
        :y1="ATOM_CENTRE.y - 4"
        :x2="INSET.x - INSET.r"
        :y2="INSET.y"
        stroke-dasharray="4 4"
      />
      <circle :cx="INSET.x" :cy="INSET.y" :r="INSET.r" />
    </template>
    <template v-else-if="name === 'proton'">
      <circle :r="BALL_RADIUS" />
      <path :d="`M-5 0 H5 M0 -5 V5`" />
    </template>
    <circle v-else-if="name === 'neutron'" :r="BALL_RADIUS" />
    <circle v-else-if="name === 'speck'" :r="SPECK_RADIUS" :fill="INK_STYLE.ink" />
    <path
      v-else-if="name === 'pointer'"
      :d="POINTER"
      :stroke="INK_STYLE.accent"
      :transform="`translate(${ATOM_CENTRE.x} ${ATOM_CENTRE.y})`"
    />
  </g>
</template>
