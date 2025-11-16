# ============================
# Stage 1 — Build Stage
# ============================
FROM node:22-alpine AS builder

WORKDIR /app

# Copy dependency files
COPY package*.json ./

# Install all deps (needed for esbuild)
RUN npm install

# Copy source code
COPY . .

# Build TypeScript → JS (ESM)
RUN npm run build

# ============================
# Stage 2 — Runtime Stage
# ============================
FROM node:22-alpine AS runner

WORKDIR /app

# Copy package manifests
COPY package*.json ./

# Install only production deps
RUN npm install --omit=dev

# Bring over compiled output
COPY --from=builder /app/dist ./dist

# Copy environment file if present (safe fallback)
# This won't fail even if .env doesn't exist
RUN if [ -f .env ]; then cp .env .; fi

# Expose backend port (PORT=3001)
EXPOSE 5000

# Set production environment
ENV NODE_ENV=production

# Launch the server
CMD ["node", "dist/index.js"]
