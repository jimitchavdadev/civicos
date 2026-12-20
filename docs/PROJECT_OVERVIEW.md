# Project Overview — CivicOS: Municipal Operations Platform (U01)

**Verification Status:** `IMPLEMENTED AND VERIFIED`

## 1. Purpose & Problem Statement
- **Project ID:** `U01`
- **Category:** 2. Urban Infrastructure & Civic Technology
- **Directory:** `U/civicos`
- **Execution Notes:** Verified: 14/14 Jest, 6/6 Vitest, 1/1 Playwright E2E, 950M, `main` synced with `origin/main

CivicOS: Municipal Operations Platform is a self-contained software system built to solve domain operational, analytical, and workflow coordination challenges in **2. Urban Infrastructure & Civic Technology**.

## 2. Core Value Proposition & Main Features
Observed implemented stack and capabilities:
- **Backend dependencies:** @nestjs/common, @nestjs/core, @nestjs/jwt, @nestjs/passport, @nestjs/platform-express, @nestjs/schedule, @nestjs/swagger, @nestjs/testing, @nestjs/throttler, @opentelemetry/api
- **Frontend dependencies:** @playwright/test, @tailwindcss/postcss, @testing-library/jest-dom, @testing-library/react, @types/node, @types/react, @types/react-dom, jsdom, maplibre-gl, next
- **Infrastructure containers:** postgis/postgis:16-3.4-alpine, redis:7-alpine
- **API Endpoints detected:** 20
- **Data Entities / Tables detected:** 6

## 3. Target Users & Roles
- **Operators / Analysts:** Inspect domain telemetry, records, and operational metrics via the web/mobile UI.
- **Coordinators / Administrators:** Submit records, trigger domain workflows, and verify approvals or reconciliations.

## 4. Current Development Status
- Tracker Status: `COMPLETED` (Last verified: 2026-12-20)
- Summary from `PROJECT_STATUS.md` / `EXECUTION_TRACKER.md`: Verified: 14/14 Jest, 6/6 Vitest, 1/1 Playwright E2E, 950M, `main` synced with `origin/main
