<script setup lang="ts">
import { computed } from 'vue'
import { outlinePath } from '../draw/path'
import { boxOf, type ShadedArea } from '../draw/penShading'
import { INK_STYLE } from '../lab/inkStyle'

/** A shaded area: paper that hides what is under it, then its pen strokes once they are painted. */
const props = defineProps<{ area: ShadedArea; picture?: string }>()

const shape = computed(() => outlinePath(props.area.loop))
const box = computed(() => {
  const [x, y, width, height] = boxOf(props.area.loop)
  return { x, y, width, height }
})
</script>

<template>
  <g>
    <path :d="shape" :fill="INK_STYLE.paper" />
    <image v-if="picture" :href="picture" v-bind="box" preserveAspectRatio="none" />
  </g>
</template>
