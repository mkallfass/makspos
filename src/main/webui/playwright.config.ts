import { defineConfig, devices } from '@playwright/test'

/**
 * End-to-end tests of the frontend, run in a headless Chromium against the production
 * bundle served by `vite preview`.
 *
 * Playwright rather than Cypress because Cypress needs an X server even for a headless
 * run, which neither the container the agents work in nor a lean CI image has.
 *
 * The backend the app talks to is faked per test (`e2e/support/pos-api.ts`), so the suite
 * needs nothing but Node and a browser — the Kotlin side has its own tests for the REST
 * contract and the files behind it.
 */

/** Vite's default preview port; `baseURL` and the server below have to agree on it. */
const PORT = 4173
const baseURL = `http://localhost:${PORT}`

export default defineConfig({
  testDir: './e2e',
  // Every spec drives its own app instance with its own fake backend, so they can run
  // side by side.
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : [['list']],

  use: {
    baseURL,
    // Amounts are formatted in the language of the browser, so the locale is pinned.
    locale: 'en-US',
    timezoneId: 'Europe/Berlin',
    trace: 'on-first-retry'
  },

  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],

  webServer: {
    // `build-only` skips the type check `npm run build` does; `npm run type-check` covers
    // it, and in CI it is a separate step.
    command: `npm run build-only && npm run preview -- --port ${PORT} --strictPort`,
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000
  }
})
