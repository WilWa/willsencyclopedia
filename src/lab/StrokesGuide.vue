<script setup lang="ts">
import { INK_STYLE } from './inkStyle'
import { strokeGuides } from './strokesScene'

const DRAFT_LINE = 1.6
</script>

<template>
  <g :stroke="INK_STYLE.ink" fill="none" stroke-linecap="round" :stroke-width="DRAFT_LINE">
    <path v-for="d in strokeGuides" :key="d" :d="d" />
  </g>
</template>
