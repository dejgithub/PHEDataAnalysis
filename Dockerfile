# Root dispatcher Dockerfile (safety net).
# Builds the API by default; pass --build-arg SERVICE=web for the frontend.
# Render services normally use backend/Dockerfile and frontend/Dockerfile directly.

ARG SERVICE=api

############################ API ############################
FROM node:20-bookworm-slim AS api
WORKDIR /app
ENV NODE_ENV=production
# OpenSSL required by Prisma engines on Debian slim
RUN apt-get update -y && apt-get install -y --no-install-recommends openssl && rm -rf /var/lib/apt/lists/*
# Placeholder so `prisma generate` passes schema validation at build time.
# Render injects the real DATABASE_URL at runtime (env vars override image ENV).
ENV DATABASE_URL="postgresql://build:build@localhost:5432/build?schema=public"
COPY backend/package*.json ./
RUN npm ci --omit=dev || npm install --omit=dev
COPY backend/prisma ./prisma
RUN npx prisma generate
COPY backend/src ./src
EXPOSE 4000
CMD ["sh", "-c", "npx prisma migrate deploy && (node prisma/seed.js || true) && node src/server.js"]

############################ WEB deps ############################
FROM node:20-alpine AS web-deps
WORKDIR /fe
COPY frontend/package*.json ./
RUN npm ci || npm install

############################ WEB build ############################
FROM node:20-alpine AS web-build
WORKDIR /fe
COPY --from=web-deps /fe/node_modules ./node_modules
COPY frontend/ .
ARG NEXT_PUBLIC_API_URL=https://phe-api.onrender.com
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

############################ WEB run ############################
FROM node:20-alpine AS web
WORKDIR /fe
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0
COPY --from=web-build /fe/.next/standalone ./
COPY --from=web-build /fe/.next/static ./.next/static
COPY --from=web-build /fe/public ./public
EXPOSE 3000
# Write runtime config from env var, then start the standalone server.
CMD ["sh", "-c", "mkdir -p public && printf 'window.__ENV={NEXT_PUBLIC_API_URL:\"%s\"};' \"$NEXT_PUBLIC_API_URL\" > public/env.js && node server.js"]

############################ selector ############################
FROM ${SERVICE}
