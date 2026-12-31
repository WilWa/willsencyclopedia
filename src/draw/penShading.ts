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
// Each layer of strokes starts at a darkness, and runs across the ones before it. The rhythm would muddle the crossings.
const LAYERS = [
  { startsAt: 0, turn: 0, spacing: 1, length: 1, lean: 0.36, curve: 0.7 },
  { startsAt: 0.48, turn: -54, spacing: 1.08, length: 0.7, lean: 0.04, curve: 0.2 },
  { startsAt: 0.76, turn: -112, spacing: 1.18, length: 0.6, lean: 0.04, curve: 0.2 },
]
type Layer = (typeof LAYERS)[number]

const W = ['forward', 'back', 'forward', 'back'] as const
const C = ['curved'] as const
/** The hand behind the hatching: side by side, strokes lean and curve like the artist's initials, W C W. */
export const RHYTHM = [...W, ...C, ...W]
const LEAN_WAY = { forward: 1, back: -1, curved: 0 }
const GAP_BETWEEN_GROUPS = 0.35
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

/** The pen strokes that shade an area. They may run past its edge, so they are painted trimmed to it. */
export function penStrokes(area: ShadedArea): PenStroke[] {
  const random = randomFor(SEED)
  const darknessAt = darknessOf(area)
  return LAYERS.flatMap((layer) => layerStrokes(area, layer, darknessAt, random))
}

function layerStrokes(
  { loop, shading }: ShadedArea,
  layer: Layer,
  darknessAt: (x: number, y: number) => number,
  random: () => number,
): PenStroke[] {
  const [left, top, width, height] = boxOf(loop)
  const [middleX, middleY] = [left + width / 2, top + height / 2]
  const length = (shading.length ?? DEFAULT_LENGTH) * layer.length
  const spacing = (shading.spacing ?? DEFAULT_SPACING) * layer.spacing
  const groupWidth = spacing * (RHYTHM.length + GAP_BETWEEN_GROUPS)
  const reach = Math.hypot(width, height) / 2 + length
  const direction = radians(shading.angle + layer.turn)
  const [alongX, alongY] = [Math.cos(direction), Math.sin(direction)]
  const fullLean = Math.atan(spacing / length)
  const isFirst = layer.startsAt === 0
  const wander = (most: number) => (random() * 2 - 1) * most

  const strokeAt = (kind: (typeof RHYTHM)[number], across: number, along: number, size: number): PenStroke[] => {
    const x = middleX + along * alongX - across * alongY
    const y = middleY + along * alongY + across * alongX
    const isNear = Math.abs(x - middleX) < width / 2 + length && Math.abs(y - middleY) < height / 2 + length
    if (!isNear) return []
    const evenDarkness = darknessAt(x, y)
    const darkness = evenDarkness + wander(0.07)
    const isSkipped = evenDarkness < 0 || darkness < layer.startsAt || (isFirst && random() > 0.86 + darkness * 0.4)
    if (isSkipped) return []
    const half = (size / 2) * (isFirst ? 1 : clamp(0.6 + (darkness - layer.startsAt) * 2))
    const leaning = direction + LEAN_WAY[kind] * layer.lean * fullLean + wander(0.03)
    const [stepX, stepY] = [half * Math.cos(leaning), half * Math.sin(leaning)]
    const bend = kind === 'curved' ? spacing * layer.curve * ((half * 2) / length) : wander(0.35)
    return [
      {
        from: [x - stepX, y - stepY],
        bend: [x - bend * alongY, y + bend * alongX],
        to: [x + stepX, y + stepY],
        width: THINNEST + clamp(darkness) * WIDTH_RANGE,
      },
    ]
  }

  const strokes: PenStroke[] = []
  for (let group = -reach - random() * groupWidth; group < reach; group += groupWidth) {
    let along = -reach - random() * length
    while (along < reach) {
      const groupLength = length * (0.85 + random() * 0.3)
      const middle = along + groupLength / 2
      RHYTHM.forEach((kind, place) => {
        const across = group + (place + 0.5) * spacing + wander(spacing * 0.1)
        strokes.push(...strokeAt(kind, across, middle + wander(length * 0.16), groupLength * (0.9 + random() * 0.2)))
      })
      along += groupLength + length * (0.03 + random() * 0.09)
    }
  }
  return strokes
}
