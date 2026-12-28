import { describe, expect, it } from 'vitest'
import { PUBLISHED_ART, isPublishedScene, previewSettingFor } from '../draw/publishedArt'
import { STEP_SCENES } from './stepScenes'
import { ZOOM_STEP } from './zoomStep'

const scenes = Object.entries(STEP_SCENES)

describe('Issue #51: one entry per step scene', () => {
  it.each(scenes)('STEP_SCENES_%s_IsNamedAfterItsArt', (name, scene) => {
    expect(scene.name).toBe(name)
    expect(isPublishedScene(name)).toBe(true)
  })

  it.each(scenes)('stopAt_%sAtEachStop_IsThatStop', (_, scene) => {
    const stops = scene.stopSeconds.map((seconds) => scene.stopAt(seconds))

    expect(stops).toEqual(scene.stopSeconds.map((_, stop) => stop))
  })

  it.each(scenes)('stopSeconds_%s_AreInOrderWithinTheCycle', (_, scene) => {
    const inOrder = [...scene.stopSeconds].sort((a, b) => a - b)

    expect(scene.stopSeconds).toEqual(inOrder)
    expect(inOrder.at(-1)).toBeLessThan(scene.cycleSeconds)
  })

  it('headingAt_ZoomStops_GiveTheFieldOfView', () => {
    const headings = ZOOM_STEP.stopSeconds.map((_, stop) => ZOOM_STEP.headingAt?.(stop))

    expect(headings).toHaveLength(7)
    expect(headings[0]).toBe('1 mm across')
    expect(headings[6]).toBe('1 nm across')
  })

  it.each(['constructor', 'inside-atom', ''])('isPublishedScene_%s_IsRejected', (name) => {
    expect(isPublishedScene(name)).toBe(false)
  })

  it('previewSettingFor_Zoom_IsZoomArt', () => {
    expect(Object.keys(PUBLISHED_ART)).toContain('zoom')
    expect(previewSettingFor('zoom')).toBe('ZOOM_ART')
  })
})
