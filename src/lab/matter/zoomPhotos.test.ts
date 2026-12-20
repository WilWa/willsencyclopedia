import { describe, expect, it } from 'vitest'
import { isPublishable } from '../referencePhoto'
import { ZOOM_PARTS } from './zoomScene'
import { ZOOM_PHOTOS } from './zoomPhotos'

describe('Issue #36: real photos beside the zoom guide', () => {
  it('ZOOM_PHOTOS_EveryPhoto_IsCreditedUnderAFreeLicence', () => {
    for (const photo of Object.values(ZOOM_PHOTOS)) expect(isPublishable(photo!)).toBe(true)
  })

  it('ZOOM_PHOTOS_EveryKey_IsAZoomPart', () => {
    const partNames = ZOOM_PARTS.map((part) => part.name)
    for (const name of Object.keys(ZOOM_PHOTOS)) expect(partNames).toContain(name)
  })
})

describe('Issue #41: a real photo for every zoom part', () => {
  it('ZOOM_PHOTOS_EveryZoomPart_HasAPhoto', () => {
    for (const part of ZOOM_PARTS) expect(ZOOM_PHOTOS).toHaveProperty(part.name)
  })
})
