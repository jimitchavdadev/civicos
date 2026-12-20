# API Contract — CivicOS

**Base URL**: `http://localhost:14101/api/v1`  
**Interactive Docs**: `http://localhost:14101/api/docs` (Swagger / OpenAPI)

## Authentication & Error Format

- Protected routes require `Authorization: Bearer <jwt>`.
- Errors return consistent JSON from `HttpExceptionFilter`:
  ```json
  {
    "statusCode": 403,
    "error": "FORBIDDEN",
    "message": "Insufficient role permissions for this operation",
    "path": "/api/v1/requests",
    "timestamp": "2026-12-20T06:40:00.000Z"
  }
  ```

## Endpoints

| Method | Path | Auth / Roles | Purpose |
|---|---|---|---|
| `GET` | `/health` | Public | Verify API, PostGIS (`PostGIS_Version()`), and Redis connectivity |
| `POST` | `/auth/register` | Public | Register a `CITIZEN` account |
| `POST` | `/auth/login` | Public | Authenticate and receive JWT + user profile |
| `GET` | `/auth/me` | Authenticated | Return current user profile |
| `GET` | `/auth/contractors` | `TRIAGE_OFFICER`, `DEPT_SUPERVISOR`, `ADMIN` | List vetted contractors |
| `GET` | `/departments` | Public | List departments (Redis-cached) |
| `GET` | `/departments/wards` | Public | List municipal wards |
| `POST` | `/requests/public` | Public | Submit geotagged request; auto-routes department & ward |
| `GET` | `/requests/public-board` | Public | List up to 200 non-rejected cases (PII omitted) |
| `GET` | `/requests/track/:trackingCode` | Public | Track case status & public timeline (omits `reporterEmail`) |
| `GET` | `/requests` | Staff / Contractor | Filterable operational queue |
| `PATCH` | `/requests/:id` | `TRIAGE_OFFICER`, `DEPT_SUPERVISOR`, `ADMIN` | Update status, severity, or department |
| `GET` | `/sla/at-risk` | `TRIAGE_OFFICER`, `DEPT_SUPERVISOR`, `ADMIN` | List cases approaching or past SLA |
| `POST` | `/sla/evaluate` | `DEPT_SUPERVISOR`, `ADMIN` | Trigger immediate SLA breach escalation check |
| `POST` | `/work-orders` | `TRIAGE_OFFICER`, `DEPT_SUPERVISOR`, `ADMIN` | Dispatch contractor work order |
| `GET` | `/work-orders` | Staff / Contractor | List work orders (contractors see only own jobs) |
| `PATCH` | `/work-orders/:id` | `CONTRACTOR`, `DEPT_SUPERVISOR`, `ADMIN` | Update field progress & completion evidence |
| `GET` | `/analytics/summary` | Public | Citywide & per-department SLA scorecard |
