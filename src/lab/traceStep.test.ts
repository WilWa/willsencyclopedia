import { describe, expect, it } from 'vitest'
import { isArtName } from '../draw/artStore'
import { INSIDE_NAME } from './matter/insideScene'
import { ZOOM_NAME } from './matter/zoomScene'
import { stepIndexFrom } from './traceStep'

const STEP_COUNT = 2

describe('Issue #44: pick which step to trace', () => {
  it('stepIndexFrom_NoStepAsked_IsTheFirst', () => {
    expect(stepIndexFrom('', STEP_COUNT)).toBe(0)
  })

  it('stepIndexFrom_StepTwo_IsTheSecond', () => {
    expect(stepIndexFrom('?step=2', STEP_COUNT)).toBe(1)
  })

  it.each(['?step=0', '?step=99', '?step=two', '?step=1.5', '?step=-1'])(
    'stepIndexFrom_StepThatIsNotThere_IsTheFirst (%s)',
    (search) => {
      expect(stepIndexFrom(search, STEP_COUNT)).toBe(0)
    },
  )

  it('sceneNames_StepsOneAndTwo_AreDifferentSavableNames', () => {
    expect(INSIDE_NAME).not.toBe(ZOOM_NAME)
    expect(isArtName(INSIDE_NAME)).toBe(true)
    expect(isArtName(ZOOM_NAME)).toBe(true)
  })
})
