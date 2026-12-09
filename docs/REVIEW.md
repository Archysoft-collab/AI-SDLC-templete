# Review policy

Written and owned by the team, not by an agent. An agent may suggest changes (see `docs/IMPROVE.md`); a person makes them.

Every change is reviewed against this policy before it merges, from a clean context. The reviewer reports findings and changes nothing.

## Passes

Make a separate pass over the whole change for each of these:

1. **Bugs:** the code does what it is meant to, including empty, boundary and error cases.
2. **Security:** no secrets or personal data exposed; nobody can do what they should not; access checks cover lists and related records (PDR-006).
3. **Matches the spec and the plan:** the change does what `docs/spec.md`, the area files it touches and `docs/changes/<folder>/plan.md` say. Nothing missing, nothing extra.
4. **Described by the spec:** flag code whose behavior the spec does not describe.
5. **Tests:** every AC in scope has a test carrying its ID; tests were not weakened; thresholds come from the intent or spec (PDR-005).
6. **Standards:** the change follows PDR-005, section Standards in our own words, and the proofs table there for its kind of change.
7. **Docs:** STATUS, Change Histories and affected design files are updated in the same change.

## Important

An Important finding must be fixed before the merge. A finding is Important if the change breaks behavior that should work, leaks data, misses or contradicts the spec or plan, lacks a required test, or breaks a rule in `AGENTS.md` or a PDR.

## Nits

A nit is a small point, such as naming or style, that does not block the merge. Report at most five.

## Report format

```
# Review: <branch> against dev
## Important
- <file>:<line> — <problem> — <consequence> — <rule or AC ID>
## Nits (max 5)
- <file>:<line> — <point>
## Clean passes
- <pass>: clean
## Verification
Passed / Failed / Incomplete — <checks run and their results; checks not run, and why>
```

Verification is Passed only if every required check ran and passed; a check that did not run makes it Incomplete (PDR-002 §6). The reviewer never records acceptance: that is the PO's.

Save the report as `docs/changes/<folder>/review.md`.
