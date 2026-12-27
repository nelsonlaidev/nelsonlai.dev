# @nelsonlaidev/auth

This package configures Better Auth for the web app and provides its browser client for sign-in and session management.

Call `createAuth(database)` on the server. Configure `SITE_URL`, `BETTER_AUTH_URL`, and `BETTER_AUTH_SECRET`. Register the Google and GitHub client IDs and secrets for the same origin. Keep the server module out of browser bundles.

## Verify

Check the variables selected by [.env.schema](.env.schema) with `pnpm --filter @nelsonlaidev/auth env:check`. Run `pnpm --filter @nelsonlaidev/auth typecheck` after changing the public API.

## Check a sign-in flow

Start with [local development](../../docs/development.md). Use one origin throughout the provider configuration and browser session. Check a cancelled sign-in, a successful return to the original page, and access after signing out. Keep session checks in the [API](../api/) even when the UI hides a control.
