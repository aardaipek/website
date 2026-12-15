import { expect, test } from '@playwright/test'
import { proof, shot } from './proof'

test('a failed archive offers a retry and keeps the principles', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('/writing')
  await expect(page.getByText('The archive didn’t load.')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Try again' })).toBeVisible()
  await expect(page.getByRole('link', { name: /Subscribe to/ })).toBeVisible()
  await page.screenshot({ path: `${proof}/writing-error-en-1280.png`, fullPage: true })

  await page.goto('/investing')
  await expect(page.getByText('The journal didn’t load.')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'My Principles' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Try again' })).toBeVisible()
  await shot(page, 'investing-error-en-1280')

  await page.goto('/resources')
  await expect(page.getByText('The resource list didn’t load.')).toBeVisible()
  await shot(page, 'resources-error-en-1280')

  await page.goto('/writing/long-form')
  await expect(page.getByText('The archive didn’t load.')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Try again' })).toHaveAttribute('href', '/writing/long-form')
})
