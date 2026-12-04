# System Design — <Project Name>

**Date:** YYYY-MM-DD\
**Status:** Draft\
**Version:** 0.1

**Scope:** Project\
**Owner:** <Architect>\
**Related decisions:** PDR-008 — Design, Architecture and Technology Stack; PDR-006 — Security and Secrets

> SDLC stage: outline at **Plan** (together with PDR-008), detail at **Design**. Approved at gate **G2** (technical part). The stack itself is in PDR-008; this file describes how the system is put together.

## 1. Overview

<One paragraph + a diagram (Mermaid or image): frontend, backend modules, database, external systems.>

```mermaid
flowchart LR
  web[Web app] -->|REST / OpenAPI| api[API]
  api --> db[(PostgreSQL)]
  api --> ext[External service]
```

## 2. Modules

| Module | Responsibility | Owns data | Calls | Specs |
|---|---|---|---|---|
| <auth> | <sign-in, sessions> | <users, sessions> | — | PS-001 |
| <module> | <…> | <…> | <auth> | PS-00N |

Rules for cross-module calls: <e.g. only through the other module's service, never its tables>.

## 3. Data Flows

| # | Flow | From → To | Data | Trigger |
|---|---|---|---|---|
| 1 | <Lead created> | <web → api → db> | <lead fields> | <user action> |

## 4. Integrations

| System | Direction | Data | Failure handling |
|---|---|---|---|
| <Email provider> | out | <notifications> | <retry, alert> |

## 5. Design Checklist

Each row: "Default (PDR-008)" or the project's answer.

| # | Topic | Answer |
|---|---|---|
| 1 | Modules: list, data ownership, cross-module calls | |
| 2 | AuthN / AuthZ: sign-in methods, sessions, MFA, ownership per entity, roles | |
| 3 | API contract: versioning, error format, pagination, dates and money | |
| 4 | Money and precision: decimals, rounding, currencies | |
| 5 | Logging and errors: allowed fields, correlation ID, audit events | |
| 6 | Scheduled jobs: schedule, idempotency, missed runs | |
| 7 | Notifications: provider, sender domain, events, retries | |
| 8 | Environments: local / dev / staging / prod, domains, DB per env | |
| 9 | Backup and recovery: window, RPO/RTO, restore test | |
| 10 | Monitoring: uptime check, alerts, who reacts | |
| 11 | Performance and scale: expected load, hosting limits | |
| 12 | Data protection: personal data, retention, GDPR | |
| 13 | Integrations: systems, direction, failure handling | |

## Change History

| Date | Version | Change and reason | Author | Status |
|---|---|---|---|---|
| YYYY-MM-DD | 0.1 | First draft | <name> | Draft |
