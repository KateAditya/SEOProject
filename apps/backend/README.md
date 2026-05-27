# RankForge Backend

Enterprise-grade NestJS backend with PostgreSQL, Redis, and comprehensive RBAC system.

## Project Structure

```
apps/backend/
├── src/
│   ├── common/
│   │   ├── config/          # Configuration management
│   │   ├── decorators/      # Custom decorators (@CurrentUser, @RequirePermission, etc.)
│   │   ├── filters/         # Global exception filters
│   │   ├── interceptors/    # Response interceptors
│   │   ├── logger/          # Logging service
│   │   ├── prisma/          # Prisma ORM setup
│   │   ├── redis/           # Redis client setup
│   │   └── controllers/     # Health check endpoints
│   ├── modules/
│   │   ├── auth/            # Authentication & JWT
│   │   ├── users/           # User management
│   │   ├── organizations/   # Organization management
│   │   ├── workspaces/      # Workspace management
│   │   ├── roles/           # RBAC roles & permissions
│   │   ├── api-keys/        # API key management
│   │   ├── feature-flags/   # Feature flag system
│   │   ├── notifications/   # Notification system
│   │   └── user-preferences/# User preferences
│   ├── app.module.ts        # Root module
│   └── main.ts              # Application entry point
├── prisma/
│   ├── schema.prisma        # Database schema
│   └── migrations/          # Prisma migrations
├── .env.example             # Environment variables template
└── package.json             # Backend dependencies
```

## Database Schema

### Core Models
- **User**: User accounts with authentication
- **Organization**: Multi-tenant container
- **Workspace**: Isolated working environments
- **Team**: Team management within workspace
- **Role**: RBAC roles (Super Admin, Admin, Manager, Team Member, Viewer)
- **Permission**: Fine-grained permissions
- **UserRole**: User-to-role assignment with scoping
- **Session**: Active JWT sessions
- **APIKey**: API key management

### SaaS Features
- **FeatureFlag**: Enterprise feature gating
- **Notification**: Audit events, workflow updates, billing alerts
- **UserPreferences**: Dashboard personalization, onboarding state

### Infrastructure
- **AuditLog**: Complete audit trail
- **WorkspaceMember**: Workspace membership with roles
- **OrganizationMember**: Organization membership with roles

## Authentication

### JWT Flow
1. User registers/logs in → receives access & refresh tokens
2. Access token (15m default) used for API requests
3. Refresh token (7d default) used to get new access token
4. Tokens stored with rotation for security

### API Key Authentication
- Generate API keys in dashboard
- Use `Authorization: Bearer <api_key>` or `X-API-Key: <api_key>`
- Keys are SHA-256 hashed in database
- Last used timestamp tracked for security audit

### RBAC System
- **Organization-level roles**: Global organization access
- **Workspace-level roles**: Workspace-specific permissions
- **Permission matching**: Wildcard support (`organization:*`, `workspace:*`)
- **Guard-based enforcement**: `@RequirePermission('resource:action')`

## Available Endpoints

### Auth
- `POST /api/v1/auth/register` - User registration
- `POST /api/v1/auth/login` - User login
- `POST /api/v1/auth/refresh-token` - Refresh access token
- `POST /api/v1/auth/logout` - Logout
- `POST /api/v1/auth/verify-email` - Verify email
- `POST /api/v1/auth/request-password-reset` - Request password reset

### Users
- `GET /api/v1/users` - List users (with RBAC filtering)
- `GET /api/v1/users/:id` - Get user details
- `PUT /api/v1/users/:id` - Update user
- `POST /api/v1/users/:id/change-password` - Change password

### Organizations
- `POST /api/v1/organizations` - Create organization
- `GET /api/v1/organizations` - List user's organizations
- `GET /api/v1/organizations/:id` - Get organization details
- `PUT /api/v1/organizations/:id` - Update organization
- `DELETE /api/v1/organizations/:id` - Delete organization
- `POST /api/v1/organizations/:id/invite-user` - Invite user
- `GET /api/v1/organizations/:id/members` - List members
- `PUT /api/v1/organizations/:id/members/:userId` - Update member role

### Workspaces
- `POST /api/v1/workspaces` - Create workspace
- `GET /api/v1/workspaces` - List workspaces
- `GET /api/v1/workspaces/:id` - Get workspace details
- `PUT /api/v1/workspaces/:id` - Update workspace
- `DELETE /api/v1/workspaces/:id` - Delete workspace
- `GET /api/v1/workspaces/:id/members` - Get members
- `POST /api/v1/workspaces/:id/invite` - Invite member
- `GET /api/v1/workspaces/:id/quotas` - Get AI usage quotas
- `PUT /api/v1/workspaces/:id/quotas` - Update quotas

### Roles & Permissions
- `GET /api/v1/roles` - List roles
- `GET /api/v1/roles/:id` - Get role details
- `GET /api/v1/roles/:id/permissions` - Get permissions
- `GET /api/v1/roles/:id/members` - Get members with role

### API Keys
- `POST /api/v1/api-keys` - Generate API key
- `GET /api/v1/api-keys` - List API keys
- `DELETE /api/v1/api-keys/:id` - Revoke API key

### Feature Flags
- `GET /api/v1/feature-flags` - List flags
- `GET /api/v1/feature-flags/:id` - Get flag details
- `POST /api/v1/feature-flags/:key/evaluate` - Evaluate flag

### Notifications
- `GET /api/v1/notifications` - List notifications
- `GET /api/v1/notifications/unread/count` - Get unread count
- `GET /api/v1/notifications/:id` - Get notification
- `PATCH /api/v1/notifications/:id` - Mark as read
- `GET /api/v1/notifications/preferences` - Get preferences
- `PUT /api/v1/notifications/preferences` - Update preferences

### User Preferences
- `GET /api/v1/user-preferences/:workspaceId` - Get preferences
- `PUT /api/v1/user-preferences/:workspaceId` - Update preferences
- `GET /api/v1/user-preferences/:workspaceId/dashboard-config` - Get dashboard config

## Local Development

### Prerequisites
- Node.js 18+
- Docker & Docker Compose
- PostgreSQL 16 (or use Docker)
- Redis 7 (or use Docker)

### Setup with Docker Compose

```bash
# 1. Create .env file
cp apps/backend/.env.example apps/backend/.env

# 2. Start services
docker-compose up -d

# 3. Run migrations
npm run backend:migrate

# 4. Access backend at http://localhost:3001
# 5. API docs at http://localhost:3001/api/docs
```

### Setup without Docker

```bash
# 1. Install dependencies
npm install

# 2. Create .env file
cp apps/backend/.env.example apps/backend/.env

# 3. Update DATABASE_URL in .env to your PostgreSQL instance

# 4. Run migrations
npm run backend:migrate

# 5. Start development server
npm run backend:dev
```

### Seeding Database

```bash
# Seed predefined roles and feature flags
npm run backend:seed
```

## Environment Variables

See `.env.example` for all required variables:

```
NODE_ENV=development
PORT=3001
DATABASE_URL=postgresql://user:password@localhost:5432/rankforge
REDIS_URL=redis://localhost:6379
JWT_SECRET=your_jwt_secret
JWT_REFRESH_SECRET=your_refresh_secret
JWT_EXPIRATION_TIME=15m
JWT_REFRESH_EXPIRATION_TIME=7d
FRONTEND_URL=http://localhost:3000
CORS_ORIGINS=http://localhost:3000
```

## Build & Deploy

### Build for Production
```bash
npm run backend:build
```

### Docker Image
```bash
# Build image
docker build -t rankforge-backend:latest .

# Run container
docker run -p 3001:3001 --env-file apps/backend/.env rankforge-backend:latest
```

## Architecture Highlights

### Multi-Tenancy
- Organization → Workspace → Resources hierarchy
- Scoped RBAC at both levels
- Tenant-aware query system enforcing workspace isolation

### Security
- JWT with refresh token rotation
- API key SHA-256 hashing
- Password hashing with bcrypt
- Comprehensive audit logging
- Rate limiting on all endpoints
- CORS configuration

### Performance
- Redis caching layer
- BullMQ for background jobs
- Database query optimization
- Connection pooling

### Extensibility
- Modular architecture
- Service/repository pattern
- Custom decorators for common concerns
- Guard-based permission enforcement

## Prepared for Phase 2

The backend is architected to seamlessly integrate:
- **AI Systems**: Content generation, NLP, ML models
- **Web Crawler**: Content discovery and analysis
- **Content Generator**: AI-powered content creation
- **Workflow Engine**: Complex task orchestration
- **Analytics**: Advanced reporting and insights

## Testing

```bash
# Run tests
npm run backend:test

# Run tests with coverage
npm run backend:test:cov

# Watch mode
npm run backend:test:watch
```

## Contributing

1. Create feature branch from `develop`
2. Follow NestJS best practices
3. Add/update tests for new features
4. Update documentation

## Support

For issues, questions, or feature requests, please open a GitHub issue or contact the development team.
