import path from 'node:path'
import { defineConfig, devices } from '@playwright/test'

const root = process.cwd()
const fixture = path.join(root, 'e2e/fixtures/interior.json')
const errorFixture = path.join(root, 'e2e/fixtures/interior-error.json')

function server(port: number, extra: Record<string, string> = {}) {
  return {
    command: `npm run start -- --hostname localhost --port ${port}`,
    url: `http://localhost:${port}`,
    reuseExistingServer: false,
    timeout: 120_000,
    env: {
      ...process.env,
      NOTION_TOKEN: '',
      NOTION_DATABASE_ID: '',
      NOTION_RESOURCES_DATABASE_ID: '',
      HIROO_INTERIOR_TEST: '',
      HIROO_INTERIOR_FIXTURE: '',
      HIROO_INTERIOR_DELAY_MS: '',
      VERCEL: '',
      VERCEL_ENV: '',
      HIROO_METRICS_READ_URL: process.env.HIROO_METRICS_READ_URL || '',
      ...extra,
    },
  }
}

const browser = {
  ...devices['Desktop Chrome'],
  channel: 'chrome' as const,
}

export default defineConfig({
  testDir: 'e2e',
  timeout: 90_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  workers: 1,
  use: {
    baseURL: 'http://localhost:3210',
    ...browser,
  },
  webServer: process.env.PLAYWRIGHT_NO_SERVER
    ? undefined
    : [
        server(3210),
        server(3211, { HIROO_INTERIOR_TEST: '1', HIROO_INTERIOR_FIXTURE: fixture }),
        server(3212, { HIROO_INTERIOR_TEST: '1', HIROO_INTERIOR_DELAY_MS: '2500' }),
        server(3213, { HIROO_INTERIOR_TEST: '1', HIROO_INTERIOR_FIXTURE: errorFixture }),
        server(3214, { HIROO_PUBLIC_WRITING: '1' }),
      ],
  projects: [
    { name: 'site', testIgnore: /interior-(fixture|delay|error)\.spec\.ts|public-writing\.spec\.ts/ },
    {
      name: 'fixture',
      testMatch: /interior-fixture\.spec\.ts/,
      use: { ...browser, baseURL: 'http://localhost:3211' },
    },
    {
      name: 'delay',
      testMatch: /interior-delay\.spec\.ts/,
      use: { ...browser, baseURL: 'http://localhost:3212' },
    },
    {
      name: 'error',
      testMatch: /interior-error\.spec\.ts/,
      use: { ...browser, baseURL: 'http://localhost:3213' },
    },
    {
      name: 'public-writing',
      testMatch: /public-writing\.spec\.ts/,
      use: { ...browser, baseURL: 'http://localhost:3214' },
    },
  ],
})
