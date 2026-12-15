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
