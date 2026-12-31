# Local development

You’ll need Node.js 24+, the pnpm version pinned in [`package.json`](../package.json), and Docker Compose. Run the commands below from the repository root.

## Configure the environment

Create `apps/web/.env.local` with these settings. Generate a different value for each blank secret with `openssl rand -hex 32`, and keep `IP_ADDRESS_SALT` stable. See the [environment schema](../apps/web/.env.schema) for optional integrations.

```dotenv
DATABASE_URL="postgres://postgres:postgres@localhost:5432/nelsonlaidev"
UPSTASH_REDIS_REST_URL="http://localhost:8079"
UPSTASH_REDIS_REST_TOKEN="local-uprest-token-7f3c9a2e6b1d4f80"
IP_ADDRESS_SALT=""
BETTER_AUTH_SECRET=""
JWT_SECRET=""
RESEND_FROM_EMAIL="Local Development <noreply@example.com>"
```

Set `KUMA_URL` in `apps/status/.env.local` to the full Uptime Kuma page URL, including `/status/<slug>`. For offline builds and tests, use `KUMA_URL=https://kuma.example.com/status/default`. Set this before running workspace-wide environment checks or builds.

## Start the site

The [Compose file](../docker-compose.yaml) starts PostgreSQL, Redis, and a Redis REST endpoint on ports 5432, 6379, and 8079. Use a disposable local database. Check that your shell does not override `DATABASE_URL` before running migrations or seeding posts.

```bash
pnpm install --frozen-lockfile
pnpm env:generate
pnpm env:check
docker compose up -d --wait
pnpm db:migrate
pnpm db:seed
pnpm dev
```

Open [localhost:3000](http://localhost:3000). The root `pnpm dev` command starts the website and watches the UI package. Run `pnpm --filter @nelsonlaidev/ui dev` to watch only the UI package. For other commands, see [`package.json`](../package.json).

To resume development later, run `docker compose up -d --wait` and `pnpm dev`. Stop the dev server with Ctrl+C and run `docker compose down` to stop the services and keep their data.

## Run the status site

Run `pnpm status:dev` and open [localhost:3002](http://localhost:3002). See [Status](../apps/status/) for independent builds and deployment.

## Run the Detent docs

Run `pnpm docs:dev` from the repository root and open [localhost:3001](http://localhost:3001). This starts the docs and watches the UI package. The docs do not need the website database or its environment variables. See the [docs workspace](../apps/docs/) for the production build, preview, and page conventions.

## Edit a project

Use the English file under `apps/web/content/projects/en` for shared fields such as links, dates, technologies, artwork, and featured order. Each translation supplies its own title, description, update date, and optional `summary`, `card`, and `note` text. The project list, preview, and detail page use front matter. The build skips the MDX body and older `features` and `category` fields, so new projects can omit them.

A minimal project needs a title, description, schema type, creation date and technology list in English. Each translation needs a title and description. Include the update date for each edition. Reuse the existing project icon and model defaults unless custom artwork is ready.

For example, create `apps/web/content/projects/en/studio.mdx` with this front matter.

```yaml
---
title: Studio
description: A browser-based sketchbook.
updatedAt: '2026-12-29T00:00:00.000Z'
schemaType: SoftwareApplication
dateCreated: '2026-12-15T00:00:00.000Z'
techstack:
  - TypeScript
---
```

Use the same filename in each locale directory. Translate `title` and `description` and set `updatedAt` for that edition.

## Container builds

Docker and local builds use `git rev-parse --verify HEAD` unless you supply a full `GIT_COMMIT_SHA` as a build argument or environment variable. Docker only needs HEAD and refs from the checkout. Sentry and source map uploads use the full SHA. Open Graph image URLs use the first 12 characters. Without a SHA, image URLs omit the version and source map uploads require an explicit SHA.

The Docker build expects a temporary repository-root `.env` supplied by the build environment. The development file in `apps/web` is excluded from the build context. Use the web schema to supply the public site URL and any enabled public analytics settings. Supply runtime credentials separately at deployment. Keep the root file out of version control, use a trusted builder and pass the optional source map token through the existing BuildKit secret.

## Verify changes

Run `pnpm build` before `pnpm typecheck` to generate the application types. Run `pnpm format:check`, `pnpm lint`, `pnpm --filter @nelsonlaidev/scripts readme:check`, and `pnpm test:unit` from the root. For the full CI checks, also run `pnpm spellcheck`, `pnpm i18n:check`, and `pnpm knip`. Check the translation output for incomplete usage analysis before deleting keys.

Run `pnpm --filter @nelsonlaidev/scripts devices:check` after [syncing device metadata](../packages/devices/README.md#updating-devices), artwork or projection data. CI checks the generated registry and assets before the build. Check the affected controls in the browser as well. A new camera angle can move a control without changing the image dimensions.

### Browser tests

Use `http://localhost:<port>` for `SITE_URL`. Seeding, resetting and browser tests require the local Compose database or a disposable loopback database ending in `_test` or `_dev`. Verify the printed target and avoid database tunnels. Reset commits schema deletion before migration and seeding, so a subsequent failure cannot restore the old data. Keep the disposable database and Redis services running. Stop the dev server to free the port in `SITE_URL` (3000 by default). Each Playwright run builds the site locally and starts its own preview server. Run one suite at a time because they share the database and sign-in state.

Run `pnpm test:e2e:install` once, then `pnpm test:e2e` for Chromium, including touch interactions and visual comparisons. The OAuth tests simulate GitHub and Google consent and provider responses. They exercise the site's callback, account, and session handling without provider credentials.

To check Firefox and WebKit on desktop and run the focused keyboard and touch tests with forced colors, iPhone, Android, and iPad profiles, run the following commands.

```bash
pnpm --filter @nelsonlaidev/web exec playwright install chromium firefox webkit
pnpm --filter @nelsonlaidev/web test:e2e:devices
```

Limit a run to one browser with `pnpm --filter @nelsonlaidev/web test:e2e:devices --project='webkit*'`. The wildcard includes signed-in tests.

Chromium compares light and dark screenshots at 390, 768, and 1440 pixels. Review differences in `apps/web/test-results` before updating a baseline. For an intentional layout change, run `pnpm test:e2e --project=visual --update-snapshots` on both macOS and Linux and review the changed images in [the snapshot directory](../apps/web/src/tests/e2e/visual/snapshots/).

## Check the UI package

Use `pnpm --filter @nelsonlaidev/ui pack --pack-destination /tmp` from the workspace root. The workspace and the tarball use the same ESM files and type declarations in `packages/ui/dist`. The prepack step runs a clean tsdown build. pnpm expands catalog versions when packing. Each app imports Tailwind and Detent’s `base.css`. The docs register all components through `components.css`, while the website uses the Detent Vite plugin to generate imports for the components it uses. Typography and Shiki styles are separate imports.

Install the tarball in a separate React 19 project and follow the [Detent setup](../packages/ui/README.md). Check the production build, server rendering, and both themes. Check that the UI tarball includes the [logo artwork notice](../packages/ui/ARTWORK.md) and `src/mark.svg`. Keep device artwork and metadata in the [private devices package](../packages/devices/).

## Optional integrations

### Spotify

Register `http://127.0.0.1:3000` as the redirect URI in the Spotify Developer Dashboard. Set `SPOTIFY_CLIENT_ID` and `SPOTIFY_CLIENT_SECRET` in `apps/web/.env.local`, then run `pnpm --filter @nelsonlaidev/scripts spotify:auth` and open the local link it prints. If another process is listening on that IPv4 address and port, stop it before running the command.

The command requests `user-read-currently-playing` and `user-top-read`. After verifying playback and both rankings, it updates only `SPOTIFY_REFRESH_TOKEN` in the Git-ignored local file and shuts down. Reload the app if it is still using the old environment. Production credentials are managed separately.

Run the command again when the grant expires, is revoked, or needs new permissions. Check **Refresh token lifetime** in the app's dashboard. Refreshing the hourly access token does not extend the [Spotify grant](https://developer.spotify.com/personal/documentation/web-api/concepts/refresh-tokens).

### Self-hosted Umami

Set `UMAMI_URL` to the instance's base URL and `UMAMI_WEBSITE_ID` to the site's ID. Store the key from **Settings → API keys** as `UMAMI_API_TOKEN` in `apps/web/.env.local`. The server uses [Bearer authentication](https://docs.umami.is/docs/api/authentication) to read aggregate analytics.

The production tracker needs only the public URL and website ID. Leave either unset to disable collection. The API token stays on the server. Umami automatically records pageviews. The [analytics filter](../apps/web/src/lib/analytics.ts) excludes private routes, including account, admin and unsubscribe pages, and strips private referrers. Hash changes and preview dialogs do not create pageviews.

| Event                    | Trigger                                                                                     |
| ------------------------ | ------------------------------------------------------------------------------------------- |
| `github_click`           | Activate the footer source link. Social profiles and other repositories are excluded.       |
| `instrument_interaction` | First NL–01 control action per homepage visit. Hovering and automatic updates do not count. |
| `project_open`           | Open a project preview, change the previewed project or visit a project detail page.        |
| `design_visit`           | Enter the design page, including a direct visit.                                            |

Pageviews and custom events omit query parameters and fragments. External referrers include only the origin. No account ID is attached.

To check a production build, use a test website ID and open the homepage in a fresh browser tab. Confirm one pageview and one `github_click` after activating the source link once. Repeat with the script blocked and verify that navigation still works. A click measures interest in the code. It cannot identify who starred a repository.

## Anonymous requests

Production requires a trusted Cloudflare origin that replaces `CF-Connecting-IP` and blocks direct access. Missing or malformed addresses share a restrictive fallback bucket. Check the proxy configuration if unrelated users share quotas. Local previews use a temporary HTTP-only browser cookie when running without the edge. Forwarding headers supplied directly by clients are ignored.
