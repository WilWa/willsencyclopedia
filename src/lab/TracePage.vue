<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { artUrl } from '../draw/artAddress'
import {
  drawnTakes,
  emptyDrawing,
  fitToParts,
  parseDrawing,
  serializeDrawing,
  versionIndexAt,
  type Drawing,
  type Stroke,
} from '../draw/drawing'
import { PEN_SIZE, biggestStroke, insidePath, strokePath } from '../draw/outline'
import { StrokeRecorder } from '../draw/recorder'
import { copiesAt, penScaleOf } from '../draw/scene'
import { pictureOf } from '../draw/picture'
import { filledRows, shuffledStrokes } from '../draw/shuffle'
import { creditOf } from './referencePhoto'
import { INK_STYLE } from './inkStyle'
import { animate } from './orbit'
import type { TraceScene } from './traceScenes'

const props = defineProps<{ scene: TraceScene }>()

const ART_URL = artUrl(import.meta.env.VITE_ART_BASE, props.scene.name)
const FRAME_SECONDS = 0.125
const BOIL_EVERY_SECONDS = 0.15
const ERASE_RADIUS = 6
const MAX_UNDO = 100
const PEN_ERASER_BUTTONS = 32
const MOUSE_PRESSURE = 0.5

const partNames = props.scene.parts.map((part) => part.name)
const drawing = shallowRef<Drawing>(emptyDrawing(partNames, props.scene.versionsPerPart, props.scene.viewBox))
const partIndex = ref(0)
const versionIndex = ref(0)
const frameSeconds = ref(0)
const draftOpacity = ref(0.35)
const penSize = ref(PEN_SIZE)
const previewing = ref(false)
const previewSeconds = ref(0)
const status = ref('Loading…')
const unsaved = ref(false)
const live = shallowRef<Stroke>()
const undoStack: Drawing[] = []
const redoStack: Drawing[] = []
const canvas = ref<SVGSVGElement>()

const part = computed(() => props.scene.parts[partIndex.value])
const photo = computed(() => (part.value ? props.scene.photos?.[part.value.name] : undefined))
const shownBox = computed(() => (previewing.value ? undefined : part.value?.traceViewBox) ?? props.scene.viewBox)
const viewBox = computed(() => shownBox.value.join(' '))
const penScale = computed(() => (part.value ? penScaleOf(part.value, props.scene.viewBox) : 1))
const tracePen = computed(() => penSize.value * penScale.value)
const currentVersion = computed(() => drawing.value.parts[partIndex.value]?.versions[versionIndex.value])
const otherTakes = computed(
  () => drawing.value.parts[partIndex.value]?.versions.filter((_, index) => index !== versionIndex.value) ?? [],
)
const inkOf = (ink: 'ink' | 'accent') => (ink === 'accent' ? INK_STYLE.accent : INK_STYLE.ink)

// Outlining is the slow part, and a take looks the same until the next wobble, so outlines are kept per wobble frame.
const MAX_KEPT_OUTLINES = 64
interface Outlines {
  paths: string[]
  covers: string[]
}

const keptOutlines = new Map<string, Outlines>()

function outlinesOf(key: string, make: () => Outlines): Outlines {
  const kept = keptOutlines.get(key)
  if (kept) return kept
  if (keptOutlines.size >= MAX_KEPT_OUTLINES) keptOutlines.clear()
  const made = make()
  keptOutlines.set(key, made)
  return made
}

// Hundreds of copies of a filled shape are slow to paint; a picture of it is quick to stamp.
const MANY_COPIES = 50

const preview = computed(() =>
  props.scene.parts.flatMap((scenePart, index) => {
    const saved = drawing.value.parts[index]
    const take = saved && versionIndexAt(saved, previewSeconds.value, BOIL_EVERY_SECONDS)
    const version = take === undefined ? undefined : saved?.versions[take]
    if (!saved || !version) return []
    const copies = copiesAt(scenePart, version, previewSeconds.value).filter((copy) => (copy.opacity ?? 1) > 0)
    if (copies.length === 0) return []
    const pen = penSize.value * penScaleOf(scenePart, props.scene.viewBox)
    const shuffles = drawnTakes(saved) === 1
    const frame = shuffles ? Math.floor(previewSeconds.value / BOIL_EVERY_SECONDS) : 0
    const { paths, covers } = outlinesOf(`${index} ${take} ${frame} ${pen}`, () => {
      const drawn = scenePart.rows ? filledRows(version.strokes, scenePart.rows) : version.strokes
      const strokes = shuffles ? shuffledStrokes(drawn, frame) : drawn
      const biggest = scenePart.coversBelow ? biggestStroke(strokes) : undefined
      return { paths: strokes.map((stroke) => strokePath(stroke, pen)), covers: biggest ? [insidePath(biggest)] : [] }
    })
    const fill = inkOf(scenePart.ink)
    const box = scenePart.traceViewBox
    const picture =
      box && copies.length > MANY_COPIES
        ? {
            href: pictureOf(paths, box, (context) => {
              context.fillStyle = INK_STYLE.paper
              covers.forEach((d) => context.fill(new Path2D(d)))
              context.fillStyle = fill
              paths.forEach((d) => context.fill(new Path2D(d)))
            }),
            box,
          }
        : undefined
    return [{ id: `take-${index}`, paths, covers, copies, fill, picture }]
  }),
)

watch(drawing, () => keptOutlines.clear())
watch(penSize, () => keptOutlines.clear())

function change(edit: (next: Drawing) => void): void {
  undoStack.push(drawing.value)
  if (undoStack.length > MAX_UNDO) undoStack.shift()
  redoStack.length = 0
  const next = structuredClone(drawing.value)
  edit(next)
  drawing.value = next
  unsaved.value = true
}

function undo(): void {
  const previous = undoStack.pop()
  if (!previous) return
  redoStack.push(drawing.value)
  drawing.value = previous
  unsaved.value = true
}

function redo(): void {
  const next = redoStack.pop()
  if (!next) return
  undoStack.push(drawing.value)
  drawing.value = next
  unsaved.value = true
}

function toCanvas(event: PointerEvent): { x: number; y: number } {
  const matrix = canvas.value?.getScreenCTM()?.inverse()
  const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix)
  return { x: point.x, y: point.y }
}

const isEraser = (event: PointerEvent) => (event.buttons & PEN_ERASER_BUTTONS) !== 0
const pressureOf = (event: PointerEvent) => (event.pointerType === 'pen' ? event.pressure : MOUSE_PRESSURE)

let recorder: StrokeRecorder | undefined
let erasing = false

function eraseNear(event: PointerEvent): void {
  const { x, y } = toCanvas(event)
  const strokes = currentVersion.value?.strokes ?? []
  const hit = strokes.findIndex((stroke) =>
    stroke.points.some(([px, py]) => (px - x) ** 2 + (py - y) ** 2 < (ERASE_RADIUS * penScale.value) ** 2),
  )
  if (hit < 0) return
  change((next) => next.parts[partIndex.value]?.versions[versionIndex.value]?.strokes.splice(hit, 1))
}

function onPointerDown(event: PointerEvent): void {
  if (event.pointerType === 'touch' || previewing.value) return
  canvas.value?.setPointerCapture(event.pointerId)
  if (isEraser(event)) {
    erasing = true
    eraseNear(event)
    return
  }
  recorder = new StrokeRecorder(event.timeStamp, penScale.value)
  const { x, y } = toCanvas(event)
  recorder.add(x, y, pressureOf(event), event.timeStamp)
  live.value = recorder.finish()
}

function onPointerMove(event: PointerEvent): void {
  if (erasing) return eraseNear(event)
  if (!recorder) return
  for (const sample of event.getCoalescedEvents?.() ?? [event]) {
    const { x, y } = toCanvas(sample)
    recorder.add(x, y, pressureOf(sample), sample.timeStamp)
  }
  live.value = recorder.finish()
}

function onPointerUp(): void {
  erasing = false
  if (!recorder) return
  const stroke = recorder.finish()
  recorder = undefined
  live.value = undefined
  change((next) => {
    const version = next.parts[partIndex.value]?.versions[versionIndex.value]
    if (!version) return
    if (version.strokes.length === 0) version.drawnAt = frameSeconds.value
    version.strokes.push(stroke)
  })
}

function stepFrame(direction: number): void {
  const loop = props.scene.loopSeconds ?? 0
  if (loop > 0) frameSeconds.value = (frameSeconds.value + direction * FRAME_SECONDS + loop) % loop
}

async function load(): Promise<void> {
  const response = await fetch(ART_URL)
  if (response.status === 404) {
    status.value = 'New drawing'
    return
  }
  const loaded = response.ok ? parseDrawing(await response.text()) : undefined
  if (loaded) drawing.value = fitToParts(loaded, partNames, props.scene.versionsPerPart)
  status.value = loaded ? 'Loaded' : `Could not load (${response.status})`
}

async function save(): Promise<void> {
  status.value = 'Saving…'
  const response = await fetch(ART_URL, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: serializeDrawing(drawing.value),
  })
  unsaved.value = !response.ok
  status.value = response.ok ? `Saved ${new Date().toLocaleTimeString()}` : `Save failed (${response.status})`
}

function onKey(event: KeyboardEvent): void {
  const command = event.ctrlKey || event.metaKey
  if (command && event.key.toLowerCase() === 'z') {
    event.preventDefault()
    if (event.shiftKey) redo()
    else undo()
  } else if (command && event.key.toLowerCase() === 'y') {
    event.preventDefault()
    redo()
  } else if (command && event.key.toLowerCase() === 's') {
    event.preventDefault()
    void save()
  }
}

let stopPreview = () => undefined as void

function togglePreview(): void {
  previewing.value = !previewing.value
  stopPreview()
  if (previewing.value)
    stopPreview = animate((seconds) => {
      previewSeconds.value = seconds
    })
}

onMounted(() => {
  window.addEventListener('keydown', onKey)
  void load()
})
// The chosen picture stays in this browser tab: it is never uploaded or saved.
const ownGuide = ref<string>()
const ownGuideOpacity = ref(0.5)

function useOwnGuide(event: Event): void {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) return
  clearOwnGuide()
  ownGuide.value = URL.createObjectURL(file)
}

function clearOwnGuide(): void {
  if (ownGuide.value) URL.revokeObjectURL(ownGuide.value)
  ownGuide.value = undefined
}

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
  stopPreview()
  clearOwnGuide()
})
</script>

<template>
  <div class="trace">
    <aside>
      <fieldset>
        <legend>Part</legend>
        <label v-for="(scenePart, index) in scene.parts" :key="scenePart.name">
          <input v-model="partIndex" type="radio" name="part" :value="index" />
          {{ scenePart.label }}
        </label>
      </fieldset>
      <figure v-if="photo" class="photo">
        <img :src="photo.url" :alt="photo.caption" />
        <figcaption>
          <a :href="photo.source" target="_blank" rel="noopener noreferrer">{{ creditOf(photo) }}</a>
        </figcaption>
      </figure>
      <fieldset>
        <legend>Take (draw 2–3 for the wobble)</legend>
        <div class="row">
          <button
            v-for="(version, index) in drawing.parts[partIndex]?.versions ?? []"
            :key="index"
            :aria-pressed="index === versionIndex"
            @click="versionIndex = index"
          >
            {{ index + 1 }}{{ version.strokes.length ? '' : ' (empty)' }}
          </button>
        </div>
      </fieldset>
      <fieldset>
        <legend>Line</legend>
        <label
          >Thickness {{ penSize.toFixed(2) }} <input v-model.number="penSize" type="range" min="1" max="5" step="0.25"
        /></label>
      </fieldset>
      <fieldset>
        <legend>Draft underneath</legend>
        <label>Faintness <input v-model.number="draftOpacity" type="range" min="0" max="1" step="0.05" /></label>
        <div v-if="scene.loopSeconds" class="row">
          <button aria-label="Previous frame" @click="stepFrame(-1)">◀</button>
          <span>{{ frameSeconds.toFixed(3) }} s</span>
          <button aria-label="Next frame" @click="stepFrame(1)">▶</button>
        </div>
      </fieldset>
      <fieldset>
        <legend>Your own picture underneath</legend>
        <label class="file">
          Use a picture as the guide
          <input type="file" accept="image/*" @change="useOwnGuide" />
        </label>
        <template v-if="ownGuide">
          <label>Faintness <input v-model.number="ownGuideOpacity" type="range" min="0" max="1" step="0.05" /></label>
          <button @click="clearOwnGuide">Remove picture</button>
        </template>
      </fieldset>
      <div class="row">
        <button @click="undo">Undo</button>
        <button @click="redo">Redo</button>
      </div>
      <div class="row">
        <button class="primary" @click="save">Save</button>
        <button :aria-pressed="previewing" @click="togglePreview">{{ previewing ? 'Stop preview' : 'Preview' }}</button>
      </div>
      <p class="status">{{ status }}{{ unsaved ? ' · unsaved changes' : '' }}</p>
      <p class="hint">Pen draws, the pen's eraser end erases a stroke. Ctrl+Z undo, Ctrl+Y redo, Ctrl+S save.</p>
    </aside>
    <svg
      ref="canvas"
      class="canvas"
      :viewBox="viewBox"
      :style="{ aspectRatio: `${shownBox[2]} / ${shownBox[3]}` }"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
      @pointercancel="onPointerUp"
      @contextmenu.prevent
    >
      <rect :x="shownBox[0]" :y="shownBox[1]" :width="shownBox[2]" :height="shownBox[3]" :fill="INK_STYLE.paper" />
      <template v-if="previewing">
        <defs>
          <template v-for="shown in preview" :key="shown.id">
            <image
              v-if="shown.picture"
              :id="shown.id"
              :href="shown.picture.href"
              :x="shown.picture.box[0]"
              :y="shown.picture.box[1]"
              :width="shown.picture.box[2]"
              :height="shown.picture.box[3]"
            />
            <g v-else :id="shown.id" :fill="shown.fill">
              <path
                v-for="(d, coverIndex) in shown.covers"
                :key="`cover-${coverIndex}`"
                :d="d"
                :fill="INK_STYLE.paper"
              />
              <path v-for="(d, strokeIndex) in shown.paths" :key="strokeIndex" :d="d" />
            </g>
          </template>
        </defs>
        <template v-for="shown in preview" :key="shown.id">
          <use
            v-for="(copy, copyIndex) in shown.copies"
            :key="copyIndex"
            :href="`#${shown.id}`"
            :transform="`scale(${copy.scale ?? 1}) translate(${copy.x} ${copy.y})`"
            :opacity="copy.opacity"
          />
        </template>
      </template>
      <template v-else>
        <image
          v-if="ownGuide"
          :href="ownGuide"
          :x="shownBox[0]"
          :y="shownBox[1]"
          :width="shownBox[2]"
          :height="shownBox[3]"
          :opacity="ownGuideOpacity"
          preserveAspectRatio="xMidYMid meet"
          pointer-events="none"
        />
        <g :opacity="draftOpacity" pointer-events="none">
          <component :is="scene.guide" :only="part?.name" :seconds="frameSeconds" />
        </g>
        <g
          v-for="(take, index) in otherTakes"
          :key="`o${index}`"
          opacity="0.15"
          :fill="INK_STYLE.ink"
          pointer-events="none"
        >
          <path v-for="(stroke, strokeIndex) in take.strokes" :key="strokeIndex" :d="strokePath(stroke, tracePen)" />
        </g>
        <g :fill="inkOf(part?.ink ?? 'ink')">
          <path
            v-for="(stroke, index) in currentVersion?.strokes ?? []"
            :key="index"
            :d="strokePath(stroke, tracePen)"
          />
          <path v-if="live" :d="strokePath(live, tracePen)" />
        </g>
      </template>
    </svg>
  </div>
</template>

<style scoped>
.trace {
  display: grid;
  user-select: none;
  grid-template-columns: 260px minmax(0, 1fr);
  gap: 16px;
  align-items: start;
}
aside {
  display: grid;
  gap: 12px;
  font-size: 14px;
}
fieldset {
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  padding: 8px 10px;
}
label {
  display: block;
  padding: 3px 0;
}
.row {
  display: flex;
  gap: 6px;
  align-items: center;
  flex-wrap: wrap;
}
button {
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  padding: 6px 12px;
  min-height: 36px;
}
button[aria-pressed='true'],
button.primary {
  background: var(--vp-c-brand-1);
  color: var(--vp-c-white);
}
.status,
.hint {
  margin: 0;
  color: var(--vp-c-text-2);
}
.canvas {
  display: block;
  margin-inline: auto;
  width: auto;
  max-width: 100%;
  /* The whole drawing stays on screen, so the pen never has to scroll. */
  max-height: calc(100vh - 120px);
  touch-action: none;
  overflow: hidden;
  border-radius: 6px;
  cursor: crosshair;
}
.photo {
  margin: 0;
}
.photo img {
  width: 100%;
  border: 1px solid var(--vp-c-divider);
}
.photo figcaption {
  font-size: 12px;
  color: var(--vp-c-text-2);
}
.file input {
  display: block;
  margin-top: 4px;
}
</style>
