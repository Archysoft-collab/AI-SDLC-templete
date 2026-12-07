# PDR-005 - Engineering Standards and Quality

Created: 2026-12-06 · Updated: 2026-12-07 · Status: Proposed · Version: 0.2
Related: PDR-001, PDR-007, PDR-008

## Context and Problem

Agents produce a lot of code quickly. Without standards that a machine enforces, quality depends on each reviewer's attention, and an agent can make a test pass by weakening it. We need one quality bar that is the same locally, in hooks and in CI, and that ties every acceptance criterion to a test.

## Decision

### 1. One command

- `check` runs everything and fails if anything fails: format check, lint (including complexity), type check, secret scan, docs check (`scripts/check-docs.mjs`), and all tests with coverage.
- `check:quick` runs the same without the end-to-end tests. The agent's stop hook and CI on branches use it.
- `format` fixes formatting.
- The tools behind each command are named in PDR-008, section Commands. Changing the stack changes PDR-008, not this PDR.
- Nobody weakens a rule to make `check` pass. If a rule does not suit the project, ask the PO and record the exception in this PDR.

### 2. Thresholds

| Measure | Threshold |
|---|---|
| Cyclomatic complexity | ≤ 15 per function |
| Unit test coverage (lines) | ≥ 80 % |
| Lint and type errors | 0 |
| Secrets found by gitleaks | 0 |
| A single unit test | < 1 second |

### 3. Test levels

Use the narrowest level that can catch the bug.

| Level | Checks | Location |
|---|---|---|
| Unit | One rule or calculation, no database or network | Beside the code (PDR-008, Code layout) |
| Integration | API with validation, authorization and a real test database | PDR-008, Code layout |
| End-to-end | Critical scenarios through the browser | PDR-008, Code layout |
| Model-graded (optional) | Things code cannot judge, such as whether a PR satisfies the spec; always with a rubric and a threshold | CI, PDR-007 |

Tests use their own database, created fresh per run; running tests never changes anyone's data.

### 4. From acceptance criteria to tests

1. Every AC in scope has at least one test whose name starts with its full ID: `PS-003/AC-05 rejects a transfer above the balance`.
2. Write the test first and watch it **fail**. A test that passes before the code exists checks nothing.
3. Write the code until the test passes. Tests are not changed during implementation; if a test is wrong, stop and ask the person.
4. Every fixed bug gets a regression test.
5. Thresholds in tests come from the intent's success criteria and the spec, not from guesses.

### 5. What each kind of change must prove

| What changes | Proof required |
|---|---|
| Any code | `check` passes locally and in CI |
| Critical business logic (money, quantities, dates) | Tests for the rule, its boundaries and its error cases |
| Access to data | Tests with two users: allowed on own data, refused on others', including lists and related records |
| API | The API contract (format in PDR-008) matches the code; tests cover changed responses, including errors |
| UI | ui-check is clean for changed pages; screenshots in the change folder when the intent asks |
| Docs | `check-docs` passes; links, commands and examples in changed docs work |

### 6. Standards in our own words

The reviewer checks every change against this list. Projects add their own lines here, short and in plain words.

- Code says what it does; comments explain why, not what.
- Small functions and modules with one job. No dead code, no commented-out code.
- Validate input at every boundary; trust nothing from the client.
- Errors are handled where they can be handled and shown to people in plain words, without internal details.
- Prefer well-supported libraries to hand-rolled code; add a dependency only when the plan makes the case.
- No secrets, personal data or full financial records in logs.
- Names come from the spec's language.
- <PROJECT_SPECIFIC_STANDARD>

## Rationale

- One command and one threshold set mean local, hook and CI results agree.
- AC IDs in test names give traceability from intent to test without a separate matrix.
- Failing-first tests and locked tests stop the most common way agents fake success.

## Consequences and Constraints

- 80 % coverage may require many tests early on; lowering it is a PO decision recorded here.
- End-to-end tests are slow; CI runs them on pull requests, not on every push (PDR-007).
- Model-graded evals cost tokens; use them where code cannot judge.

## Change History

| Date | Version | Change | By |
|---|---|---|---|
| 2026-12-06 | 0.1 | First draft, from the earlier project's PDR-0007, PDR-0012 and PDR-0013, with the course's check command, thresholds, failing-first tests and standards in plain words | Template team |
| 2026-12-07 | 0.2 | Moved stack-specific test locations and contract format to PDR-008 | fanni |
