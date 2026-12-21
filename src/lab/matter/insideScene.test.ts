import { describe, expect, it } from 'vitest'
import { copiesAt } from '../../draw/scene'
import {
  ATOM_CENTRE,
  INSIDE_CYCLE_SECONDS,
  INSIDE_PARTS,
  INSIDE_VIEW_BOX,
  NUCLEUS_BALLS,
  atTrueScaleAt,
  electronSpotsAt,
  openAmountAt,
} from './insideScene'
import { CARBON } from './scale'

const partNamed = (name: string) => INSIDE_PARTS.find((part) => part.name === name)!
const OPEN = 6
const SAMPLE_TIMES = Array.from({ length: 31 }, (_, i) => (i / 30) * INSIDE_CYCLE_SECONDS)
const [left, top, width, height] = INSIDE_VIEW_BOX
const insidePicture = ({ x, y }: { x: number; y: number }) =>
  x >= left && x <= left + width && y >= top && y <= top + height
const TAKE = { strokes: [], drawnAt: 0 }

describe('Issue #44: tracing step 2, inside an atom', () => {
  it('INSIDE_PARTS_Names_AreEachListedOnce', () => {
    const names = INSIDE_PARTS.map((part) => part.name)

    expect(new Set(names).size).toBe(names.length)
  })

  it('placementsAt_Electron_SitsOnAllSixElectrons', () => {
    expect(partNamed('electron').placementsAt(0)).toHaveLength(CARBON.electrons)
  })

  it('placementsAt_ProtonsAndNeutrons_FillTheNucleus', () => {
    expect(partNamed('proton').placementsAt(OPEN)).toHaveLength(CARBON.protons)
    expect(partNamed('neutron').placementsAt(OPEN)).toHaveLength(CARBON.neutrons)
    expect(NUCLEUS_BALLS).toHaveLength(CARBON.protons + CARBON.neutrons)
  })

  it('placementsAt_EveryPartAtAnyTime_LandsInsideThePicture', () => {
    for (const part of INSIDE_PARTS) {
      for (const seconds of SAMPLE_TIMES) {
        for (const copy of copiesAt(part, TAKE, seconds)) {
          const scale = copy.scale ?? 1
          expect(insidePicture({ x: copy.x * scale, y: copy.y * scale }), `${part.name} at ${seconds}s`).toBe(true)
        }
      }
    }
  })

  it('placementsAt_Electron_CentresOnWhereTheDraftDrawsIt', () => {
    const [spot] = electronSpotsAt(0)
    const [copy] = partNamed('electron').placementsAt(0)

    expect(copy!.x * copy!.scale!).toBeCloseTo(spot!.x)
    expect(copy!.y * copy!.scale!).toBeCloseTo(spot!.y)
  })

  it('placementsAt_Shells_CentreOnTheAtom', () => {
    for (const shell of partNamed('shell').placementsAt(0)) {
      expect(shell.x * shell.scale!).toBeCloseTo(ATOM_CENTRE.x)
      expect(shell.y * shell.scale!).toBeCloseTo(ATOM_CENTRE.y)
    }
  })

  it('placementsAt_CloseUpBeforeItOpens_IsHidden', () => {
    expect(openAmountAt(0)).toBe(0)
    expect(partNamed('magnifier').placementsAt(0)[0]!.opacity).toBe(0)
  })

  it('placementsAt_PointerAtTrueScale_IsShown', () => {
    const late = INSIDE_CYCLE_SECONDS - 0.1

    expect(atTrueScaleAt(late)).toBe(true)
    expect(partNamed('pointer').placementsAt(late)[0]!.opacity).toBe(1)
  })
})

describe('Issue #63: a speck to trace for the cloud page', () => {
  it('placementsAt_Speck_StaysOutOfThisScenesAnimation', () => {
    expect(partNamed('speck').placementsAt(0)).toHaveLength(0)
    expect(partNamed('speck').traceViewBox).toBeDefined()
  })
})
