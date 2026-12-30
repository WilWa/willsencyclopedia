export interface ChapterStep {
  title: string
  /** The published page, once its drawing is final. */
  final?: string
  /** The lab page, left out of the public site. */
  draft: string
}

export interface Chapter {
  number: number
  title: string
  link: string
  steps: ChapterStep[]
}

export interface StepLink {
  text: string
  link: string
}

export interface ListedStep {
  title: string
  status: 'final' | 'draft' | 'coming'
  link?: string
}

export function listedSteps(chapter: Chapter, showsDrafts: boolean): ListedStep[] {
  return chapter.steps.map(({ title, final, draft }) => {
    if (final) return { title, status: 'final', link: final }
    if (showsDrafts) return { title, status: 'draft', link: draft }
    return { title, status: 'coming' }
  })
}

export function finalSteps(chapter: Chapter): StepLink[] {
  return chapter.steps.flatMap(({ title, final }) => (final ? [{ text: title, link: final }] : []))
}
