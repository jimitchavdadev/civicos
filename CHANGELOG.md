# Changelog — CivicOS

## [1.0.0] - 2026-12-20
### Added
- Phase 1-3: Initialized independent Git repository, Docker Compose (PostGIS 16 + Redis 7), environment templates, and strict 200-line file checker.
- Phase 4: Implemented NestJS backend (`auth`, `departments`, `requests`, `sla`, `work-orders`, `analytics`, `health`) with Prisma schema, PostGIS `Ward` polygon & `ServiceRequest` point GIST indexes, OpenTelemetry SDK, and seed data.
- Phase 5-6: Built Next.js 15 frontend with 7 routes (`/`, `/report`, `/track`, `/operations`, `/contractor`, `/analytics`, `/login`) and interactive MapLibre GL maps.
- Phase 7-9: Added Jest unit tests, Supertest API integration tests, Vitest component tests, Playwright E2E spec, multi-stage Dockerfiles, ADRs, and full documentation suite.
