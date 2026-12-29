import { writeFileSync } from 'node:fs'

import settings from '../../../apps/web/project.inlang/settings.json' with { type: 'json' }

const { baseLocale, locales } = settings
if (!locales.includes(baseLocale) || new Set(locales).size !== locales.length) {
  throw new Error('Inlang locales must be unique and include the base locale.')
}

// Preserve literal types for API schemas without importing the web app at runtime.
const source = `// Generated from project.inlang/settings.json by @nelsonlaidev/scripts locales:generate. Do not edit.
export const baseLocale = ${JSON.stringify(baseLocale)}
export const locales = ${JSON.stringify(locales)} as const
`
writeFileSync(new URL('../../api/src/locales.ts', import.meta.url), source)
