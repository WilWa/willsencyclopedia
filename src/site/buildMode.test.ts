import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { buildModeOf } from './buildMode'

const { scripts } = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8')) as {
  scripts: Record<string, string>
}
const modeOf = (script: string) => buildModeOf(scripts[script]!.split(' '))

describe('Issue #49: lab pages stay out of the public build', () => {
  it('buildModeOf_PublicBuild_HidesTheLab', () => {
    expect(modeOf('build')).toEqual({ isBuild: true, isPreview: false, showsLab: false })
  })

  it('buildModeOf_MembersPreview_ShowsTheLab', () => {
    expect(modeOf('build:preview')).toEqual({ isBuild: true, isPreview: true, showsLab: true })
  })

  it('buildModeOf_DevServer_ShowsTheLab', () => {
    expect(modeOf('dev')).toEqual({ isBuild: false, isPreview: false, showsLab: true })
  })
})
