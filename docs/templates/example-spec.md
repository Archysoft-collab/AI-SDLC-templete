# PS-001 - Money operations (example)

Created: 2026-12-07 · Updated: 2026-12-07 · Status: Draft · Version: 0.1

<!-- A worked example of docs/templates/spec-area.md, shortened and translated from the Operations
     specification of an earlier project. It shows the level of detail to aim for. Do not copy its
     rules into a product, and do not list it in docs/spec.md. -->

## Goal

A person records income, expenses and transfers between their accounts and sees the effect on available money.

## Scope

- **In:** entering the three operation types, previewing balances, saving.
- **Out:** editing or deleting a saved operation (a later area); debts.

## Scenarios

- **SC-01** A user records income and sees the account's available money grow by that amount.
- **SC-02** A user records an expense and sees the available money fall by that amount.
- **SC-03** A user records a transfer, entering the amount sent and the amount received.
- **SC-04** A user whose save fails sees the reason and keeps everything they typed.

## Acceptance criteria

- **AC-01** (→ SC-01) If available money is 1,000 and income of 200 is saved, then it shows 1,200.
- **AC-02** (→ SC-02) If available money is 100 and an expense of 150 is saved, then it shows -50; the save is not blocked.
- **AC-03** (→ SC-03) If 200 USD is sent and 8,628 UAH is received, then each account changes by its own amount and no rate is asked for.
- **AC-04** (→ SC-03) If both accounts are the same, then the transfer is rejected.
- **AC-05** (→ SC-01, SC-02) If an amount is 100.001, then it is rejected, not rounded.
- **AC-06** (→ SC-04) If saving fails, then the reason is shown and every field keeps its value.

## Business rules

- Amounts are positive, with at most two decimal places.
- The date defaults to today in the user's time zone; future dates are rejected.
- A closed account accepts no new operations.

## Constraints

- A user sees and changes only their own accounts (PDR-006).

## Open questions

- In what order are operations with the same date listed? — PO
- What happens to a typed amount when the account is changed? — PO

## Change History

| Date | Version | Change | By |
|---|---|---|---|
| 2026-12-07 | 0.1 | Added as the template's worked example | fanni |
