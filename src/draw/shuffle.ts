import type { Point, Stroke } from './drawing'

const DIRECTION_STEP_DEGREES = 30
const DIRECTIONS = 180 / DIRECTION_STEP_DEGREES

type Spot = { x: number; y: number }

const middleOf = (stroke: Stroke): Spot => {
  const first = stroke.points[0]
  const last = stroke.points[stroke.points.length - 1]
  if (!first || !last) return { x: 0, y: 0 }
  return { x: (first[0] + last[0]) / 2, y: (first[1] + last[1]) / 2 }
}

function directionOf(stroke: Stroke): number {
  const first = stroke.points[0]
  const last = stroke.points[stroke.points.length - 1]
  if (!first || !last) return 0
  const degrees = (Math.atan2(last[1] - first[1], last[0] - first[0]) * 180) / Math.PI
  return ((Math.round(degrees / DIRECTION_STEP_DEGREES) % DIRECTIONS) + DIRECTIONS) % DIRECTIONS
}

/** A small repeatable random source, so a given frame always shuffles the same way. */
function randomFor(seed: number): () => number {
  let state = (seed * 2654435761) >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let mixed = Math.imul(state ^ (state >>> 15), state | 1)
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61)
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296
  }
}

function moved(stroke: Stroke, to: Spot, turned: boolean): Stroke {
  const from = middleOf(stroke)
  const sign = turned ? -1 : 1
  return {
    points: stroke.points.map(([x, y, pressure, ms]): Point => [
      to.x + sign * (x - from.x),
      to.y + sign * (y - from.y),
      pressure,
      ms,
    ]),
  }
}

/** One drawn line per row, the drawn lines repeated in order when there are more rows than lines. */
export function filledRows(strokes: Stroke[], rows: number[]): Stroke[] {
  if (strokes.length === 0) return []
  const byHeight = [...strokes].sort((a, b) => middleOf(a).y - middleOf(b).y)
  return rows.map((y, row) => {
    const line = byHeight[row % byHeight.length]!
    return moved(line, { x: middleOf(line).x, y }, false)
  })
}

/**
 * The strokes of a one-take part, redrawn for a frame: strokes running the same way swap places,
 * and some turn end to end, so a single take still wobbles like several.
 */
export function shuffledStrokes(strokes: Stroke[], frame: number): Stroke[] {
  const random = randomFor(frame + 1)
  const result = [...strokes]
  const byDirection = new Map<number, number[]>()
  strokes.forEach((stroke, index) => {
    const direction = directionOf(stroke)
    byDirection.set(direction, [...(byDirection.get(direction) ?? []), index])
  })
  for (const indexes of byDirection.values()) {
    const spots = indexes.map((index) => middleOf(strokes[index]!))
    const order = [...indexes]
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1))
      ;[order[i], order[j]] = [order[j]!, order[i]!]
    }
    indexes.forEach((index, slot) => {
      result[index] = moved(strokes[order[slot]!]!, spots[slot]!, random() < 0.5)
    })
  }
  return result
}
