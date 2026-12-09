# PDR-002 - AI-SDLC and Ways of Working

Created: 2026-12-06 · Updated: 2026-12-07 · Status: Proposed · Version: 0.2
Related: PDR-001, PDR-003, PDR-004

## Context and Problem

AI agents write code faster than people can plan, review and test it. If only coding speeds up, work piles up in review, or the agent quickly builds the wrong thing. We need one lifecycle that moves human judgment early (intent, spec, plan, risky decisions), automates checks, and lets any person or agent continue work from the repository alone.

## Decision

### 1. Principles

1. Every change goes through six stages: Plan → Design → Build → Test → Deploy → Maintain.
2. A person approves each stage. The approval is a commit with the stage's prefix; nothing moves on without it.
3. Propose, don't ask: the agent brings a recommended option with alternatives and risks.
4. Detail matches risk, not size (section 4).
5. Passing checks never replace the person's acceptance.
6. Build and Review start from a clean context, so the work is checked by eyes that did not write it.

### 2. Stages

| Stage | Artifact | Gate commit | Who approves |
|---|---|---|---|
| **Plan** | `docs/changes/<folder>/intent.md`; a PDR when a lasting decision is needed | `Plan: intent agreed` | PO |
| **Design** | Spec diff (`docs/spec.md`, area files); `docs/design/` updates; for UI, three mockups and the choice recorded in the spec | `Design: spec`, `Design: chosen mockup` | PO, plus the builder for feasibility |
| **Build** | `plan.md`, then code and tests | `Build: plan`, `Build: <feature>` | Builder checks the plan; the PO authorizes the build; the build commit follows `check` |
| **Test** | `check` green, ui-check report, success criteria walked through by a person | `Test: <what>` | Tester |
| **Deploy** | `review.md` from the reviewer, fixes, harness improvement, merge, release | `Deploy: review fixes`, `Deploy: harness improved` | PO merges; PO approves production |
| **Maintain** | Ideas for later in `docs/STATUS.md`; a broken control limit becomes a new intent with `Parent` and `Trigger` | `Maintain: <what>` | PO decides if and when |

Specs and design are written at Design, not at Plan. Plan only agrees what and why. The prompts for each stage are in `docs/templates/stage-prompts.md`.

### 3. Roles

A person may wear several hats; every hat has a named person on each project.

| Role | Responsible for |
|---|---|
| **Product Owner (PO)** | Goals, priorities, intents; approves specs, authorizes building, approves scope changes, merges, acceptance and every production release |
| **Builder** | Plans and builds with the agent; owns the code and the plan |
| **Tester** | Success criteria, ui-check, manual checks; reports what was and was not checked |
| **Maintainer** | Production health, control limits, incidents; turns signals into new intents |
| **AI agent** | Analyses, proposes, drafts documents, builds and checks within the approved scope; never approves its own work (PDR-003) |

### 4. Levels of detail

Set in the intent's `Level:` field. The level also sets the depth of review (PDR-007).

| Level | When | What is required |
|---|---|---|
| **Minimal** | Small, local, low-risk (copy, a fix inside one area) | Short intent, spec diff if behavior changes, `check`, one reviewer pass |
| **Standard** | Normal features | Full intent, spec diff with SC and AC, plan, `check`, ui-check, reviewer, IMPROVE |
| **Extended** | High risk: money, auth and permissions, personal data, bulk changes or deletes, migrations, recovery | Standard, plus edge and error cases in the spec, data impact, rollback plan, a second independent review, PO and security sign-off |

### 5. Definition of Ready (before Build starts)

1. The intent is Agreed and its success criteria are measurable.
2. The spec diff is approved; every AC is testable; no high-risk open question is left.
3. The Builder has checked the plan, with Proof linking tests to AC IDs.
4. Dependencies and risks are named; Extended work has a rollback plan.
5. The PO has explicitly authorized building that plan and scope. Approving a spec is not this authorization; no answer is not approval.

### 6. Definition of Done

1. The approved scope is built; every AC in scope has a passing test.
2. `check` passes locally and in CI; ui-check is clean for changed pages.
3. No Important review finding is open.
4. Spec, design, STATUS and Change Histories are current.
5. `docs/IMPROVE.md` has run.
6. The PO has accepted the result and merged it. Done does not authorize a production release.

**Verification** ends as one of: **Passed** (every required check ran and passed), **Failed** (a check or criterion fails) or **Incomplete** (a required check did not run or its result cannot be confirmed). Only Passed goes to acceptance.

**Acceptance** by the PO is one of: **Accepted**; **Accepted with conditions** (non-critical limits, written down with their follow-up changes; it never bypasses verification); or **Changes requested**. No answer is not acceptance.

### 7. Planning and changes

- **Milestone → Iteration → Change.** An iteration has one goal and ends when its required changes are accepted, not when a date passes. One change = one branch = one folder.
- **New work** is always a new change folder with its own intent.
- **Change Request** inside an in-flight change: describe it, assess impact (scope, risk, data, security, effort), and the PO decides: include, defer, reject or analyse further. If included, update the intent and its Change History; fixes inside the agreed scope need no new approval.
- **Deviation from a PDR** needs a PDR revision first (PDR-001).
- **Task statuses** on the board: Backlog → Ready → In progress → In review → Ready for acceptance → Done; On hold from any stage, with the reason in the issue.
- **Work in progress:** one active change per developer. Parallel changes use worktrees (PDR-004).

### 8. Teams

- **Prepare dev:** before parallel work starts, the lead moves shared code to shared places and makes tests run side by side, in commits prefixed `Prepare:`.
- Each developer works in their own worktree and branch with their own agent. The person who merges brings branches up to date with `dev` one at a time and re-runs `check`.
- An optional second review by a different agent writes `independent-review.md` in the change folder.

### 9. Level of autonomy

Today we work at **level 2**: the agent works within a stage; a person approves every stage. Moving to **level 3** (the agent runs several stages and a person approves at fewer gates) is decided per project in a revision of this PDR, and only when the harness enforces what the skipped gates checked: `check`, hooks, reviewer, CI. Level 4 (an issue-to-PR factory) is out of scope for template v1.0.

## Rationale

- A spec sentence is cheaper to change than a thousand lines of code, so judgment moves early.
- Stage commits make each gate visible in `git log` and let any agent see where a change stands.
- Risk-based levels keep small changes light and dangerous changes careful.
- A clean context for build and review stops work from grading itself.

## Consequences and Constraints

- Time for approvals and reviews is planned into every change.
- People must actually read spec diffs and plans; approving without reading defeats the gates.
- Effort estimation and forecasting are out of scope of this template.

## Change History

| Date | Version | Change | By |
|---|---|---|---|
| 2026-12-06 | 0.1 | First draft, from the earlier project's PDR-0002, PDR-0003, PDR-0004 and PDR-0008 (iterations), and the course's stages, gates and team workflow | Template team |
| 2026-12-07 | 0.2 | Branch names may use a prefix with `/`; the change folder replaces `/` with `-`. The PO authorizes building; added verification and acceptance outcomes; team integration branch is `dev` | fanni |
