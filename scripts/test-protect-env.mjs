#!/usr/bin/env node
// Tests .claude/hooks/protect-env.mjs. It only sends text to the hook; it opens no secret file.
// Usage: node scripts/test-protect-env.mjs

import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const hook = fileURLToPath(new URL('../.claude/hooks/protect-env.mjs', import.meta.url));
const bash = (command) => ['Bash', { command }];
const BLOCK = 2;
const ALLOW = 0;

const cases = [
  [BLOCK, ...bash('cat .env')],
  [BLOCK, ...bash('cat ./apps/api/.env.local')],
  [BLOCK, ...bash('source .env.production')],
  [BLOCK, ...bash('cat .env*')],
  [BLOCK, ...bash('cat .env?')],
  [BLOCK, ...bash('cat .env.*')],
  [BLOCK, ...bash('cat .env{,.local}')],
  [BLOCK, ...bash('git show main:.env')],
  [BLOCK, 'Read', { file_path: '/repo/apps/web/.env.local' }],
  [BLOCK, 'Edit', { file_path: '.env' }],
  [BLOCK, 'Grep', { pattern: 'KEY', glob: '.env*' }],
  [BLOCK, ...bash('cat .envrc')],
  [BLOCK, ...bash('cat .env.example.local')],
  [BLOCK, 'Read', { file_path: 'apps/api/.envrc' }],
  [ALLOW, ...bash('cat .env.example')],
  [ALLOW, ...bash('git status')],
  [ALLOW, 'Read', { file_path: '.env.example' }],
  [ALLOW, 'Read', { file_path: 'docs/spec.md' }],
];

let failed = 0;
for (const [expected, tool_name, tool_input] of cases) {
  const { status } = spawnSync('node', [hook], { input: JSON.stringify({ tool_name, tool_input }) });
  const ok = status === expected;
  if (!ok) failed++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${expected === BLOCK ? 'block' : 'allow'} ${tool_name} ${JSON.stringify(tool_input)}`);
}
console.log(failed ? `${failed} of ${cases.length} failed` : `all ${cases.length} passed`);
process.exit(failed ? 1 : 0);
