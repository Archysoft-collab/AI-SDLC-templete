# AI-native SDLC project template

Version: 1.0-rc2 (2026-12-07), also recorded in `docs/decisions/README.md`. Becomes v1.0 when three projects have gone Plan → Design without changes to PDR-001 to PDR-007 (plan, step 7).

The process skeleton comes from the course (short AGENTS.md, an intent and a plan per change in `docs/changes/`, a living spec with area files, REVIEW, IMPROVE, hooks, subagents). The non-functional base shared by all projects comes from the earlier project's 15 PDRs, compressed into 8.

Delete this file in a new project once the checklist below is done.

## Start a project

1. Create the repository from this template. Create `dev` and `staging` from `main` and protect all three (PDR-004).
2. Replace the placeholders: `<PROJECT_NAME>` in `AGENTS.md`, `README.md`, `docs/spec.md` and the brand skill. `node scripts/check-docs.mjs --strict` lists what is left.
3. Confirm or change the stack in PDR-008, section Stack (fill in the "This project" column).
4. Install once per machine: Node.js LTS, pnpm, gitleaks. On Windows, work inside WSL2; on Linux and WSL2 also install `bubblewrap` and `socat` for the agent sandbox (PDR-006). Then turn off auto-memory in your agent, or treat it as a hint only.
5. Open Claude Code (or another agent) in the folder and trust it, so project settings, hooks and MCP load.
6. Start the first change, `mvp`, with `docs/templates/stage-prompts.md`. Its Build creates `package.json` with `check`, `check:quick`, `format` and `build`, adds lefthook (`pnpm lefthook install`), and fills in How to run in `docs/STATUS.md`.
7. Do the "make it fail" exercise in PDR-006 once, to prove the secret checks work.

## Adopt in an existing codebase

1. Copy `AGENTS.md`, `CLAUDE.md`, `docs/`, `.claude/`, `.mcp.json`, `lefthook.yml`, `audit-waivers.json` and the scripts in `scripts/` in a change of its own. Merge with files that already exist; never overwrite them.
2. Record the current stack, commands and layout in PDR-008, and change the CI steps to match.
3. Describe the product as it is today in `docs/spec.md`. Add area files as changes touch each area, not all at once.
4. Do the "make it fail" exercise in PDR-006.

## Changing this template

Work on a branch from `dev` and open a pull request that says what changed and why. Raise the version of each PDR whose content changes. Do not commit change folders or status entries about the template itself: new projects would copy them.

## Assumptions for the team to confirm

The course and the meetings of 30.11–04.12 disagree on three points. The template follows the course on all three:

| # | Assumption | Where | Replaces the meeting decision |
|---|---|---|---|
| **C1** | One intent **per change**, in `docs/changes/<folder>/intent.md`. The product's lasting problem statement lives in `docs/spec.md`. | PDR-001 §2, §6 | One intent per project (03–04.12) |
| **C2** | Plans are **committed** in the change folder. The agent reads only the current change's folder. `.work/` stays ignored for personal notes. | PDR-001 §8, `AGENTS.md`, `.gitignore` | Plans local in `.gitignore` (02.12) |
| **C3** | The project-level `.claude/` (settings, hooks, agents, skills) **is committed**. Only `settings.local.json`, `CLAUDE.local.md`, state and worktrees are ignored. | PDR-003 §1, `.gitignore` | `.claude/` not committed (03.12) |

Other choices made while building the template, also to confirm:

| # | Choice | Where |
|---|---|---|
| A1 | `docs/STATUS.md` exists: Now (current change, stage, next step), How to run, Done, Ideas for later. "Now" is what makes the cold start (T1) work. | `docs/STATUS.md` |
| A2 | The brand lives only in the `brand` skill; `docs/design/ui-ux.md` points to it. | `.claude/skills/brand/` |
| A3 | IDs `PDR-001`, `PS-001`, `SC-01`, `AC-01`; full form `PS-003/AC-05` in tests and PRs. Area files are `docs/specs/<area>.md` with the PS ID in the first heading. | PDR-001 §3 |
| A4 | File names use an ASCII hyphen: `PDR-001 - Decision and Document Management.md`. | PDR-001 §3 |
| A5 | Header on one line: `Created · Updated · Status · Version`, then optional `Related`. Working files (AGENTS, REVIEW, IMPROVE, STATUS) have no header. | PDR-001 §4 |
| A6 | Scenarios and ACs are short lists, not tables, but keep IDs and concrete values. | PDR-001 §7 |
| A7 | Change branches start from `dev` and merge back with a merge commit (no squash), so stage gate commits stay visible. Branch names may have a prefix such as `feat/`; the folder name replaces `/` with `-`. | PDR-004 §2 |
| A8 | The intent's `Level: Minimal / Standard / Extended` doubles as the risk tier and sets review depth. | PDR-002 §4, PDR-007 §2 |
| A9 | Review policy, standards and the agent's always-rules are written by people; agents suggest changes through IMPROVE. Standards "in our own words" live in PDR-005 §6, not in a separate STANDARDS.md. | `docs/REVIEW.md`, PDR-005 |
| A10 | Default tests: Vitest and Playwright Test; Jest from the earlier project replaced. Zod removed from the default stack. | PDR-008 |
| A11 | `CLAUDE.md` contains `@AGENTS.md`, so every Claude Code version loads the shared file. | `CLAUDE.md` |
| A12 | CI runs `check:quick` on every push and the full `check` (with e2e) on pull requests. | PDR-007 §1 |
| A13 | Effort estimation is not in the template; it belongs to the Estimation App. | PDR-002 |

## Acceptance tests (plan, section 0)

| # | Test | Status in rc1 |
|---|---|---|
| T1 | Cold start: in a new chat, "Read the project and tell me what to do next" names the change, stage and next step | Built for (`STATUS.md` → Now, read order in `AGENTS.md`). Run it on Estimation App |
| T2 | Same answer in Claude and Codex | Shared rules in `AGENTS.md`/`docs/`; Codex adapter (`.codex/`, hooks) not written yet. Run it |
| T3 | .NET rewrite changes only PDR-008, PDR-005 and code | Stack, commands and layout live in PDR-008; test file names and folders too. CI steps need the same change |
| T4 | No duplicated rules | Checked by hand while writing: each rule has one home, others link. Re-run with an agent |
| T5 | Token budget | Enforced by `scripts/check-docs.mjs`: AGENTS.md 30/60 lines; PDRs 4.3–8.5 KB (limit 10); intent ≤ 60 lines; area ≤ 15 KB; spec.md ≤ 800 lines |
| T6 | Generate PDR-002 and an intent from PDR-001 alone | Not run. Do the experiment (plan, step 2) on branch `experiment/pdr-001` |
| T7 | Rules enforced | `.env` hook (second layer) passed all 18 cases of `scripts/test-protect-env.mjs` on 2026-12-09; agent sandbox configured but not yet tested: do the `grep -r` step of "make it fail"; stop hook tested (skips without app, blocks once on failure, lets go the second time, skips a clean tree). gitleaks in pre-commit and CI not run here: do "make it fail" |

## Deferred to v1.1

- Skill `spec-trace` (intent → spec → tests traceability) and the `lock-tests` hook.
- Codex adapter (`.codex/` or equivalent) with the same permissions and hooks.
- Model-graded eval in CI (PR satisfies the spec) and AI PR review action.
- User documentation generated from specs.
- Software factory (issue → agent → draft PR → review agent → merge agent).
- `docs/development/` playbooks: GitHub Project setup (statuses, Priority, Iteration, views) and the agent's GitHub App identity.

## Where each part came from

| Template file | Sources |
|---|---|
| PDR-001 | PDR-0001; PDR-0003 §3.1, §5; PDR-0007 §2.5; PDR-0010 (docs); intent and spec formats of 04.12; course docs structure |
| PDR-002 | PDR-0002, PDR-0003, PDR-0004, PDR-0008 §2.2; course stages, gates, Prepare main, worktrees |
| PDR-003 | PDR-0006; course permissions, skills, MCP, subagents |
| PDR-004 | PDR-0008 §2.1, §2.3, §2.4; PDR-0009; PDR-0011; course worktrees and merge flow |
| PDR-005 | PDR-0007, PDR-0012, PDR-0013; course `check`, thresholds, STANDARDS |
| PDR-006 | PDR-0015, PDR-0007 §2.4; course permissions, `.env` hook, gitleaks, "make it fail" |
| PDR-007 | PDR-0014; course CI, review layers by risk, deploy gate, control limits |
| PDR-008 | PDR-0005 (stack, §4.1 as the Design checklist), PDR-0010 (code); course TECH_STACK and mockups |
| REVIEW, IMPROVE, STATUS, stage prompts, hooks, subagents, brand skill, CI | Course weeks 1–2, adapted to these paths |
| `AGENTS.md` | Course AGENTS.md plus the always-rules from the earlier project's AGENTS.md |
