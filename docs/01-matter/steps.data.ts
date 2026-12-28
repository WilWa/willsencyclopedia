import { listedSteps, type ListedStep } from '../../src/chapters/chapter'
import { MATTER } from '../../src/chapters/matter'
import { buildModeOf } from '../../src/site/buildMode'

declare const data: ListedStep[]
export { data }

// Runs at build time, so lab links never reach the public site's scripts.
export default { load: (): ListedStep[] => listedSteps(MATTER, buildModeOf(process.argv).showsLab) }
