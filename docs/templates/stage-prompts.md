# Stage prompts

The standard prompts for each stage (PDR-002). Copy them as they are; `<branch>` is the current branch and `<folder>` is its change folder: the branch name with each `/` replaced by `-` (`feat/dark-mode` → `feat-dark-mode`). After each stage, read the diff, fix what is wrong, and make the gate commit.

**Fresh session** means a clean context: `/clear` in Claude Code, a new chat in other agents.

## 0. Start a change

```
git checkout dev && git pull
git checkout -b <branch>
```

## 1. Plan

```
Create docs/changes/<folder>/intent.md from docs/templates/intent.md for this idea: [your description]. Read docs/spec.md first. Then ask me about anything unclear or missing, at most three questions: scope, users, constraints and what success looks like. Push back if something is vague or can't be measured. Update the intent with my answers.
```

Commit: `Plan: intent agreed`

## 2. Design

### The spec

```
Read docs/changes/<folder>/intent.md and update docs/spec.md and the area files in docs/specs/ so they describe the product with this change, as it will be once it's merged. Add an area file from docs/templates/spec-area.md if the change needs one. Give every scenario and acceptance criterion an ID, with concrete values. Use the brand skill. List any concerns at the top of your reply.
```

Resolve the concerns, then read the spec diff: that diff is the design. Update `docs/design/` and answer the Design questions checklist in PDR-008 where the change touches them.

Commit: `Design: spec`

### The look (UI changes only)

```
Make three different mockups of [the pages] as HTML files in docs/design/mockups/, following docs/spec.md and the brand skill. Take a screenshot of each with Playwright and save it beside the HTML.
```

Choose one, then:

```
Record my choice, [mockup], and my reasons, [reasons], in docs/spec.md under Look and feel. Delete the other mockups.
```

Commit: `Design: chosen mockup`

## 3. Build

### The plan

```
Read docs/changes/<folder>/intent.md and docs/spec.md and write docs/changes/<folder>/plan.md from docs/templates/plan.md: Files that change (grouped by part, so that different agents never edit the same file), Order of work in phases, Risks, and Proof listing the unit and end-to-end tests with their AC IDs. Don't write any code yet.
```

Question the plan: What could this break? Which step is riskiest? What did you decide against? Revise until another engineer could build from `plan.md` alone.

Then the Product Owner authorizes building this plan (PDR-002, Definition of Ready). Do not start the build without it.

Commit: `Build: plan`

### The build (fresh session)

```
Implement docs/changes/<folder>/plan.md, following its order of work. For each test in Proof, write it first and show me it fails, then write the code. Run pnpm run check as you go. Don't change a test to make it pass. Update docs/STATUS.md. Leave the commits to me.
```

Commit: `Build: <feature>`

## 4. Test

```
Run pnpm run check and fix failures until it passes. Then use the ui-check subagent to check the pages this change adds or changes, and show me its report and the screenshots.
```

Then run `pnpm run check` yourself, start the app as `docs/STATUS.md` says, and walk through the success criteria in the intent.

Commit: `Test: <what>`

## 5. Deploy

### Review (fresh session)

```
Use the reviewer subagent to review this branch against dev with docs/REVIEW.md. Save its report as docs/changes/<folder>/review.md. Report only, skip style.
```

```
Fix the Important findings in docs/changes/<folder>/review.md. Run pnpm run check when you're done. Leave the commits to me.
```

Commit: `Deploy: review fixes`

### Independent review (Extended level; optional otherwise; a different agent)

```
Review this branch against dev with docs/REVIEW.md. Write your findings to docs/changes/<folder>/independent-review.md and don't change anything else. Skip style.
```

Commit: `Deploy: independent review`

### Improve the harness (same session)

```
Follow docs/IMPROVE.md for this change. Leave the commits to me.
```

Commit: `Deploy: harness improved`. Push, wait for CI, open a PR to `dev`. The PO merges.

If CI fails:

```
The CI run failed with this error: [paste]. Find the root cause, fix it and run pnpm run check. Leave the commits to me.
```

## 6. Maintain

```
Here's what I noticed using the app: [notes]. Add these to docs/STATUS.md under Ideas for later, one line each.
```

Commit: `Maintain: ideas for later`

For a broken control limit (PDR-007):

```
Metric [name] broke its control limit: [data]. Investigate the cause in [logs, events, tickets]. Then draft docs/changes/<new-folder>/intent.md with Parent: <folder> and Trigger: [the limit and the data]. Keep the parent's constraints and mark new ones NEW. Don't decide the fix.
```

## Resume after a break (any stage, fresh session)

```
Read the project and tell me what to do next.
```
