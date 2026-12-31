<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { INK_STYLE, accentName } from '../inkStyle'
import { configurationOf, electronsPerShell, subshellName, type Subshell } from './electronConfig'
import SphereBohrPanel from './SphereBohrPanel.vue'
import { ELEMENTS } from './elements'
import { ATOM_TURNS_PER_SECOND } from './sphere'
import { atomReach, orbitalsIn, sampleAtom, sampleOrbital, seededRandom, type CloudDot, type Dot } from './orbitalCloud'

const CARBON = 6
const MAIN_SIZE = 330
const PANEL_SIZE = 170
// The strobe keeps about this many earlier looks on screen, fading, whatever the element.
const DOTS_KEPT = 4000
const FEWEST_FLASHES_KEPT = 24
const MOST_FLASHES_KEPT = 300
const NEWEST_GROWTH = 1.6
const FADE_POWER = 1.6
const FOG_BLUR_PIXELS = 9
const NEWEST_INK = 0.4
const LIT_NEWEST_INK = 1
// A paper ring keeps the newest flash crisp where the fog is darkest.
const NEWEST_RING = 1.5
// Laying the blurred fog over itself darkens the body of the cloud more than its thin edge.
const FOG_LAYERS = 2
const FOG_DOT_RADIUS = 3.2
const FOG_INK = 1
const DOTS_IN_PANEL = 1500
const DOT_RADIUS = 1.1
const FLASH_SECONDS = 0.15
const SLICE_SHARE = 0.06
const BOHR_PM = 52.9
const BAR_PM = [10, 20, 50, 100, 200, 500]
const VIEW_MARGIN = 0.92
const TURN_PER_PIXEL = 0.01
const START_TURN = { across: 0.2, down: 0.3 }
// After a drag, the view drifts back to the start in about this long.
const SETTLE_SECONDS = 0.6
// Depth cue: the nearest dots are this much bigger, and the farthest this faint.
const NEAR_GROWTH = 0.5
const FAR_INK = 0.25
// A press that moves less than this is a tap, not a turn.
const TAP_PIXELS = 4
// While something is lit up, the rest steps back to this share of its ink.
const UNLIT_INK = 0.35

type Highlight = { shell: number } | { subshell: string }

const atomicNumber = ref(CARBON)
const sliced = ref(false)
const fog = ref(true)
const turn = ref({ ...START_TURN })
const spin = ref(0)
const highlight = ref<Highlight>()
let flashes: CloudDot[][] = []
let flashRandom = seededRandom(1)
let panelDots: { dots: Dot[]; reach: number }[] = []
let dragFrom: { x: number; y: number } | undefined
let dragDistance = 0
let lastFrame = 0
const main = ref<HTMLCanvasElement>()
const panels = ref<HTMLCanvasElement[]>([])
let frame = 0
let lastFlash = 0

const element = computed(() => ELEMENTS[atomicNumber.value - 1]!)
const subshells = computed(() => configurationOf(atomicNumber.value))
const reach = computed(() => atomReach(atomicNumber.value))
const bar = computed(() => {
  const pmAcross = 2 * reach.value * BOHR_PM
  const pm = [...BAR_PM].reverse().find((candidate) => candidate <= pmAcross / 4) ?? BAR_PM[0]!
  return { pm, width: (pm / pmAcross) * MAIN_SIZE * VIEW_MARGIN }
})

function turned({ x, y, z }: Dot): Dot {
  const across = turn.value.across + spin.value
  const { down } = turn.value
  const x1 = x * Math.cos(across) + z * Math.sin(across)
  const z1 = -x * Math.sin(across) + z * Math.cos(across)
  return { x: x1, y: y * Math.cos(down) - z1 * Math.sin(down), z: y * Math.sin(down) + z1 * Math.cos(down) }
}

const shellOf = (subshell: string) => Number(subshell[0])
const litShell = computed(() => {
  const chosen = highlight.value
  if (!chosen) return undefined
  return 'shell' in chosen ? chosen.shell : shellOf(chosen.subshell)
})

function isHighlighted(subshell: string | undefined): boolean {
  const chosen = highlight.value
  if (!chosen || subshell === undefined) return false
  return 'shell' in chosen ? shellOf(subshell) === chosen.shell : subshell === chosen.subshell
}

function paint(
  canvas: HTMLCanvasElement | undefined,
  size: number,
  dots: (Dot & { subshell?: string; age?: number })[],
  halfWidth: number,
  slice?: number,
  foggy = false,
): void {
  if (!canvas) return
  const ratio = window.devicePixelRatio || 1
  canvas.width = size * ratio
  canvas.height = size * ratio
  const context = canvas.getContext('2d')!
  context.scale(ratio, ratio)
  context.fillStyle = INK_STYLE.paper
  context.fillRect(0, 0, size, size)
  context.fillStyle = INK_STYLE.ink
  const scale = (size / 2 / halfWidth) * VIEW_MARGIN
  const seen = dots
    .map((dot) => ({ ...turned(dot), age: dot.age ?? 0, newest: dot.age === 0, marked: isHighlighted(dot.subshell) }))
    .filter(({ z }) => slice === undefined || Math.abs(z) < slice)
  seen.sort((a, b) => Number(a.marked) - Number(b.marked) || b.age - a.age || a.z - b.z)
  const toPixels = (x: number, y: number) => [size / 2 + x * scale, size / 2 - y * scale] as const
  if (foggy) {
    const mist = document.createElement('canvas')
    mist.width = canvas.width
    mist.height = canvas.height
    const misty = mist.getContext('2d')!
    misty.scale(ratio, ratio)
    for (const { x, y, age, newest, marked } of seen) {
      if (newest) continue
      misty.fillStyle = marked ? INK_STYLE.accent : INK_STYLE.ink
      misty.globalAlpha = FOG_INK * (1 - age) ** FADE_POWER * (highlight.value && !marked ? UNLIT_INK : 1)
      misty.beginPath()
      misty.arc(...toPixels(x, y), FOG_DOT_RADIUS, 0, 2 * Math.PI)
      misty.fill()
    }
    context.save()
    context.setTransform(1, 0, 0, 1, 0, 0)
    context.filter = `blur(${FOG_BLUR_PIXELS * ratio}px)`
    for (let layer = 0; layer < FOG_LAYERS; layer++) context.drawImage(mist, 0, 0)
    context.restore()
  }
  for (const { x, y, z, age, newest, marked } of seen) {
    if (foggy && !newest) continue
    const nearness = Math.min(1, Math.max(0, (z / halfWidth + 1) / 2))
    context.fillStyle = marked ? INK_STYLE.accent : INK_STYLE.ink
    const stepBack = highlight.value && !marked ? UNLIT_INK : 1
    const fade = (1 - age) ** FADE_POWER
    const depthInk = newest ? (marked ? LIT_NEWEST_INK : NEWEST_INK) : FAR_INK + (1 - FAR_INK) * nearness
    context.globalAlpha = depthInk * stepBack * fade
    const radius = DOT_RADIUS * (1 + NEAR_GROWTH * nearness) * (newest ? NEWEST_GROWTH : 1)
    context.beginPath()
    context.arc(...toPixels(x, y), radius, 0, 2 * Math.PI)
    if (foggy && newest && marked) {
      context.strokeStyle = INK_STYLE.paper
      context.lineWidth = NEWEST_RING
      context.stroke()
    }
    context.fill()
  }
  context.globalAlpha = 1
}

function subshellReach(subshell: Subshell): number {
  const random = seededRandom(1)
  const distances = Array.from({ length: 400 }, () => {
    const { x, y, z } = sampleOrbital(atomicNumber.value, subshell, 0, random)
    return Math.hypot(x, y, z)
  }).sort((a, b) => a - b)
  return distances[Math.floor(distances.length * 0.97)]!
}

const flashesKept = computed(() =>
  Math.min(MOST_FLASHES_KEPT, Math.max(FEWEST_FLASHES_KEPT, Math.round(DOTS_KEPT / atomicNumber.value))),
)

const oneLook = () => sampleAtom(atomicNumber.value, 1, flashRandom)

function startStrobe(): void {
  flashRandom = seededRandom(atomicNumber.value)
  flashes = Array.from({ length: flashesKept.value }, oneLook)
  const random = seededRandom(atomicNumber.value)
  panelDots = subshells.value.map((subshell) => ({
    dots: Array.from({ length: DOTS_IN_PANEL }, () => sampleOrbital(atomicNumber.value, subshell, 0, random)),
    reach: subshellReach(subshell),
  }))
}

function flash(): void {
  flashes.push(oneLook())
  flashes.shift()
}

const strobeDots = () => {
  const oldest = flashes.length - 1
  return flashes.flatMap((look, index) => look.map((dot) => ({ ...dot, age: (oldest - index) / oldest })))
}

function draw(): void {
  paint(
    main.value,
    MAIN_SIZE,
    strobeDots(),
    reach.value,
    sliced.value ? reach.value * SLICE_SHARE : undefined,
    fog.value,
  )
  panelDots.forEach(({ dots, reach: panelReach }, index) => {
    const subshell = subshellName(subshells.value[index]!)
    paint(
      panels.value[index],
      PANEL_SIZE,
      dots.map((dot) => ({ ...dot, subshell })),
      panelReach,
    )
  })
}

function startTurning(event: PointerEvent): void {
  dragFrom = { x: event.clientX, y: event.clientY }
  dragDistance = 0
  ;(event.target as HTMLElement).setPointerCapture(event.pointerId)
}

function keepTurning(event: PointerEvent): void {
  if (!dragFrom) return
  dragDistance += Math.abs(event.clientX - dragFrom.x) + Math.abs(event.clientY - dragFrom.y)
  turn.value = {
    across: turn.value.across + (event.clientX - dragFrom.x) * TURN_PER_PIXEL,
    down: turn.value.down + (event.clientY - dragFrom.y) * TURN_PER_PIXEL,
  }
  dragFrom = { x: event.clientX, y: event.clientY }
}

const stopTurning = () => (dragFrom = undefined)

const sameHighlight = (a: Highlight | undefined, b: Highlight) => JSON.stringify(a) === JSON.stringify(b)

function toggle(choice: Highlight): void {
  highlight.value = sameHighlight(highlight.value, choice) ? undefined : choice
}

function tapPanel(subshell: Subshell): void {
  if (dragDistance < TAP_PIXELS) toggle({ subshell: subshellName(subshell) })
}

const nearestTurnTo = (from: number, target: number) =>
  target + 2 * Math.PI * Math.round((from - target) / (2 * Math.PI))

function turnOnItsOwn(seconds: number): void {
  const settle = 1 - Math.exp(-seconds / SETTLE_SECONDS)
  const { across, down } = turn.value
  const homeAcross = nearestTurnTo(across, START_TURN.across)
  spin.value += 2 * Math.PI * ATOM_TURNS_PER_SECOND * seconds
  turn.value = {
    across: across + (homeAcross - across) * settle,
    down: down + (START_TURN.down - down) * settle,
  }
}

function loop(now: number): void {
  const seconds = lastFrame ? (now - lastFrame) / 1000 : 0
  lastFrame = now
  if (!dragFrom) turnOnItsOwn(seconds)
  if (now - lastFlash > FLASH_SECONDS * 1000) {
    lastFlash = now
    flash()
  }
  draw()
  frame = requestAnimationFrame(loop)
}

watch(atomicNumber, () => {
  highlight.value = undefined
  startStrobe()
  requestAnimationFrame(draw)
})
watch([sliced, fog, turn, highlight, accentName], () => requestAnimationFrame(draw))
onMounted(() => {
  startStrobe()
  draw()
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) frame = requestAnimationFrame(loop)
})
onBeforeUnmount(() => cancelAnimationFrame(frame))

const describe = (subshell: Subshell) =>
  `${subshellName(subshell)}: ${subshell.electrons} electron${subshell.electrons === 1 ? '' : 's'} in ${orbitalsIn(subshell.l)} cloud${orbitalsIn(subshell.l) === 1 ? '' : 's'} shaped like this`
</script>

<template>
  <div class="cloud">
    <div class="controls">
      <label>
        Element
        <select v-model.number="atomicNumber">
          <option v-for="each in ELEMENTS" :key="each.atomicNumber" :value="each.atomicNumber">
            {{ each.atomicNumber }} {{ each.symbol }} {{ each.name }}
          </option>
        </select>
      </label>
      <label><input v-model="sliced" type="checkbox" /> Cut in half</label>
      <label><input v-model="fog" type="checkbox" /> Fog</label>
      <span class="hint">Drag any picture to turn them all. Tap a shell or a small picture to light it up.</span>
    </div>
    <div class="shells">
      Shells:
      <button
        v-for="(count, index) in electronsPerShell(atomicNumber)"
        :key="index"
        type="button"
        :class="{ lit: sameHighlight(highlight, { shell: index + 1 }) }"
        @click="toggle({ shell: index + 1 })"
      >
        {{ index + 1 }} ({{ count }})
      </button>
    </div>
    <figure class="main">
      <div class="pair">
        <div>
          <p class="label">The school picture (Bohr)</p>
          <SphereBohrPanel :atomic-number="atomicNumber" :size="MAIN_SIZE" :lit-shell="litShell" />
        </div>
        <div>
          <p class="label">Closer to the truth</p>
          <canvas
            ref="main"
            class="turnable"
            @pointerdown="startTurning"
            @pointermove="keepTurning"
            @pointerup="stopTurning"
            @pointercancel="stopTurning"
            :style="{ width: `${MAIN_SIZE}px`, height: `${MAIN_SIZE}px` }"
            role="img"
            :aria-label="`${element.name}'s electron cloud`"
          />
          <div class="bar" :style="{ width: `${bar.width}px` }">{{ bar.pm }} pm</div>
        </div>
      </div>
      <figcaption>
        <strong>{{ element.name }}</strong>, {{ atomicNumber }} electrons. Per shell:
        {{ electronsPerShell(atomicNumber).join(', ') }}. Like a strobe: the {{ atomicNumber }} sharpest specks are one
        flash, where each electron turned up when we looked.
        {{
          fog
            ? 'The haze is earlier flashes blurred together: the darker it is, the more often an electron turns up there.'
            : 'The fading dots are earlier flashes.'
        }}
        {{
          sliced
            ? 'Only a thin slice through the middle, facing you.'
            : 'It turns so you can see every side; drag to turn it yourself.'
        }}
      </figcaption>
    </figure>
    <h3>What the cloud is made of</h3>
    <div class="panels">
      <figure
        v-for="(subshell, index) in subshells"
        :key="subshellName(subshell)"
        class="panel"
        :class="{ lit: isHighlighted(subshellName(subshell)) }"
      >
        <canvas
          :ref="(el) => (panels[index] = el as HTMLCanvasElement)"
          class="turnable"
          @pointerdown="startTurning"
          @pointermove="keepTurning"
          @pointerup="stopTurning"
          @pointercancel="stopTurning"
          @click="tapPanel(subshell)"
          :style="{ width: `${PANEL_SIZE}px`, height: `${PANEL_SIZE}px` }"
          role="img"
          :aria-label="describe(subshell)"
        />
        <figcaption>{{ describe(subshell) }}</figcaption>
      </figure>
    </div>
  </div>
</template>

<style scoped>
.controls {
  display: flex;
  gap: 20px;
  align-items: center;
  margin-bottom: 12px;
}
.controls select {
  margin-left: 6px;
  padding: 2px 6px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 4px;
}
canvas {
  display: block;
  border: 2px solid var(--vp-c-text-1);
  border-radius: 4px;
}
.turnable {
  cursor: grab;
  touch-action: none;
}
.controls {
  flex-wrap: wrap;
}
.hint {
  flex-basis: 100%;
  font-size: 13px;
  color: var(--vp-c-text-2);
}
.main {
  margin: 0;
}
.pair {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}
.label {
  margin: 0 0 4px;
  font-size: 13px;
  color: var(--vp-c-text-2);
}
.shells {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: center;
  margin-bottom: 12px;
  font-size: 14px;
}
.shells button {
  padding: 2px 10px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 4px;
}
.shells button.lit {
  border-color: v-bind('INK_STYLE.accent');
  background: v-bind('INK_STYLE.accent');
  color: #fff;
}
.panel.lit canvas {
  border-color: v-bind('INK_STYLE.accent');
}
.bar {
  margin-top: 6px;
  border-top: 3px solid var(--vp-c-brand-1);
  font-size: 12px;
}
.panels {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(176px, 1fr));
  gap: 14px;
}
.panel {
  margin: 0;
}
.panel figcaption {
  margin-top: 4px;
  font-size: 13px;
  line-height: 1.3;
}
</style>
