# Frontend and User Experience — CivicOS: Municipal Operations Platform (U01)

**Verification Status:** `IMPLEMENTED AND VERIFIED`

## 1. Frontend Stack
- Packages: @playwright/test, @tailwindcss/postcss, @testing-library/jest-dom, @testing-library/react, @types/node, @types/react, @types/react-dom, jsdom, maplibre-gl, next, react, react-dom, tailwindcss, typescript, vitest

## 2. Screens & Entry Files
- `frontend/src/app/page.tsx`
- `frontend/src/app/analytics/page.tsx`
- `frontend/src/app/contractor/page.tsx`
- `frontend/src/app/login/page.tsx`
- `frontend/src/app/operations/page.tsx`
- `frontend/src/app/report/page.tsx`
- `frontend/src/app/track/page.tsx`

## 3. User Journeys
- Users view live domain overview data fetched from the backend API on load.
- Users submit domain forms/actions, receive immediate API feedback, and see persisted state reflected in tables/cards.
