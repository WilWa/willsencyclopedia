import { describe, expect, it } from 'vitest'
import { checkedDrawing, pullRequest } from './artPull'
import { emptyDrawing, serializeDrawing } from './drawing'

describe('Issue #36: pulling an artist’s strokes into the repo', () => {
  it('pullRequest_PlainNames_ExportsTheUsersSceneIntoTheArtistsFile', () => {
    expect(pullRequest('sam', 'sam', 'zoom')).toEqual({
      remoteCommand: ['sudo', '-n', 'export-drawing', 'sam', 'zoom'],
      localPath: 'art/zoom-sam.json',
    })
  })

  it('pullRequest_UserWithShellCharacters_Throws', () => {
    expect(() => pullRequest('sam;rm', 'sam', 'zoom')).toThrow()
  })

  it('pullRequest_ArtistWithPathParts_Throws', () => {
    expect(() => pullRequest('sam', '../zoom', 'zoom')).toThrow()
  })

  it('pullRequest_EmptyArtist_ThrowsSoTheMainArtIsNeverOverwritten', () => {
    expect(() => pullRequest('sam', '', 'zoom')).toThrow()
  })

  it('checkedDrawing_NotADrawing_Throws', () => {
    expect(() => checkedDrawing('{"hello":1}')).toThrow()
  })

  it('checkedDrawing_ADrawing_ComesBackUnchanged', () => {
    const text = serializeDrawing(emptyDrawing(['paper'], 3, [0, 0, 100, 100]))
    expect(checkedDrawing(text)).toBe(text)
  })
})
