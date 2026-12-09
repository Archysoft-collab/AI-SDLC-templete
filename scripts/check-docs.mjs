#!/usr/bin/env node
// Checks the docs against the limits and formats in PDR-001 (acceptance test T5 of the template).
// Runs in the pre-commit hook, in CI and inside `pnpm run check`. Pure Node, no dependencies.
// Usage: node scripts/check-docs.mjs [--strict]   (--strict also fails on unfilled <PLACEHOLDERS>)

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = process.cwd();
const strict = process.argv.includes('--strict');
const errors = [];
const warnings = [];

const LIMITS = {
  agentsLines: 60,
  specLines: 800,
  pdrBytes: 10 * 1024,
  areaBytes: 15 * 1024,
  intentLines: 60,
};
const HEADER = /^Created: \d{4}-\d{2}-\d{2} · Updated: \d{4}-\d{2}-\d{2} · Status: [A-Za-z ]+ · Version: \d+\.\d+$/m;
const PLACEHOLDER = /<[A-Z][A-Z0-9_]+>/;

const rel = (p) => relative(root, p).split('\\').join('/');
const read = (p) => readFileSync(p, 'utf8');
const lines = (text) => text.split(/\r?\n/).length;
const mdFiles = (dir) =>
  existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.md') && f !== 'README.md').map((f) => join(dir, f)) : [];

function checkDocument(path, { maxBytes, maxLines } = {}) {
  const text = read(path);
  if (!HEADER.test(text)) errors.push(`${rel(path)}: header line missing or malformed (PDR-001, Headers)`);
  if (!/^## Change History\s*$/m.test(text)) errors.push(`${rel(path)}: no "## Change History" section`);
  if (maxBytes && statSync(path).size > maxBytes)
    errors.push(`${rel(path)}: ${statSync(path).size} bytes, limit ${maxBytes}. Split it or move detail out.`);
  if (maxLines && lines(text) > maxLines) errors.push(`${rel(path)}: ${lines(text)} lines, limit ${maxLines}`);
  if (PLACEHOLDER.test(text)) warnings.push(`${rel(path)}: still has <PLACEHOLDERS>`);
  return text;
}

// AGENTS.md: an index, not a manual
const agents = join(root, 'AGENTS.md');
if (!existsSync(agents)) errors.push('AGENTS.md is missing');
else if (lines(read(agents)) > LIMITS.agentsLines)
  errors.push(`AGENTS.md: ${lines(read(agents))} lines, limit ${LIMITS.agentsLines}`);

// Other files a new project must fill in: placeholders only
for (const file of ['AGENTS.md', 'README.md', '.claude/skills/brand/SKILL.md']) {
  const path = join(root, file);
  if (existsSync(path) && PLACEHOLDER.test(read(path))) warnings.push(`${file}: still has <PLACEHOLDERS>`);
}

// Design documents: header and Change History
for (const path of mdFiles(join(root, 'docs/design'))) checkDocument(path);

// PDRs: name, size, header, register
const decisions = join(root, 'docs/decisions');
const register = existsSync(join(decisions, 'README.md')) ? read(join(decisions, 'README.md')) : '';
for (const path of mdFiles(decisions)) {
  const name = path.split(/[\\/]/).pop();
  const match = name.match(/^(PDR-\d{3}) - [A-Za-z0-9&,()' -]+\.md$/);
  if (!match) {
    errors.push(`${rel(path)}: file name must be "PDR-NNN - English Title.md" with an ASCII hyphen`);
    continue;
  }
  checkDocument(path, { maxBytes: LIMITS.pdrBytes });
  if (!register.includes(match[1])) errors.push(`${rel(path)}: ${match[1]} is not in docs/decisions/README.md`);
}

// Spec: overview plus area files, each listed in the index
const spec = join(root, 'docs/spec.md');
const specText = existsSync(spec) ? checkDocument(spec, { maxLines: LIMITS.specLines }) : '';
if (!specText) errors.push('docs/spec.md is missing');
for (const path of mdFiles(join(root, 'docs/specs'))) {
  const text = checkDocument(path, { maxBytes: LIMITS.areaBytes });
  const id = text.match(/^# (PS-\d{3}) - /m)?.[1];
  if (!id) errors.push(`${rel(path)}: first heading must be "# PS-NNN - Area name"`);
  else if (!specText.includes(id)) errors.push(`${rel(path)}: ${id} is not in the index in docs/spec.md`);
}

// Changes: folder per branch, intent fits one screen
const changes = join(root, 'docs/changes');
if (existsSync(changes)) {
  for (const branch of readdirSync(changes)) {
    const dir = join(changes, branch);
    if (!statSync(dir).isDirectory()) continue;
    const intent = join(dir, 'intent.md');
    if (!existsSync(intent)) errors.push(`${rel(dir)}: no intent.md`);
    else checkDocument(intent, { maxLines: LIMITS.intentLines });
    if (existsSync(join(dir, 'plan.md'))) checkDocument(join(dir, 'plan.md'));
  }
}

for (const w of warnings) console.warn(`warn  ${w}`);
for (const e of errors) console.error(`error ${e}`);
if (strict && warnings.length) errors.push(...warnings);
if (errors.length) {
  console.error(`\ncheck-docs: ${errors.length} problem(s). See PDR-001.`);
  process.exit(1);
}
console.log(`check-docs: ok${warnings.length ? ` (${warnings.length} warning(s))` : ''}`);
