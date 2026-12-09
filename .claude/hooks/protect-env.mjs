#!/usr/bin/env node
// PreToolUse hook: blocks any agent read, search, edit, write or shell command that names a .env file.
// Second layer only: the sandbox in .claude/settings.json stops every shell process reading them (PDR-006).
// .env.example is allowed. Enforces PDR-006. Exit code 2 blocks the call and sends stderr to the agent.
// Pure Node, no dependencies, so it works the same on Mac, Linux and Windows.

const ENV_FILE = /^\.env(rc|[.*?[{].*)?$/;
const ENV_IN_COMMAND = /(^|[\s'"`/\\=<>(:{,])\.env(?!\.example(?![\w.-]))(rc|\.[\w.*?-]+)?(?=$|[\s'"`;|&<>)*?[{}:,])/;

function isEnvFile(filePath) {
  const name = String(filePath).split(/[\\/]/).pop();
  return ENV_FILE.test(name) && name !== '.env.example';
}

let raw = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => (raw += chunk));
process.stdin.on('end', () => {
  let input;
  try {
    input = JSON.parse(raw || '{}');
  } catch {
    process.exit(0); // not our business to break the agent on malformed input
  }
  const tool = input.tool_name ?? '';
  const args = input.tool_input ?? {};

  const target = args.file_path ?? args.notebook_path ?? args.path;
  if (target && isEnvFile(target)) {
    block(`Access to ${target} is blocked: secrets live in .env and only a person reads or edits it (PDR-006). Use .env.example instead, or ask the person.`);
  }
  if (tool === 'Grep' && typeof args.glob === 'string' && ENV_IN_COMMAND.test(args.glob)) {
    block('Searching .env files is blocked for agents (PDR-006).');
  }
  if (tool === 'Bash' && typeof args.command === 'string' && ENV_IN_COMMAND.test(args.command)) {
    block('This command touches a .env file, which is blocked for agents (PDR-006). Ask the person to run it, or use .env.example.');
  }
  process.exit(0);
});

function block(message) {
  process.stderr.write(message + '\n');
  process.exit(2);
}
