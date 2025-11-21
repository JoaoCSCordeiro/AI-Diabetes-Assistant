FROM node:20-bullseye AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN rm -rf node_modules && npm ci

FROM node:20-bullseye AS dev
WORKDIR /app
COPY --link --from=deps /app/node_modules ./node_modules
COPY . .
EXPOSE 5173
CMD ["npm", "run", "dev"]
