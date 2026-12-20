# ADR-002: Severity-Adjusted SLA Escalation and RBAC Model

## Status
Accepted

## Date
2026-12-20

## Context
Public municipal requests vary widely in urgency (e.g., broken park bench vs. pressurized water main leak), and internal operational actions must be separated from public resident access and contractor field updates.

## Decision
Compute `slaDueAt` at intake using `Department.slaDefaultHours * severityMultiplier` (floored at 2 hours), evaluate breaches via a 5-minute NestJS `@Cron` job plus supervisor-triggered endpoint, and enforce 5 roles (`CITIZEN`, `TRIAGE_OFFICER`, `DEPT_SUPERVISOR`, `CONTRACTOR`, `ADMIN`) via JWT + `RolesGuard`.

## Consequences
- Public tracking endpoints omit PII (`reporterEmail`) while preserving transparent `CaseEvent` audit trails.
- Contractors can only view and update work orders assigned to their own user ID.
