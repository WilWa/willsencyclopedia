import type { ViewBox } from '../draw/drawing'
import type { ScenePart } from '../draw/scene'
import { electronAt, ORBITS } from './orbit'

export const ATOM_NAME = 'atom'
export const ATOM_VIEW_BOX: ViewBox = [-240, -180, 480, 360]
export const ATOM_VERSIONS_PER_PART = 3

const STILL = () => [{ x: 0, y: 0 }]

export const ATOM_PARTS: ScenePart[] = [
  { name: 'nucleus', label: 'Nucleus', ink: 'ink', placementsAt: STILL },
  ...ORBITS.map((_, index): ScenePart => ({
    name: `orbit-${index + 1}`,
    label: `Orbit ${index + 1}`,
    ink: 'ink',
    placementsAt: STILL,
  })),
  {
    name: 'electron',
    label: 'Electron (trace the first one; it is copied to the others)',
    ink: 'accent',
    placementsAt: (seconds) => ORBITS.map((orbit) => electronAt(orbit, seconds)),
  },
]
