import type { Locator } from '@playwright/test'

// Exercise touch hit targets on mobile and the keyboard activation path on desktop.
export async function activate(control: Locator, touch: boolean) {
  await (touch ? control.tap() : control.press('Enter'))
}
