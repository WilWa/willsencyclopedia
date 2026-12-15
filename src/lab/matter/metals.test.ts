import { describe, expect, it } from 'vitest'
import { looseElectronCount, sodiumCores, wander } from './metals'

describe('Issue #15: metals', () => {
  it('looseElectronCount_SodiumGrid_OnePerCore', () => {
    const cores = sodiumCores(4, 3)

    expect(looseElectronCount(cores)).toBe(cores.length)
  })

  it('wander_AnyElectronAnyTime_StaysInsideTheCrystal', () => {
    const samples = Array.from({ length: 12 }, (_, electron) =>
      Array.from({ length: 200 }, (_, step) => wander(electron, step * 0.37)),
    ).flat()

    samples.forEach(({ x, y }) => {
      expect(x).toBeGreaterThanOrEqual(0)
      expect(x).toBeLessThanOrEqual(1)
      expect(y).toBeGreaterThanOrEqual(0)
      expect(y).toBeLessThanOrEqual(1)
    })
  })
})
