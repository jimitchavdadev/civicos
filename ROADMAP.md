# Roadmap — CivicOS

| Phase | Milestone | Acceptance Criteria | Status |
|---|---|---|---|
| 1 | Requirements & Domain Modeling | Define citizen intake, RBAC roles, SLA multipliers, and ward polygons | Done |
| 2 | Architecture & Tech Decisions | Record ADRs for NestJS + Prisma + PostGIS + Next.js + MapLibre | Done |
| 3 | Infrastructure & Scaffolding | Docker Compose (PostGIS + Redis), `.env.example`, strict 200-line check | Done |
| 4 | Database & Backend API | Prisma schema, GIST spatial indexes, all 7 NestJS modules + OTel | Done |
| 5 | Frontend & Spatial UX | 7 responsive App Router pages, MapLibre picker & public board | Done |
| 6 | End-to-End Workflows | Citizen intake -> Ward lookup -> Triage -> Contractor -> SLA escalation | Done |
| 7 | Automated QA Suite | Jest unit + Supertest integration + Vitest + Playwright E2E | Done |
| 8 | Security & Performance | RBAC guards, PII redaction, Helmet, rate limiting, Redis caching | Done |
| 9 | Documentation & Containers | 11 core docs + ADRs + multi-stage Dockerfiles | Done |
| 10 | Git & GitHub Delivery | Merge `develop` -> `main`, push to GitHub, verify size < 1 GB | Done |
