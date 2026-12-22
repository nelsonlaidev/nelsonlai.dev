import type * as z from 'zod'

import { redis } from './redis'

export function createCache<TValue>(prefix: string, schema: z.ZodType<TValue>, ttl: number) {
  return {
    async get(key: string): Promise<TValue | null> {
      const fullKey = `${prefix}:${key}`

      try {
        const value = await redis.get<unknown>(fullKey)
        if (value === null) return null

        const parsed = schema.safeParse(value)
        if (parsed.success) return parsed.data

        console.warn('[Cache] Invalid value:', prefix)
      } catch (error) {
        console.warn('[Cache] Read failed:', prefix, error instanceof Error ? error.name : 'Unknown error')
      }

      return null
    },

    async set(key: string, value: TValue, customTtl = ttl): Promise<void> {
      const fullKey = `${prefix}:${key}`
      const parsed = schema.safeParse(value)
      if (!parsed.success) {
        console.warn('[Cache] Invalid write:', prefix)
        return
      }

      try {
        await redis.set(fullKey, parsed.data, { ex: customTtl })
      } catch (error) {
        console.warn('[Cache] Write failed:', prefix, error instanceof Error ? error.name : 'Unknown error')
      }
    },

    async del(key: string): Promise<void> {
      const fullKey = `${prefix}:${key}`

      try {
        await redis.del(fullKey)
      } catch (error) {
        console.warn('[Cache] Delete failed:', prefix, error instanceof Error ? error.name : 'Unknown error')
      }
    },
  }
}
