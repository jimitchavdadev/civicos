# API and Integrations — CivicOS: Municipal Operations Platform (U01)

**Verification Status:** `IMPLEMENTED AND VERIFIED`

## 1. API Architecture
JSON-over-HTTP REST API serving the frontend application and automated test clients.

## 2. Detected Endpoints
- `GET /analytics/summary`
- `POST /auth/register`
- `POST /auth/login`
- `GET /auth/me`
- `GET /auth/contractors`
- `GET /departments`
- `GET /departments/wards`
- `GET /health`
- `POST /requests/public`
- `POST /requests`
- `GET /requests/public-board`
- `GET /requests/track/:trackingCode`
- `GET /requests`
- `GET /requests/:id`
- `PATCH /requests/:id`
- `GET /sla/at-risk`
- `POST /sla/evaluate`
- `POST /work-orders`
- `GET /work-orders`
- `PATCH /work-orders/:id`

## 3. Validation & Error Responses
- Malformed JSON or missing required parameters return `400 Bad Request` or `422 Unprocessable Entity`.
- Missing resources return `404 Not Found`.
