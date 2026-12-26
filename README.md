# CivicOS — Municipal Operations & 311 Dispatch Platform

![NestJS](https://img.shields.io/badge/NestJS-11-E0234E?logo=nestjs&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-15.5-000000?logo=nextdotjs&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL%20%2B%20PostGIS-16-4169E1?logo=postgresql&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-6.5-2D3748?logo=prisma&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-7-DC382D?logo=redis&logoColor=white)

CivicOS is a full-stack municipal service request (311), PostGIS spatial ward routing, SLA escalation, and contractor work-order dispatch platform built with NestJS 11, Prisma 6, PostgreSQL/PostGIS, Redis, OpenTelemetry, and Next.js 15.

## Table of Contents

- [Real-World Problem & Value Proposition](#real-world-problem--value-proposition)
- [Key Capabilities](#key-capabilities)
- [Application Screenshots](#application-screenshots)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Major Workflows](#major-workflows)
- [Database & Data Model](#database--data-model)
- [API Overview](#api-overview)
- [Authentication & Security](#authentication--security)
- [Project Structure](#project-structure)
- [Local Setup & Running](#local-setup--running)
- [Automated Tests & Verification](#automated-tests--verification)
- [Limitations & Roadmap](#limitations--roadmap)
- [Documentation Index](#documentation-index)

## Real-World Problem & Value Proposition

Municipal 311 systems often lose accountability between citizen intake, department routing, SLA deadlines, and external contractor execution. CivicOS resolves the municipal ward via PostGIS `ST_Contains`, routes to the responsible department, computes severity-weighted SLA due dates, automatically escalates overdue cases, and maintains a public/internal `CaseEvent` timeline.

## Key Capabilities

- **Public Issue Intake & PostGIS Ward Routing**: Citizens submit geotagged requests (`/report`) via MapLibre picker; backend resolves `Ward` polygon (`ST_Contains`), assigns `Department`, and generates `CIV-YYYY-NNNN` tracking codes.
- **Public Board & Case Tracking**: Interactive public board (`/`) and tracking lookup (`/track`) that redacts reporter email addresses while showing full `CaseEvent` history.
- **Operations Triage & SLA Escalation**: Staff console (`/operations`) with status/category filters, SLA evaluation (`POST /api/v1/sla/evaluate`), and contractor work-order assignment.
- **Contractor Execution Queue**: Contractors view own assigned jobs (`/contractor`) and update status (`ACCEPTED -> ON_SITE -> COMPLETED`), syncing parent `ServiceRequest` status.
- **SLA Scorecard Analytics**: Redis-cached analytics summary (`/analytics`) with department breakdown and SLA compliance metrics.

## Application Screenshots

| Public Board & Map | Report Issue (Geotagged) |
|---|---|
| ![CivicOS Public Board](docs/assets/screenshots/dashboard.png) | ![CivicOS Report Issue](docs/assets/screenshots/report-issue.png) |

| Staff Operations Console | SLA Analytics Scorecard | Mobile View (`375px`) |
|---|---|---|
| ![CivicOS Operations](docs/assets/screenshots/operations-console.png) | ![CivicOS Analytics](docs/assets/screenshots/analytics-overview.png) | ![CivicOS Mobile](docs/assets/screenshots/mobile-dashboard.png) |

| Screenshot | What It Demonstrates | Linked Verification |
|---|---|---|
| `docs/assets/screenshots/dashboard.png` | Public service request board and MapLibre view | `frontend/e2e/run-e2e.mjs` (desktop `1280x800`) |
| `docs/assets/screenshots/report-issue.png` | Geotagged citizen issue submission form | `frontend/e2e/run-e2e.mjs` (`/report` flow) |
| `docs/assets/screenshots/operations-console.png` | Authenticated Triage Officer operations queue | `frontend/e2e/run-e2e.mjs` (`/login` -> `/operations`) |
| `docs/assets/screenshots/analytics-overview.png` | Redis-cached SLA scorecard analytics | `frontend/e2e/run-e2e.mjs` (`/analytics`) |
| `docs/assets/screenshots/tablet-dashboard.png` | Responsive tablet layout (`lg:` nav drawer) | `frontend/e2e/run-e2e.mjs` (tablet `768x1024`) |
| `docs/assets/screenshots/mobile-dashboard.png` | Responsive mobile layout with zero horizontal overflow | `frontend/e2e/run-e2e.mjs` (mobile `375x812`) |

## Technology Stack

- **Backend**: NestJS 11, Prisma 6.5, TypeScript 5.8, Passport JWT, `bcryptjs`, Helmet, `@nestjs/throttler`, `@nestjs/schedule`, `@nestjs/swagger`, OpenTelemetry SDK, `ioredis`
- **Frontend**: Next.js 15.5 (App Router), React 19, TypeScript, Tailwind CSS, MapLibre GL, Vitest
- **Datastores**: PostgreSQL 16 + PostGIS 3.4 (`15501`), Redis 7 (`16401`)

## System Architecture

```mermaid
flowchart LR
    User["Citizen / Staff Browser (Next.js 15 :13101)"] -->|REST + JWT| API["NestJS API (:14101)"]
    API --> PG["PostgreSQL + PostGIS (:15501)"]
    API --> Redis["Redis Cache (:16401)"]
    API --> OTEL["OpenTelemetry Tracing"]
```

## Major Workflows

1. **Citizen Intake -> Track**: Citizen submits `/report` -> `POST /api/v1/requests/public` -> PostGIS `ST_Contains` ward lookup + SLA calculation -> tracked at `/track`.
2. **Triage -> Contractor -> Resolution**: Triage Officer assigns contractor (`POST /api/v1/work-orders`) -> Contractor marks `ON_SITE` / `COMPLETED` (`PATCH /api/v1/work-orders/:id`) -> Request transitions to `RESOLVED`; terminal states (`CLOSED`, `REJECTED`, `COMPLETED`, `CANCELLED`) are guarded with `409 Conflict`.

## Database & Data Model

- `Department`, `Ward` (`geometry(Polygon, 4326)`), `User` (5 roles: `CITIZEN`, `TRIAGE_OFFICER`, `DEPT_SUPERVISOR`, `CONTRACTOR`, `ADMIN`)
- `ServiceRequest` (`geometry(Point, 4326)`, SLA due date, escalation level, status)
- `WorkOrder` & `CaseEvent` (immutable audit trail with public/internal visibility flag)

## API Overview

Swagger documentation is available at `/api/docs` when running locally. Core endpoints under `/api/v1`:
- `GET /health` · `POST /auth/register`, `/auth/login`, `GET /auth/me`, `/auth/contractors`
- `POST /requests/public`, `GET /requests/public-board`, `/requests/track/:trackingCode`, `GET/PATCH /requests`
- `GET /sla/at-risk`, `POST /sla/evaluate` · `POST/GET/PATCH /work-orders` · `GET /analytics/summary`

## Authentication & Security

- JWT Bearer authentication (`bcryptjs`), `RolesGuard` across 5 roles, and contractor ownership enforcement on `PATCH /work-orders/:id`.
- `helmet()`, `@nestjs/throttler`, strict `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true })`, `CORS_ORIGIN` allowlist, and PII email redaction on public tracking.

## Project Structure

```text
civicos/
├── backend/
│   ├── prisma/              # schema.prisma, migrations/, seed.ts
│   ├── src/                 # auth, departments, requests, sla, work-orders, analytics, health, telemetry
│   └── test/                # unit/ (3 suites) & integration/ (2 suites)
├── frontend/
│   ├── e2e/run-e2e.mjs      # Playwright E2E suite
│   └── src/                 # app/ (7 routes), components/, lib/, tests/
├── scripts/check-line-limits.mjs
├── docs/                    # Audit reports, technical docs, ADRs, screenshots
├── docker-compose.yml
└── docker-compose.host.yml
```

## Local Setup & Running

```bash
cp .env.example .env
docker compose -f docker-compose.yml -f docker-compose.host.yml up -d

# Backend
set -a && source .env && set +a
cd backend && npm install
npx prisma generate && npx prisma migrate deploy && npx ts-node prisma/seed.ts
npm run build && node dist/src/main

# Frontend (new terminal)
cd frontend && npm install && npm run build && npx next start -p 13101 -H 127.0.0.1
```

## Automated Tests & Verification

- **Line-Limit Check** (`node scripts/check-line-limits.mjs`): **0 violations** (all source/config files `<= 200` lines).
- **Backend Jest Unit & Integration**: **3 unit suites (8 tests) passed** + **2 e2e suites (6 tests) passed**.
- **Frontend Vitest & Next.js Build**: **2 Vitest suites (6 tests) passed** + `next build` (11/11 routes) passed.
- **Playwright E2E** (`node frontend/e2e/run-e2e.mjs`): **passed** across desktop, tablet, and mobile viewports with zero application console/page errors.

## Limitations & Roadmap

- MapLibre uses OpenStreetMap raster tiles (requires internet for map tiles; coordinate inputs still work offline).
- Seeded demo login buttons are shown on `/login` for local evaluation and should be gated behind an environment flag for production deployments.

## Documentation Index

- [Audit Report](docs/AUDIT_REPORT.md) · [Feature Verification Matrix](docs/FEATURE_VERIFICATION_MATRIX.md) · [Defect Register](docs/DEFECT_REGISTER.md)
- [E2E Test Report](docs/E2E_TEST_REPORT.md) · [Security Audit](docs/SECURITY_AUDIT.md) · [Final Quality Report](docs/FINAL_QUALITY_REPORT.md)
- [System Design](SYSTEM_DESIGN.md) · [API Reference](API.md) · [Database Reference](DATABASE.md) · [ADRs](docs/decisions/ADR-001-stack-and-postgis.md)

## License

Copyright 2026 Jimit Chavda. Licensed under the [Apache License, Version 2.0](LICENSE).
