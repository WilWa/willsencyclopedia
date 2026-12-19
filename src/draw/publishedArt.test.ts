import { describe, expect, it } from 'vitest'
import { artFileFor, isArtFileName, PUBLISHED_ART } from './publishedArt'

describe('Issue #37: choosing which artist’s drawing is published', () => {
  it('PUBLISHED_ART_Zoom_IsAValidArtFile', () => {
    expect(isArtFileName('zoom', PUBLISHED_ART.zoom)).toBe(true)
  })

  it.each(['zoom.json', 'zoom-artist2.json', 'zoom-a-b-1.json'])('isArtFileName_%s_IsAccepted', (fileName) => {
    expect(isArtFileName('zoom', fileName)).toBe(true)
  })

  it.each([
    '../zoom.json',
    'zoom-../x.json',
    'art/zoom.json',
    'zoom-.json',
    'zoom-Artist.json',
    'zoom-artist.js',
    'atom.json',
    'zoomx.json',
    '',
  ])('isArtFileName_%s_IsRejected', (fileName) => {
    expect(isArtFileName('zoom', fileName)).toBe(false)
  })

  it('artFileFor_Build_IgnoresThePreviewAndUsesThePublishedFile', () => {
    expect(artFileFor('zoom', true, 'zoom-artist2.json')).toBe(PUBLISHED_ART.zoom)
  })

  it('artFileFor_DevWithPreview_UsesThePreview', () => {
    expect(artFileFor('zoom', false, 'zoom-artist2.json')).toBe('zoom-artist2.json')
  })

  it('artFileFor_DevWithoutPreview_UsesThePublishedFile', () => {
    expect(artFileFor('zoom', false, undefined)).toBe(PUBLISHED_ART.zoom)
  })

  it('artFileFor_PreviewOutsideArt_Throws', () => {
    expect(() => artFileFor('zoom', false, '../package.json')).toThrow()
  })
})
