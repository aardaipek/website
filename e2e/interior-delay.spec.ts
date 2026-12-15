import { expect, test } from '@playwright/test'
import { proof } from './proof'

test('a slow archive marks the content region busy', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('/writing', { waitUntil: 'commit' })
  const status = page.getByRole('status')
  await expect(status).toBeVisible()
  await expect(status).toHaveAttribute('aria-busy', 'true')
  await page.screenshot({ path: `${proof}/writing-busy-en-1280.png` })
})
