import { ACCENTS, type AccentName, DEFAULT_ACCENT, accentName } from '../lab/inkStyle'

const SAVED_AS = 'encyclopedia-accent'

type OpenStore = () => Pick<Storage, 'getItem' | 'setItem'>
const browserStore: OpenStore = () => localStorage

const isAccentName = (name: string | null): name is AccentName => name !== null && Object.hasOwn(ACCENTS, name)

function savedName(openStore: OpenStore): string | null {
  try {
    return openStore().getItem(SAVED_AS)
  } catch {
    return null
  }
}

export function restoreAccent(openStore = browserStore): void {
  const name = savedName(openStore)
  accentName.value = isAccentName(name) ? name : DEFAULT_ACCENT
}

export function chooseAccent(name: AccentName, openStore = browserStore): void {
  accentName.value = name
  try {
    openStore().setItem(SAVED_AS, name)
  } catch {
    // A browser that blocks storage still gets the colour, until the page is reloaded.
  }
}
