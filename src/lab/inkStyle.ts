import { ref } from 'vue'

export const ACCENTS = {
  blue: '#1f5fa8',
  green: '#1d7a45',
  purple: '#7a3fb0',
  orange: '#b4510a',
  pink: '#b9276f',
} as const
export type AccentName = keyof typeof ACCENTS
export const DEFAULT_ACCENT: AccentName = 'blue'

export const accentName = ref<AccentName>(DEFAULT_ACCENT)

/** The site's drawing colours. Every visual reads them from here; the accent only ever marks what to look at. */
export const INK_STYLE = {
  paper: '#f8f6f0',
  body: '#e2dfd7',
  ink: '#2a2622',
  get accent() {
    return ACCENTS[accentName.value]
  },
} as const
