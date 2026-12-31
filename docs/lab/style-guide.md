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
import WobbleSample from '../../src/lab/guide/WobbleSample.vue'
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

## Wobble

- Moving lines change every {{ BOIL_EVERY_SECONDS }} seconds, like redrawn animation frames.
- Only moving parts wobble. Still parts stay still.

<WobbleSample :art="art" />

Not in the player yet: it wobbles every part while a scene plays. Step 2 brings the switch.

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
2. Each part is traced by hand once, or two or three times for a richer wobble.
3. Code turns the lines into clean outlines, copies the parts and moves them.

<DraftToFinal :art="art" />

Drawing frame by frame is only for something that changes shape and can't be built from parts.
