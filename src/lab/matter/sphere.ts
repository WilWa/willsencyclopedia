export type Vector = [x: number, y: number, z: number]

/** How fast every drawn atom turns on its own, so its depth shows. */
export const ATOM_TURNS_PER_SECOND = 0.08

const normalize = ([x, y, z]: Vector): Vector => {
  const length = Math.hypot(x, y, z) || 1
  return [x / length, y / length, z / length]
}

function ringAround(count: number, height: number, turn = 0): Vector[] {
  const radius = Math.sqrt(1 - height * height)
  return Array.from({ length: count }, (_, index) => {
    const angle = turn + (index / count) * Math.PI * 2
    return [Math.cos(angle) * radius, height, Math.sin(angle) * radius]
  })
}

const POLES: Vector[] = [
  [0, 1, 0],
  [0, -1, 0],
]
// Two squares, one turned an eighth of a turn: the way eight like charges settle on a sphere.
const ANTIPRISM_HEIGHT = 0.5
const TETRAHEDRON: Vector[] = (
  [
    [1, 1, 1],
    [1, -1, -1],
    [-1, 1, -1],
    [-1, -1, 1],
  ] as Vector[]
).map(normalize)

/**
 * Where n electrons sit on their shell: as far apart as they can get, because like charges push each other away.
 * Unit vectors, for 1 to 8 electrons.
 */
export function spreadOnSphere(count: number): Vector[] {
  switch (count) {
    case 0:
      return []
    case 1:
      return [[0, 1, 0]]
    case 2:
      return POLES
    case 3:
      return ringAround(3, 0)
    case 4:
      return TETRAHEDRON
    case 5:
      return [...POLES, ...ringAround(3, 0)]
    case 6:
      return [...POLES, ...ringAround(4, 0)]
    case 7:
      return [...POLES, ...ringAround(5, 0)]
    case 8:
      return [...ringAround(4, ANTIPRISM_HEIGHT), ...ringAround(4, -ANTIPRISM_HEIGHT, Math.PI / 4)]
    default:
      throw new RangeError('A shell here holds at most 8 electrons')
  }
}

const LARGEST_SETTLED_SHELL = 8

// Past 8, a golden spiral spreads points evenly enough; nobody can count 18 or 32 by eye anyway.
function goldenSpiral(count: number): Vector[] {
  return Array.from({ length: count }, (_, index) => {
    const y = 1 - ((index + 0.5) / count) * 2
    const ring = Math.sqrt(1 - y * y)
    const angle = index * GOLDEN_ANGLE
    return [Math.cos(angle) * ring, y, Math.sin(angle) * ring] as Vector
  })
}

const angleBetween = (a: Vector, b: Vector) =>
  Math.acos(Math.min(1, Math.max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])))

/**
 * Fixed places on a shell, in the order electrons take them. Each next place is the one farthest from those already
 * taken, so a part-filled shell is spread evenly and nothing has to move when another electron arrives.
 */
export function fillOrder(capacity: number): Vector[] {
  const places = capacity <= LARGEST_SETTLED_SHELL ? spreadOnSphere(capacity) : goldenSpiral(capacity)
  const order: Vector[] = places.slice(0, 1)
  const left = places.slice(1)
  while (left.length > 0) {
    const nearestTaken = (place: Vector) => Math.min(...order.map((taken) => angleBetween(place, taken)))
    const farthest = left.reduce((best, place) => (nearestTaken(place) > nearestTaken(best) ? place : best))
    order.push(farthest)
    left.splice(left.indexOf(farthest), 1)
  }
  return order
}

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5))

/** A small, repeatable pseudo-random number from 0 to 1, so the stipple looks the same on every frame and every load. */
function scatter(index: number, seed: number): number {
  const value = Math.sin(index * 12.9898 + seed * 78.233) * 43758.5453
  return value - Math.floor(value)
}

export interface HazePoint {
  direction: Vector
  /** How far out from the shell's radius, as a fraction of it: around 1. */
  distance: number
}

/** Stipple for a shell's cloud: points spread evenly over the sphere, each nudged a little in or out. */
export function hazePoints(count: number, spread: number, seed: number): HazePoint[] {
  return Array.from({ length: count }, (_, index) => {
    const y = 1 - ((index + 0.5) / count) * 2
    const ring = Math.sqrt(1 - y * y)
    const angle = index * GOLDEN_ANGLE
    return {
      direction: [Math.cos(angle) * ring, y, Math.sin(angle) * ring] as Vector,
      distance: 1 + (scatter(index, seed) * 2 - 1) * spread,
    }
  })
}

export interface Projected {
  x: number
  y: number
  /** -1 at the very back to 1 at the very front. */
  depth: number
}

/** Turns a point about the upright axis, tips it toward the viewer, and flattens it onto the page (down is +y). */
export function project([x, y, z]: Vector, radius: number, spin: number, tilt: number): Projected {
  const turnedX = x * Math.cos(spin) + z * Math.sin(spin)
  const turnedZ = -x * Math.sin(spin) + z * Math.cos(spin)
  const tippedY = y * Math.cos(tilt) - turnedZ * Math.sin(tilt)
  const tippedZ = y * Math.sin(tilt) + turnedZ * Math.cos(tilt)
  return { x: turnedX * radius, y: -tippedY * radius, depth: tippedZ }
}

// Tipped a little toward the viewer, so the shells read as round and electrons pass in front and behind.
export const ATOM_TILT = 0.38
export const ELECTRON_RADIUS = 6
export const BACK_OPACITY = 0.35
const DEPTH_SIZE = 0.3

/** How big and how solid something is at a depth: bigger in front, fainter behind. */
export function depthLook(depth: number): { scale: number; opacity: number } {
  return {
    scale: 1 + DEPTH_SIZE * depth,
    opacity: depth < 0 ? BACK_OPACITY + (1 - BACK_OPACITY) * (1 + depth) : 1,
  }
}
