import { describe, expect, it } from 'vitest'
import type { Chapter } from './chapter'
import { MATTER } from './matter'
import { stepPlaceOf } from './stepPlace'

const step = (name: string, isFinal: boolean) => ({
  title: name,
  final: isFinal ? `/02-test/${name}` : undefined,
  draft: `/lab/${name}`,
})
const CHAPTER: Chapter = {
  number: 2,
  title: 'Test',
  link: '/02-test/',
  steps: [step('first', true), step('unfinished', false), step('middle', true), step('last', true)],
}
const FIRST = { text: 'first', link: '/02-test/first' }
const MIDDLE = { text: 'middle', link: '/02-test/middle' }
const LAST = { text: 'last', link: '/02-test/last' }

describe('Issue #52: previous, next and the step marker', () => {
  it('stepPlaceOf_FirstStep_HasOnlyNextAndSkipsUnfinished', () => {
    const place = stepPlaceOf(CHAPTER, FIRST.link)

    expect(place?.previous).toBeUndefined()
    expect(place?.next).toEqual(MIDDLE)
  })

  it('stepPlaceOf_MiddleStep_HasBothNeighbours', () => {
    const place = stepPlaceOf(CHAPTER, MIDDLE.link)

    expect(place?.previous).toEqual(FIRST)
    expect(place?.next).toEqual(LAST)
  })

  it('stepPlaceOf_LastStep_HasOnlyPrevious', () => {
    const place = stepPlaceOf(CHAPTER, LAST.link)

    expect(place?.previous).toEqual(MIDDLE)
    expect(place?.next).toBeUndefined()
  })

  it('stepPlaceOf_StepAfterUnfinishedOne_CountsEveryStep', () => {
    expect(stepPlaceOf(CHAPTER, MIDDLE.link)).toMatchObject({
      chapter: 2,
      chapterLink: '/02-test/',
      number: 3,
      count: 4,
    })
  })

  it.each(['/02-test/', '/lab/unfinished', '/'])('stepPlaceOf_%s_IsNotAStep', (link) => {
    expect(stepPlaceOf(CHAPTER, link)).toBeUndefined()
  })

  it('stepPlaceOf_ZoomToAtoms_IsStepOneOfEleven', () => {
    expect(stepPlaceOf(MATTER, '/01-matter/01-zoom')).toMatchObject({ chapter: 1, number: 1, count: 11 })
  })
})
