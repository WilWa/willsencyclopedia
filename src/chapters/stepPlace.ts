import { finalSteps, type Chapter, type StepLink } from './chapter'

/** Where a step sits in its chapter, and the finished steps on either side of it. */
export interface StepPlace {
  chapter: number
  chapterLink: string
  number: number
  count: number
  previous?: StepLink
  next?: StepLink
}

export function stepPlaceOf(chapter: Chapter, link: string): StepPlace | undefined {
  const index = chapter.steps.findIndex(({ final }) => final === link)
  if (index < 0) return undefined
  const finished = finalSteps(chapter)
  const position = finished.findIndex((step) => step.link === link)
  return {
    chapter: chapter.number,
    chapterLink: chapter.link,
    number: index + 1,
    count: chapter.steps.length,
    previous: finished[position - 1],
    next: finished[position + 1],
  }
}
