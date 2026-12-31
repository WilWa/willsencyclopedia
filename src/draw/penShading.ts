import type { ViewBox } from './drawing'
import { randomFor } from './random'

export type Spot = [number, number]

/** Which side of the area lies in shadow. An underside follows a bent shape; a ball is lit from the upper left. */
export type ShadowSide = 'top' | 'right' | 'bottom' | 'lower right' | 'underside' | 'ball'

/** How an area is shaded with short pen strokes, crossed where it is darker. Darkness runs from 0, bare, to 1. */
export interface PenShading {
  shadow: ShadowSide
  lightest: number
  darkest: number
  /** Which way the first strokes run, in degrees clockwise from level. */
  angle: number
  spacing?: number
  length?: number
}

/** An area between drawn lines, and how it is shaded. */
export interface ShadedArea {
  loop: Spot[]
  shading: PenShading
}

/** One slightly bent pen stroke. */
export interface PenStroke {
  from: Spot
  bend: Spot
  to: Spot
  width: number
}

const DEFAULT_SPACING = 2.3
const DEFAULT_LENGTH = 11
// Each layer of strokes starts at a darkness, and runs across the ones before it.
const LAYERS = [
  { startsAt: 0, turn: 0, spacing: 1, length: 1 },
  { startsAt: 0.48, turn: -54, spacing: 1.08, length: 0.7 },
  { startsAt: 0.76, turn: -112, spacing: 1.18, length: 0.6 },
]
const THINNEST = 0.34
const WIDTH_RANGE = 0.3
const BALL_BARE_RADIUS = 0.5
const SEED = 78

const clamp = (value: number) => Math.min(1, Math.max(0, value))
const radians = (degrees: number) => (degrees * Math.PI) / 180

export function boxOf(loop: Spot[]): ViewBox {
  const xs = loop.map(([x]) => x)
  const ys = loop.map(([, y]) => y)
  const [left, top] = [Math.min(...xs), Math.min(...ys)]
  return [left, top, Math.max(...xs) - left, Math.max(...ys) - top]
}

/** The area's upper and lower edge at a given x. */
function edgesAt(loop: Spot[], x: number): [number, number] | undefined {
  const heights = loop.flatMap(([ax, ay], index) => {
    const [bx, by] = loop[(index + 1) % loop.length]!
    return ax > x !== bx > x ? [ay + ((x - ax) / (bx - ax)) * (by - ay)] : []
  })
  return heights.length > 0 ? [Math.min(...heights), Math.max(...heights)] : undefined
}

function undersideOf(loop: Spot[], [left, top, width, height]: ViewBox): (x: number, y: number) => number {
  const columns = Array.from({ length: Math.ceil(width) + 1 }, (_, column) => edgesAt(loop, left + column))
  return (x, y) => {
    const [upper, lower] = columns[Math.round(x - left)] ?? [top, top + height]
    return (y - upper) / Math.max(1, lower - upper)
  }
}

function ballShadow(across: number, down: number): number {
  const [x, y] = [across * 2 - 1, down * 2 - 1]
  return Math.hypot(x, y) < BALL_BARE_RADIUS ? -1 : (x + y) * 0.7
}

/** How dark the area is at a spot; below zero it stays bare. */
export function darknessOf({ loop, shading }: ShadedArea): (x: number, y: number) => number {
  const box = boxOf(loop)
  const [left, top, width, height] = box
  const underside = shading.shadow === 'underside' ? undersideOf(loop, box) : undefined
  const shadowAt = (x: number, y: number): number => {
    const across = clamp((x - left) / width)
    const down = clamp((y - top) / height)
    switch (shading.shadow) {
      case 'top':
        return 1 - down
      case 'right':
        return across
      case 'bottom':
        return down
      case 'lower right':
        return (across + down) / 2
      case 'underside':
        return clamp(underside!(x, y))
      case 'ball':
        return ballShadow(across, down)
    }
  }
  return (x, y) => {
    const shadow = shadowAt(x, y)
    return shadow < 0 ? -1 : shading.lightest + shadow * (shading.darkest - shading.lightest)
  }
}

/** The pen strokes that shade an area. They may run past its edge, so they are painted clipped to it. */
export function penStrokes(area: ShadedArea): PenStroke[] {
  const { angle, spacing = DEFAULT_SPACING, length = DEFAULT_LENGTH } = area.shading
  const [left, top, width, height] = boxOf(area.loop)
  const [middleX, middleY] = [left + width / 2, top + height / 2]
  const reach = Math.hypot(width, height) / 2 + length
  const darknessAt = darknessOf(area)
  const random = randomFor(SEED)
  const wander = (most: number) => (random() * 2 - 1) * most

  return LAYERS.flatMap((layer) => {
    const strokes: PenStroke[] = []
    const direction = radians(angle + layer.turn)
    const [alongX, alongY] = [Math.cos(direction), Math.sin(direction)]
    const layerLength = length * layer.length
    for (let row = -reach; row < reach; row += spacing * layer.spacing * (0.85 + random() * 0.3)) {
      let along = -reach - random() * layerLength
      while (along < reach) {
        const strokeLength = layerLength * (0.65 + random() * 0.7)
        const middle = along + strokeLength / 2
        along += strokeLength + layerLength * (0.02 + random() * 0.12)
        const x = middleX + middle * alongX - row * alongY
        const y = middleY + middle * alongY + row * alongX
        const isNear =
          Math.abs(x - middleX) < width / 2 + layerLength && Math.abs(y - middleY) < height / 2 + layerLength
        if (!isNear) continue
        const evenDarkness = darknessAt(x, y)
        const darkness = evenDarkness + wander(0.07)
        const isFirst = layer.startsAt === 0
        const isSkipped = evenDarkness < 0 || darkness < layer.startsAt || (isFirst && random() > 0.8 + darkness * 0.4)
        if (isSkipped) continue
        const half = (strokeLength / 2) * (isFirst ? 1 : clamp(0.6 + (darkness - layer.startsAt) * 2))
        const leaning = direction + wander(0.05)
        const [stepX, stepY] = [half * Math.cos(leaning), half * Math.sin(leaning)]
        const bend = wander(0.5)
        strokes.push({
          from: [x - stepX, y - stepY],
          bend: [x - bend * alongY, y + bend * alongX],
          to: [x + stepX, y + stepY],
          width: THINNEST + clamp(darkness) * WIDTH_RANGE,
        })
      }
    }
    return strokes
  })
}
