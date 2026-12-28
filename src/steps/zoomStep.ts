import { ZOOM_STEPS, lengthLabel } from '../lab/matter/scale'
import {
  ZOOM_CYCLE_SECONDS,
  ZOOM_NAME,
  ZOOM_PARTS,
  ZOOM_VERSIONS_PER_PART,
  ZOOM_VIEW_BOX,
  stepSettledAt,
  zoomAt,
} from '../lab/matter/zoomScene'
import type { StepScene } from './stepScene'

export const ZOOM_STEP: StepScene = {
  name: ZOOM_NAME,
  title: 'Zoom to atoms',
  viewBox: ZOOM_VIEW_BOX,
  versionsPerPart: ZOOM_VERSIONS_PER_PART,
  parts: ZOOM_PARTS,
  cycleSeconds: ZOOM_CYCLE_SECONDS,
  stopSeconds: ZOOM_STEPS.map((_, stop) => stepSettledAt(stop)),
  stopAt: (seconds) => Math.round(zoomAt(seconds)),
  headingAt: (stop) => `${lengthLabel(ZOOM_STEPS[stop]!.field)} across`,
}
