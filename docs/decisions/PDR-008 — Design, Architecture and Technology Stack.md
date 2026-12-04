# PDR-008 — Design, Architecture and Technology Stack

**Date:** 2026-12-03\
**Status:** Proposed\
**Version:** 0.1

**Scope:** Per project. The template comes pre-filled with company defaults; at the Plan stage the project confirms each default or records its deviation.\
**Owner:** Architect (approves with the Product Owner at G1)\
**Related decisions:** PDR-001 — Decision and Document Management; PDR-002 — AI SDLC and Ways of Working; PDR-004 — Git Workflow and Environments; PDR-005 — Engineering Standards and Quality; PDR-007 — CI/CD Pipeline

> How to use: copy this PDR into the project, fill the **Project value** column and section 2.4, delete the hint lines in italics. "Default" is a valid answer. A deviation needs one line of reason.

## 1. Context and Problem

PDR-001…007 are the same on every project. What differs between projects is the stack, the architecture details, and the design of the product. These are decided at the **Plan** stage, usually already agreed at presale, and they must be written down before specifications and mockups are produced so that the AI system builds on the right foundation.

The design artifacts of each project (system design, data model, UI/UX, mockups) also need one agreed place and structure, so that any person or agent finds them.

## 2. Decision

### 2.1. Architecture principles (default)

- **API-first modular monolith.** One backend application split into functional modules with clear boundaries; the web app talks to it over REST with an OpenAPI contract. Microservices only with a written reason.
- **Three parts:** frontend, backend, database.
- **Server owns the rules.** Business rules and access checks run on the server before any data operation.
- **Authentication separate from authorisation.** Identity from the auth library; access to each resource checked by ownership (roles added when the product needs them).
- **Operational concerns separated:** application logs for diagnosis, audit log for traceability, monitoring for failures, backups for recovery, scheduled jobs triggered by the platform and executed by backend services.

### 2.2. Technology stack

| # | Area | Company default | Project value |
|---|---|---|---|
| 01 | Architecture | API-first modular monolith | |
| 02 | Language | TypeScript | |
| 03 | Frontend | Next.js + React | |
| 04 | UI libraries | shadcn/ui, Tailwind CSS, TanStack, Zod | |
| 05 | State | React + TanStack Query | |
| 06 | Backend | NestJS | |
| 07 | Database | PostgreSQL | |
| 08 | Database platform | Neon (Supabase as alternative) | |
| 09 | ORM and migrations | Prisma | |
| 10 | API | REST + OpenAPI | |
| 11 | Runtime and packages | Node.js + pnpm workspace | |
| 12 | Hosting | Vercel; Docker for local services | |
| 13 | Authentication | Better Auth | |
| 13.1 | Authorisation | Ownership-based | |
| 14.1 | Logging and audit | NestJS Logger + audit table in PostgreSQL | |
| 14.2 | Monitoring | Hosting + database dashboards, external uptime check | |
| 14.3 | Scheduled jobs | Vercel Cron + NestJS services (idempotent, verifiable after outage) | |
| 14.4 | Notifications | Email first, channel-agnostic design | |
| 14.5 | Backup and recovery | Database point-in-time recovery + independent encrypted copies | |
| 15 | Branch model (PDR-004) | Three branches; light variant for solo/demo | |
| 16 | Work management | GitHub Issues + Projects | |

*Existing client codebases: we follow their stack and record it here.*

### 2.3. Design folder

All design artifacts of the project live in `docs/design/`. Their inner format is free (PDR-001 §2.1), but each file has the standard header.

| File | Content | Produced at |
|---|---|---|
| `system-design.md` | Modules and their boundaries, data flows between modules, integration points with external systems, diagrams, and the design checklist (2.4) | Plan (outline), Design (detail) |
| `data-model.md` | **One model for the whole application**: entities, fields with neutral types (text, unique identifier, date-time, decimal), relations, constraints, invariants, money and precision rules. Refined at every iteration, never replaced per feature. At Build, the first migration and the initial seed are generated from it for the database in 2.2 | Design, after mockups are approved |
| `ui-ux.md` | Page map, navigation, key flows, the chosen mockup, and **brand rules**: colours, fonts, spacing, tone, and what to avoid (for example no default purple/neon AI palettes) | Design |
| `mockups/` | 2–3 clickable HTML options (or Figma for client-facing work on request), one chosen; rejected options are removed after the choice and only the chosen one is kept | Design |

The data model uses neutral types on purpose: if the project is later rebuilt on another stack, the model stays valid.

### 2.4. Design checklist

Filled in `system-design.md`. Each row: "default" or the project's answer.

| # | Topic | Must answer |
|---|---|---|
| 1 | Modules | List, ownership of data, cross-module calls |
| 2 | AuthN / AuthZ | Sign-in methods, sessions, MFA, ownership rules per entity, roles |
| 3 | API contract | Versioning, error format, pagination, dates and money representation |
| 4 | Money and precision | Decimal places, rounding, currencies (if any) |
| 5 | Logging and errors | Allowed log fields, correlation ID, audit events |
| 6 | Scheduled jobs | Schedule, idempotency, missed runs, integrity check after outage |
| 7 | Notifications | Provider, sender domain, events, retries |
| 8 | Environments | Local / development / staging / production, domains, database per environment |
| 9 | Backup and recovery | Recovery window, RPO/RTO, independent copy, restore test |
| 10 | Monitoring | Uptime check, alerts, who reacts |
| 11 | Performance and scale | Expected load, hosting plan limits |
| 12 | Data protection | Personal or financial data, retention, GDPR if relevant |
| 13 | Integrations | External systems, direction of data, failure handling |

## 3. Rationale

- Most projects share one architecture and stack; pre-filled defaults turn the decision into a confirmation ("we propose, we don't ask").
- Keeping the stack here and behaviour in the specs means a stack change touches one document.
- Specs → mockups → one data model keeps the database designed as a whole, not grown by layers (concern raised by Dina on 3 Dec).
- Brand rules in `ui-ux.md` give the AI system a concrete visual direction instead of its generic defaults.

## 4. Consequences and Constraints

- This is the only company PDR that changes per project; the registry marks it as project-specific.
- Changing a stack item after Build starts is a technical change request (PDR-002 §2.8) with a revision of this PDR.
- Hosting plan limits and costs must be checked when the project value for row 12 is set (see PDR-007 §4).

## 5. Change History

| Date | Version | Change and reason | Author | Status |
|---|---|---|---|---|
| 2026-12-03 | 0.1 | First draft. Based on Personal Finance PDR-0005 v1.1 and PDR-0010 §2.1. As agreed on 3 Dec: architecture and stack decided at Plan; this PDR also defines the `docs/design/` structure (system design, data model, UI/UX, mockups); one data model for the whole application | M. Kovalova | Proposed |
