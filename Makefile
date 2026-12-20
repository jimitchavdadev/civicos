.PHONY: infra-up infra-down check-lines test-backend test-frontend e2e

infra-up:
	docker compose up -d --wait

infra-down:
	docker compose down

check-lines:
	node scripts/check-line-limits.mjs

test-backend:
	cd backend && npm test && npm run test:e2e

test-frontend:
	cd frontend && npm test

e2e:
	cd frontend && npx playwright test
