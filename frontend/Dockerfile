FROM node:20-bullseye
WORKDIR /app

# Copy dependency manifests first for better layer caching
COPY package.json package-lock.json ./

# Install all dependencies including optional ones (needed for Rollup native bindings required by Vite)
RUN npm install

# Copy the rest of the source code
COPY . .

# For container networking to backend, run Vite dev server (supports proxy)
EXPOSE 5173
CMD ["npm", "run", "dev"]
