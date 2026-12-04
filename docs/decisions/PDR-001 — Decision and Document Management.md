# PDR-001 — Decision and Document Management

**Date:** 2026-12-03\
**Status:** Proposed\
**Version:** 0.1

**Scope:** Company standard. Copied unchanged into every project.\
**Owner:** AI SDLC working group (approver: Arthur Tyan)\
**Related decisions:** PDR-002 — AI SDLC and Ways of Working; PDR-003 — Tools and AI Agent Operations; PDR-008 — Design, Architecture and Technology Stack

> This is the founding PDR. It defines the format of every other PDR and of every product specification, so it must be approved before any other document is written.

## 1. Context and Problem

A project makes many methodological, architectural and technical decisions and turns the client's intent into many functional specifications. Without one documentation format we lose context, repeat discussions, and let documents, code and chats drift apart.

The format must work for any AI system (Claude, Codex, Cursor and others) and for any stack. A test for the whole set: if in a year we rewrite the product from TypeScript to .NET, an AI system must be able to read the specifications and decisions and rebuild the product without extra help.

Documents that are always sent to the AI system must stay small, so that every request does not waste tokens.

## 2. Decision

### 2.1. Document types

| Type | ID | Purpose | Folder | Lifetime |
|---|---|---|---|---|
| Project Decision Record (PDR) | `PDR-NNN` | Non-functional requirements: how we work, build, secure, ship and host | `docs/decisions/` | Long-lived |
| Project intent | — | What the client came with, in business words | `docs/intent.md` | Long-lived, one per project |
| Product Specification (PS) | `PS-NNN` | Functional requirements of one product area | `docs/specs/` | Long-lived |
| Scenario | `SC-NNN` inside a PS | One user or system scenario | inside the PS | Long-lived |
| Acceptance criterion | `AC-NNN` inside a PS | One verifiable result | inside the PS | Long-lived |
| Design documents | — | System design, data model, UI/UX, mockups (structure defined in PDR-008) | `docs/design/` | Long-lived, free format |
| Change record | GitHub Issue number | Intent, status and review of one change (PDR-002) | `docs/changes/` | Per change |

Only PDRs and PSs have a fixed format, because a project has many of them and they must look the same. Design documents differ from each other, so this PDR does not fix their inner format.

### 2.2. When to write a PDR

A PDR is written for a significant decision on:

- methodology and organisation of work;
- architecture and technology stack;
- infrastructure, environments and delivery;
- security, storage and processing of data;
- anything else that changes how the project is developed or maintained.

Small changes that need no separate justification are recorded in the change record of the task.

**Company PDRs and project PDRs.** PDR-001 … PDR-007 are company standards and are the same on every project. PDR-008 is filled per project from company defaults. A project decision that is new (for example "money stored as integer minor units") gets PDR-009 and onward.

### 2.3. Identification and file names

- IDs are sequential, three digits, no timestamps: `PDR-001`, `PS-001`. We do not expect more than 999 of either.
- Scenarios and acceptance criteria are numbered inside each PS from `SC-001` and `AC-001`. Outside the document the full ID is used: `PS-002 / SC-004`. Tests reference AC IDs in their names.
- An ID is never reused, including IDs of withdrawn documents. Before taking the next number, check the registry.
- A revised document keeps its ID.
- Titles are in English, in Title Case.
- **File name:** ID, space, em dash, space, English title, `.md`. Spaces are kept; we do not replace them with hyphens, because the name reads better.

```text
docs/decisions/PDR-004 — Git Workflow and Environments.md
docs/specs/PS-001 — Lead Management.md
```

In Markdown links, spaces and the em dash are URL-encoded: `PDR-004%20%E2%80%94%20Git%20Workflow%20and%20Environments.md`.

### 2.4. Standard header

Every PDR, PS, project intent and design document starts with the same header. The fields come in this order; `Last Updated` appears only after the first revision.

```markdown
# PDR-004 — Git Workflow and Environments

**Date:** 2026-12-03\
**Last Updated:** 2026-12-10\
**Status:** Accepted\
**Version:** 1.1

**Scope:** Company standard | Project
**Owner:** <role or person>
**Related decisions:** PDR-002 — AI SDLC and Ways of Working; PS-001 — Lead Management
```

`Date` is the date of first approval (or creation for a draft). `Version` starts at `0.1` for a draft and becomes `1.0` on approval.

### 2.5. Statuses

| Status | Meaning |
|---|---|
| Draft | Being written; can change freely; IDs inside can still be renumbered |
| Proposed | Ready for review by the approver |
| Accepted | Approved; changes follow 2.8 |
| Superseded by PDR-NNN | Replaced by another document; kept for history |
| Withdrawn | No longer valid; kept in the registry, number not reused |

### 2.6. Format of a PDR

Required sections, in this order:

1. **Context and Problem** — what forces the decision.
2. **Decision** — what we decided. Short, verifiable statements; tables where they help.
3. **Rationale** — why; alternatives when they matter.
4. **Consequences and Constraints** — what follows, risks, limits.
5. **Change History.**

Target size: 2–4 pages. A PDR links to other PDRs instead of repeating them.

### 2.7. Format of a Product Specification

A PS describes one product area (for example lead management, authentication, the estimate editor). The project intent is split into PSs during the Design stage (PDR-002).

Required sections:

1. **Goal** — what the area is for.
2. **Scope** — in / out.
3. **Scenarios** — table: `SC-NNN | Scenario | Conditions and actions | Expected result`.
4. **Business Rules** — validation, uniqueness, deletion, history, calculations, money precision and rounding where relevant.
5. **Acceptance Criteria** — table: `AC-NNN | Covers SC | Verifiable result`.
6. **Non-functional Notes** — only where this area differs from the PDRs.
7. **Constraints and Open Questions.**
8. **Change History.**

The detail of a PS follows the risk of the area (Minimal / Standard / Extended, PDR-002). Before the PS is accepted, SC and AC numbers can be reordered. After acceptance they are fixed; a removed scenario's number is not reused.

A PS describes behaviour, not technology. It does not name frameworks, tables or endpoints, so it survives a change of stack.

### 2.8. Registries and the specification index

| File | Content |
|---|---|
| `docs/decisions/README.md` | Registry of PDRs: ID (linked), title, status, date, last updated, version |
| `docs/specs/README.md` | Registry of PSs: ID (linked), title, status, version, last updated |
| `docs/spec.md` | Entry point for agents to the functional side: a one-paragraph product summary as it stands today, a pointer to the registry in `docs/specs/README.md`, and one line saying that specifications are written per PDR-001. It does not repeat the format |

A registry row is updated in the same change as the document.

### 2.9. Revisions

1. A content change to an Accepted document needs the approver's explicit approval first.
2. The change is made in the same document; the ID and the original `Date` stay.
3. `Version` and `Last Updated` are updated, and a row is added to Change History with the reason.
4. Older wording stays in Git history; Change History must still show what was originally decided and why it changed.
5. A decision with its own subject is a new document, not a revision.
6. The AI system proposes whether something is a revision or a new document; the approver decides.

**Change History table:**

| Date | Version | Change and reason | Author | Status |
|---|---|---|---|---|
| 2026-12-03 | 0.1 | First draft | M. Kovalova | Proposed |

### 2.10. Approval and storage

- The AI system analyses, proposes and justifies. The approver (Product Owner for product documents, Architect for technical ones; PDR-002) decides.
- A decision counts only after explicit approval. Discussing it is not approval, and approval in a chat is not a record: the result must be committed to Git.
- The Git repository is the single source of truth. Agent-specific folders (`.claude/`, `.codex/`, `.cursor/`) hold no project knowledge (PDR-003).
- Format: Markdown. No tool-specific formats for long-lived documents.

## 3. Rationale

- One format for PDRs and specs lets any person or agent find and read any document without asking.
- Three-digit IDs are short enough to say in a meeting ("look at PDR-003") and enough for the expected volume.
- Spaces in file names match how people say and search for the document.
- Behaviour-only specs plus stack-only PDR-008 separate *what* from *how*: the stack can change without rewriting the specs.
- A thin `spec.md` keeps the always-read context small (token cost) while the format lives in one place.

## 4. Consequences and Constraints

- Every other PDR and every PS must follow this format; existing documents from earlier projects (four-digit `PDR-NNNN`, five-digit `PS-NNNNN`) are renamed when copied.
- File names with spaces must be quoted in shell commands and URL-encoded in links.
- Keeping registries and Change History current takes discipline; the `new-pdr` skill and the PR template checklist help.
- Changes of documentation do not authorise changes of code, architecture or infrastructure; those follow the gates in PDR-002.

## 5. Change History

| Date | Version | Change and reason | Author | Status |
|---|---|---|---|---|
| 2026-12-03 | 0.1 | First draft. Based on Personal Finance PDR-0001 v1.2 and PDR-0003 §5 (PS/SC IDs), merged with the AI SDLC course structure. Adds the PS format (agreed on 3 Dec: PDR-001 holds the formats of PDRs and specs), three-digit IDs and the `spec.md` role | M. Kovalova | Proposed |
