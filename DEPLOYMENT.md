# Deployment & Operations — CivicOS

## Container Images

Both `backend/Dockerfile` and `frontend/Dockerfile` use multi-stage Node 22 Alpine builds running as non-root `civicos` user:
- `backend/Dockerfile`: Installs dependencies, generates Prisma Client, compiles NestJS `dist/`, and exposes `/api/v1/health` `HEALTHCHECK`.
- `frontend/Dockerfile`: Builds Next.js standalone bundle (`output: 'standalone'`) and serves on port `13101`.

## Required Production Environment Variables

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL + PostGIS connection string |
| `REDIS_HOST`, `REDIS_PORT` | Redis instance for department/analytics cache |
| `JWT_SECRET` | High-entropy signing secret (rotate via secret manager) |
| `CORS_ORIGIN` | Allowed frontend origin(s) |
| `NEXT_PUBLIC_API_URL` | Public URL of the NestJS `/api/v1` endpoint |

## Database Migrations & Recovery

1. Run `npx prisma migrate deploy` before starting new API instances.
2. Take periodic `pg_dump --format=custom` snapshots of the PostGIS database.
3. Verify `/api/v1/health` returns `status: "ok"`, `dependencies.database: "up"`, and non-null `postgisVersion`.
