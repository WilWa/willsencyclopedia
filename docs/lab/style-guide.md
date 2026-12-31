---
sidebar: false
aside: false
---

<script setup>
import art from 'virtual:scene-art/zoom'
import { PEN_SIZE } from '../../src/draw/outline'
import { BOIL_EVERY_SECONDS } from '../../src/draw/shownParts'
import ColourSwatches from '../../src/lab/guide/ColourSwatches.vue'
import DraftToFinal from '../../src/lab/guide/DraftToFinal.vue'
import LineSample from '../../src/lab/guide/LineSample.vue'
import PenShadingSample from '../../src/lab/guide/PenShadingSample.vue'
import ThingsAndMarks from '../../src/lab/guide/ThingsAndMarks.vue'
import SceneFrame from '../../src/steps/SceneFrame.vue'
import ZoomScaleBar from '../../src/steps/ZoomScaleBar.vue'
import { ZOOM_STEP } from '../../src/steps/zoomStep'

const labelledView = ZOOM_STEP.stopSeconds[2]
</script>

# Style guide

Rules for every picture: the drafts made in code, and the finals drawn by hand from them.

## Color

- Ink on warm paper.
- The accent marks the thing to look at. One thing at a time.
- The accent is blue unless the reader picks another, so a caption never names a fixed color.

<ColourSwatches />

## Line

- One pen, {{ PEN_SIZE }} units wide on the tracing sheet. Pressing harder makes it thicker.
- A part traced in a close-up gets a finer line in the picture, because it shrinks to fit.

<LineSample />

## Things and marks

- A thing, like a pencil or an atom, has a body: pen shading inside its outline.
- A mark, like an arrow, a shell line or a scale bar, is ours, not a thing. It stays bare.
- Only what never stops moving wobbles: atoms, protons, neutrons and electrons. Its lines change every {{ BOIL_EVERY_SECONDS }} seconds, like redrawn animation frames.
- What counts is the size shown. A pencil's atoms never rest, but the pencil does.
- Sliding isn't wobbling. The pencil moves across the paper with steady lines.

<ThingsAndMarks :art="art" />

## Pen shading

- Short ink strokes, crossed where it gets darker. No flat fills and no extra color.
- Light comes from the upper left, so the lower right is in shadow. Flat ground is darkest along its top edge.
- Darker means more strokes, not a different ink. Graphite is the darkest.
- The strokes follow the thing: along a pencil, across a fiber.
- Lighter where something has to stand out, like graphite on paper fibers.
- The strokes have a rhythm, W C W: four lean back and forth, one curves, four lean again. Subtle, and never real letters.
- Code draws the strokes, inside an outline drawn by hand.

<PenShadingSample />

## Motion

- Every finished animation can be paused.
- With reduced motion turned on, it opens paused. The slider still shows every view.
- Each view on the slider has to make sense as a still picture.

[Step 1](/01-matter/01-zoom) shows all three.

## Labels

- Typed, not handwritten. A few words at most, on a patch of paper color.
- At least 12 pixels tall on a phone.
- Explanations go in the caption, not in the picture.

<div style="max-width: 360px">
  <SceneFrame :scene="ZOOM_STEP" :art="art" :seconds="labelledView" label="A flake of graphite with a scale bar">
    <ZoomScaleBar :seconds="labelledView" />
  </SceneFrame>
</div>

## Accuracy

- Draw the real shape, like round shells instead of flat rings.
- Use true scale where it's simple to do. Where it isn't, the text says so.

## From draft to final

1. The draft sets the composition, the timing and what moves.
2. Each part is traced by hand once. A part that wobbles is traced two or three times.
3. Code turns the lines into clean outlines, copies the parts and moves them.

<DraftToFinal :art="art" />

Drawing frame by frame is only for something that changes shape and can't be built from parts.
