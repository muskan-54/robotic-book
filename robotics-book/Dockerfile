# Multi-stage build for Robotics Book unified server
# Stage 1: Build Docusaurus static site and Node.js backend

FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy source files
COPY . .

# Build Docusaurus static site
RUN npm run build:docs

# Build TypeScript backend
RUN npm run build:backend

# Stage 2: Runtime - serve both static files and API

FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install production dependencies only
RUN npm ci --only=production

# Copy built files from builder
COPY --from=builder /app/build ./build
COPY --from=builder /app/backend/dist ./backend/dist
COPY --from=builder /app/.env ./.env

# Create app user for security
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nodejs -u 1001

USER nodejs

# Expose port 3000
EXPOSE 3000

# Health check
HEALTHCHECK --interval=10s --timeout=5s --retries=5 \
  CMD node -e "require('http').get('http://localhost:3000/health', (r) => {if (r.statusCode !== 200) throw new Error(r.statusCode)})"

# Start the unified server
CMD ["node", "backend/dist/server.js"]
