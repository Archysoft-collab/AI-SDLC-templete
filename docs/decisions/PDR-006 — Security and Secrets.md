# PDR-006 — Security and Secrets

**Date:** 2026-12-03\
**Status:** Proposed\
**Version:** 0.1

**Scope:** Company standard. Copied unchanged into every project.\
**Owner:** AI SDLC working group (approver: Arthur Tyan)\
**Related decisions:** PDR-003 — Tools and AI Agent Operations; PDR-004 — Git Workflow and Environments; PDR-005 — Engineering Standards and Quality; PDR-007 — CI/CD Pipeline

## 1. Context and Problem

Our products hold client and personal data, sometimes financial. Several environments exist, and AI systems work in the repository. We must decide who gets access to what, where secrets live, how they are rotated and revoked, and how we diagnose failures without leaking data, including to the AI system itself.

## 2. Decision

### 2.1. Access boundaries

- The **Product Owner** owns admin access to GitHub, hosting and the database platform, grants access per task and approves each production release. Admin accounts are personal and use MFA. Access is revoked when the work it was granted for ends.
- **Developers and testers** get the minimum rights on development and test resources.
- The **AI system** works with code and synthetic data only. Its session is isolated from files with real secrets, inherited secret variables, signed-in CLI sessions and production data. Checks that need real credentials are run by an authorised person or a dedicated process, and only cleaned results go back to the AI.
- **The application** identifies the user from the session and checks access to each resource, including lists and related records (ownership-based by default; roles decided in PDR-008 when needed). Tests cover allowed and denied access (PDR-005). The API uses a database role with only the rights the app needs.

### 2.2. Environment isolation and secret storage

| Environment | Data and credentials |
|---|---|
| Local | Own dev database with synthetic data; values in a git-ignored `.env` |
| Automated tests (local and CI) | Temporary PostgreSQL, synthetic data, per-run credentials |
| Development and staging | Each: isolated database, own roles, keys and tokens; synthetic data |
| Production | Isolated database, own roles, keys and tokens; real data stays inside production and its backup perimeter |

- A secret of a hosted app is stored in the settings of the environment and component that uses it.
- `.env.example` holds variable names with safe sample values only.
- Secrets never go into Git, Issues, PRs, chats, AI sessions, client bundles or build artifacts. Only public values may use client-exposed prefixes (for example `NEXT_PUBLIC_*`). Server secrets never appear in API responses.
- Preview and PR builds must not be able to reach production secrets or the production database.

### 2.3. Issue, rotation and revocation

- We keep a **secrets register** (`docs/operations/secrets-register.md`) with metadata only: purpose, environment, owner, consumers, storage, issue date, expiry or review date, how to revoke. Never values.
- Prefer short-lived credentials for automation when the platform supports them.
- Planned rotation: issue new → update consumers → verify → revoke old.
- Suspected leak: revoke or restrict immediately, then issue a replacement, check logs and artifacts, clean the place of exposure, and record the incident without the value.

### 2.4. CI and deployment security

- Check workflows on `pull_request` and `push` use `contents: read` and temporary test credentials; they get no hosted-environment secrets and no deploy rights.
- PR code runs only in the `pull_request` context, never in `pull_request_target` or other privileged workflows.
- Third-party Actions are pinned to a full commit SHA.
- Values from PRs and Issues are passed to scripts as data, never interpolated into shell commands.
- Deploy is separate from checks. Deploy credentials are given only to the deploy job and only for its target environment. Production deploy is manual after G6 (PDR-004, PDR-007).

### 2.5. Logging, diagnostics and audit

- Diagnostic logs are built from an explicit allow-list of fields: environment, commit SHA, operation, safe error code, correlation ID.
- Never logged: passwords, tokens, cookies, auth headers, connection strings, environment dumps, bodies with personal or financial data.
- Access to logs, reports and traces is restricted. Playwright reports are checked before they are shared. CI masking is an extra layer, not the main protection.
- Significant actions are written to an **audit log**: who, when, what, which resource, result.

### 2.6. Dependencies

New or updated dependencies are checked for known vulnerabilities. An applicable vulnerability is recorded in the Issue with a decision before verification is complete.

## 3. Rationale

- Least privilege and isolated environments limit the damage of any single mistake or leak.
- Keeping the AI system away from real secrets and data removes a whole class of risks while still letting it build and test.
- A metadata-only register makes rotation and revocation possible without spreading values.

## 4. Consequences and Constraints

- Some checks against real services need a human or a dedicated process, which is slower.
- Separate credentials per environment mean more setup per project; the template and runbook reduce it.
- Demo projects shown to clients use synthetic demo data only.

## 5. Change History

| Date | Version | Change and reason | Author | Status |
|---|---|---|---|---|
| 2026-12-03 | 0.1 | First draft. Based on Personal Finance PDR-0015 v1.2, kept almost as is as the company baseline; the dedicated GitHub-App operations process moved to the optional factory module (PDR-003) | M. Kovalova | Proposed |
