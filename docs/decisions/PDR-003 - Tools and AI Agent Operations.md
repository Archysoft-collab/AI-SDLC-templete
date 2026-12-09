# PDR-003 - Tools and AI Agent Operations

Created: 2026-12-06 · Updated: 2026-12-09 · Status: Proposed · Version: 0.2
Related: PDR-002, PDR-004, PDR-006

## Context and Problem

Teams switch between coding agents, and one project may use several. If rules live inside one agent's settings, they are lost when the agent changes. Agents also need clear limits: what they may do alone, what needs approval, and what only a person does.

## Decision

### 1. Agent independence

- The process lives in `AGENTS.md` and `docs/`. Every agent reads the same files.
- Agent-specific files are thin adapters that point to the shared ones: `CLAUDE.md` contains `@AGENTS.md`; `.claude/` holds Claude Code settings, hooks, skills and subagents. Other agents get their own folder in the same way (for example `.codex/`) and never a second copy of the rules.
- Project-level agent settings are committed. Personal settings (`*.local.json`, `CLAUDE.local.md`) and worktrees are git-ignored.
- Agent memory and old chats never outrank the repository. Turn auto-memory off for project work, or treat it as a hint only.
- Acceptance test: the same prompt, "Read the project and tell me what to do next", gives the same answer in substance in every agent the team uses.

### 2. Authority of the agent

| Action | Rule |
|---|---|
| Read, search, analyse, run read-only commands and checks | Allowed without asking |
| Draft intents, specs, plans and PDRs | Allowed; nothing is approved until a person approves it |
| Edit code, docs or config; create a branch; commit to the change branch | Only inside an approved scope (PDR-002, Definition of Ready) |
| Create an issue | After the PO approved its content |
| Push the change branch, open a PR | After approval; `git push` always asks |
| Add or upgrade a dependency | Only if the plan made the case and it was approved |
| Approve or merge a PR, enable auto-merge, accept work, deploy to production, touch secrets or `.env` | **Never.** A person does these |

The agent never approves its own work and never claims a check it did not run.

### 3. Agent identity

Work an agent publishes by itself (PRs, issue comments, CI runs) uses its own identity, a GitHub App or bot account with the least permissions it needs, never a person's account or token. Commits the agent makes in a person's session carry a co-author trailer. Setup details live in `docs/development/` when a project needs them.

### 4. Tools in the harness

| Tool | Purpose | Where |
|---|---|---|
| Permissions | allow / ask / deny lists (PDR-006) | `.claude/settings.json` |
| Sandbox | Operating-system limits on what shell commands can read (PDR-006) | `.claude/settings.json` |
| Hooks | Block commands and file tools that name `.env`; run `check:quick` when the agent stops (blocks once) | `.claude/hooks/` |
| Skill `brand` | Fonts, colors, surfaces, tone; loaded only for UI work | `.claude/skills/brand/` |
| Plugin `frontend-design` | Better UI generation; referenced, not rewritten | `.claude/settings.json` |
| MCP `playwright` | Browser for screenshots, mockups and ui-check | `.mcp.json` |
| Subagent `reviewer` | Read-only review with `docs/REVIEW.md`, on a different model from the session | `.claude/agents/reviewer.md` |
| Subagent `ui-check` | Read-only check of pages against the brand and the spec | `.claude/agents/ui-check.md` |
| Pre-commit | gitleaks, docs check, format, lint, types | `lefthook.yml` |

Ready-made skills, plugins and MCP servers are referenced, not rewritten. A new one is added to this table in a revision of this PDR. A connection that can change data (for example a database MCP) is read-only and scoped to one project.

### 5. Task tracking

GitHub Issues and one GitHub Project per product. Statuses follow PDR-002. Board setup is described in `docs/development/` when needed. No other tracker.

### 6. Working with the agent

- One task per session. Start Build and Review in a fresh session.
- Large parallel work uses subagents or worktrees, each on parts the plan has already separated (PDR-004).
- When a session's context is full, commit the documents, update `docs/STATUS.md`, and start fresh; the next session continues from the repo.

## Rationale

- Shared rules in plain files work in any agent and survive a change of tool.
- Rules an agent can break are advice; permissions and hooks make them guarantees.
- A separate identity keeps the record of who did what honest and limits damage from a leaked token.

## Consequences and Constraints

- Each additional agent needs its own thin adapter and its own permissions and hooks, tested once.
- Not every agent supports every hook; where one does not, the pre-commit hook and CI still enforce the rule.
- The Software Factory (issue → agent → draft PR → review agent → merge agent) is deferred to template v1.1.

## Change History

| Date | Version | Change | By |
|---|---|---|---|
| 2026-12-06 | 0.1 | First draft, from the earlier project's PDR-0006, made agent-neutral, with the course's permissions, hooks, skills, MCP and subagents | Template team |
| 2026-12-09 | 0.2 | Added the sandbox to the agent configuration | Mariia |
