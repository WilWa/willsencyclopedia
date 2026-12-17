<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import zoomArt from 'virtual:zoom-art'
import type { BakedPart, BakedStroke } from '../draw/bake'
import { pictureOf } from '../draw/picture'
import type { Move } from '../draw/shuffle'
import { copiesAt } from '../draw/scene'
import { INK_STYLE } from '../lab/inkStyle'
import { ZOOM_STEPS, lengthLabel } from '../lab/matter/scale'
import { FIELD_UNITS, ZOOM_CYCLE_SECONDS, ZOOM_PARTS, stepSettledAt, zoomAt } from '../lab/matter/zoomScene'

const props = defineProps<{ captions: string[] }>()
const bakedParts = zoomArt as BakedPart[]

const BOIL_EVERY_SECONDS = 0.15
// Hundreds of copies of a filled shape are slow to paint; a picture of it is quick to stamp.
const MANY_COPIES = 50
const BAR_STEPS = [1, 2, 5]
const LAST_STEP = ZOOM_STEPS.length - 1
// Every zoom part is traced in place, so when a take was drawn doesn't move its copies.
const ANY_TAKE = { drawnAt: 0, strokes: [] }

const seconds = ref(stepSettledAt(0))
const playing = ref(false)
let frame = 0
let lastNow = 0

function tick(now: number): void {
  seconds.value = (seconds.value + (now - lastNow) / 1000) % ZOOM_CYCLE_SECONDS
  lastNow = now
  frame = requestAnimationFrame(tick)
}

function play(): void {
  playing.value = true
  lastNow = performance.now()
  frame = requestAnimationFrame(tick)
}

function pause(): void {
  playing.value = false
  cancelAnimationFrame(frame)
}

function showStep(step: number): void {
  pause()
  seconds.value = stepSettledAt(step)
}

onMounted(() => {
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) play()
})
onBeforeUnmount(() => cancelAnimationFrame(frame))

const step = computed(() => Math.round(zoomAt(seconds.value)))
const caption = computed(() => props.captions[step.value] ?? '')
const field = computed(() => ZOOM_STEPS[0].field * 10 ** -zoomAt(seconds.value))

const strokeId = (part: string, index: number) => `zoom-${part}-${index}`
const insideId = (part: string, index: number) => `zoom-${part}-${index}-inside`

function placement(move: Move, strokes: BakedStroke[]): string {
  const { x, y } = strokes[move.from]!
  return `translate(${move.x} ${move.y})${move.turned ? ' rotate(180)' : ''} translate(${-x} ${-y})`
}

function paintFrame(context: CanvasRenderingContext2D, moves: Move[], strokes: BakedStroke[]): void {
  const paintEach = (shapeOf: (stroke: BakedStroke) => string | undefined, colour: string) =>
    moves.forEach((move) => {
      const stroke = strokes[move.from]!
      const shape = shapeOf(stroke)
      if (!shape) return
      context.save()
      context.fillStyle = colour
      context.translate(move.x, move.y)
      if (move.turned) context.rotate(Math.PI)
      context.translate(-stroke.x, -stroke.y)
      context.fill(new Path2D(shape))
      context.restore()
    })
  paintEach((stroke) => stroke.inside, INK_STYLE.paper)
  paintEach((stroke) => stroke.d, INK_STYLE.ink)
}

const shown = computed(() => {
  const wobble = Math.floor(seconds.value / BOIL_EVERY_SECONDS)
  return ZOOM_PARTS.flatMap((part, index) => {
    const baked = bakedParts[index]
    if (!baked || baked.frames.length === 0) return []
    const { strokes, frames } = baked
    const copies = copiesAt(part, ANY_TAKE, seconds.value).filter((copy) => (copy.opacity ?? 1) > 0)
    if (copies.length === 0) return []
    const moves = frames[wobble % frames.length]!
    const box = part.traceViewBox
    const picture =
      box && copies.length > MANY_COPIES
        ? { href: pictureOf(moves, box, (context) => paintFrame(context, moves, strokes)), box }
        : undefined
    const placed = moves.map((move) => ({
      href: `#${strokeId(part.name, move.from)}`,
      transform: placement(move, strokes),
    }))
    const covered = moves
      .filter((move) => strokes[move.from]!.inside)
      .map((move) => ({ href: `#${insideId(part.name, move.from)}`, transform: placement(move, strokes) }))
    return [{ id: `zoom-${part.name}`, name: part.name, strokes, placed, covered, copies, picture }]
  })
})

const bar = computed(() => {
  const target = field.value / 4
  const decade = 10 ** Math.floor(Math.log10(target))
  const multiple = [...BAR_STEPS].reverse().find((candidate) => candidate * decade <= target) ?? 1
  const metres = multiple * decade
  return { length: (metres / field.value) * FIELD_UNITS, label: lengthLabel(metres) }
})
</script>

<template>
  <figure class="zoom">
    <svg viewBox="-150 -150 300 300" role="img" :aria-label="`Zoom to atoms, step ${step + 1}: ${caption}`">
      <defs>
        <clipPath id="zoom-frame"><rect x="-150" y="-150" width="300" height="300" /></clipPath>
        <template v-for="part in shown" :key="part.id">
          <image
            v-if="part.picture"
            :id="part.id"
            :href="part.picture.href"
            :x="part.picture.box[0]"
            :y="part.picture.box[1]"
            :width="part.picture.box[2]"
            :height="part.picture.box[3]"
          />
          <template v-else>
            <path
              v-for="(stroke, strokeIndex) in part.strokes"
              :id="strokeId(part.name, strokeIndex)"
              :key="strokeIndex"
              :d="stroke.d"
            />
            <template v-for="(stroke, strokeIndex) in part.strokes" :key="strokeIndex">
              <path v-if="stroke.inside" :id="insideId(part.name, strokeIndex)" :d="stroke.inside" />
            </template>
            <g :id="part.id" :fill="INK_STYLE.ink">
              <use
                v-for="(spot, spotIndex) in part.covered"
                :key="`inside-${spotIndex}`"
                :href="spot.href"
                :transform="spot.transform"
                :fill="INK_STYLE.paper"
              />
              <use
                v-for="(spot, spotIndex) in part.placed"
                :key="spotIndex"
                :href="spot.href"
                :transform="spot.transform"
              />
            </g>
          </template>
        </template>
      </defs>
      <rect x="-150" y="-150" width="300" height="300" :fill="INK_STYLE.paper" />
      <g clip-path="url(#zoom-frame)">
        <template v-for="part in shown" :key="part.id">
          <use
            v-for="(copy, copyIndex) in part.copies"
            :key="copyIndex"
            :href="`#${part.id}`"
            :transform="`scale(${copy.scale ?? 1}) translate(${copy.x} ${copy.y})`"
            :opacity="copy.opacity"
          />
        </template>
      </g>
      <g transform="translate(-136 134)">
        <rect x="-4" y="-16" :width="bar.length + 8" height="24" rx="3" :fill="INK_STYLE.paper" fill-opacity="0.85" />
        <line x1="0" y1="0" :x2="bar.length" y2="0" :stroke="INK_STYLE.accent" stroke-width="3" />
        <text class="bar" x="0" y="-5" :fill="INK_STYLE.accent">{{ bar.label }}</text>
      </g>
    </svg>
    <figcaption>
      <strong>{{ lengthLabel(ZOOM_STEPS[step]!.field) }} across:</strong> {{ caption }}
    </figcaption>
    <div class="controls">
      <button type="button" @click="playing ? pause() : play()">{{ playing ? 'Pause' : 'Play' }}</button>
      <label>
        Step {{ step + 1 }} of {{ LAST_STEP + 1 }}
        <input
          type="range"
          min="0"
          :max="LAST_STEP"
          :value="step"
          @input="showStep(Number(($event.target as HTMLInputElement).value))"
        />
      </label>
    </div>
  </figure>
</template>

<style scoped>
.zoom {
  max-width: 560px;
  margin: 24px auto;
}
svg {
  display: block;
  width: 100%;
  border-radius: 6px;
}
.bar {
  font:
    600 12px/1 system-ui,
    sans-serif;
}
figcaption {
  margin-top: 10px;
  min-height: 3em;
}
.controls {
  display: flex;
  gap: 16px;
  align-items: center;
}
.controls button {
  padding: 4px 14px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
}
.controls label {
  display: flex;
  flex: 1;
  gap: 10px;
  align-items: center;
}
.controls input {
  flex: 1;
}
</style>
