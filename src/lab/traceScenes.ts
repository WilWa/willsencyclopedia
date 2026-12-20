import type { Component } from 'vue'
import type { ViewBox } from '../draw/drawing'
import type { ScenePart } from '../draw/scene'
import type { ReferencePhoto } from './referencePhoto'
import AtomDraft from './AtomDraft.vue'
import { ATOM_NAME, ATOM_PARTS, ATOM_VERSIONS_PER_PART, ATOM_VIEW_BOX } from './atomScene'
import InsideGuide from './matter/InsideGuide.vue'
import { INSIDE_NAME, INSIDE_PARTS, INSIDE_VERSIONS_PER_PART, INSIDE_VIEW_BOX } from './matter/insideScene'
import ZoomGuide from './matter/ZoomGuide.vue'
import { ZOOM_PHOTOS } from './matter/zoomPhotos'
import { ZOOM_NAME, ZOOM_PARTS, ZOOM_VERSIONS_PER_PART, ZOOM_VIEW_BOX } from './matter/zoomScene'

/** What the tracing page needs to know about a scene. */
export interface TraceScene {
  name: string
  viewBox: ViewBox
  versionsPerPart: number
  parts: ScenePart[]
  /** Draws just the part being traced; it gets that part's name as `only`, and the draft's time as `seconds`. */
  guide: Component
  /** How long the draft runs before it repeats; a scene that does not move has none. */
  loopSeconds?: number
  /** Real photos to show beside the guide, by part name. */
  photos?: Partial<Record<string, ReferencePhoto>>
}

const ATOM_LOOP_SECONDS = 8

export const ATOM_TRACE: TraceScene = {
  name: ATOM_NAME,
  viewBox: ATOM_VIEW_BOX,
  versionsPerPart: ATOM_VERSIONS_PER_PART,
  parts: ATOM_PARTS,
  guide: AtomDraft,
  loopSeconds: ATOM_LOOP_SECONDS,
}

export const ZOOM_TRACE: TraceScene = {
  name: ZOOM_NAME,
  viewBox: ZOOM_VIEW_BOX,
  versionsPerPart: ZOOM_VERSIONS_PER_PART,
  parts: ZOOM_PARTS,
  guide: ZoomGuide,
  photos: ZOOM_PHOTOS,
}

export const INSIDE_TRACE: TraceScene = {
  name: INSIDE_NAME,
  viewBox: INSIDE_VIEW_BOX,
  versionsPerPart: INSIDE_VERSIONS_PER_PART,
  parts: INSIDE_PARTS,
  guide: InsideGuide,
}

export interface TraceStep {
  title: string
  scene: TraceScene
}

/** The chapter's steps that can be traced, in order; a link picks one with ?step=N. */
export const TRACE_STEPS: TraceStep[] = [
  { title: 'Step 1: zoom to atoms', scene: ZOOM_TRACE },
  { title: 'Step 2: inside an atom', scene: INSIDE_TRACE },
]
