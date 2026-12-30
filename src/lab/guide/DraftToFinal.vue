<script setup lang="ts">
import type { BakedPart } from '../../draw/bake'
import SceneFrame from '../../steps/SceneFrame.vue'
import { ZOOM_STEP } from '../../steps/zoomStep'
import { INK_STYLE } from '../inkStyle'
import ZoomPart from '../matter/ZoomPart.vue'
import type { ZoomPartName } from '../matter/zoomScene'

const props = defineProps<{ art: BakedPart[] }>()

const DRAFT_LINE = 1.6
const TRACED = ['fork', 'carbon']
const lastView = ZOOM_STEP.stopSeconds.at(-1)!

const draft = ZOOM_STEP.parts.flatMap((part) =>
  part
    .placementsAt(lastView)
    .filter(({ opacity }) => (opacity ?? 1) > 0)
    .map((copy) => ({ part: part.name as ZoomPartName, ...copy })),
)
const traced = TRACED.map((name) => {
  const index = ZOOM_STEP.parts.findIndex((part) => part.name === name)
  const { strokes, frames } = props.art[index]!
  return {
    name,
    viewBox: ZOOM_STEP.parts[index]!.traceViewBox!,
    paths: frames[0]!.map((move) => strokes[move.from]!.d),
  }
})
</script>

<template>
  <div class="stages">
    <figure>
      <svg :viewBox="ZOOM_STEP.viewBox.join(' ')" role="img" aria-label="The draft: carbon atoms drawn in code">
        <rect x="-150" y="-150" width="300" height="300" :fill="INK_STYLE.paper" />
        <g :stroke="INK_STYLE.ink" fill="none" stroke-linecap="round" :stroke-width="DRAFT_LINE">
          <g v-for="(copy, index) in draft" :key="index" :transform="`translate(${copy.x} ${copy.y})`">
            <ZoomPart :part="copy.part" />
          </g>
        </g>
      </svg>
      <figcaption>1. Draft, drawn in code</figcaption>
    </figure>
    <figure>
      <div class="parts">
        <svg
          v-for="part in traced"
          :key="part.name"
          :viewBox="part.viewBox.join(' ')"
          role="img"
          :aria-label="`The hand-drawn ${part.name}`"
        >
          <path v-for="(d, index) in part.paths" :key="index" :d="d" :fill="INK_STYLE.ink" />
        </svg>
      </div>
      <figcaption>2. Two parts, traced by hand</figcaption>
    </figure>
    <figure>
      <SceneFrame :scene="ZOOM_STEP" :art="art" :seconds="lastView" label="The final: hand-drawn carbon atoms" />
      <figcaption>3. Final, built from those two parts</figcaption>
    </figure>
  </div>
</template>

<style scoped>
.stages {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}
figure {
  flex: 1 1 200px;
  margin: 0;
}
svg {
  display: block;
  width: 100%;
  border-radius: 6px;
}
.parts {
  display: grid;
  grid-template-rows: 1fr 1fr;
  aspect-ratio: 1;
  border-radius: 6px;
  background: v-bind('INK_STYLE.paper');
}
.parts svg {
  height: 100%;
  min-height: 0;
}
figcaption {
  margin-top: 6px;
  font-size: 14px;
}
</style>
