import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    include: ['src/**/*.test.ts'],
    // The models arrive with the first step; until then there is nothing to test.
    passWithNoTests: true,
  },
})
