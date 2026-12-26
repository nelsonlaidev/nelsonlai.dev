import type { Page } from '@playwright/test'

export function toastTitle(page: Page, type: 'success' | 'error', title: string) {
  const toast = page.locator(`[data-slot="toast"][data-type="${type}"]`)
  return toast.getByText(title, { exact: true })
}
