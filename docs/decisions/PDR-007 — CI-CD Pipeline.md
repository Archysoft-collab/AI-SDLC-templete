# PDR-007 — CI/CD Pipeline

**Date:** 2026-12-03\
**Status:** Proposed\
**Version:** 0.1

**Scope:** Company standard. Copied unchanged into every project; the hosting provider is confirmed in PDR-008.\
**Owner:** AI SDLC working group (approver: Arthur Tyan)\
**Related decisions:** PDR-004 — Git Workflow and Environments; PDR-005 — Engineering Standards and Quality; PDR-006 — Security and Secrets; PDR-008 — Design, Architecture and Technology Stack

> File name note: `/` is not allowed in file names, so the title "CI/CD Pipeline" is written `CI-CD Pipeline` in the file name only.

## 1. Context and Problem

Every change must be checked the same way before merge, and every environment must get only a commit that passed those checks. The pipeline is the same on all our projects (GitHub + GitHub Actions + one hosting platform), so it is a company standard and not a per-project decision. Only the stack (PDR-008) may change.

## 2. Decision

### 2.1. Tools

- **CI:** GitHub Actions, one workflow `CI` with job `workspace`.
- **CD:** the hosting platform named in PDR-008 (default: Vercel for the web app and API; database platform per PDR-008).
- **Pre-commit (local):** gitleaks secret scan + `pnpm check:quick` through Lefthook.

### 2.2. Triggers

| Event | Branches | What is checked |
|---|---|---|
| `pull_request` (opened, reopened, synchronize) | Into `development`, `staging`, `main` | The merge result with the target. A new push cancels the previous run for that PR |
| `push` | `development`, `staging`, `main` | The actual commit on the branch; result linked to its SHA |

No path filters: documentation-only PRs also run CI. No merge queue at start; if added later, `merge_group` is added first.

### 2.3. Steps of `CI / workspace`

1. Check out; install the pinned Node.js and pnpm; `pnpm install --frozen-lockfile`. Permissions `contents: read`; test configuration without hosted secrets (PDR-006).
2. When database tests exist: Docker available; temporary PostgreSQL per run (PDR-005).
3. When end-to-end tests exist: Playwright installs Chromium; both apps are started.
4. `pnpm check`: `format:check` → `lint` → `typecheck` → `test`, stopping at the first failure.
5. `pnpm build` runs as a separate step once the project has a deployable skeleton.
6. Job timeout set; on e2e failure Playwright reports and traces are kept, without secrets.

### 2.4. Merge rules

- Required check: `CI / workspace` on `development`, `staging` and `main` (enforced by branch protection where the GitHub plan allows; otherwise by process, PDR-004).
- A PR merges only when: review done, required checks green for the current head, branch up to date.
- Squash merge into `development`; history kept on promotion to `staging` and `main`.
- A green CI, a review or a merge never moves a task to Done (PDR-003).

### 2.5. Deployment

| Environment | Rule |
|---|---|
| Preview | Each PR gets a preview deployment with preview-only credentials and no access to production data |
| Development | Automatic deploy of the `development` SHA after green CI on that commit |
| Staging | Automatic deploy of the `staging` SHA after green CI; the candidate SHA is recorded; migrations applied and checked |
| Production | **Manual.** After green CI on `main` and a match with the accepted staging candidate, the Product Owner approves the specific SHA (G6). Automatic production deploy from `main` is switched off on the hosting platform |

Database migrations run as a deploy step for the target environment only, with that environment's credentials.

### 2.6. Failures

- A failed or skipped required check blocks merge. The task stays in Ready for QA, the reason goes into the Issue.
- After an infrastructure failure, the same SHA is re-run; nothing is merged on an unverified run.
- A failed deployment is rolled back per PDR-004 §2.7.

## 3. Rationale

- One pipeline on every project means the template's `.github/workflows/ci.yml` is reused as is.
- Checking the merge result, not just the branch, catches conflicts between changes.
- Manual production deploy of a known SHA keeps the release decision with the Product Owner.

## 4. Consequences and Constraints

- CI time grows with e2e and database tests; caching and `check:quick` locally keep feedback fast.
- **Hosting cost (open):** free tiers of hosting and database platforms limit the number of projects and may not allow commercial use. With three demo projects plus internal tools we likely need one paid team account. To be confirmed with current prices before the demo projects deploy (raised by Dina on 3 Dec).

## 5. Change History

| Date | Version | Change and reason | Author | Status |
|---|---|---|---|---|
| 2026-12-03 | 0.1 | First draft. Based on Personal Finance PDR-0014 v1.2. Made a separate company PDR as agreed on 3 Dec (CI/CD is the same on every project) | M. Kovalova | Proposed |
