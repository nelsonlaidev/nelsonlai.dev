# @detent/api

This package defines the oRPC API for site content, user interactions, moderation, and dashboard statistics.

Import `router` from `@detent/api/routers`. Pass the request context to the server handler so procedures receive the correct session and database. The package schema selects site, notification, analytics, GitHub, Spotify, and WakaTime settings. Keep provider credentials on the server.

## Verify

Check the variables selected by [.env.schema](.env.schema) with `pnpm --filter @detent/api env:check`. Run `pnpm --filter @detent/api typecheck` after changing the public API.

## Add a procedure

Start with the closest [domain router](src/routers/) and its input schema. Use the request session for authorization and return only the data the caller needs. Register a new domain in the [router index](src/routers/index.ts). Check anonymous, authorized and rejected calls before wiring the result into the [web app](../../apps/web/).
