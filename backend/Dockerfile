FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production
# Placeholder so `prisma generate` passes schema validation at build time.
# Render injects the real DATABASE_URL at runtime (env vars override image ENV).
ENV DATABASE_URL="postgresql://build:build@localhost:5432/build?schema=public"

COPY package*.json ./
RUN npm ci --omit=dev || npm install --omit=dev

COPY prisma ./prisma
RUN npx prisma generate

COPY src ./src

EXPOSE 4000
CMD ["sh", "-c", "npx prisma migrate deploy && (node prisma/seed.js || true) && node src/server.js"]
