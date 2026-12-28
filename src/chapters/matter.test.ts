import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { finalSteps, listedSteps } from './chapter'
import { MATTER } from './matter'

const pageFile = (link: string) => fileURLToPath(new URL(`../../docs${link}.md`, import.meta.url))

describe('Issue #49: chapter 1 shows which steps are final', () => {
  it('listedSteps_Matter_HasAllElevenStepsInOrder', () => {
    const titles = listedSteps(MATTER, false).map(({ title }) => title)

    expect(titles).toEqual([
      'Zoom to atoms',
      'Inside an atom',
      'Where atoms come from',
      'Opposites attract',
      'Electrons sit in shells',
      'The outer shell decides',
      'The periodic table',
      'Atoms join up',
      'Metals: electrons that wander',
      'Conductors and insulators',
      'In between: silicon',
    ])
  })

  it.each(MATTER.steps)('pages_$title_Exist', ({ final, draft }) => {
    const missing = [final, draft].filter((link) => link && !existsSync(pageFile(link)))

    expect(missing).toEqual([])
  })

  it('listedSteps_PublicSite_LinksOnlyFinalSteps', () => {
    const steps = listedSteps(MATTER, false)

    expect(steps[0]).toEqual({ title: 'Zoom to atoms', status: 'final', link: '/01-matter/01-zoom' })
    expect(steps[1]).toEqual({ title: 'Inside an atom', status: 'coming' })
    expect(JSON.stringify(steps)).not.toContain('/lab/')
  })

  it('listedSteps_WithDrafts_LinksUnfinishedStepsToTheLab', () => {
    const steps = listedSteps(MATTER, true)

    expect(steps[0]?.link).toBe('/01-matter/01-zoom')
    expect(steps[1]).toEqual({ title: 'Inside an atom', status: 'draft', link: '/lab/matter-inside' })
  })

  it('finalSteps_Matter_LeavesOutUnfinishedSteps', () => {
    const finished = MATTER.steps.filter(({ final }) => final)

    expect(finalSteps(MATTER).map(({ text }) => text)).toEqual(finished.map(({ title }) => title))
  })
})
