FROM node:20-bullseye
WORKDIR /app

# Copy dependency manifests first for better layer caching
COPY package.json package-lock.json ./

# Install all dependencies including optional ones (needed for Rollup native bindings required by Vite)
RUN npm install

# Copy the rest of the source code
COPY . .

# Build the production assets
RUN npm run build

EXPOSE 5173

# Serve the built app with Vite preview
CMD ["npm", "run", "start"]
