import { createServerFn } from '@tanstack/react-start'
import { getRequest, setResponseHeader } from '@tanstack/react-start/server'

import { auth } from '@/lib/auth'
import { getSession } from '@/lib/orpc-context'

export const getSignInProviders = createServerFn({ method: 'GET' }).handler(() =>
  Object.keys(auth.options.socialProviders),
)

export const getUser = createServerFn({ method: 'GET' }).handler(async () => {
  setResponseHeader('Cache-Control', 'no-store')

  const session = await getSession(getRequest())

  return session?.user ?? null
})
