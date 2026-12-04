# PDR-003 — Tools and AI Agent Operations

**Date:** 2026-12-03\
**Status:** Proposed\
**Version:** 0.1

**Scope:** Company standard. Copied unchanged into every project.\
**Owner:** AI SDLC working group (approver: Arthur Tyan)\
**Related decisions:** PDR-001 — Decision and Document Management; PDR-002 — AI SDLC and Ways of Working; PDR-004 — Git Workflow and Environments; PDR-006 — Security and Secrets

## 1. Context and Problem

Developers on one project may use different AI systems: one works in Claude Code, another in Codex, a third in Cursor. Each tool creates its own settings folder. If project knowledge lives in one tool's folder, the others do not see it, and committed tool folders conflict between people.

We also need one answer to: what may the AI system do on its own (create an Issue, take a task, move it on the board, push, open a PR), and what stays with a human.

## 2. Decision

### 2.1. Work management

Work is tracked in **GitHub Issues** and one **GitHub Project** per product. Jira is not used for new projects.

| Status | Meaning and entry condition |
|---|---|
| Backlog | New items; intent, specs and plan being prepared; waiting for G1–G3 |
| Ready for Development | G3 given; work not started |
| In Progress | Work started within the approved scope |
| On Hold | Paused or blocked (reason and previous status written in the Issue; `blocked by` or label `blocked`) |
| Ready for QA | Handed to verification; stays here while required checks fail |
| Ready for Acceptance | G4 passed; waiting for Product Owner on staging |
| Done | G5 recorded in the Issue by the Product Owner |

Fields: **Status**, **Priority** (Critical / High / Normal), **Iteration** (single select: Iteration 1, 2, …), **Start date**, **Target date**. Views: Backlog, Kanban Board, My Items, Team Items, Roadmap.

Automations: only *auto-add open Issues* and *set Backlog on add*. PRs do not close Issues automatically (no closing keywords before acceptance; auto-close disabled in the repository). Merging a PR never moves an Issue to Done. The exact board recipe is kept in `docs/process/github-setup.md` and `github-project.json`.

### 2.2. AI system: role and tools

- Any AI coding system may be used (Claude Code, Codex, Cursor, others). Recommended editor: VS Code. In documents we say **"AI system"**, not a product name.
- The AI system analyses the repository, prepares intent, specs and plans, implements approved changes in a local working copy or isolated cloud session, runs checks and presents results through a PR.
- Replacing the tool does not change the process or the permissions below.

### 2.3. What the AI system may do

| Action | Condition and limits |
|---|---|
| Read repository, docs, Issues, CI logs | Always |
| Draft intent, specs, PDRs, plans, mockups | Always; drafts are proposals until the gate (PDR-002) |
| Create a GitHub Issue | The Product Owner approved its content for the backlog. Creating an Issue does not authorise implementation |
| Take a task into work | G3 given for that Issue's plan. The AI never picks a backlog item on its own |
| Move the task on the board | To Ready for Development, In Progress, Ready for QA, and after a successful verification Ready for Acceptance. Status reflects an approval or a result, it never creates one |
| Set the assignee | The human responsible, or the agreed AI identity (2.5) |
| Branch, commit, push, open/update a PR | Only on the change's working branch, PR into the integration branch (PDR-004). No confirmation per commit inside the approved plan |
| Fix review findings | Within the approved scope; wider scope needs new approval |
| Create new Issues for things it discovered | Only after the Product Owner agrees with the content |
| **Never** | Approve its own PR, merge, enable auto-merge, move to Done, deploy to production, read or use real secrets or production data, write an approval in a human's name |

### 2.4. Agent-neutral repository

- **`AGENTS.md`** at the root is the single entry point for every AI system. It holds the project in one paragraph, roles, golden rules, read order and links to `docs/`. It does not repeat the PDRs. Target: under 150 lines, because it is loaded on every request.
- **`CLAUDE.md`** (and any other tool's root file) contains only a reference to `AGENTS.md`.
- **Tool folders are not committed.** `.claude/`, `.codex/`, `.cursor/` and similar are in `.gitignore`. Each person's tool creates its own settings locally. All project knowledge lives in `AGENTS.md` and `docs/`.
- **Read order for an agent:** `AGENTS.md` → `docs/README.md` → `docs/spec.md` → the current change → specific PS / PDR / design files on demand. Agents do not load all PDRs on every request.

### 2.5. Skills, MCP and identity

- **Company skills** (intent interview, spec from intent, design checklist, execution plan, finish change, user docs, new PDR) are written in the portable `SKILL.md` format. They are distributed outside project repos (company plugin or shared skills repo) and referenced from `AGENTS.md`. *Open:* the exact distribution channel per AI system.
- **External skills and MCP servers** (Playwright, database read-only on dev, Vercel, Neon) are named per task type in this PDR's project copy when used. A database MCP server never connects to staging or production.
- **AI identity.** AI-made commits and PRs must be distinguishable from human ones: a dedicated bot account or the AI tool's GitHub App. A heavier GitHub App + Actions "factory" flow is an optional module, off by default.
- **Permission tiers** in each person's local tool settings follow PDR-006: allow (read, tests, git on the working branch), ask (new dependencies, migrations, push), deny (`.env*`, secrets, production).

### 2.6. Verifying changes

- **Locally:** the AI system reviews its diff, runs the checks from the plan and reports what passed, what failed and what it could not run.
- **In the PR:** CI runs (PDR-007); a reviewer agent on a different model reviews against `docs/process/REVIEW.md` and PDR-005; a human reviewer checks the scope.
- **In the Issue:** the verification result and PR link are recorded; then the task moves to Ready for Acceptance.

## 3. Rationale

- Keeping knowledge in `AGENTS.md` and `docs/` lets a Claude user and a Codex user work on one repo without conflicts.
- A small, always-loaded `AGENTS.md` with links saves tokens on every request.
- Explicit permissions per action let the AI move fast inside an approved scope and stop at the points where humans must decide.
- GitHub Issues and Projects sit next to the code and the PRs, which gives traceability without another paid tool.

## 4. Consequences and Constraints

- Each developer configures their own AI tool locally; settings are not shared through Git.
- Skills must be kept tool-neutral; tool-only features (for example Claude hooks) are optional extras.
- Projects that report to clients through Jira keep Jira until a client portal exists; this PDR applies to new projects.
- The AI identity must be set up and its actual authorship checked before the AI opens its first PR.

## 5. Change History

| Date | Version | Change and reason | Author | Status |
|---|---|---|---|---|
| 2026-12-03 | 0.1 | First draft. Based on Personal Finance PDR-0006 v1.3 and GitHub Project Setup. Adds agent-neutral rules agreed on 3 Dec: tool folders git-ignored, `AGENTS.md` as the single entry point, minimal always-loaded context | M. Kovalova | Proposed |
