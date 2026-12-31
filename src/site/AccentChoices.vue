<script setup lang="ts">
import { useId } from 'vue'
import { ACCENTS, accentName } from '../lab/inkStyle'
import { chooseAccent } from './accentChoice'

const groupName = useId()
</script>

<template>
  <fieldset class="choices">
    <legend>Accent color</legend>
    <label v-for="(colour, name) in ACCENTS" :key="name">
      <input
        type="radio"
        :name="groupName"
        :value="name"
        :checked="name === accentName"
        :style="{ '--colour': colour }"
        @change="chooseAccent(name)"
      />
      {{ name }}
    </label>
  </fieldset>
</template>

<style scoped>
.choices {
  margin: 0;
  padding: 0;
  border: 0;
  font-size: 14px;
  line-height: 32px;
}
legend {
  padding: 0;
  font-size: 12px;
  line-height: 24px;
  color: var(--vp-c-text-2);
}
label {
  display: flex;
  align-items: center;
  gap: 10px;
  text-transform: capitalize;
  cursor: pointer;
}
input {
  appearance: none;
  margin: 0;
  width: 18px;
  height: 18px;
  border: 1px solid var(--vp-c-text-3);
  border-radius: 50%;
  background: var(--colour);
  cursor: pointer;
}
input:checked {
  outline: 2px solid var(--vp-c-text-1);
  outline-offset: 2px;
}
input:focus-visible {
  outline: 3px solid var(--vp-c-brand-1);
  outline-offset: 2px;
}
</style>
