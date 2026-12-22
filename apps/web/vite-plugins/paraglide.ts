import path from 'node:path'

import { paraglideVitePlugin } from '@inlang/paraglide-js'

export const paraglidePlugin = paraglideVitePlugin({
  project: path.resolve(import.meta.dirname, '../project.inlang'),
})
