# Development Guide — CivicOS

## Prerequisites

- Node.js 22+ (tested on Node v26.15.0)
- Docker & Docker Compose

## Environment Setup

```bash
cp .env.example .env
cp .env.example backend/.env
```

Default local ports (chosen to avoid collisions across CivicOS and sibling services):
- Frontend (Next.js): `13101`
- Backend (NestJS): `14101`
- PostgreSQL + PostGIS: `15501`
- Redis: `16401`

## Infrastructure Commands

Standard bridge networking:
```bash
docker compose up -d --wait
```
On Linux hosts where kernel `veth` bridge creation is unsupported (e.g., pending kernel reboot), use the host-network override:
```bash
docker compose -f docker-compose.yml -f docker-compose.host.yml up -d --wait
```

## Running Services Locally

```bash
# Backend
cd backend && npm install && npx prisma generate && npx prisma migrate deploy && npm run prisma:seed && npm run start:dev

# Frontend
cd frontend && npm install && npm run dev
```

## Code Quality Checks

```bash
node scripts/check-line-limits.mjs
```
Every source, test, and config file is strictly enforced to <= 200 lines.
