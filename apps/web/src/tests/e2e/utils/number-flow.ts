import type { Locator } from '@playwright/test'

export async function getNumberFlow(locator: Locator) {
  const snapshot = await locator.ariaSnapshot()

  return /- img "([^"]+)"/.exec(snapshot)?.[1]
}
