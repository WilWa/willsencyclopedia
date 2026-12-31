import type { ViewBox } from '../../draw/drawing'
import type { Placement, ScenePart } from '../../draw/scene'
import { CARBON, atomToNucleus } from './scale'
import { NUCLEUS_RADIUS, SHELL_CAPACITIES, shellCounts, shellRadius } from './shells'
import { ATOM_TILT, ELECTRON_RADIUS, depthLook, fillOrder, project } from './sphere'

export const INSIDE_NAME = 'inside'
export const INSIDE_VERSIONS_PER_PART = 3
export const INSIDE_VIEW_BOX: ViewBox = [-240, -180, 480, 360]

const ATOM_SECONDS = 3
const OPEN_SECONDS = 5.5
const SHRINK_SECONDS = 2
const TRUE_SCALE_SECONDS = 4.5
export const INSIDE_CYCLE_SECONDS = ATOM_SECONDS + OPEN_SECONDS + SHRINK_SECONDS + TRUE_SCALE_SECONDS
const SECONDS_PER_TURN = INSIDE_CYCLE_SECONDS
const OPEN_FADE_IN_SECONDS = 0.6
const OPEN_FADE_OUT_SECONDS = 0.4

export const CARBON_NUMBER = 6
export const ATOM_CENTRE: Placement = { x: -110, y: -10 }
export const INSET = { x: 120, y: -40, r: 62 }
export const BALL_RADIUS = 13
// Which of the packed places hold protons, so they spread through the nucleus.
const PROTON_PLACES = new Set([0, 2, 4, 6, 9, 11])

const inCycle = (seconds: number) => seconds % INSIDE_CYCLE_SECONDS

/** The atom's turn about its upright axis, in radians. */
export function spinAt(seconds: number): number {
  return (seconds / SECONDS_PER_TURN) * Math.PI * 2
}

/** 0 to 1: how far the close-up of the nucleus has opened; it closes again before the nucleus shrinks. */
export function openAmountAt(seconds: number): number {
  const into = inCycle(seconds) - ATOM_SECONDS
  if (into < 0) return 0
  const fadeOut = into - OPEN_SECONDS
  return Math.min(1, into / OPEN_FADE_IN_SECONDS) * (1 - Math.min(1, Math.max(0, fadeOut / OPEN_FADE_OUT_SECONDS)))
}

/** 0 to 1: how far the nucleus has shrunk toward its true size. */
export function shrinkAt(seconds: number): number {
  const into = inCycle(seconds) - ATOM_SECONDS - OPEN_SECONDS
  return Math.min(1, Math.max(0, into / SHRINK_SECONDS))
}

// The whole atom, edge to edge, is the outer shell here.
const OUTER_SHELL_RADIUS = shellRadius(1)
const TRUE_NUCLEUS_RADIUS = OUTER_SHELL_RADIUS / atomToNucleus()

/** The nucleus's drawn radius; it shrinks by powers of ten, so the eye can follow it. */
export function nucleusRadiusAt(seconds: number): number {
  return NUCLEUS_RADIUS * (TRUE_NUCLEUS_RADIUS / NUCLEUS_RADIUS) ** shrinkAt(seconds)
}

export function atTrueScaleAt(seconds: number): boolean {
  return shrinkAt(seconds) >= 1
}

export interface NucleusBall extends Placement {
  proton: boolean
}

// Twelve balls packed in a hexagonal pattern, nearest the middle first, centred on the close-up.
export const NUCLEUS_BALLS: NucleusBall[] = Array.from({ length: 7 }, (_, row) =>
  Array.from({ length: 7 }, (_, column) => ({
    x: (column - 3 + (row % 2) / 2) * BALL_RADIUS * 1.9,
    y: (row - 3) * BALL_RADIUS * 1.65,
  })),
)
  .flat()
  .sort((a, b) => Math.hypot(a.x, a.y) - Math.hypot(b.x, b.y))
  .slice(0, CARBON.protons + CARBON.neutrons)
  .map((ball, index) => ({ ...ball, proton: PROTON_PLACES.has(index) }))

export interface ElectronSpot extends Placement {
  depth: number
}

/** Where carbon's six electrons are on the page at a given time, back to front. */
export function electronSpotsAt(seconds: number): ElectronSpot[] {
  const spin = spinAt(seconds)
  return shellCounts(CARBON_NUMBER)
    .flatMap((count, shell) =>
      fillOrder(SHELL_CAPACITIES[shell] ?? 8)
        .slice(0, count)
        .map((point) => {
          const at = project(point, shellRadius(shell), spin, ATOM_TILT)
          return { x: ATOM_CENTRE.x + at.x, y: ATOM_CENTRE.y + at.y, depth: at.depth }
        }),
    )
    .sort((a, b) => a.depth - b.depth)
}

export type InsidePartName = 'shell' | 'electron' | 'nucleus' | 'magnifier' | 'proton' | 'neutron' | 'pointer' | 'speck'

// The cloud page's mark for where an electron turned up; this scene's own animation never shows it.
export const SPECK_RADIUS = 1.5

// The drawing is scaled about the page's origin and then moved, so a spot is given in the copy's own scaled units.
const placedAt = (centre: Placement, scale: number, opacity = 1): Placement => ({
  x: centre.x / scale,
  y: centre.y / scale,
  scale,
  opacity,
})
const closeUp = (radius: number): ViewBox => [-radius * 2, -radius * 2, radius * 4, radius * 4]
const atItsPlace = { x: 0, y: 0 }

function part(
  name: InsidePartName,
  label: string,
  placementsAt: ScenePart['placementsAt'],
  more: Partial<ScenePart> = {},
): ScenePart {
  return { name, label, ink: 'ink', tracedAt: atItsPlace, placementsAt, ...more }
}

const shellsAt = () =>
  shellCounts(CARBON_NUMBER).map((_, shell) => placedAt(ATOM_CENTRE, shellRadius(shell) / OUTER_SHELL_RADIUS))
const ballsAt = (proton: boolean) => (seconds: number) =>
  NUCLEUS_BALLS.filter((ball) => ball.proton === proton).map((ball) =>
    placedAt({ x: INSET.x + ball.x, y: INSET.y + ball.y }, 1, openAmountAt(seconds)),
  )

export const INSIDE_PARTS: ScenePart[] = [
  part('shell', 'The outer shell (copied smaller for the inner one)', shellsAt),
  part(
    'electron',
    'One electron (copied onto all six as they turn)',
    (seconds) =>
      electronSpotsAt(seconds).map((spot) => {
        const look = depthLook(spot.depth)
        return placedAt(spot, look.scale, look.opacity)
      }),
    { traceViewBox: closeUp(ELECTRON_RADIUS * 2) },
  ),
  part(
    'nucleus',
    'The nucleus (shrinks to its true size)',
    (seconds) => [placedAt(ATOM_CENTRE, nucleusRadiusAt(seconds) / NUCLEUS_RADIUS)],
    { traceViewBox: closeUp(NUCLEUS_RADIUS), coversBelow: true },
  ),
  part(
    'magnifier',
    'The close-up circle and its dashed line',
    (seconds) => [{ ...atItsPlace, opacity: openAmountAt(seconds) }],
    {
      coversBelow: true,
    },
  ),
  part('proton', 'One proton, with its + (copied onto all six)', ballsAt(true), { traceViewBox: closeUp(BALL_RADIUS) }),
  part('neutron', 'One neutron (copied onto all six)', ballsAt(false), { traceViewBox: closeUp(BALL_RADIUS) }),
  part(
    'pointer',
    'The arrow to the nucleus (accent color)',
    (seconds) => [{ ...atItsPlace, opacity: atTrueScaleAt(seconds) ? 1 : 0 }],
    { ink: 'accent' },
  ),
  part('speck', 'One speck: where an electron turned up (for the cloud page)', () => [], {
    traceViewBox: closeUp(SPECK_RADIUS * 4),
  }),
]
