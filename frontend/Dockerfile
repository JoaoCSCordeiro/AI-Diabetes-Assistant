FROM node:20-bullseye AS deps
WORKDIR /app
COPY package.json package-lock.json ./
# Clean install per lockfile then enforce esbuild 0.25.12 explicitly (overrides stale lock mismatch)
RUN rm -rf node_modules && npm ci && npm install esbuild@0.25.12 --save-dev --save-exact

FROM node:20-bullseye AS dev
WORKDIR /app
COPY --link --from=deps /app/node_modules ./node_modules
COPY . .
EXPOSE 5173
CMD ["npm", "run", "dev"]
