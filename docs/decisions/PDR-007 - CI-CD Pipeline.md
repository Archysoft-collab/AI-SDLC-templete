# PDR-007 - CI-CD Pipeline

Created: 2026-12-06 · Updated: 2026-12-07 · Status: Proposed · Version: 0.2
Related: PDR-004, PDR-005, PDR-006

## Context and Problem

Local checks can be skipped, and a person cannot read every line an agent writes. CI must re-run the same checks on every change, catch leaked secrets at once, and gate each deployment by the right approval. Review effort must follow risk, so people spend their time where it matters.

## Decision

### 1. Workflow

One GitHub Actions workflow, `.github/workflows/ci.yml`, with one required job, `check`.

| Trigger | Runs |
|---|---|
| `push` to any branch | gitleaks over the history → docs check → `check:quick` → build → dependency audit |
| `pull_request` to `dev`, `staging` or `main` | the same, with `check` (including end-to-end tests) in place of `check:quick` |

- gitleaks runs first, so a leaked secret fails the run within a minute.
- The job needs no secrets. Tests use their own fresh database (PDR-005).
- If the job fails, the end-to-end test report is uploaded for diagnosis.
- The commands and tools behind these steps follow the project's stack (PDR-008, section Commands).
- Older runs on the same branch are cancelled when a new commit arrives.
- Security rules for workflows are in PDR-006, section CI and deployment.

### 2. Merge rules

- `check` must pass, and the branch must be up to date with its target.
- Review depth follows the change's level (PDR-002):

| Level | Machine checks | Agent review | Human review |
|---|---|---|---|
| Minimal | `check` | reviewer subagent | PO, quick read |
| Standard | `check`, ui-check | reviewer subagent with `docs/REVIEW.md` | PO reads the spec diff and the review |
| Extended | `check`, ui-check, optional model-graded eval | reviewer + independent review by a different agent | PO and a security reviewer, line by line in risky files |

- Optional: an AI review on each PR (for example `anthropics/claude-code-action`) using `docs/REVIEW.md`, read-only, with `--max-turns` and a timeout to cap cost. It adds to human review, never replaces it.
- Changes merge into `dev` with a merge commit; promotions to `staging` and `main` keep history (PDR-004). Only a person merges.

### 3. Deployment

| Environment | Rule |
|---|---|
| Development (optional) | Deploys `dev` automatically after `check` passes on that commit |
| Staging | Deploys `staging` automatically after `check` passes on that commit; the PO accepts here |
| Production | Deploys the exact commit accepted on staging, from `main`, only after the PO approves it in a protected GitHub environment. An agent never deploys to production |

- Each deployment records the commit SHA and the result of the post-release check (PDR-004, Releases).
- Migrations run as part of deployment, after a backup point exists; Extended changes include a rollback plan.
- For projects with real users: release behind a feature flag to a small share first, and widen only while the success criteria hold.

### 4. Maintain: control limits

- Each success criterion with a number in an intent becomes a control limit: normal, warning, breach.
- A scheduled check compares production metrics with the limits.
- **Incident** (outage, data leak): roll back first, investigate, then write an intent for the root cause.
- **Drift** (a metric slowly falls behind): write a new intent with `Parent` and `Trigger` and run the normal cycle.
- After either, add a regression test or eval for what was missed, and improve the harness (`docs/IMPROVE.md`).

## Rationale

- Secrets first gives the fastest feedback on the most expensive mistake.
- Quick checks on every push keep feedback fast; full checks before merge keep `dev` green.
- Review by risk keeps the PR queue moving without lowering the bar where it matters.
- The same numbers act as test thresholds, CI gates and production limits, which closes the loop.

## Consequences and Constraints

- Required status checks and protected environments depend on the GitHub plan; without them the rules rely on discipline.
- End-to-end tests can still fail on Linux runners when they pass locally; fix the cause, never skip the test.
- Hosting, monitoring and feature flag tools are chosen in PDR-008.

## Change History

| Date | Version | Change | By |
|---|---|---|---|
| 2026-12-06 | 0.1 | First draft, from the earlier project's PDR-0014, with the course's CI order, review layers by risk, deploy gate and control limits | Template team |
| 2026-12-07 | 0.2 | Added build and dependency audit steps; commands follow PDR-008 | fanni |
