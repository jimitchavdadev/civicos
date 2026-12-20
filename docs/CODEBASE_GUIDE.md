# Codebase Guide — CivicOS: Municipal Operations Platform (U01)

**Verification Status:** `IMPLEMENTED AND VERIFIED`

## 1. Directory & File Inventory
Total tracked source/config files (excluding `node_modules`, `.next`, `.git`, build caches): **122**

```text
.dockerignore
.env
.env.example
.gitignore
API.md
CHANGELOG.md
DATABASE.md
DECISIONS.md
DEPLOYMENT.md
DEVELOPMENT.md
Makefile
PROJECT_STATUS.md
README.md
ROADMAP.md
SYSTEM_DESIGN.md
TESTING.md
docker-compose.host.yml
docker-compose.yml
backend/.env
backend/Dockerfile
backend/nest-cli.json
backend/package-lock.json
backend/package.json
backend/tsconfig.build.json
backend/tsconfig.json
backend/prisma/schema.prisma
backend/prisma/seed.ts
backend/prisma/migrations/migration_lock.toml
backend/prisma/migrations/20261220063834_init/migration.sql
backend/src/app.module.ts
backend/src/main.ts
backend/src/analytics/analytics.controller.ts
backend/src/analytics/analytics.module.ts
backend/src/analytics/analytics.service.ts
backend/src/auth/auth.controller.ts
backend/src/auth/auth.module.ts
backend/src/auth/auth.service.ts
backend/src/auth/jwt.strategy.ts
backend/src/auth/dto/login.dto.ts
backend/src/auth/dto/register.dto.ts
backend/src/common/decorators/current-user.decorator.ts
backend/src/common/decorators/roles.decorator.ts
backend/src/common/filters/http-exception.filter.ts
backend/src/common/guards/jwt-auth.guard.ts
backend/src/common/guards/roles.guard.ts
backend/src/common/interceptors/logging.interceptor.ts
backend/src/config/env.config.ts
backend/src/departments/departments.controller.ts
backend/src/departments/departments.module.ts
backend/src/departments/departments.service.ts
backend/src/health/health.controller.ts
backend/src/health/health.module.ts
backend/src/prisma/prisma.module.ts
backend/src/prisma/prisma.service.ts
backend/src/redis/redis.module.ts
backend/src/redis/redis.service.ts
backend/src/requests/requests.controller.ts
backend/src/requests/requests.module.ts
backend/src/requests/requests.repository.ts
backend/src/requests/requests.service.ts
backend/src/requests/routing.service.ts
backend/src/requests/dto/create-request.dto.ts
backend/src/requests/dto/query-requests.dto.ts
backend/src/requests/dto/update-request.dto.ts
backend/src/sla/sla.controller.ts
backend/src/sla/sla.module.ts
backend/src/sla/sla.scheduler.ts
backend/src/sla/sla.service.ts
backend/src/telemetry/otel.ts
backend/src/work-orders/work-orders.controller.ts
backend/src/work-orders/work-orders.module.ts
backend/src/work-orders/work-orders.service.ts
backend/src/work-orders/dto/assign-contractor.dto.ts
backend/src/work-orders/dto/update-work-order.dto.ts
backend/test/jest-e2e.json
backend/test/jest-unit.json
backend/test/integration/requests.e2e-spec.ts
backend/test/integration/workflow.e2e-spec.ts
backend/test/unit/auth.service.spec.ts
backend/test/unit/routing.service.spec.ts
... (42 more files)
```

## 2. Entry Points & Key Files
- **Frontend entry/pages:**
- `frontend/src/app/page.tsx`
- `frontend/src/app/analytics/page.tsx`
- `frontend/src/app/contractor/page.tsx`
- `frontend/src/app/login/page.tsx`
- `frontend/src/app/operations/page.tsx`
- `frontend/src/app/report/page.tsx`
- `frontend/src/app/track/page.tsx`
- **Test suites:**
- `backend/test/unit/auth.service.spec.ts`
- `backend/test/unit/routing.service.spec.ts`
- `backend/test/unit/sla.service.spec.ts`
- `frontend/e2e/civicos.spec.ts`
- `frontend/src/tests/setup.ts`
- `frontend/src/tests/unit/StatusBadge.test.tsx`
- `frontend/src/tests/unit/format.test.ts`

## 3. Dependency Management
- **Backend packages:** @nestjs/common, @nestjs/core, @nestjs/jwt, @nestjs/passport, @nestjs/platform-express, @nestjs/schedule, @nestjs/swagger, @nestjs/testing, @nestjs/throttler, @opentelemetry/api, @opentelemetry/sdk-node, @prisma/client, @types/bcryptjs, @types/express, @types/jest, @types/node, @types/passport-jwt, @types/supertest, bcryptjs, class-transformer, class-validator, helmet, ioredis, passport, passport-jwt
- **Frontend packages:** @playwright/test, @tailwindcss/postcss, @testing-library/jest-dom, @testing-library/react, @types/node, @types/react, @types/react-dom, jsdom, maplibre-gl, next, react, react-dom, tailwindcss, typescript, vitest
