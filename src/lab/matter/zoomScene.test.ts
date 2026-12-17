import { describe, expect, it } from 'vitest'
import {
  ZOOM_PARTS,
  ZOOM_CYCLE_SECONDS,
  pencilShiftAt,
  atomRows,
  forkArms,
  forkCorners,
  lattice,
  stepLook,
  stepSettledAt,
  zoomAt,
} from './zoomScene'
import { ZOOM_STEPS } from './scale'

const partNamed = (name: string) => ZOOM_PARTS.find((part) => part.name === name)!
const LAST_STEP = 6
const NOT_YET_ZOOMING = 1

describe('Issue #19: tracing step 1', () => {
  it('zoomAt_Start_IsNotZoomedIn', () => {
    expect(zoomAt(NOT_YET_ZOOMING)).toBe(0)
  })

  it('zoomAt_EndOfCycle_IsAtTheLastStep', () => {
    expect(zoomAt(ZOOM_CYCLE_SECONDS - 0.01)).toBe(LAST_STEP)
  })

  it('stepLook_ItsOwnStep_IsFullSizeAndFullyShown', () => {
    expect(stepLook(3, 3)).toEqual({ scale: 1, opacity: 1 })
  })

  it('stepLook_ZoomedTenTimesPast_IsGone', () => {
    expect(stepLook(3, 4).opacity).toBe(0)
  })

  it('placementsAt_OneAtom_SitsOnEveryAtomInTheRows', () => {
    expect(partNamed('atom').placementsAt(0)).toHaveLength(atomRows.length)
  })

  it('placementsAt_OneCarbon_SitsOnEveryCornerOfTheNet', () => {
    const corners = partNamed('carbon')
      .placementsAt(0)
      .map(({ x, y }) => ({ x, y }))

    expect(corners).toEqual(lattice)
  })

  it('ZOOM_PARTS_CopiedAtoms_AreTracedCloseUp', () => {
    expect(partNamed('atom').traceViewBox).toBeDefined()
    expect(partNamed('carbon').traceViewBox).toBeDefined()
    expect(partNamed('pencil').traceViewBox).toBeUndefined()
  })
})

describe('Issue #27: the pencil slides across the paper', () => {
  const ZOOM_STARTS = 1.8

  it('pencilShiftAt_StartOfCycle_IsLeftOfTheCentre', () => {
    expect(pencilShiftAt(0)).toBeLessThan(0)
  })

  it('pencilShiftAt_ZoomStarts_IsAtTheCentre', () => {
    expect(pencilShiftAt(ZOOM_STARTS)).toBe(0)
    expect(pencilShiftAt(ZOOM_STARTS + 5)).toBe(0)
  })

  it('placementsAt_Paper_StaysPutWhileThePencilMoves', () => {
    expect(partNamed('paper').placementsAt(0)[0]?.x).toBe(0)
    expect(partNamed('pencil').placementsAt(0)[0]?.x).toBe(pencilShiftAt(0))
  })
})

describe('Issue #26: graphite smear', () => {
  it('ZOOM_PARTS_Smear_ComesRightAfterTheFibresAtTheSameStep', () => {
    const names = ZOOM_PARTS.map((part) => part.name)

    expect(names.indexOf('smear')).toBe(names.indexOf('fibres') + 1)
    expect(partNamed('smear').placementsAt(0)).toEqual(partNamed('fibres').placementsAt(0))
  })
})

describe('Issue #22: the honeycomb from one fork', () => {
  const bondKey = (a: { x: number; y: number }, b: { x: number; y: number }) =>
    [a, b]
      .map(({ x, y }) => `${Math.round(x)},${Math.round(y)}`)
      .sort()
      .join(' ')

  it('forkCorners_EveryBondBetweenTwoCorners_IsDrawnExactlyOnce', () => {
    const drawn = forkCorners.flatMap((corner) =>
      forkArms.map((arm) => bondKey(corner, { x: corner.x + arm.x, y: corner.y + arm.y })),
    )
    const isCorner = (key: string) =>
      key.split(' ').every((spot) => lattice.some(({ x, y }) => `${Math.round(x)},${Math.round(y)}` === spot))
    const inside = drawn.filter(isCorner)

    expect(new Set(inside).size).toBe(inside.length)
    expect(inside.length).toBeGreaterThan(0)
  })

  it('placementsAt_Fork_SitsOnEveryOtherCorner', () => {
    expect(partNamed('fork').placementsAt(0)).toHaveLength(forkCorners.length)
    expect(Math.abs(forkCorners.length * 2 - lattice.length)).toBeLessThanOrEqual(lattice.length / 10)
  })
})

describe('Issue #32: jumping to a step', () => {
  it('stepSettledAt_EachStep_ShowsThatStepStill', () => {
    ZOOM_STEPS.forEach((_, step) => {
      expect(zoomAt(stepSettledAt(step))).toBe(step)
    })
  })

  it('stepSettledAt_FirstStep_PencilHasStoppedSliding', () => {
    expect(pencilShiftAt(stepSettledAt(0))).toBe(0)
  })
})
