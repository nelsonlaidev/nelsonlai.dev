import en from '@messages/en.json' with { type: 'json' }

import { expect, test } from '../fixtures/test'

test('legacy device links open the gallery and the footer links to Detent', async ({ page }) => {
  await page.goto('/design#devices')
  await expect(page).toHaveURL('/devices#devices')
  await expect(page.getByRole('heading', { level: 1, name: en.design_devices })).toBeVisible()
  const footer = page.getByRole('navigation', { name: en.nav_footer })
  await expect(footer.getByRole('link', { name: en.nav_design })).toHaveAttribute('href', 'https://ui.nelsonlai.dev')
  await expect(footer.getByRole('link', { name: en.design_devices })).toHaveAttribute('href', '/devices')
})

test('hardware and form controls update the same button and reset together', async ({ page }) => {
  await page.goto('/devices')
  await page.getByRole('link', { name: new RegExp(en.design_panel_panel) }).click()
  await expect(page).toHaveURL('/devices#components')
  const panel = page.getByRole('group', { name: new RegExp(en.design_panel_panel) })
  const style = panel.getByRole('slider', { name: en.design_panel_style })
  const variant = page.getByRole('combobox', { name: en.design_panel_style })
  await style.press('ArrowRight')
  await expect(variant.locator('[data-slot=select-value]')).toHaveText(en.design_panel_secondary)
  await variant.click()
  await page.getByRole('option', { name: en.design_panel_outline }).click()
  await expect(style).toHaveValue('2')
  await panel.getByRole('slider', { name: en.design_panel_size }).press('Home')
  await expect(page.getByRole('button', { name: 'XS', exact: true })).toHaveAttribute('aria-pressed', 'true')
  const icon = panel.getByRole('switch', { name: en.design_panel_show_icon })
  await icon.click()
  await expect(icon).not.toBeChecked()
  await page.getByRole('button', { name: en.common_reset, exact: true }).first().click()
  await expect(variant.locator('[data-slot=select-value]')).toHaveText(en.design_panel_primary)
  await expect(icon).toBeChecked()
  await expect(page.getByRole('button', { name: 'M', exact: true })).toHaveAttribute('aria-pressed', 'true')
})
