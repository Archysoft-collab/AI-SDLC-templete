# Data Model — <Project Name>

**Date:** YYYY-MM-DD\
**Status:** Draft\
**Version:** 0.1

**Scope:** Project\
**Owner:** <Architect>\
**Related decisions:** PDR-008 — Design, Architecture and Technology Stack

> SDLC stage: **Design**, after the mockups are approved. **One model for the whole application**, refined at every iteration; never a separate model per feature. Types are **neutral** (not tied to a database) so the model survives a change of stack. At Build, the first migration and the initial seed are generated from this file for the database chosen in PDR-008.

## 1. Entities Overview

```mermaid
erDiagram
  USER ||--o{ ENTITY_A : owns
  ENTITY_A ||--o{ ENTITY_B : has
```

## 2. Entities

### <Entity name>

<What it represents. Which module owns it. Specs: PS-NNN.>

| Field | Type | Required | Rules |
|---|---|---|---|
| id | unique identifier | yes | generated |
| name | text (max 200) | yes | unique per owner |
| amount | decimal (2 places) | no | ≥ 0 |
| status | enum: active, archived | yes | default active |
| owner_id | reference → User | yes | ownership for access checks |
| created_at | date-time | yes | set on create |
| updated_at | date-time | yes | set on every change |

<Repeat for each entity.>

## 3. Relations

| From | To | Cardinality | On delete |
|---|---|---|---|
| <Entity A> | <Entity B> | 1 → many | <restrict / cascade / archive> |

## 4. Invariants and Rules

- <e.g. a lead has exactly one current stage>
- <money: stored as decimal with N places; rounding rule>

## 5. Seed Data

| Entity | Initial values | Purpose |
|---|---|---|
| <Stage> | <New, Contacted, Won, Lost> | reference data |

## 6. Iteration Log

| Iteration | Entities added or changed | Reason (PS / change) |
|---|---|---|
| 1 | <…> | <…> |

## Change History

| Date | Version | Change and reason | Author | Status |
|---|---|---|---|---|
| YYYY-MM-DD | 0.1 | First draft | <name> | Draft |
