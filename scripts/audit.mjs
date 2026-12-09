#!/usr/bin/env node
// Dependency audit with waivers (PDR-006, Dependencies). Runs in CI and on demand.
// Fails on any high or critical advisory that has no valid waiver in audit-waivers.json,
// and on any waiver that is expired or incomplete. Pure Node, no dependencies.
// Usage: node scripts/audit.mjs

import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const BLOCKING = new Set(['high', 'critical']);
const MAX_DAYS = 90;
const FIELDS = ['id', 'package', 'reason', 'followUp', 'approvedBy', 'approved', 'expires'];
const GHSA = /GHSA(-[23456789cfghjmpqrvwx]{4}){3}/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

const errors = [];
const warnings = [];
const today = new Date().toISOString().slice(0, 10);
const days = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);

if (!existsSync(join(root, 'package.json'))) {
  console.log('audit: no package.json yet, nothing to audit');
  process.exit(0);
}

// 1. Waivers: each one complete, approved and not expired
const waiverFile = join(root, 'audit-waivers.json');
const waivers = existsSync(waiverFile) ? JSON.parse(readFileSync(waiverFile, 'utf8')).waivers ?? [] : [];
const valid = new Map();
for (const w of waivers) {
  const label = w.id ?? JSON.stringify(w);
  const missing = FIELDS.filter((f) => !w[f]);
  if (missing.length) errors.push(`waiver ${label}: missing ${missing.join(', ')}`);
  else if (!GHSA.test(w.id)) errors.push(`waiver ${label}: id must be a GHSA ID`);
  else if (!DATE.test(w.approved) || !DATE.test(w.expires)) errors.push(`waiver ${label}: dates must be YYYY-MM-DD`);
  else if (days(w.approved, w.expires) > MAX_DAYS)
    errors.push(`waiver ${label}: expires more than ${MAX_DAYS} days after approval`);
  else if (w.expires < today) errors.push(`waiver ${label}: expired on ${w.expires}; fix it (${w.followUp}) or renew it`);
  else valid.set(w.id, w);
}

// 2. Advisories from the package manager
const run = spawnSync('pnpm', ['audit', '--json'], {
  cwd: root,
  encoding: 'utf8',
  shell: process.platform === 'win32',
  maxBuffer: 64 * 1024 * 1024,
});
let report;
try {
  report = JSON.parse(run.stdout);
} catch {
  console.error(`audit: could not read the output of pnpm audit --json\n${run.stderr || run.stdout}`);
  process.exit(1);
}
if (report.error) {
  console.error(`audit: pnpm audit failed: ${JSON.stringify(report.error)}`);
  process.exit(1);
}

const advisories = Object.values(report.advisories ?? {});
const seen = new Set();
for (const a of advisories) {
  if (!BLOCKING.has(a.severity)) continue;
  const id = a.github_advisory_id ?? String(a.url ?? '').match(GHSA)?.[0] ?? `advisory ${a.id}`;
  seen.add(id);
  const where = `${a.module_name} ${a.vulnerable_versions ?? ''}`.trim();
  if (valid.has(id)) warnings.push(`${id} (${a.severity}, ${where}) waived until ${valid.get(id).expires}`);
  else errors.push(`${id} (${a.severity}, ${where}): ${a.title ?? ''} ${a.url ?? ''}`.trim());
}
for (const id of valid.keys()) if (!seen.has(id)) warnings.push(`waiver ${id} no longer needed: remove it`);

for (const w of warnings) console.log(`note: ${w}`);
if (errors.length) {
  console.error(`audit: ${errors.length} problem(s):`);
  for (const e of errors) console.error(`- ${e}`);
  console.error('Fix the dependency, or add a waiver the PO approves in the PR (PDR-006, Dependencies).');
  process.exit(1);
}
console.log(`audit: no unwaived high or critical advisories (${advisories.length} advisories checked)`);
