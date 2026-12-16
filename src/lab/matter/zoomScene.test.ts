import { describe, expect, it } from 'vitest'
import { ZOOM_PARTS, ZOOM_CYCLE_SECONDS, atomRows, lattice, stepLook, zoomAt } from './zoomScene'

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
