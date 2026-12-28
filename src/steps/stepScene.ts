import type { ViewBox } from '../draw/drawing'
import type { ScenePart } from '../draw/scene'

/**
 * A step's animated scene, as data only: the site's build reads it too, so it can't import a Vue component.
 * Labels drawn over the scene go in the player's overlay slot on the step's page.
 */
export interface StepScene {
  name: string
  title: string
  viewBox: ViewBox
  versionsPerPart: number
  parts: ScenePart[]
  cycleSeconds: number
  /** When each stop on the slider is fully in view and still, in order. */
  stopSeconds: number[]
  /** Which stop is showing at a time in the cycle. */
  stopAt(seconds: number): number
  /** Shown in bold before the stop's caption. */
  headingAt?(stop: number): string
}
