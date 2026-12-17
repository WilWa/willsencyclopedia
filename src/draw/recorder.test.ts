import { describe, expect, it } from 'vitest'
import { StrokeRecorder } from './recorder'

describe('Issue #5: recording a stroke', () => {
  it('add_PointsOverTime_KeepsTimeSinceTheStrokeBegan', () => {
    const recorder = new StrokeRecorder(1000)

    recorder.add(0, 0, 0.5, 1000)
    recorder.add(1, 1, 0.5, 1016)

    expect(recorder.finish().points.map(([, , , ms]) => ms)).toEqual([0, 16])
  })

  it('add_FinePositionAndPressure_RoundsToATenthAndAHundredth', () => {
    const recorder = new StrokeRecorder(0)

    recorder.add(1.2345, -6.789, 0.4567, 0)

    expect(recorder.finish().points[0]).toEqual([1.2, -6.8, 0.46, 0])
  })
})

describe('Issue #21: recording in a close-up', () => {
  it('add_CloseUpScale_KeepsFinerPositions', () => {
    const recorder = new StrokeRecorder(0, 0.01)

    recorder.add(0.12345, -0.06789, 0.5, 0)

    expect(recorder.finish().points[0]).toEqual([0.123, -0.068, 0.5, 0])
  })

  it('add_SmallMovesInACloseUp_KeepsEachPointApart', () => {
    const recorder = new StrokeRecorder(0, 0.07)

    recorder.add(0, 0, 0.5, 0)
    recorder.add(0.016, 0, 0.5, 8)

    const [first, second] = recorder.finish().points
    expect(second![0]).not.toEqual(first![0])
  })
})
