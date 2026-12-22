import type { createAuth } from './index'

import { adminClient, inferAdditionalFields, lastLoginMethodClient } from 'better-auth/client/plugins'
import { createAuthClient } from 'better-auth/react'

export const authClient = createAuthClient({
  plugins: [adminClient(), lastLoginMethodClient(), inferAdditionalFields<ReturnType<typeof createAuth>>()],
})
