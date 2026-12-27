import { createAuth } from '@nelsonlaidev/auth'

import { db } from './db'

export const auth = createAuth(db)
