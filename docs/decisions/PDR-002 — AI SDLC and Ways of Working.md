# PDR-002 — AI SDLC and Ways of Working

**Date:** 2026-12-03\
**Status:** Proposed\
**Version:** 0.1

**Scope:** Company standard. Copied unchanged into every project.\
**Owner:** AI SDLC working group (approver: Arthur Tyan)\
**Related decisions:** PDR-001 — Decision and Document Management; PDR-003 — Tools and AI Agent Operations; PDR-004 — Git Workflow and Environments; PDR-005 — Engineering Standards and Quality; PDR-008 — Design, Architecture and Technology Stack

## 1. Context and Problem

We build client products with AI systems doing most of the analysis, design drafting and coding. We need one way of working that:

- agrees requirements before code is written;
- delivers in short, checkable iterations;
- keeps a human in control at defined points, and lets the AI work without asking in between;
- leaves the repository in a state where another person or another AI system can continue;
- is the same on every project, so that the team, and the clients we demo to, see one method.

## 2. Decision

### 2.1. Methodology

1. **Spec-driven development.** Functional requirements (intent and specifications) are written and approved before the code.
2. **Agile, scope-based iterations.** Short iterations, each ending in a working, checkable result. Sprints and Scrum ceremonies are optional.
3. **AI-native lifecycle in six stages:** Plan → Design → Build → Test → Deploy → Maintain. The stage structure follows the Anthropic AI-native SDLC; the artifacts are ours (PDR-001).
4. **Human gates.** The AI never passes its own gate, never merges and never deploys to production (2.4).
5. **Minimum sufficient documentation.** The amount of paperwork follows the risk of the change, not its size (2.6).
6. **Quality.** Automated checks first; passing checks never replace human acceptance.

### 2.2. Two scopes

The six stages run at two scopes:

- **Project scope**, once at kick-off: from the first client call to a running skeleton on staging. Output: project intent, PDR-008, specs baseline, design, deployed skeleton.
- **Change scope**, for every feature, change request or bug. Output: one merged and accepted change.

### 2.3. Stages and artifacts

| Stage | Project scope (kick-off) | Change scope | Artifacts | Gate |
|---|---|---|---|---|
| **1. Plan** | Client call (recorded and transcribed) → AI analyses it and drafts the project intent. Company PDR-001…007 are copied. PDR-008 is filled: architecture style, modules, frontend / backend / database, technologies, hosting. Usually the stack is already agreed at presale | AI turns the request into a change intent and a GitHub Issue | `docs/intent.md`, PDR-008, Issue | **G1** |
| **2. Design** | Intent is split into specifications (PS). Then 2–3 mockups, one chosen. Then the data model for the **whole application**, at least at entity level. UI/UX and brand rules | Affected PSs updated (SC/AC). Mockup if the UI changes. Data model updated if entities change. New PDR only for a new non-functional decision | `docs/spec.md`, `docs/specs/`, `docs/design/` | **G2** |
| **3. Build** | Scaffold from the template, CI, environments, auth skeleton. Initial migration and seed generated from the data model, for the database chosen in PDR-008 | Execution plan → approval → implementation in small phases, each ending in green checks and a commit | Code, tests, migrations, change status | **G3** before code |
| **4. Test** | Checks green, smoke test on dev | `pnpm check`, reviewer agent, UI check against spec and mockup, human tries the app | Verification in change status, review findings | **G4** |
| **5. Deploy** | First deploy to staging and production | PR → merge → staging → acceptance → release | PR, release notes | **G5**, **G6** |
| **6. Maintain** | Runbook, monitoring, backups | Incidents, usage, ideas → new change intents; user docs kept current | `docs/operations/`, `docs/user/`, new intents | — |

Order inside Design matters: **specs → mockups → data model**. The data model is one model of the whole application, refined at each iteration, not a new model per feature. This prevents a database that grows by layering and becomes slow or inconsistent.

*Open:* the format of the per-change execution plan (where it lives, whether it is committed) is not decided yet and will be settled after the first demo project.

### 2.4. Gates

| Gate | When | Approves | What is approved | Recorded |
|---|---|---|---|---|
| **G1 Plan** | End of Plan | Product Owner (+ Architect for PDR-008) | Intent: problem, scope, success criteria; at kick-off also PDR-008 | Issue comment; document status Accepted |
| **G2 Design** | End of Design | Product Owner + Architect | Specs (SC/AC), chosen mockup, data model, design changes | Issue comment; version bump |
| **G3 Build start** | After the execution plan | Developer | Plan and scope: *implementation authorised* | Issue comment `approved: plan` |
| **G4 Verified** | End of Test | Tester | Checks green, review findings resolved, manual run done | Change status: Verification Passed |
| **G5 Accepted** | On staging | Product Owner | Behaviour matches AC | Issue comment; Project status Done |
| **G6 Release** | Before production | Product Owner only | A specific commit to production | Release PR or tag |

Approval of a spec is not approval to implement. Absence of an answer is never approval. If an approval is ambiguous, work does not start. For a Minimal change, G1+G2 may be one comment and G4+G5 may be one comment.

### 2.5. Roles

One person may hold several roles; on a solo project the developer holds all except Product Owner. `AGENTS.md` names who holds which role on the project.

| Role | Responsibility | Gates | AI counterpart |
|---|---|---|---|
| **Product Owner** | Goals, priorities, requirements, acceptance, production releases; owns production access | G1, G2, G5, G6 | Analyst: interviews, drafts intent and specs |
| **Architect** | Architecture, stack, data model, non-functional PDRs | G1 (PDR-008), G2 (technical part) | Solution architect: options with a recommendation |
| **Developer** | Approves the execution plan, steers the build | G3 | Software engineer: plans and implements |
| **Tester** | Runs the app, checks AC, judges review findings | G4 | Reviewer and UI-check agents, test writer |
| **Maintainer** | Monitoring, incidents, backups, dependency updates | — | Ops assistant: diagnoses, proposes fixes |

**Shared rules.** The AI system proposes, justifies and executes within approved scope. Humans decide. What the AI system may do on its own is listed in PDR-003.

### 2.6. Detail levels

| Level | Use for | Artifacts |
|---|---|---|
| **Minimal** | Bug fix, copy change, small UI tweak | Issue with intent and AC; PR with checks |
| **Standard** | A normal feature or change request | Change intent, execution plan, status, review; spec updated |
| **Extended** | Money logic, auth and permissions, data structure, migrations, mass update or delete, security, recovery | Standard + alternatives, risks, rollback/recovery plan, extra tests (calculations, access to others' data), PDR if the decision is lasting |

### 2.7. Planning and iterations

- Hierarchy: **Milestone → Iteration → Change.** A milestone is a large goal (MVP, first release). An iteration is a scope-bound set of changes with one checkable result. A change is one Issue.
- An iteration ends when its required changes are accepted, not on a date. Start and target dates are forecasts.
- Work in progress is limited: a developer has one change in Build at a time.
- After the iteration the Product Owner compares the result with the iteration goal and decides what moves.
- Estimation: effort and target date per iteration. Calibrated on the demo projects.

### 2.8. Change requests

Categories: product change, technical change, iteration change, implementation refinement. Everything except a refinement inside the approved plan goes through: **request → impact assessment (requirements, scope, risk, effort, dates) → Product Owner decision → updated specs/plan/backlog.**

New defects found during work are recorded separately and are not fixed without approval.

### 2.9. Definition of Ready (before G3)

1. Goal and expected result defined.
2. Intent approved; specs and AC updated and approved.
3. Scope is unambiguous.
4. Execution plan prepared, with a verification plan.
5. Dependencies and significant risks known (Extended: data impact, security, migrations, rollback).
6. G3 given explicitly.

### 2.10. Definition of Done (after G5)

1. Approved scope implemented; AC met.
2. `pnpm check` green on the merged commit; no open blocking defects.
3. Review findings resolved.
4. Specs, data model, user docs, OpenAPI, `.env.example`, runbook updated where affected.
5. Product Owner accepted; known limitations recorded.
6. **Fresh-session test:** a new AI session with no history can explain the current state from the repository alone.

Done does not include production. Production always needs G6.

### 2.11. Statuses of work

Proposed → Approved → Implemented → Verified → Accepted. Board columns are in PDR-003. The AI system never claims a check passed if it did not run it, and states what it did not check and why.

## 3. Rationale

- Agreeing intent and specs first means the client sees what they get before paying for code.
- Fixed gates give control exactly where mistakes are expensive and leave the AI free elsewhere.
- Specs → mockups → data model follows how understanding grows: behaviour first, look second, storage last; a single data model keeps the schema coherent across iterations.
- Detail levels by risk stop small fixes drowning in paperwork while money and access changes get full rigour.
- The same method on every project is itself a sales argument: "we built this demo with exactly the method we will use for you."

## 4. Consequences and Constraints

- Every project must name who holds each role in `AGENTS.md`.
- Gates add waiting time; plans must count time for approval, review and acceptance.
- The execution-plan format is still open (2.3).
- The method changes only through a revision of this PDR in the company template; projects pull the change on request.

## 5. Change History

| Date | Version | Change and reason | Author | Status |
|---|---|---|---|---|
| 2026-12-03 | 0.1 | First draft. Merges Personal Finance PDR-0002, 0003, 0004 and 0008 §2.2 with the AI-native SDLC stages. Reflects the 3 Dec decisions: architecture and stack at Plan (PDR-008); Design order specs → mockups → whole-application data model | M. Kovalova | Proposed |
