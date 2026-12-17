import { getStroke } from 'perfect-freehand'
import type { Stroke } from './drawing'

export const PEN_SIZE = 2.5

const PEN = { thinning: 0.65, smoothing: 0.5, streamline: 0.35, simulatePressure: false, last: true }
// Pen points closer together than a tenth of the line's width can't be seen, but each one costs time to outline.
const SMALLEST_VISIBLE_STEP = PEN_SIZE / 10

function visiblePoints(points: number[][]): number[][] {
  const kept: number[][] = []
  points.forEach((point, index) => {
    const last = kept[kept.length - 1]
    const isEnd = index === points.length - 1
    if (!last || isEnd || Math.hypot(point[0]! - last[0]!, point[1]! - last[1]!) >= SMALLEST_VISIBLE_STEP)
      kept.push(point)
  })
  return kept
}

/** The stroke as a filled shape, thick where the pen pressed hard and thin where it was light. */
export function strokeOutline(stroke: Stroke, size = PEN_SIZE): number[][] {
  // perfect-freehand has fixed distances (it drops the last 3 units of a stroke), so close-ups are outlined at full scale.
  const scale = size / PEN_SIZE
  const outline = getStroke(visiblePoints(stroke.points.map(([x, y, pressure]) => [x / scale, y / scale, pressure])), {
    ...PEN,
    size: PEN_SIZE,
  })
  return outline.map(([x = 0, y = 0]) => [x * scale, y * scale])
}

export function outlinePath(outline: number[][]): string {
  if (outline.length === 0) return ''
  const [first, ...rest] = outline.map(([x = 0, y = 0]) => `${x.toFixed(2)} ${y.toFixed(2)}`)
  return `M ${first} L ${rest.join(' ')} Z`
}

const spanOf = (stroke: Stroke): number => {
  const xs = stroke.points.map(([x]) => x)
  const ys = stroke.points.map(([, y]) => y)
  return (Math.max(...xs) - Math.min(...xs)) * (Math.max(...ys) - Math.min(...ys))
}

/** The take's biggest stroke, by the box around it. */
export function biggestStroke(strokes: Stroke[]): Stroke | undefined {
  return strokes.reduce<Stroke | undefined>(
    (biggest, stroke) => (!biggest || spanOf(stroke) > spanOf(biggest) ? stroke : biggest),
    undefined,
  )
}

/** The area a stroke goes around, joining its ends: what a drawn circle encloses. */
export function insidePath(stroke: Stroke): string {
  return outlinePath(stroke.points.map(([x, y]) => [x, y]))
}

export function strokePath(stroke: Stroke, size = PEN_SIZE): string {
  return outlinePath(strokeOutline(stroke, size))
}
