# Pin to specific Node.js LTS version for reproducible builds.
# Update periodically: https://nodejs.org/en/about/releases/
FROM node:22.22.3-alpine AS base

# ─── Dependencies ─────────────────────────────────────────
FROM base AS deps
# libc6-compat: glibc compat for prebuilt binaries
# python3, make, g++: fallback compilation for sharp on musl
RUN apk add --no-cache libc6-compat python3 make g++
RUN corepack enable && corepack prepare pnpm@10.34.6 --activate
WORKDIR /app

COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile --prod=false

# ─── Build ────────────────────────────────────────────────
FROM base AS builder
RUN corepack enable && corepack prepare pnpm@10.34.6 --activate
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production

RUN pnpm build

# Bundle migrate and seed scripts to standalone JS (esbuild ships with Next.js)
RUN pnpm exec esbuild src/lib/db/migrate.ts src/lib/db/seed.ts \
  --bundle --platform=node --outdir=dist/scripts \
  --external:postgres

# ─── Production ───────────────────────────────────────────
FROM base AS runner
WORKDIR /app

ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copy built output
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

# Copy DB migration SQL files + compiled migrate/seed scripts
COPY --from=builder /app/src/lib/db/migrations ./src/lib/db/migrations
COPY --from=builder --chown=nextjs:nodejs /app/dist/scripts ./scripts

# Copy entrypoint
COPY --chown=nextjs:nodejs docker-entrypoint.sh ./
RUN chmod +x docker-entrypoint.sh

# Create avatar + post-image upload directories. Both must be mounted as
# persistent volumes in production (see docker-compose.prod.yml) — otherwise
# user-uploaded media is lost on every container replacement. For multi-replica
# deployments use UPLOAD_PROVIDER=s3 and an S3-compatible bucket instead.
RUN mkdir -p /app/public/avatars /app/public/uploads /app/uploads \
  && chown nextjs:nodejs /app/public/avatars /app/public/uploads /app/uploads

USER nextjs

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

ENTRYPOINT ["./docker-entrypoint.sh"]
