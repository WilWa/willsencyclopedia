import type { ViewBox } from '../../draw/drawing'
import type { PenShading } from '../../draw/penShading'
import type { BodyArea, Placement, ScenePart } from '../../draw/scene'
import { GRAPHITE_BOND_NM, GRAPHITE_LAYER_NM, ZOOM_STEPS, graphiteLayer } from './scale'

export const ZOOM_NAME = 'zoom'
export const ZOOM_VERSIONS_PER_PART = 3
// Each zoom step is drawn with its field of view this many units wide.
export const FIELD_UNITS = 300
export const ZOOM_VIEW_BOX: ViewBox = [-FIELD_UNITS / 2, -FIELD_UNITS / 2, FIELD_UNITS, FIELD_UNITS]

const HOLD_SECONDS = 1.8
const ZOOM_SECONDS = 1.4
const FINAL_HOLD_SECONDS = 3
const LAST_STEP = ZOOM_STEPS.length - 1
export const ZOOM_CYCLE_SECONDS = LAST_STEP * (HOLD_SECONDS + ZOOM_SECONDS) + FINAL_HOLD_SECONDS
const FADE_IN = [0.1, 0.35]
const FADE_OUT = [3, 9]

/** When a step is fully in view and still: the end of its hold, just before the next zoom starts. */
export function stepSettledAt(step: number): number {
  return Math.min(LAST_STEP, Math.max(0, step)) * (HOLD_SECONDS + ZOOM_SECONDS) + HOLD_SECONDS
}

/** How many tens of times we have zoomed in so far, 0 to 6. */
export function zoomAt(seconds: number): number {
  const inCycle = seconds % ZOOM_CYCLE_SECONDS
  const stepLength = HOLD_SECONDS + ZOOM_SECONDS
  const step = Math.min(LAST_STEP, Math.floor(inCycle / stepLength))
  if (step === LAST_STEP) return LAST_STEP
  const moving = Math.max(0, inCycle - step * stepLength - HOLD_SECONDS) / ZOOM_SECONDS
  const eased = moving < 0.5 ? 2 * moving * moving : 1 - (-2 * moving + 2) ** 2 / 2
  return step + eased
}

function ramp(value: number, [from, to]: number[]): number {
  return Math.min(1, Math.max(0, (value - from!) / (to! - from!)))
}

/** How big and how visible a zoom step's drawing is at a given zoom. */
export function stepLook(step: number, zoom: number): { scale: number; opacity: number } {
  const scale = 10 ** (zoom - step)
  return { scale, opacity: ramp(scale, FADE_IN) * (1 - ramp(scale, FADE_OUT)) }
}

const fibreCentre = (offset: number, index: number) => (x: number) => offset + 14 * Math.sin(x / 40 + index * 1.7)
const FIBRE_OFFSETS = [-110, -60, -5, 45, 100]
export const fibres = FIBRE_OFFSETS.map((offset, index) => {
  const wave = fibreCentre(offset, index)
  const edge = (shift: number) =>
    Array.from({ length: 13 }, (_, i) => -180 + i * 30)
      .map((x, i) => `${i === 0 ? 'M' : 'L'}${x} ${(wave(x) + shift).toFixed(1)}`)
      .join('')
  return { top: edge(-11), bottom: edge(11) }
})
// Graphite rubs onto the tops of the fibres in streaks along the pencil's path: dense in the middle of the line, sparse at its edges.
const STREAK_LENGTH = 14
const STREAK_STEP = 18
const STREAK_LANES = [-5, 0, 5]
const SMEAR_HALF_WIDTH = 130
const SMEAR_HALF_HEIGHT = 85
const noise = (x: number, y: number) => Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1
export const smearStreaks = FIBRE_OFFSETS.flatMap((offset, index) => {
  const wave = fibreCentre(offset, index)
  return STREAK_LANES.flatMap((lane) => {
    const streaks: string[] = []
    for (let x = -SMEAR_HALF_WIDTH; x < SMEAR_HALF_WIDTH; x += STREAK_STEP) {
      const start = x + noise(x, lane + index) * STREAK_STEP
      const fromMiddle = (start / SMEAR_HALF_WIDTH) ** 2 + (wave(start) / SMEAR_HALF_HEIGHT) ** 2
      if (noise(start, index) < fromMiddle) continue
      const points = [0, 0.5, 1].map((t) => {
        const px = start + t * STREAK_LENGTH
        return `${px.toFixed(1)} ${(wave(px) + lane).toFixed(1)}`
      })
      streaks.push(`M${points.join(' L')}`)
    }
    return streaks
  })
})
export const flake = 'M-120 -40 L-70 -105 L35 -118 L118 -62 L128 28 L70 104 L-40 112 L-112 60 Z'
export const terraces = Array.from({ length: 9 }, (_, i) => -100 + i * 25)
// True spacing at 100 nm would be 300 lines; one line stands for every ten layers.
const LAYERS_PER_LINE = 10
const lineSpacingAt100nm = ((GRAPHITE_LAYER_NM * LAYERS_PER_LINE) / 100) * FIELD_UNITS
export const fineLayers = Array.from(
  { length: Math.floor(FIELD_UNITS / lineSpacingAt100nm) + 1 },
  (_, i) => -FIELD_UNITS / 2 + i * lineSpacingAt100nm,
)
const unitsPerNmAt10 = FIELD_UNITS / 10
export const atomRows: Placement[] = Array.from({ length: Math.floor(10 / GRAPHITE_LAYER_NM) }, (_, row) => {
  const y = -FIELD_UNITS / 2 + (row + 0.5) * GRAPHITE_LAYER_NM * unitsPerNmAt10
  const across = GRAPHITE_BOND_NM * Math.sqrt(3) * unitsPerNmAt10
  const shift = row % 2 === 0 ? 0 : across / 2
  return Array.from({ length: Math.floor(FIELD_UNITS / across) }, (_, i) => ({
    x: -FIELD_UNITS / 2 + shift + i * across,
    y,
  }))
}).flat()
const unitsPerNmAt1 = FIELD_UNITS / 1
export const lattice: Placement[] = graphiteLayer(1.1).map(({ x, y }) => ({
  x: x * unitsPerNmAt1,
  y: y * unitsPerNmAt1,
}))
const bondUnits = GRAPHITE_BOND_NM * unitsPerNmAt1
const SAME_SPOT_UNITS = 1
// The three bonds from one corner, as drawn at a corner that has a neighbour straight below it.
export const forkArms: Placement[] = [
  { x: 0, y: bondUnits },
  { x: (-bondUnits * Math.sqrt(3)) / 2, y: -bondUnits / 2 },
  { x: (bondUnits * Math.sqrt(3)) / 2, y: -bondUnits / 2 },
]
// Every other corner: a fork at each covers every bond of the net exactly once.
// These are the corners on the lattice's own rows (graphiteLayer puts the others one bond below them).
const rowSpacingUnits = GRAPHITE_BOND_NM * 1.5 * unitsPerNmAt1
export const forkCorners: Placement[] = lattice.filter(({ y }) => {
  const rows = y / rowSpacingUnits
  return Math.abs(rows - Math.round(rows)) < SAME_SPOT_UNITS / rowSpacingUnits
})

export const ATOM_DOT_RADIUS = 2.6
export const CARBON_RADIUS = 12
// A single atom is tiny in its step, so it is traced close up.
const closeUp = (radius: number): ViewBox => [-radius * 4, -radius * 4, radius * 8, radius * 8]
const FORK_TRACE_RADIUS = bondUnits / 2

export type ZoomPartName =
  'paper' | 'pencil' | 'fibres' | 'smear' | 'flake' | 'edge' | 'layers' | 'atom' | 'fork' | 'carbon'

function stepPart(
  name: ZoomPartName,
  label: string,
  step: number,
  spots: Placement[] = [{ x: 0, y: 0 }],
  traceViewBox?: ViewBox,
): ScenePart {
  return {
    name,
    label,
    ink: 'ink',
    tracedAt: { x: 0, y: 0 },
    traceViewBox,
    placementsAt: (seconds) => {
      const look = stepLook(step, zoomAt(seconds))
      return spots.map(({ x, y }) => ({ x, y, ...look }))
    },
  }
}

const PENCIL_SLIDE_UNITS = 90

/** How far left of the centre the pencil tip is: it slides in while the first step holds, and stops as the zoom begins. */
export function pencilShiftAt(seconds: number): number {
  const sliding = (seconds % ZOOM_CYCLE_SECONDS) / HOLD_SECONDS
  if (sliding >= 1) return 0
  const slowingDown = 1 - (1 - sliding) ** 3
  return -PENCIL_SLIDE_UNITS * (1 - slowingDown)
}

const PAPER: PenShading = { shadow: 'top', lightest: 0.2, darkest: 0.95, angle: 4, length: 14 }
const WOOD: PenShading = { shadow: 'right', lightest: 0, darkest: 1, angle: 82, length: 13 }
const GRAPHITE_TIP: PenShading = {
  shadow: 'right',
  lightest: 0.05,
  darkest: 1.6,
  angle: 68,
  spacing: 1.2,
  length: 8,
}
const FIBRE: PenShading = { shadow: 'underside', lightest: 0.1, darkest: 1, angle: 78, length: 7 }
// Lighter where graphite is rubbed on, so its streaks stand out.
const RUBBED_FIBRE: PenShading = { ...FIBRE, lightest: 0, darkest: 0.6 }
const FLAKE: PenShading = { shadow: 'lower right', lightest: 0, darkest: 1.1, angle: 62 }
const FLAKE_EDGE: PenShading = { shadow: 'bottom', lightest: 0.15, darkest: 1, angle: 86, length: 9 }
const CARBON: PenShading = { shadow: 'ball', lightest: 0.1, darkest: 0.95, angle: 50, spacing: 1.7, length: 5 }

const PENCIL_OUTLINE = [2, 1, 0]
const TIP_LINE = 3

function slidingPencil(): ScenePart {
  const pencil = stepPart('pencil', '1 mm: pencil tip (slides across the paper)', 0)
  return {
    ...pencil,
    body: [
      { around: PENCIL_OUTLINE, shading: WOOD },
      { around: PENCIL_OUTLINE, from: TIP_LINE, shading: GRAPHITE_TIP },
    ],
    linesShown: TIP_LINE + 1,
    placementsAt: (seconds) =>
      pencil.placementsAt(seconds).map((spot) => ({ ...spot, x: spot.x + pencilShiftAt(seconds) })),
  }
}

// Each fibre is drawn as two lines, its upper and lower edge.
const FIBRES: BodyArea[] = [
  { around: [0, 1], shading: FIBRE },
  { around: [2, 3], shading: RUBBED_FIBRE },
  { around: [4, 5], shading: RUBBED_FIBRE },
  { around: [6, 7], shading: RUBBED_FIBRE },
  { around: [8, 9], shading: FIBRE },
]

export const ZOOM_PARTS: ScenePart[] = [
  { ...stepPart('paper', '1 mm: the paper', 0), body: [{ below: 0, shading: PAPER }] },
  slidingPencil(),
  { ...stepPart('fibres', '100 µm: paper fibres', 1), body: FIBRES },
  stepPart('smear', '100 µm: graphite smear (shade over the fibres)', 1),
  { ...stepPart('flake', '10 µm: one flake', 2), body: [{ around: [1, 0], shading: FLAKE }] },
  { ...stepPart('edge', '1 µm: the flake’s edge', 3), body: [{ below: 0, shading: FLAKE_EDGE }] },
  { ...stepPart('layers', '100 nm: layers like pages (drawn lines repeat down the rows)', 4), rows: fineLayers },
  {
    ...stepPart('atom', '10 nm: one atom (copied into the rows)', 5, atomRows, closeUp(ATOM_DOT_RADIUS)),
    neverStill: true,
  },
  {
    ...stepPart(
      'fork',
      '1 nm: three bonds from one corner (copied onto every other corner)',
      6,
      forkCorners,
      closeUp(FORK_TRACE_RADIUS),
    ),
    neverStill: true,
  },
  {
    ...stepPart('carbon', '1 nm: one carbon atom (copied onto each corner)', 6, lattice, closeUp(CARBON_RADIUS)),
    coversBelow: true,
    neverStill: true,
    body: { inside: CARBON },
  },
]
