import type { Point, Stroke } from './drawing'

const POSITION_STEP = 10
const PRESSURE_STEP = 100

const round = (value: number, steps: number) => Math.round(value * steps) / steps

/**
 * Collects one pen stroke as it is drawn, keeping every point with its pressure and time since the stroke began.
 * `scale` is how much smaller the drawing's units are than the full scene's, so close-ups keep the same on-screen precision.
 */
export class StrokeRecorder {
  private readonly points: Point[] = []
  private readonly positionSteps: number

  constructor(
    private readonly startedAt: number,
    scale = 1,
  ) {
    this.positionSteps = POSITION_STEP / scale
  }

  add(x: number, y: number, pressure: number, at: number): void {
    this.points.push([
      round(x, this.positionSteps),
      round(y, this.positionSteps),
      round(pressure, PRESSURE_STEP),
      Math.round(at - this.startedAt),
    ])
  }

  finish(): Stroke {
    return { points: [...this.points] }
  }
}
