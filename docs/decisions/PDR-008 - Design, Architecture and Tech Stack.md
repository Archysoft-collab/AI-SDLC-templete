# PDR-008 - Design, Architecture and Tech Stack

Created: 2026-12-06 · Updated: 2026-12-09 · Status: Proposed · Version: 0.3
Related: PDR-001, PDR-005, PDR-007

## Context and Problem

Every project needs a stack, a code layout and a place for design work. Clients want a recommendation, not a questionnaire. The company default should let a project start in minutes, while staying easy to replace: rewriting a product on another stack should change this PDR and the code, and nothing in the specs.

This is the only PDR that is expected to change per project. Fill in or confirm it at the Plan stage of the first change (`mvp`). A project with an existing codebase keeps its stack: record it here, with its own commands, layout and CI steps, instead of the defaults.

## Decision

### 1. Architecture principles

- **API-first modular monolith.** One backend with feature modules and explicit boundaries; the web app talks to it only through a REST API with an OpenAPI contract. A module never imports another module's internals.
- **The server owns the rules.** Business rules, validation and access checks run on the server. The client validates only to help people type.
- **Authentication and authorization are separate.** Auth identifies the user; the server checks ownership of each resource.
- **Operations are separate concerns:** app logs for diagnosis, an audit log for accountability, monitoring for failures, backups for recovery.

### 2. Stack (company default; replace per project)

| Area | Default | This project |
|---|---|---|
| Language | TypeScript (strict) | <same / other> |
| Web | Next.js + React; shadcn/ui, Tailwind CSS, TanStack Query | |
| API | NestJS, REST + OpenAPI | |
| Database | PostgreSQL on Neon | |
| Data access and migrations | Prisma | |
| Auth | Better Auth; ownership-based authorization | |
| Runtime and packages | Node.js LTS, pnpm workspace | |
| Hosting | Vercel (dev, staging, production); Docker for local services | |
| Scheduled jobs | Vercel Cron calling API services | |
| Email | A transactional email provider behind one interface | |
| Logs and audit | Framework logger; audit table in PostgreSQL | |
| Monitoring | Hosting and database metrics plus an external uptime check | |
| Backup | Neon point-in-time recovery plus an independent encrypted copy | |

### 3. Commands

Run from the repository root; they work on Mac, Linux and Windows.

| Command | Does |
|---|---|
| `pnpm install` | Install dependencies |
| `pnpm run dev` | Start web and API together |
| `pnpm run check` | Prettier check, ESLint (typescript-eslint, React Hooks, jsx-a11y, `complexity: 15`), `tsc --noEmit`, gitleaks, `node scripts/check-docs.mjs`, Vitest with coverage ≥ 80 %, Playwright Test |
| `pnpm run check:quick` | The same without Playwright |
| `pnpm run format` | Prettier write |
| `pnpm run build` | Build web and API |
| `node scripts/audit.mjs` | Known-vulnerability check of dependencies: `pnpm audit`, failing on high and critical advisories not waived in `audit-waivers.json` (PDR-006) |
| `pnpm run test:e2e` | Playwright Test only; starts the app itself |
| `pnpm run seed` | Reset the local database to sample data |

The thresholds behind these commands are in PDR-005.

### 4. Code layout

| Path | Contents |
|---|---|
| `apps/web/` | Next.js app; unit tests beside the code, named `*.test.ts` |
| `apps/api/` | NestJS app, OpenAPI contract, integration tests in `apps/api/test/` |
| `apps/api/prisma/` | Schema and migrations |
| `e2e/` | Playwright Test end-to-end tests |
| `packages/` | Shared code, only when two apps need it |
| `package.json`, `pnpm-workspace.yaml`, `pnpm-lock.yaml` | Workspace, commands, pinned Node and pnpm versions |

### 5. Design folder

| File | Contents | Updated |
|---|---|---|
| `docs/design/system-design.md` | Modules, boundaries, data flow, integrations, deployment | When a change touches them |
| `docs/design/data-model.md` | Entities and relations for the whole app | Every change that changes data |
| `docs/design/ui-ux.md` | Layout, navigation, components, accessibility; points to the `brand` skill | When a change touches the UI |
| `docs/design/mockups/` | Mockups of the current change, then only the chosen one | Design stage |

**Mockups:** for a UI change, make three HTML mockups that follow the spec and the brand skill, with a Playwright screenshot of each. The PO picks one; the choice and the reasons go into `docs/spec.md` (Look and feel). The other two are deleted in the same change; Git keeps them.

### 6. Design questions checklist

Answer each question that the change touches, in `docs/design/` or in the plan, before Build.

1. Which modules change, and how do they call each other?
2. How are money and quantities stored (integer minor units, precision, rounding, currency)?
3. Which transactions and constraints keep data consistent? How are duplicates prevented?
4. What do the migrations do to existing data, and how do we recover if one fails?
5. API: versioning, error format, pagination, how amounts and dates are represented?
6. Which pages render on the server, and what is cached? How is the cache cleared when the user changes?
7. Sessions: lifetime, cookies, recovery, MFA?
8. Ownership: who owns each entity, how lists and related records are checked?
9. Which events are logged, which are audited, and how long are they kept?
10. What is monitored, with which thresholds and alerts, and who responds?
11. Scheduled jobs: schedule, idempotency, retries, missed runs?
12. Notifications: which events, templates, delivery failures?
13. Backups: recovery point and time objectives, restore test?
14. New dependencies: why, and what is the alternative?

## Rationale

- A modular monolith is simple to run and keeps clear boundaries for later splitting.
- One language across web and API lowers maintenance cost; types catch mismatches early.
- The default stack is managed and low-ops, so a small team ships without running servers.
- Keeping all stack specifics here makes a rewrite (for example to .NET) a change to this PDR and the code only; specs stay valid.

## Consequences and Constraints

- Next.js and NestJS deployment on Vercel, Better Auth sessions and Neon connection pooling must be proven in the first change.
- Hosting costs per project are decided by the PO at Plan.
- Changing a default here is a revision of this PDR (PDR-001).

## Change History

| Date | Version | Change | By |
|---|---|---|---|
| 2026-12-06 | 0.1 | First draft, from the earlier project's PDR-0005 (stack and open design questions, without Zod) and PDR-0010 (code layout), with the course's one-screen stack and commands and mockup rule | Template team |
| 2026-12-07 | 0.2 | Added build and audit commands, unit test naming and the rule for existing codebases | fanni |
| 2026-12-09 | 0.3 | Audit command runs through `scripts/audit.mjs` with waivers | Mariia |
