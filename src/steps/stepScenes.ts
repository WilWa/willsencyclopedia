import type { PublishedScene } from '../draw/publishedArt'
import type { StepScene } from './stepScene'
import { ZOOM_STEP } from './zoomStep'

/** The scene behind each published drawing; a drawing can't be published without one. */
export const STEP_SCENES: Record<PublishedScene, StepScene> = { zoom: ZOOM_STEP }
