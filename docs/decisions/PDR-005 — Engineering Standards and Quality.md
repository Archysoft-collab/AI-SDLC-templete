# PDR-005 — Engineering Standards and Quality

**Date:** 2026-12-03\
**Status:** Proposed\
**Version:** 0.1

**Scope:** Company standard. Copied unchanged into every project; stack-specific tooling is named in PDR-008.\
**Owner:** AI SDLC working group (approver: Arthur Tyan)\
**Related decisions:** PDR-002 — AI SDLC and Ways of Working; PDR-006 — Security and Secrets; PDR-007 — CI/CD Pipeline; PDR-008 — Design, Architecture and Technology Stack

## 1. Context and Problem

AI systems write most of the code. Without fixed standards, each session writes in its own style, tests land in random places and review has nothing to measure against. We need one set of rules that a reviewer (human or agent) can check, and one command that tells whether a change is good enough to merge.

## 2. Decision

### 2.1. Code

- Strict typing (TypeScript `strict` on our default stack). No `any` without a comment explaining why.
- Input is validated at runtime on every external boundary (HTTP, queues, files, third-party APIs). The client may pre-validate for convenience; the server is the authority.
- Layers: controllers → services (business rules) → repositories (data access). No database code in business logic.
- The server applies business rules and checks access to each resource.
- API changes update the OpenAPI contract in the same PR.
- Small, readable functions; comments explain *why* and non-obvious logic, not *what*.
- No unrelated refactoring inside a change. Found problems become separate Issues (PDR-003).

### 2.2. Formatting and linting

One formatter and one linter config for the whole workspace, committed in the repo. Formatting is never discussed in review: the tool decides.

### 2.3. Testing

Pick the narrowest level that can catch the error.

| Level | What | Where |
|---|---|---|
| Unit | Calculations and business rules, no database | Next to the code |
| Integration | API + services + real PostgreSQL | Next to the API module |
| End-to-end | Critical user scenarios through the UI and server | `apps/web/e2e/` |
| Regression | A test for each fixed defect that existing tests missed | At the matching level |

- Test names reference the acceptance criterion: `PS-002 AC-004 rejects duplicate email`.
- **Database isolation:** tests run against a temporary PostgreSQL created per run (one instance, port and credentials per run), migrated from empty and seeded with synthetic data, then destroyed, also on failure. Tests never touch dev, staging or production databases.
- TDD is welcome but not mandatory.

### 2.4. Required checks per change type

| What changes | Required |
|---|---|
| Any code | `pnpm check` green: format check, lint, typecheck, tests |
| Business calculations or money | Tests for the rules, boundary values and invalid operations |
| Data access and permissions | Tests for allowed access to own data and denied access to others' data |
| API | OpenAPI matches the implementation; tests for changed responses and errors |
| Database schema | Migration from the previous version applies cleanly; data model document updated |
| Dependencies | Known-vulnerability check; decision recorded in the Issue if a vulnerability applies |
| Documentation | Reviewer checks text against the decision and the code, plus links, commands and examples |

If a required check fails or cannot run, the change stays in Ready for QA and the reason is written in the Issue.

### 2.5. Review

- Every PR gets an independent review by a reviewer agent (on a different model when possible) using `docs/process/REVIEW.md`, and a human review of scope.
- Severities: blocker (must fix), major (fix or justify), minor (optional).
- The AI system never claims a check passed that it did not run.

### 2.6. Keeping documents current

A change updates, in the same PR, whatever it affects: specs (SC/AC), data model, OpenAPI, `README.md` commands, `.env.example`, runbook, user docs. Lasting decisions become or revise a PDR after approval (PDR-001).

### 2.7. Improvement loop

At the end of each change, run `docs/process/IMPROVE.md`: a mistake seen twice becomes a rule in this PDR, a check in CI, or a line in `REVIEW.md`.

## 3. Rationale

- One check command gives agents and CI the same definition of "green".
- Tests named by AC give traceability from requirement to test without extra documents.
- Per-run databases make tests repeatable and keep real data safe.
- The improvement loop makes the harness better with every project instead of repeating the same review comments.

## 4. Consequences and Constraints

- End-to-end and database tests need Docker and a browser in CI, which makes CI slower.
- Strict rules mean more upfront work on small demo projects; the Minimal detail level (PDR-002) keeps the paperwork, not the checks, light.

## 5. Change History

| Date | Version | Change and reason | Author | Status |
|---|---|---|---|---|
| 2026-12-03 | 0.1 | First draft. Merges Personal Finance PDR-0007, 0012 and 0013 with the course's STANDARDS / REVIEW / IMPROVE files. CI/CD moved to PDR-007 as agreed on 3 Dec | M. Kovalova | Proposed |
