<script setup lang="ts">
import { useData, withBase } from 'vitepress'
import { computed } from 'vue'
import type { StepPlace } from './stepPlace'

const { frontmatter } = useData()
const place = computed<StepPlace | undefined>(() => frontmatter.value.stepPlace)
</script>

<template>
  <p v-if="place" class="marker">
    <a :href="withBase(place.chapterLink)">Chapter {{ place.chapter }}</a
    >, step {{ place.number }} of {{ place.count }}
  </p>
</template>

<style scoped>
.marker {
  margin-bottom: 8px;
  font-size: 14px;
  color: var(--vp-c-text-2);
}
.marker a {
  color: var(--vp-c-brand-1);
  text-decoration: underline;
  text-underline-offset: 2px;
}
</style>
