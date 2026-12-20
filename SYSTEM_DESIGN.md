# System Design — CivicOS

## Architecture Overview

CivicOS separates presentation, domain logic, persistence, and spatial computation across two deployable runtimes backed by PostgreSQL/PostGIS and Redis:

```text
[Resident / Staff Browser]
   │  HTTPS / JSON + MapLibre GL
   ▼
[Next.js 15 Frontend :13101]
   │  REST API (/api/v1/*) + Bearer JWT
   ▼
[NestJS 11 Backend :14101] ──► OpenTelemetry SDK (Traces + Correlation IDs)
   ├── AuthModule (JWT + bcryptjs + RBAC Guards)
   ├── RequestsModule (Intake + RoutingService + PostGIS Ward Lookup)
   ├── SlaModule (Cron Scheduler + Breach Escalation Engine)
   ├── WorkOrdersModule (Contractor Dispatch + Field Status Sync)
   ├── AnalyticsModule (Department SLA Scorecards)
   └── HealthModule (PostGIS + Redis Dependency Probes)
   │                    │
   ▼                    ▼
[PostgreSQL 16 +     [Redis 7 Cache]
 PostGIS 3.4]         (Departments & Analytics TTL Cache)
```

## Key Data Flows

1. **Geotagged Intake & Spatial Routing**:
   - `POST /api/v1/requests/public` validates DTO fields via `class-validator`.
   - `RoutingService` queries `Ward` polygons using `ST_Contains(boundary, ST_SetSRID(ST_MakePoint(lng, lat), 4326))` and resolves the `Department` by `RequestCategory`.
   - Severity adjusts the department's default SLA (`CRITICAL: 0.25x`, `HIGH: 0.5x`, `MEDIUM: 1.0x`, `LOW: 1.5x`, minimum 2h).
   - A transaction creates the `ServiceRequest` and initial `CaseEvent`, followed by setting the PostGIS `location` point geometry.
2. **SLA Escalation Loop**:
   - `SlaScheduler` executes `SlaService.evaluateBreaches()` every 5 minutes (also manually invocable by Supervisors/Admins).
   - Overdue non-resolved requests are transitioned to `ESCALATED`, `escalationLevel` increments, and a public `SLA_ESCALATED` event is appended.
3. **Contractor Dispatch & Resolution**:
   - Assigning a `WorkOrder` sets the parent `ServiceRequest` to `ASSIGNED`.
   - When the contractor marks the work order `ON_SITE` or `COMPLETED`, the parent request transitions atomically to `IN_PROGRESS` or `RESOLVED` with `resolvedAt` timestamped.
