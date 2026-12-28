# Zoom to atoms

<script setup>
import art from 'virtual:scene-art/zoom'
import ScenePlayer from '../../src/steps/ScenePlayer.vue'
import ZoomScaleBar from '../../src/steps/ZoomScaleBar.vue'
import { ZOOM_STEP } from '../../src/steps/zoomStep'

// Draft captions, one per step. Will rewrites these.
const captions = [
  'the tip of a pencil on paper',
  'graphite smeared across paper fibres',
  'one flake of graphite',
  'the edge of the flake: thin layers',
  'layers stacked like pages (each line here is ten layers)',
  'each layer is a row of atoms',
  'one layer from above: carbon atoms in hexagons',
]
</script>

A pencil line, ten times closer at each step.

<ScenePlayer :scene="ZOOM_STEP" :art="art" :captions="captions">
  <template #overlay="{ seconds }"><ZoomScaleBar :seconds="seconds" /></template>
</ScenePlayer>
