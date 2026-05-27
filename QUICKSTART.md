# RankForge Backend - Quick Start Guide

## 30-Second Setup (Docker)

```bash
# 1. Copy environment template
cp apps/backend/.env.example apps/backend/.env

# 2. Start all services (PostgreSQL, Redis, Backend)
docker-compose up -d

# 3. Wait for services to be healthy (~10 seconds)
docker-compose ps

# 4. Access API documentation
open http://localhost:3001/api/docs

# 5. Health check
curl http://localhost:3001/api/health
```

## 5-Minute Setup (Local)

### Prerequisites
- Node.js 18+
- PostgreSQL 16+
- Redis 7+
- npm/pnpm/yarn

### Steps

```bash
# 1. Install dependencies
npm install

# 2. Create environment file
cp apps/backend/.env.example apps/backend/.env

# 3. Update DATABASE_URL in .env
# Example: postgresql://user:password@localhost:5432/rankforge

# 4. Run database migrations
npm run backend:migrate

# 5. Seed initial data (roles, feature flags)
npm run backend:seed

# 6. Start development server
npm run backend:dev

# 7. Visit http://localhost:3001/api/docs
```

## Testing the API

### 1. Register a New User

```bash
curl -X POST http://localhost:3001/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "SecurePass123!",
    "firstName": "John",
    "lastName": "Doe"
  }'
```

**Response**:
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "test@example.com",
      "firstName": "John",
      "lastName": "Doe"
    },
    "accessToken": "eyJhbGc...",
    "refreshToken": "eyJhbGc...",
    "expiresIn": 900
  }
}
```

### 2. Login

```bash
curl -X POST http://localhost:3001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "SecurePass123!"
  }'
```

Save the `accessToken` for subsequent requests.

### 3. Create Organization

```bash
curl -X POST http://localhost:3001/api/v1/organizations \
  -H "Authorization: Bearer <accessToken>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "My Company",
    "slug": "my-company",
    "description": "My awesome company"
  }'
```

### 4. Create Workspace

```bash
curl -X POST http://localhost:3001/api/v1/workspaces \
  -H "Authorization: Bearer <accessToken>" \
  -H "Content-Type: application/json" \
  -d '{
    "organizationId": "<organizationId>",
    "name": "Production",
    "description": "Production workspace"
  }'
```

### 5. Generate API Key

```bash
curl -X POST http://localhost:3001/api/v1/api-keys \
  -H "Authorization: Bearer <accessToken>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Production API Key",
    "workspaceId": "<workspaceId>"
  }'
```

Save the `key` for API authentication.

### 6. Use API Key

```bash
# Use as Bearer token
curl -X GET http://localhost:3001/api/v1/organizations \
  -H "Authorization: Bearer rk_<key>"

# Or use X-API-Key header
curl -X GET http://localhost:3001/api/v1/organizations \
  -H "X-API-Key: rk_<key>"
```

## Available Commands

```bash
# Backend development
npm run backend:dev          # Start dev server with hot reload
npm run backend:build        # Build for production
npm run backend:start        # Run production build

# Database
npm run backend:migrate      # Run pending migrations
npm run backend:seed         # Seed initial data

# Docker
docker-compose up -d         # Start all services
docker-compose down          # Stop all services
docker-compose logs -f       # View logs

# Root project
npm run dev                  # Start frontend + backend
npm run lint                 # Run linter
npm run format               # Format code
```

## Environment Variables

### Required

```
DATABASE_URL=postgresql://user:password@host:5432/rankforge
REDIS_URL=redis://localhost:6379
JWT_SECRET=your_secret_key_change_in_production
JWT_REFRESH_SECRET=your_refresh_secret_key_change_in_production
```

### Optional

```
NODE_ENV=development
PORT=3001
JWT_EXPIRATION_TIME=15m
JWT_REFRESH_EXPIRATION_TIME=7d
FRONTEND_URL=http://localhost:3000
CORS_ORIGINS=http://localhost:3000
LOG_LEVEL=debug
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

## API Documentation

Visit `http://localhost:3001/api/docs` for interactive Swagger API documentation.

### Main Endpoints

**Auth**:
- `POST /api/v1/auth/register` - Register user
- `POST /api/v1/auth/login` - Login
- `POST /api/v1/auth/refresh-token` - Refresh access token

**Organizations**:
- `POST /api/v1/organizations` - Create organization
- `GET /api/v1/organizations` - List organizations
- `GET /api/v1/organizations/:id` - Get organization

**Workspaces**:
- `POST /api/v1/workspaces` - Create workspace
- `GET /api/v1/workspaces` - List workspaces
- `GET /api/v1/workspaces/:id` - Get workspace

**Users**:
- `GET /api/v1/users` - List users
- `GET /api/v1/users/:id` - Get user
- `PUT /api/v1/users/:id` - Update user

**API Keys**:
- `POST /api/v1/api-keys` - Generate API key
- `GET /api/v1/api-keys` - List API keys
- `DELETE /api/v1/api-keys/:id` - Revoke key

See [Backend README](./apps/backend/README.md) for complete endpoint list.

## Troubleshooting

### Port Already in Use

```bash
# Find process on port 3001
lsof -i :3001

# Kill process
kill -9 <PID>
```

### Database Connection Error

```bash
# Check PostgreSQL is running
psql postgres://user:password@localhost:5432/rankforge

# Verify DATABASE_URL in .env is correct
```

### Redis Connection Error

```bash
# Check Redis is running
redis-cli ping
# Should return: PONG
```

### Dependency Issues

```bash
# Clear npm cache and reinstall
rm -rf node_modules package-lock.json
npm install --legacy-peer-deps
```

## Architecture

```
RankForge Backend
├── Monorepo
│   ├── apps/backend      # NestJS application
│   └── libs/shared       # Shared types
├── Database: PostgreSQL
├── Cache: Redis
└── Queue: BullMQ (ready for Phase 2)
```

### Database Models

13 core models for enterprise multi-tenancy:
- User, Organization, Workspace, Team
- Role, Permission, UserRole
- Session, APIKey, AuditLog
- FeatureFlag, Notification, UserPreferences

### Authentication

Two authentication methods:
1. **JWT**: Email/password login with tokens
2. **API Key**: For server-to-server communication

### Authorization

Role-based access control (RBAC) with:
- 5 predefined roles
- 40+ permissions
- Dual-level scoping (org + workspace)
- Permission guards on routes

## Next Steps

1. **Customize Environment**
   - Set strong JWT secrets
   - Configure email service
   - Setup CORS origins

2. **Frontend Integration**
   - Create React/Vue app
   - Implement auth flow
   - Build UI components

3. **Production Deployment**
   - Configure PostgreSQL backups
   - Setup Redis replication
   - Deploy to cloud (AWS, GCP, Azure)

4. **Phase 2 Features**
   - Implement AI content generation
   - Add web crawler
   - Build workflow engine
   - Create advanced analytics

## Support

- See [Backend README](./apps/backend/README.md) for detailed documentation
- Check [Implementation Summary](./BACKEND_IMPLEMENTATION.md) for architecture details
- Review endpoint docs at `http://localhost:3001/api/docs`

## License

Proprietary - RankForge
