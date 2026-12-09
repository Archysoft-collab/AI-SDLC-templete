# PDR-001 - Decision and Document Management

Created: 2026-12-06 · Updated: 2026-12-07 · Status: Proposed · Version: 0.2
Related: PDR-002

## Context and Problem

Every project makes many product, process and technical decisions. People and AI agents change between sessions, so anything that lives only in a chat or in an agent's memory is lost or contradicted later. Agents also read every document they are given, so duplicated or bloated documents cost tokens and cause mistakes.

We need one way to record decisions and product knowledge that any person or any AI agent can follow without extra explanation.

## Decision

### 1. The repository is the source of truth

Requirements, decisions, design, code and agent configuration live in Git. Agreement in a chat counts only once it is committed. Each rule lives in exactly one document; other documents link to it.

### 2. Document types and where they live

| Document | Path | Describes | Written at |
|---|---|---|---|
| Agent index | `AGENTS.md` | What to read, in what order; rules that always apply | Template, kept current |
| Product spec | `docs/spec.md` | The whole product as it stands: problem, users, overview, area index, chosen look | Design |
| Area spec | `docs/specs/<area>.md` | Behavior of one product area | Design |
| Change | `docs/changes/<folder>/` | One change: `intent.md`, `plan.md`, `review.md`, screenshots | Plan to Deploy |
| Decision | `docs/decisions/PDR-NNN - Title.md` | Non-functional rules shared by all work | Any stage |
| Design | `docs/design/` | System design, data model, UI/UX, mockups (PDR-008) | Design |
| Review policy | `docs/REVIEW.md` | How changes are reviewed; written by people | Template |
| Harness improvement | `docs/IMPROVE.md` | How the process improves itself | Template |
| Status | `docs/STATUS.md` | How to run, current change and stage, what is done, Ideas for later | Every stage |
| Templates | `docs/templates/` | Skeletons for the documents above | Template |

Functional requirements live in intents and specs. Non-functional requirements live in PDRs. Specs contain no technologies, tables or endpoints; those belong in `docs/design/` and PDR-008.

**The spec rule.** `docs/spec.md` and the area files describe the product as it will be once the current change is merged. The diff of the spec in a change is the design of that change.

When `docs/spec.md` would pass 800 lines, it becomes a short overview with an index, and detail moves into area files. An area file stays under 15 KB; a larger area is split.

### 3. IDs and file names

| Item | Format | Example | Scope |
|---|---|---|---|
| Decision | `PDR-NNN` | `PDR-004` | Project |
| Area spec | `PS-NNN` | `PS-003` | Project |
| Scenario | `SC-NN` | `PS-003/SC-02` | Inside one area |
| Acceptance criterion | `AC-NN` | `PS-003/AC-05` | Inside one area |
| Change | branch name | `feat/dark-mode` → `docs/changes/feat-dark-mode/` | Project |

- PDR file: `PDR-NNN - English Title.md`, with an ASCII hyphen. Area file: `docs/specs/<area>.md`, kebab-case; its first heading is `# PS-NNN - Area name`.
- Branch names are kebab-case, with an optional prefix and `/`. The change folder `<folder>` is the branch name with each `/` replaced by `-`. Two branches must never map to the same folder.
- Before giving a new number, check the register. Numbers are never reused, even after a document is retired.
- Inside a document a short ID (`AC-05`) is fine. In tests, issues, PRs and other documents use the full ID (`PS-003/AC-05`).
- IDs can be reordered while a document is Draft. Once Approved, they are fixed.

### 4. Headers and Change History

Every PDR, spec, area file, intent, plan and design file starts with:

```
# <id> - <title>

Created: YYYY-MM-DD · Updated: YYYY-MM-DD · Status: <status> · Version: X.Y
Related: <IDs, optional>
```

and ends with a `## Change History` table: `| Date | Version | Change | By |`. Authorship lives in Change History, not in an Owner field. Working files (`AGENTS.md`, `REVIEW.md`, `IMPROVE.md`, `STATUS.md`, `review.md`) have no header; Git keeps their history.

| Document | Statuses |
|---|---|
| PDR | Proposed, Accepted, Superseded, Retired |
| Area spec, spec.md | Draft, Approved, Retired |
| Intent | Proposed, Agreed, Done, Dropped |
| Plan | Draft, Approved, Done |

A content change raises the minor version (0.1 → 0.2); an approval or a change of meaning raises the major version (0.x → 1.0 → 2.0).

### 5. PDR format

Sections, in this order: Context and Problem; Decision; Rationale; Consequences and Constraints; Alternatives (optional); Change History. A PDR stays under 10 KB. Procedures belong in templates, skills or `docs/IMPROVE.md`, not in a PDR.

A PDR is written for a significant, lasting decision about method, architecture, stack, security or data. Small choices go in the change's plan.

Revising a PDR: the PO approves the content change first; the ID and Created date stay; Version, Updated and Change History change; the old text remains in Git history. A decision with its own subject gets a new PDR. A spec never overrides a PDR: if work needs to deviate from a PDR, the PDR is revised or a new one is written.

### 6. Intent format

One `intent.md` per change, in `docs/changes/<folder>/`. One screen, at most 60 lines. Business language, no technologies.

Sections: Problem; Proposed outcome (features in words, no links to specs); Users and systems (optional); Constraints (checkable; may cite PDRs); Not in this change; Success criteria (numbered, with numbers and checks); Open questions; Decisions (only when an agent made choices without a person); Change History.

Header extras: `Level: Minimal | Standard | Extended` (PDR-002). An intent from the Maintain stage also has `Parent:` (the earlier change) and `Trigger:` (the broken control limit).

The first change of a project is `docs/changes/mvp/`. The product's lasting problem statement moves into `docs/spec.md` at Design; the intent stays as the record of why this change was made.

### 7. Spec formats

**`docs/spec.md`:** Problem; Users; Product overview; Areas (index table: ID, Area, File, Status); Look and feel (chosen mockup and why, link to the brand skill); Glossary (optional); Change History.

**Area file:** Goal; Scope (In, Out); Scenarios (`SC-NN`, one line each: who does what and gets what); Acceptance criteria (`AC-NN → SC-NN`, "If X, then Y" with concrete values, such as "If income is 200 and the balance is 1,000, the balance shows 1,200"); Business rules (validation, money, deletion, history); Constraints; Open questions (each with who answers it); Change History.

Every AC is testable and becomes at least one test that carries its full ID (PDR-005). An open question with high risk blocks approval of the spec.

### 8. Plan format

One `plan.md` per change, beside the intent: Files that change (grouped by part, so that different agents never edit the same file); Order of work (phases); Risks; Proof (the unit and end-to-end tests, each linked to an AC ID). The plan ends with the build; review and improvement follow PDR-002.

### 9. Registers and review of documents

- `docs/decisions/README.md` lists every PDR: ID, Title, Status, Created, Updated, Version.
- The Areas table in `docs/spec.md` lists every area file.
- `scripts/check-docs.mjs` checks names, headers, Change History, registers and size limits. It runs in pre-commit, CI and `check`.
- Documents are reviewed with the change that touches them. `docs/IMPROVE.md` removes what is out of date.

## Rationale

- One place per rule removes contradictions and saves tokens; agents read only what a task needs.
- A spec that always describes the product after the merge lets anyone, or any agent, understand the product without replaying history. The change folder keeps the why.
- Stable IDs on scenarios and criteria give traceability from intent to spec to test to PR.
- Markdown in Git is tool-neutral: any agent can read it, and Git keeps every earlier version.

## Consequences and Constraints

- Keeping documents short and current takes discipline; the size limits and `check-docs` make it visible.
- Not every choice deserves a PDR; most belong in a plan.
- Revising a document needs approval like any other change; documentation does not authorize code changes.
- This PDR names no specific AI system or tool. Agent-specific files live only in their own folders (PDR-003).

## Change History

| Date | Version | Change | By |
|---|---|---|---|
| 2026-12-06 | 0.1 | First draft for the template, from the earlier project's PDR-0001 and PDR-0003 (sections 3.1 and 5), the 04.12 intent and spec formats, and the course's docs structure | Template team |
| 2026-12-07 | 0.2 | Branch names may use a prefix with `/`; the change folder replaces `/` with `-` | fanni |
