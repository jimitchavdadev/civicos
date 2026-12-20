# Development and Setup — CivicOS: Municipal Operations Platform (U01)

**Verification Status:** `IMPLEMENTED AND VERIFIED`

## 1. Environment Variables (`.env.example`)
- `POSTGRES_USER`
- `POSTGRES_PASSWORD`
- `POSTGRES_DB`
- `DATABASE_URL`
- `REDIS_HOST`
- `REDIS_PORT`
- `PORT`
- `JWT_SECRET`
- `JWT_EXPIRES_IN`
- `OTEL_SERVICE_NAME`
- `CORS_ORIGIN`
- `NEXT_PUBLIC_API_URL`
- `NEXT_PUBLIC_APP_NAME`

## 2. Setup Instructions (from `README.md`)
# CivicOS: Municipal Operations Platform

CivicOS is a production-grade municipal operations and public service accountability platform. It gives residents a unified intake and status-tracking portal while equipping municipal triage officers, department supervisors, and field contractors with spatial routing, automated SLA escalation timers, work-order dispatch, and department performance scorecards.

## Problem & Solution

Municipalities often manage public service requests across disconnected forms, spreadsheets, and email chains—making it impossible to enforce SLAs, route issues by geographic ward, or prove work completion to residents.

CivicOS unifies the full lifecycle:
1. **Citizen Portal & Geotagged Intake**: Residents submit categorized, severity-rated, MapLibre-geotagged requests without requiring an account, receiving a public tracking code (`CIV-YYYY-NNNN`).
2. **PostGIS Spatial Routing**: Each request's coordinates are indexed as `geometry(Point, 4326)` and matched against municipal `Ward` polygons via `ST_Contains`, while category rules auto-route cases to the responsible department and compute severity-adjusted SLA deadlines.
3. **SLA Breach Engine & Escalation**: A scheduled background worker evaluates overdue active cases, increments escalation levels, updates status to `ESCALATED`, and records an immutable public `CaseEvent`.
4. **Work-Order Dispatch & Field Closure**: Triage officers and supervisors assign vetted contractors; contractors update field progress (`ON_SITE` -> `COMPLETED`) with resolution notes that transition the parent case to `RESOLVED`.
5. **Public Transparency & Accountability**: Public tracking redacts reporter PII (`reporterEmail`) while exposing the full audit timeline, live map, and department SLA compliance metrics.

## Tech Stack

- **Frontend**: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, MapLibre GL JS
- **Backend**: NestJS 11, TypeScript, Prisma ORM, PostgreSQL 16 + PostGIS 3.4, Redis 7
- **Observability & Security**: OpenTelemetry Node SDK, Correlation-ID logging, Helmet, Throttler rate limiting, JWT + RBAC guards, DTO `class-validator`
- **Testing**: Jest, Supertest, Vitest, Testing Library, Playwright

## Quick Start

```bash
# 1. Configure environment
cp .env.example .env
cp .env.example backend/.env

# 2. Start PostgreSQL (PostGIS) and Redis
docker compose -f docker-compose.yml -f docker-compose.host.yml up -d --wait

# 3. Run migrations, seed demo data, and start backend (port 14101)
cd backend
npm install
npx prisma generate
npx prisma migrate deploy
npm run prisma:seed
npm run start:dev

# 4. Start frontend (port 13101) in a separate terminal
cd frontend
npm install
npm run dev
```

Visit `http://localhost:13101` for the public portal and `http://localhost:14101/api/docs` for Swagger OpenAPI documentation.

