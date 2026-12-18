import { describe, expect, it } from 'vitest'
import { creditOf, isPublishable, type ReferencePhoto } from './referencePhoto'

const photo: ReferencePhoto = {
  url: '/x.jpg',
  caption: 'Paper fibres',
  author: 'A. Maker',
  licence: 'CC BY-SA 4.0',
  source: 'https://commons.wikimedia.org/wiki/File:X.jpg',
}

describe('Issue #36: real photos beside the guide', () => {
  it('isPublishable_CreditedCommonsPhotoUnderFreeLicence_IsTrue', () => {
    expect(isPublishable(photo)).toBe(true)
  })

  it('isPublishable_NonCommercialLicence_IsFalse', () => {
    expect(isPublishable({ ...photo, licence: 'CC BY-NC 4.0' })).toBe(false)
  })

  it('isPublishable_NoAuthor_IsFalse', () => {
    expect(isPublishable({ ...photo, author: ' ' })).toBe(false)
  })

  it('isPublishable_SourceOutsideCommons_IsFalse', () => {
    expect(isPublishable({ ...photo, source: 'https://example.com/x.jpg' })).toBe(false)
  })

  it('creditOf_Photo_NamesAuthorLicenceAndCommons', () => {
    expect(creditOf(photo)).toBe('Paper fibres. A. Maker, CC BY-SA 4.0, via Wikimedia Commons.')
  })
})
