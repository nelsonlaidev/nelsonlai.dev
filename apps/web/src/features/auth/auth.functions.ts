import { createServerFn } from '@tanstack/react-start'
import { getRequest, setResponseHeader } from '@tanstack/react-start/server'

import { getSession } from '@/server/api/context'
import { auth } from '@/server/auth'

export const getSignInProviders = createServerFn({ method: 'GET' }).handler(() =>
  Object.keys(auth.options.socialProviders),
)

export const getUser = createServerFn({ method: 'GET' }).handler(async () => {
  setResponseHeader('Cache-Control', 'no-store')

  const session = await getSession(getRequest())

  return session?.user ?? null
})
