# Database Schema — CivicOS

**Engine**: PostgreSQL 16 with PostGIS 3.4 (`CREATE EXTENSION IF NOT EXISTS postgis`)  
**ORM & Migrations**: Prisma (`backend/prisma/schema.prisma`, `backend/prisma/migrations/20261220063834_init/migration.sql`)

## Core Entities

1. **`Department`**: Municipal operating units (`ROADS`, `WATER`, `LIGHTING`, `WASTE`, `PARKS`) storing `slaDefaultHours` and `escalationEmail`.
2. **`Ward`**: Municipal geographic boundaries with `boundary geometry(Polygon, 4326)` indexed with GiST (`Ward_boundary_gix`).
3. **`User`**: Staff, contractors, and citizens with `role` (`CITIZEN`, `TRIAGE_OFFICER`, `DEPT_SUPERVISOR`, `CONTRACTOR`, `ADMIN`) and optional `departmentId`.
4. **`ServiceRequest`**: Core ticket record storing `trackingCode`, category, severity, status, `latitude`, `longitude`, PostGIS `location geometry(Point, 4326)` (`ServiceRequest_location_gix`), `slaDueAt`, `escalationLevel`, and `resolvedAt`.
5. **`WorkOrder`**: Contractor field assignment linked to `ServiceRequest`, `contractor` (`User`), and `assignedBy` (`User`), tracking `ASSIGNED -> ACCEPTED -> ON_SITE -> COMPLETED`.
6. **`CaseEvent`**: Immutable audit log (`CREATED`, `ROUTED`, `STATUS_CHANGED`, `SLA_ESCALATED`, `CONTRACTOR_ASSIGNED`, `WORK_ORDER_UPDATED`, `RESOLVED`) with `isPublic` visibility control.

## Indexing Strategy

- `ServiceRequest(status, slaDueAt)`: Fast SLA breach scanner queries.
- `ServiceRequest(departmentId, status)`: Department queue filtering.
- `Ward_boundary_gix` & `ServiceRequest_location_gix`: PostGIS GiST spatial indexes for `ST_Contains` ward attribution and spatial queries.
