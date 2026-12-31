FROM node:24-bookworm-slim AS base
WORKDIR /app

FROM base AS tools
COPY package.json pnpm-workspace.yaml ./
RUN npm install --global "$(node -p 'require("./package.json").packageManager')" \
    && npm install --global "turbo@$(pnpm config get catalog.entries.turbo)"

FROM tools AS prune
COPY .gitignore pnpm-lock.yaml pnpm-workspace.yaml turbo.json ./
COPY apps/ ./apps/
COPY packages/ ./packages/
RUN turbo prune @nelsonlaidev/web --docker

FROM tools AS build
RUN apt-get update && apt-get install -y --no-install-recommends git \
    && rm -rf /var/lib/apt/lists/*
COPY --from=prune /app/out/json/ ./
RUN --mount=type=cache,id=nelsonlaidev-pnpm,target=/pnpm/store \
    pnpm install --frozen-lockfile --store-dir=/pnpm/store
COPY --from=prune /app/out/full/ ./

ARG TARGETARCH
ARG GIT_COMMIT_SHA
# Git needs an objects directory to resolve HEAD, even when only refs are used.
RUN --mount=type=tmpfs,target=/tmp/revision \
    --mount=type=bind,source=.,target=/build-context \
    --mount=type=bind,source=.env,target=/app/apps/web/.env \
    --mount=type=cache,id=nelsonlaidev-turbo-${TARGETARCH},target=/app/.turbo/cache \
    set -eu; \
    if [ -z "${GIT_COMMIT_SHA:-}" ] && [ -f /build-context/.git/HEAD ]; then \
      mkdir -p /tmp/revision/objects /tmp/revision/refs; \
      cp -R /build-context/.git/. /tmp/revision/; \
      GIT_COMMIT_SHA="$(git --git-dir=/tmp/revision rev-parse --verify --quiet HEAD || true)"; \
    fi; \
    if [ -n "${GIT_COMMIT_SHA:-}" ] && ! printf '%s\n' "$GIT_COMMIT_SHA" | grep -Eq '^[0-9a-f]{40}([0-9a-f]{24})?$'; then \
      echo "Invalid Git commit SHA." >&2; exit 1; \
    fi; \
    printf '%s' "${GIT_COMMIT_SHA:-}" > /app/.git-commit-sha; \
    export GIT_COMMIT_SHA; \
    echo "Git commit: ${GIT_COMMIT_SHA:-not configured}"; \
    pnpm exec turbo run build --filter=@nelsonlaidev/web

FROM build AS publish
ARG SENTRY_URL
ARG SENTRY_ORG
ARG SENTRY_PROJECT
ARG SENTRY_UPLOAD_CACHE_BUST=0
RUN --mount=type=secret,id=SENTRY_AUTH_TOKEN \
    : "$SENTRY_UPLOAD_CACHE_BUST"; \
    if [ -s /run/secrets/SENTRY_AUTH_TOKEN ]; then \
      GIT_COMMIT_SHA="$(cat /app/.git-commit-sha)"; \
      : "${SENTRY_URL:?Missing SENTRY_URL}" "${SENTRY_ORG:?Missing SENTRY_ORG}" \
        "${SENTRY_PROJECT:?Missing SENTRY_PROJECT}" "${GIT_COMMIT_SHA:?Missing GIT_COMMIT_SHA}"; \
      export SENTRY_AUTH_TOKEN="$(cat /run/secrets/SENTRY_AUTH_TOKEN)"; \
      pnpm --filter @nelsonlaidev/web run sourcemaps:upload --release "$GIT_COMMIT_SHA"; \
    else \
      echo "No source map upload secret; skipping upload."; \
    fi && \
    find /app/apps/web/.output/public -type f -name '*.map' -delete

FROM base AS runtime
ENV NODE_ENV=production
COPY --from=publish /app/apps/web/.output/ ./.output/
COPY --from=build /app/apps/web/.env.schema ./.env.schema
COPY --from=build /app/apps/web/node_modules/varlock/ ./node_modules/varlock/
# Runtime validation needs the schema without TypeScript generation.
RUN sed -i '/^# @generateTsTypes(/d' .env.schema \
    && ln -s /app/node_modules/varlock/bin/cli.js /usr/local/bin/varlock
USER node
EXPOSE 3000
CMD ["node", "--import", "varlock/auto-load", ".output/server/index.mjs"]
