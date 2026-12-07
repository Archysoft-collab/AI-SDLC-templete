#!/usr/bin/env node
// Stop hook: when the agent finishes a turn, run `pnpm run check:quick` and send any failure back to it.
// It blocks once, then lets the agent stop (stop_hook_active), so it can never loop forever.
// Skips quietly until the project has a package.json with a check:quick script (created by the mvp change).
// Pure Node, no dependencies, so it works the same on Mac, Linux and Windows.

import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

let raw = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => (raw += chunk));
process.stdin.on('end', () => {
  let input = {};
  try {
    input = JSON.parse(raw || '{}');
  } catch {
    process.exit(0);
  }
  if (input.stop_hook_active) process.exit(0); // already blocked once this turn: let it stop

  const root = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
  const pkgPath = join(root, 'package.json');
  if (!existsSync(pkgPath)) process.exit(0);
  let scripts = {};
  try {
    scripts = JSON.parse(readFileSync(pkgPath, 'utf8')).scripts ?? {};
  } catch {
    process.exit(0);
  }
  if (!scripts['check:quick']) process.exit(0);

  // Nothing changed since the last commit: nothing to check.
  const status = spawnSync('git', ['status', '--porcelain'], { cwd: root, encoding: 'utf8' });
  if (status.status === 0 && status.stdout.trim() === '') process.exit(0);

  const run = spawnSync('pnpm', ['run', 'check:quick'], {
    cwd: root,
    encoding: 'utf8',
    shell: process.platform === 'win32',
    maxBuffer: 20 * 1024 * 1024,
  });
  if (run.status === 0) process.exit(0);

  const output = `${run.stdout ?? ''}\n${run.stderr ?? ''}`.trim().split('\n').slice(-60).join('\n');
  process.stdout.write(
    JSON.stringify({
      decision: 'block',
      reason: `pnpm run check:quick failed. Fix the cause (not the test, not the rule), then finish.\n\n${output}`,
    }),
  );
  process.exit(0);
});
