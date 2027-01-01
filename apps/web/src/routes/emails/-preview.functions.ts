import { createServerFn } from '@tanstack/react-start'
import * as z from 'zod'

import { locales } from '@/paraglide/runtime'
import { renderEmailPreview } from '@/server/email/web-preview'

export const selection = z.object({
  template: z.enum(['comment', 'reply']),
  length: z.enum(['short', 'long']),
  locale: z.enum(locales),
})

export const getEmailPreview = createServerFn({ method: 'GET' })
  .validator(selection)
  .handler(async ({ data }) => renderEmailPreview(data))
