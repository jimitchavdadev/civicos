# Technical Decisions — CivicOS: Municipal Operations Platform (U01)

**Verification Status:** `IMPLEMENTED AND VERIFIED`

## Recorded Architectural & Implementation Decisions
# Architectural & Technology Decisions — CivicOS

Detailed ADRs live under `docs/decisions/`:
- [ADR-001: NestJS + Prisma + PostgreSQL/PostGIS + Next.js Stack](docs/decisions/ADR-001-stack-and-postgis.md)
- [ADR-002: Severity-Adjusted SLA Escalation & Multi-Role RBAC](docs/decisions/ADR-002-sla-and-rbac.md)

## Summary of Key Trade-offs

- **Prisma + Raw PostGIS SQL**: Prisma handles type-safe relational CRUD and migrations cleanly, while `ST_Contains` and `ST_SetSRID(ST_MakePoint(...))` run via parameterized `$queryRaw` / `$executeRaw` queries inside explicit repository methods.
- **OpenStreetMap Raster Tiles in MapLibre GL**: Chosen over paid vector tile providers so maps work out-of-the-box without vendor API keys, with graceful fallback rendering in headless/offline contexts.
- **Host-Network Compose Override**: Included `docker-compose.host.yml` alongside standard `docker-compose.yml` to support Linux hosts lacking kernel `veth` support without breaking standard bridge deployments.

- Local Docker networking uses `docker-compose.host.yml` alongside `docker-compose.yml` on hosts where bridge `veth` creation is restricted.
