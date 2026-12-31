import { beforeEach, describe, expect, it } from 'vitest'
import { DEFAULT_ACCENT, INK_STYLE, ACCENTS, accentName } from '../lab/inkStyle'
import { chooseAccent, restoreAccent } from './accentChoice'

function storeHolding(saved: string | null) {
  let kept = saved
  return () => ({
    getItem: () => kept,
    setItem: (_key: string, value: string) => {
      kept = value
    },
  })
}
const blockedStore = () => {
  throw new Error('storage is blocked')
}

describe('Issue #47: the reader picks the accent colour', () => {
  beforeEach(() => {
    accentName.value = DEFAULT_ACCENT
  })

  it('chooseAccent_AnyColour_ChangesTheSharedAccent', () => {
    chooseAccent('green', storeHolding(null))

    expect(INK_STYLE.accent).toBe(ACCENTS.green)
  })

  it('restoreAccent_AfterAChoice_BringsItBack', () => {
    const store = storeHolding(null)
    chooseAccent('pink', store)
    accentName.value = DEFAULT_ACCENT

    restoreAccent(store)

    expect(accentName.value).toBe('pink')
  })

  it.each([null, '', 'red', '#ff0000', 'toString', '__proto__'])('restoreAccent_Saved%s_FallsBackToBlue', (saved) => {
    accentName.value = 'orange'

    restoreAccent(storeHolding(saved))

    expect(accentName.value).toBe('blue')
  })

  it('chooseAccent_StorageBlocked_StillChangesTheAccent', () => {
    chooseAccent('purple', blockedStore)

    expect(accentName.value).toBe('purple')
  })

  it('restoreAccent_StorageBlocked_FallsBackToBlue', () => {
    accentName.value = 'orange'

    restoreAccent(blockedStore)

    expect(accentName.value).toBe('blue')
  })
})
