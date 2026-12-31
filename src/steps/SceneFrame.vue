<script setup lang="ts">
import { computed, useId } from 'vue'
import type { BakedPart, BakedStroke } from '../draw/bake'
import { pictureOf } from '../draw/picture'
import type { Move } from '../draw/shuffle'
import { shownPartsAt } from '../draw/shownParts'
import { INK_STYLE } from '../lab/inkStyle'
import type { StepScene } from './stepScene'

/** A scene at one moment, drawn from its baked art. */
const props = defineProps<{ scene: StepScene; art: BakedPart[]; seconds: number; label: string }>()

const frameId = useId()
const clipId = `${frameId}-frame`
const strokeId = (part: string, index: number) => `${frameId}-${part}-${index}`
const insideId = (part: string, index: number) => `${strokeId(part, index)}-inside`

const box = computed(() => {
  const [x, y, width, height] = props.scene.viewBox
  return { x, y, width, height }
})

function placement(move: Move, strokes: BakedStroke[]): string {
  const { x, y } = strokes[move.from]!
  return `translate(${move.x} ${move.y})${move.turned ? ' rotate(180)' : ''} translate(${-x} ${-y})`
}

function paintFrame(
  context: CanvasRenderingContext2D,
  moves: Move[],
  strokes: BakedStroke[],
  ink: string,
  inside: string,
): void {
  const paintEach = (shapeOf: (stroke: BakedStroke) => string | undefined, colour: string) =>
    moves.forEach((move) => {
      const stroke = strokes[move.from]!
      const shape = shapeOf(stroke)
      if (!shape) return
      context.save()
      context.fillStyle = colour
      context.translate(move.x, move.y)
      if (move.turned) context.rotate(Math.PI)
      context.translate(-stroke.x, -stroke.y)
      context.fill(new Path2D(shape))
      context.restore()
    })
  paintEach((stroke) => stroke.inside, inside)
  paintEach((stroke) => stroke.d, ink)
}

const shown = computed(() =>
  shownPartsAt(props.scene.parts, props.art, props.seconds).map((part) => {
    const { name, strokes, moves, body, copies, pictureBox } = part
    const colour = INK_STYLE[part.ink]
    const inside = part.hasBody ? INK_STYLE.body : INK_STYLE.paper
    const spots = (idOf: typeof strokeId, spotMoves: Move[]) =>
      spotMoves.map((move) => ({ href: `#${idOf(name, move.from)}`, transform: placement(move, strokes) }))
    return {
      id: `${frameId}-${name}`,
      name,
      colour,
      inside,
      body,
      strokes,
      copies,
      picture: pictureBox && {
        href: pictureOf(moves, colour, pictureBox, (context) => paintFrame(context, moves, strokes, colour, inside)),
        box: pictureBox,
      },
      placed: spots(strokeId, moves),
      covered: spots(
        insideId,
        moves.filter((move) => strokes[move.from]!.inside),
      ),
    }
  }),
)
</script>

<template>
  <svg :viewBox="scene.viewBox.join(' ')" role="img" :aria-label="label">
    <defs>
      <clipPath :id="clipId"><rect v-bind="box" /></clipPath>
      <template v-for="part in shown" :key="part.id">
        <image
          v-if="part.picture"
          :id="part.id"
          :href="part.picture.href"
          :x="part.picture.box[0]"
          :y="part.picture.box[1]"
          :width="part.picture.box[2]"
          :height="part.picture.box[3]"
        />
        <template v-else>
          <path
            v-for="(stroke, strokeIndex) in part.strokes"
            :id="strokeId(part.name, strokeIndex)"
            :key="strokeIndex"
            :d="stroke.d"
          />
          <template v-for="(stroke, strokeIndex) in part.strokes" :key="strokeIndex">
            <path v-if="stroke.inside" :id="insideId(part.name, strokeIndex)" :d="stroke.inside" />
          </template>
          <g :id="part.id" :fill="part.colour">
            <path v-for="(d, areaIndex) in part.body" :key="`body-${areaIndex}`" :d="d" :fill="INK_STYLE.body" />
            <use
              v-for="(spot, spotIndex) in part.covered"
              :key="`inside-${spotIndex}`"
              :href="spot.href"
              :transform="spot.transform"
              :fill="part.inside"
            />
            <use
              v-for="(spot, spotIndex) in part.placed"
              :key="spotIndex"
              :href="spot.href"
              :transform="spot.transform"
            />
          </g>
        </template>
      </template>
    </defs>
    <rect v-bind="box" :fill="INK_STYLE.paper" />
    <g :clip-path="`url(#${clipId})`">
      <template v-for="part in shown" :key="part.id">
        <use
          v-for="(copy, copyIndex) in part.copies"
          :key="copyIndex"
          :href="`#${part.id}`"
          :transform="`scale(${copy.scale ?? 1}) translate(${copy.x} ${copy.y})`"
          :opacity="copy.opacity"
        />
      </template>
    </g>
    <slot />
  </svg>
</template>

<style scoped>
svg {
  display: block;
  width: 100%;
  border-radius: 6px;
}
</style>
