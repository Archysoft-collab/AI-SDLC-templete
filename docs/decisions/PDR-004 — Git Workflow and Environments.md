# PDR-004 — Git Workflow and Environments

**Date:** 2026-12-03\
**Status:** Proposed\
**Version:** 0.1

**Scope:** Company standard. Variant (2.1) chosen per project in PDR-008.\
**Owner:** AI SDLC working group (approver: Arthur Tyan)\
**Related decisions:** PDR-002 — AI SDLC and Ways of Working; PDR-003 — Tools and AI Agent Operations; PDR-006 — Security and Secrets; PDR-007 — CI/CD Pipeline

## 1. Context and Problem

Several people and AI systems change one repository. Changes must be integrated, checked on an environment close to production and accepted before release, and production must only ever get a version that was checked. The same flow on every project lets anyone move between projects without relearning.

## 2. Decision

### 2.1. Branch model

**Default (team projects): three long-lived branches.**

| Branch | Purpose | Deploys to |
|---|---|---|
| `development` | Integration of changes; working branches start here | Development |
| `staging` | Release candidate under acceptance | Staging |
| `main` | Released versions; hotfix branches start here | Production (manual, after G6) |

**Light variant (solo or small demo projects):** `main` + short-lived working branches + preview deployments per PR; staging is the preview of the release PR. The project records the variant in PDR-008.

### 2.2. Working on a change

1. Create a working branch from the latest `development`:
   - by a person: `issue-42/lead-import`
   - by an AI system: `ai/issue-42-lead-import`
2. Open a PR into `development`, linked to the Issue **without** closing keywords.
3. A developer or tester reviews; required checks (PDR-005, PDR-007) pass; the PR is up to date with the target.
4. A human with merge rights **squash-merges**. The AI system never merges.

### 2.3. Release

1. **Promote to staging.** PR `development → staging` listing the changes in the candidate; merge keeping history; record the candidate SHA.
2. **Acceptance.** The Product Owner checks each change on staging against its AC and records G5 in its Issue. A rejected change is fixed or removed, and the new candidate is checked again.
3. **Promote to main.** PR `staging → main` with history kept; the content must match the accepted candidate.
4. **Release (G6).** The Product Owner explicitly approves deploying that specific SHA to production.
5. **After release.** Check availability and the affected scenarios; record the released version.

### 2.4. Hotfix

Branch from `main` (`hotfix-57/fix-rounding`), verify and accept on staging separately from the next candidate, PR into `main`, release after G6, then bring the fix back into `development` and `staging` through PRs.

### 2.5. Branch protection

`development`, `staging` and `main` change only through PRs. Direct push, force-push and deletion are forbidden by process and, where the GitHub plan allows, by branch protection with the required check `CI / workspace`. The AI system pushes only to its own working branch.

### 2.6. Environments

| Environment | Purpose | Data | Credentials and database |
|---|---|---|---|
| Local | Development and quick checks on the working branch | Synthetic | Own local or dev database; `.env` not committed |
| Development | Changes integrated in `development` work together | Synthetic | Own credentials, isolated database |
| Staging | Acceptance of a release candidate, close to production | Synthetic | Own credentials, isolated database |
| Production | Real users and data | Real | Own credentials, isolated database; access by Product Owner-approved people only |

Every hosted environment has its own credentials and its own database. On staging we check that the app starts, the critical scenarios work and migrations apply when the schema changes.

### 2.7. Rollback and recovery

Before release: if the release has migrations, confirm the previous app version still works with the new schema. On failure: roll back to the previous version when it is compatible with the schema and data; otherwise follow the release's recovery plan. Restoring the database from a backup is approved separately, because it can lose operations made after the backup.

### 2.8. Local setup and commands

Node.js and pnpm versions are pinned in the project. Standard commands from the repository root:

| Command | Purpose |
|---|---|
| `pnpm install` | Install dependencies |
| `pnpm dev` | Run frontend and backend locally |
| `pnpm check` | Format check, lint, typecheck, tests (the one command agents and CI use) |
| `pnpm check:quick` | Same without end-to-end tests |
| `pnpm build` | Build |

The exact list lives in the project `README.md`.

## 3. Rationale

- Three branches separate integration, acceptance and release, so production only gets an accepted candidate.
- Squash merge keeps `development` readable as one commit per change; keeping history on promotion keeps candidates traceable.
- A separate branch prefix for AI work makes AI changes easy to see and to restrict.
- Isolated databases per environment protect real data from tests and from AI sessions.

## 4. Consequences and Constraints

- Promotion PRs and staging acceptance add time to each release.
- Branch protection on private repos may need a paid GitHub plan; until then the rules are enforced by process and the merger checks results manually.
- The light variant gives less separation and is only for solo or demo projects.

## 5. Change History

| Date | Version | Change and reason | Author | Status |
|---|---|---|---|---|
| 2026-12-03 | 0.1 | First draft. Merges Personal Finance PDR-0008 §2.1/2.3/2.4, PDR-0009 and PDR-0011. Adds the light variant and the `ai/` branch prefix | M. Kovalova | Proposed |
