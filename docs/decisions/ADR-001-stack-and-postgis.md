# ADR-001: NestJS, Prisma, PostGIS, and Next.js Stack

## Status
Accepted

## Date
2026-12-20

## Context
CivicOS requires strong relational consistency across cases, work orders, and audit events, native geospatial containment queries for ward routing, strict API validation, and an accessible public + staff web interface.

## Decision
Use Next.js 15 (App Router, React 19, TypeScript) with MapLibre GL JS for the frontend, NestJS 11 + Prisma + PostgreSQL 16/PostGIS 3.4 for the backend, and Redis 7 for read-heavy department/analytics caching.

## Consequences
- Type-safe contracts and Swagger OpenAPI documentation are generated directly from validated DTOs.
- PostGIS `Unsupported("geometry(...)")` fields require parameterized `$queryRaw` for `ST_Contains` and `ST_MakePoint`, encapsulated inside `RoutingService` and `RequestsRepository`.
