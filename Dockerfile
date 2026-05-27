# Build stage
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files
COPY package.json package-lock.json ./
COPY apps/backend/package.json ./apps/backend/

# Install dependencies
RUN npm ci

# Copy source code
COPY . .

# Build backend
WORKDIR /app/apps/backend
RUN npm run build

# Production stage
FROM node:20-alpine

WORKDIR /app

# Install only production dependencies
COPY package.json package-lock.json ./
COPY apps/backend/package.json ./apps/backend/

RUN npm ci --omit=dev

# Copy built application from builder
COPY --from=builder /app/apps/backend/dist ./apps/backend/dist
COPY --from=builder /app/apps/backend/prisma ./apps/backend/prisma
COPY --from=builder /app/apps/backend/node_modules ./apps/backend/node_modules

# Copy environment template
COPY apps/backend/.env.example ./apps/backend/.env

EXPOSE 3001

WORKDIR /app/apps/backend

CMD ["node", "dist/main.js"]
