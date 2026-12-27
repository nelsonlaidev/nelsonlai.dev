# @nelsonlaidev/kv

This package provides Redis caching and rate limiting for the site's API.

Use `createCache` for cached reads and `checkRateLimit` with the appropriate policy before writes. Configure `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` together. Test unavailable Redis separately from an exhausted quota.

## Verify

Check the variables selected by [.env.schema](.env.schema) with `pnpm --filter @nelsonlaidev/kv env:check`. Run `pnpm --filter @nelsonlaidev/kv typecheck` after changing the public API.

## Review a key

Document its scope, expiration and invalidation trigger next to the [API caller](../api/). Check the first read, a cache hit and the first read after invalidation. For writes, verify that one visitor reaching a limit leaves another visitor unaffected.
