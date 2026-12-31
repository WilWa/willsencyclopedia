import type { ViewBox } from '../draw/drawing'
import { RHYTHM } from '../draw/penShading'
import type { ScenePart } from '../draw/scene'

export const STROKES_NAME = 'strokes'
/** How many times the group is drawn, so copies of it don't look stamped. */
export const STROKES_TAKES = 5
export const STROKES_VIEW_BOX: ViewBox = [-150, -100, 300, 200]

const STROKE_LENGTH = 116
const STROKE_SPACING = 26
const LEAN = 13
const CURVE = 22

export const STROKES_PARTS: ScenePart[] = [
  {
    name: 'group',
    label: 'Nine strokes, left to right: four leaning, one curved, four leaning',
    ink: 'ink',
    tracedAt: { x: 0, y: 0 },
    placementsAt: () => [{ x: 0, y: 0 }],
  },
]

const LEAN_OF = { forward: -LEAN, back: LEAN, curved: 0 }

/** The strokes to draw over, one path each, in the shading's own rhythm. */
export const strokeGuides: string[] = RHYTHM.map((kind, place) => {
  const x = (place - (RHYTHM.length - 1) / 2) * STROKE_SPACING
  const half = STROKE_LENGTH / 2
  const lean = LEAN_OF[kind] / 2
  const bend = kind === 'curved' ? -CURVE : 0
  return `M${x + lean} ${-half} Q${x + bend} 0 ${x - lean} ${half}`
})
