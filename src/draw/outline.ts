import { getStroke } from 'perfect-freehand'
import type { Stroke } from './drawing'

export const PEN_SIZE = 2.5

const PEN = { thinning: 0.65, smoothing: 0.5, streamline: 0.35, simulatePressure: false, last: true }

/** The stroke as a filled shape, thick where the pen pressed hard and thin where it was light. */
export function strokeOutline(stroke: Stroke, size = PEN_SIZE): number[][] {
  return getStroke(
    stroke.points.map(([x, y, pressure]) => [x, y, pressure]),
    { ...PEN, size },
  )
}

export function outlinePath(outline: number[][]): string {
  if (outline.length === 0) return ''
  const [first, ...rest] = outline.map(([x = 0, y = 0]) => `${x.toFixed(2)} ${y.toFixed(2)}`)
  return `M ${first} L ${rest.join(' ')} Z`
}

export function strokePath(stroke: Stroke, size = PEN_SIZE): string {
  return outlinePath(strokeOutline(stroke, size))
}
