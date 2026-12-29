FROM node:24-bookworm-slim AS base
WORKDIR /app

FROM base AS tools
COPY package.json pnpm-workspace.yaml ./
RUN npm install --global "$(node -p 'require("./package.json").packageManager')" \
    && npm install --global "turbo@$(pnpm config get catalog.entries.turbo)"

FROM tools AS prune
COPY .gitignore pnpm-lock.yaml pnpm-workspace.yaml turbo.json ./
COPY patches/ ./patches/
COPY apps/ ./apps/
COPY packages/ ./packages/
RUN turbo prune @nelsonlaidev/web --docker

FROM tools AS build
COPY --from=prune /app/out/json/ ./
RUN --mount=type=cache,id=nelsonlaidev-pnpm,target=/pnpm/store \
    pnpm install --frozen-lockfile --store-dir=/pnpm/store
COPY --from=prune /app/out/full/ ./

ARG TARGETARCH
ARG SENTRY_RELEASE
RUN --mount=type=bind,source=.,target=/build-context \
    --mount=type=bind,source=.env,target=/app/apps/web/.env \
    --mount=type=cache,id=nelsonlaidev-turbo-${TARGETARCH},target=/app/.turbo/cache \
    set -eu; \
    if [ -z "${SENTRY_RELEASE:-}" ]; then \
      head="$(cat /build-context/.git/HEAD 2>/dev/null || true)"; \
      if [ "${head#ref: refs/heads/}" != "$head" ]; then \
        ref="${head#ref: }"; \
        SENTRY_RELEASE="$(cat "/build-context/.git/$ref" 2>/dev/null || \
          awk -v ref="$ref" '$2 == ref { print $1; exit }' /build-context/.git/packed-refs 2>/dev/null || true)"; \
      else \
        SENTRY_RELEASE="$head"; \
      fi; \
    fi; \
    if [ -n "$SENTRY_RELEASE" ] && ! printf '%s\n' "$SENTRY_RELEASE" | grep -Eq '^[0-9a-f]{40}([0-9a-f]{24})?$'; then \
      echo "Invalid Sentry release: expected a Git commit SHA." >&2; exit 1; \
    fi; \
    printf '%s' "$SENTRY_RELEASE" > /app/.sentry-release; \
    export SENTRY_RELEASE; \
    echo "Sentry release: ${SENTRY_RELEASE:-not configured}"; \
    pnpm exec turbo run build --filter=@nelsonlaidev/web

FROM build AS publish
ARG SENTRY_URL
ARG SENTRY_ORG
ARG SENTRY_PROJECT
ARG SENTRY_UPLOAD_CACHE_BUST=0
RUN --mount=type=secret,id=SENTRY_AUTH_TOKEN \
    : "$SENTRY_UPLOAD_CACHE_BUST"; \
    if [ -s /run/secrets/SENTRY_AUTH_TOKEN ]; then \
      SENTRY_RELEASE="$(cat /app/.sentry-release)"; \
      : "${SENTRY_URL:?Missing SENTRY_URL}" "${SENTRY_ORG:?Missing SENTRY_ORG}" \
        "${SENTRY_PROJECT:?Missing SENTRY_PROJECT}" "${SENTRY_RELEASE:?Missing SENTRY_RELEASE}"; \
      export SENTRY_AUTH_TOKEN="$(cat /run/secrets/SENTRY_AUTH_TOKEN)"; \
      pnpm --filter @nelsonlaidev/web run sourcemaps:upload --release "$SENTRY_RELEASE"; \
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
