# Database and Data Model — CivicOS: Municipal Operations Platform (U01)

**Verification Status:** `IMPLEMENTED AND VERIFIED`

## 1. Database Technology
- Infrastructure images: postgis/postgis:16-3.4-alpine, redis:7-alpine

## 2. Detected Entities / Tables
- `Department`
- `Ward`
- `User`
- `ServiceRequest`
- `WorkOrder`
- `CaseEvent`

## 3. Entity Relationship Diagram
```mermaid
erDiagram
    Department {
        int id PK
    }
    Ward {
        int id PK
    }
    User {
        int id PK
    }
    ServiceRequest {
        int id PK
    }
    WorkOrder {
        int id PK
    }
    CaseEvent {
        int id PK
    }
```

## 4. Migrations & Seed Data
- Schema creation and seed data are executed during service startup or via project migration commands documented in `DEVELOPMENT_AND_SETUP.md`.
