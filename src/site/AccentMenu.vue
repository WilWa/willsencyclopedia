<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useId } from 'vue'
import { INK_STYLE, accentName } from '../lab/inkStyle'
import AccentChoices from './AccentChoices.vue'

const isOpen = ref(false)
const panelId = useId()
const menu = ref<HTMLElement>()
const button = ref<HTMLButtonElement>()

const isOutside = (target: EventTarget | null) => target instanceof Node && !menu.value?.contains(target)

function closeFrom(target: EventTarget | null): void {
  if (isOutside(target)) isOpen.value = false
}

function closeAndReturn(): void {
  if (!isOpen.value) return
  isOpen.value = false
  button.value?.focus()
}

const onPointerDown = (event: PointerEvent) => closeFrom(event.target)
onMounted(() => document.addEventListener('pointerdown', onPointerDown))
onBeforeUnmount(() => document.removeEventListener('pointerdown', onPointerDown))
</script>

<template>
  <div ref="menu" class="menu" @keydown.esc="closeAndReturn" @focusout="closeFrom($event.relatedTarget)">
    <button
      ref="button"
      type="button"
      :aria-label="`Accent color: ${accentName}`"
      :aria-expanded="isOpen"
      :aria-controls="panelId"
      @click="isOpen = !isOpen"
    >
      <span class="dot" />
    </button>
    <div v-show="isOpen" :id="panelId" class="panel"><AccentChoices /></div>
  </div>
</template>

<style scoped>
.menu {
  display: none;
  position: relative;
}
@media (min-width: 768px) {
  .menu {
    display: block;
  }
}
button {
  display: grid;
  place-items: center;
  width: 36px;
  height: var(--vp-nav-height);
}
.dot {
  width: 18px;
  height: 18px;
  border: 1px solid var(--vp-c-text-3);
  border-radius: 50%;
  background: v-bind('INK_STYLE.accent');
}
.panel {
  position: absolute;
  top: calc(var(--vp-nav-height) - 4px);
  right: 0;
  width: 150px;
  padding: 10px 16px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-elv);
  box-shadow: var(--vp-shadow-3);
}
</style>
