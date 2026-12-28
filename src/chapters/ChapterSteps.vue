<script setup lang="ts">
import { withBase } from 'vitepress'
import type { ListedStep } from './chapter'

defineProps<{ steps: ListedStep[] }>()
</script>

<template>
  <ol>
    <li v-for="step in steps" :key="step.title">
      <a v-if="step.link" :href="withBase(step.link)">{{ step.title }}</a>
      <template v-else>{{ step.title }}</template>
      <span v-if="step.status !== 'final'" class="status"> ({{ step.status }})</span>
    </li>
  </ol>
</template>

<style scoped>
.status {
  color: var(--vp-c-text-2);
}
</style>
