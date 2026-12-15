import type { Point, Stroke } from './drawing'

const POSITION_STEP = 10
const PRESSURE_STEP = 100

const round = (value: number, steps: number) => Math.round(value * steps) / steps

/** Collects one pen stroke as it is drawn, keeping every point with its pressure and time since the stroke began. */
export class StrokeRecorder {
  private readonly points: Point[] = []

  constructor(private readonly startedAt: number) {}

  add(x: number, y: number, pressure: number, at: number): void {
    this.points.push([
      round(x, POSITION_STEP),
      round(y, POSITION_STEP),
      round(pressure, PRESSURE_STEP),
      Math.round(at - this.startedAt),
    ])
  }

  finish(): Stroke {
    return { points: [...this.points] }
  }
}
