# local-operator-docs production image.
#
# Same shape as radient-docs: the prebuild scripts generate the version manifest
# and search index, and the design-system check gates the build.
#
# Three stages, because only the last one ships. Everything the build needs and
# the server does not (npm, corepack, pnpm, the dev dependencies, the Node
# headers) used to stay in the image, and that is where most of its High and
# Critical Amazon Inspector findings were. The runtime stage starts from plain
# Debian and copies in only what `next start` reads, so none of it is present in
# any layer, not merely deleted in a later one.
#
# Node 24 LTS at the patch the whole estate runs. This image is deployed beside
# the Radient services, so radient-infra's scripts/check-node-versions.sh compares
# this FROM line with theirs. Keep `.nvmrc` and nixpacks.toml on the same patch.
FROM node:24.24.0-bookworm-slim AS base

# pnpm is installed at the version the lockfile was written with instead of
# through corepack: the corepack bundled in these Node images cannot verify the
# registry's current signing key ("Cannot find matching keyid"), which failed
# every Node image build on the first attempt. A pinned npm install is
# reproducible and does not depend on corepack's key list.
RUN npm install -g pnpm@12.6.0

# Evidence AND assertion: the build log names the runtime, and the build
# fails if this base image ever supplies a different one. The app repos' engine
# guard cannot do this -- their .npmrc arrives after the install layer.
RUN node --version && test "$(node --version)" = "v24.24.0"

WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

# The tree that ships. A clean production install rather than `pnpm prune` on the
# build tree: same lockfile, and nothing is left behind from the dev install.
FROM base AS prod-deps
RUN pnpm install --frozen-lockfile --prod

FROM base AS build
RUN pnpm install --frozen-lockfile

COPY . .
# The build cache is dropped because the server never reads it.
RUN pnpm build && rm -rf .next/cache

# The Debian release node:24.24.0-bookworm-slim is built on, so the copied `node`
# binary finds the same libc and libstdc++.
FROM debian:bookworm-slim

# Debian security fixes published since the base image was last built.
RUN apt-get update \
    && apt-get upgrade -y --no-install-recommends \
    && rm -rf /var/lib/apt/lists/*

COPY --from=build /usr/local/bin/node /usr/local/bin/node
RUN node --version && test "$(node --version)" = "v24.24.0"

WORKDIR /app

# `next start` reads package.json, next.config.mjs, .next and public. The app also
# reads `content` and public/versions.json from disk, relative to the working
# directory (src/lib/content.ts, src/lib/built-versions.ts), so both paths must
# stay where they are.
COPY package.json next.config.mjs ./
COPY --from=prod-deps /app/node_modules ./node_modules
COPY --from=build /app/public ./public
COPY --from=build /app/content ./content
COPY --from=build /app/.next ./.next

ENV NODE_ENV=production \
    PORT=3000

EXPOSE 3000

# What `pnpm start` runs (`next start`), without pnpm. Next reads PORT itself.
CMD ["node", "node_modules/next/dist/bin/next", "start"]
