import { createAuth } from '@detent/auth'

import { db } from './db'

export const auth = createAuth(db)
