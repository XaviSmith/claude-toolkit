#!/usr/bin/env node
// PreToolUse guard for the toolkit plugin. No dependencies; needs Node.js 18 or later.
//
// Blocks the tool call (exit 2, reason on stderr, which Claude sees):
//   - git push with --force, -f or a +refspec
//   - git push --force-with-lease or --force-if-includes to main or master
//   - Edit or Write on .env files, except .env.example, .env.sample and .env.template
//
// Input it can't parse is allowed (exit 0). This is a guardrail against
// mistakes, not a sandbox: a determined shell command can still get around it.

import { execFileSync } from 'node:child_process';
import { basename, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const PROTECTED_BRANCHES = new Set(['main', 'master']);
const ENV_FILES_ALLOWED = new Set(['.env.example', '.env.sample', '.env.template']);
const EDIT_TOOLS = new Set(['Edit', 'Write', 'MultiEdit', 'NotebookEdit']);
const PUSH_OPTIONS_WITH_VALUE = new Set(['-o', '--push-option', '--repo', '--receive-pack', '--exec']);

// Split a shell command line into simple commands. Rough: quoted separators also split.
export function splitCommands(command) {
  return command
    .split(/&&|\|\||[;|\n]/)
    .map((part) => part.trim())
    .filter(Boolean);
}

// Whitespace tokenizer that strips simple quotes.
export function tokenize(segment) {
  const tokens = [];
  const pattern = /"([^"]*)"|'([^']*)'|(\S+)/g;
  let match;
  while ((match = pattern.exec(segment))) tokens.push(match[1] ?? match[2] ?? match[3]);
  return tokens;
}

// If the tokens are a `git push`, return its arguments and any `-C <dir>`; otherwise null.
export function parseGitPush(tokens) {
  const gitIndex = tokens.findIndex((t) => t === 'git' || t.endsWith('/git'));
  if (gitIndex === -1) return null;
  let dir = null;
  let i = gitIndex + 1;
  while (i < tokens.length && tokens[i].startsWith('-')) {
    if (tokens[i] === '-C') {
      dir = tokens[i + 1] ?? null;
      i += 2;
    } else if (tokens[i] === '-c') {
      i += 2;
    } else {
      i += 1;
    }
  }
  if (tokens[i] !== 'push') return null;
  return { args: tokens.slice(i + 1), dir };
}

// Return a reason to block this push, or null. `currentBranch` is called only when needed.
export function checkPush(args, currentBranch) {
  const flags = [];
  const positionals = [];
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (PUSH_OPTIONS_WITH_VALUE.has(arg)) {
      i++;
      continue;
    }
    if (arg.startsWith('-')) flags.push(arg);
    else positionals.push(arg);
  }
  const refspecs = positionals.slice(1); // the first positional is the remote

  const hardForce =
    flags.some((f) => f === '--force' || /^-[A-Za-z]*f[A-Za-z]*$/.test(f)) ||
    refspecs.some((r) => r.startsWith('+'));
  if (hardForce) {
    return 'Force-pushing with --force, -f or a +refspec is blocked. Use --force-with-lease on your own branch instead.';
  }

  const leaseForce = flags.some((f) => f.startsWith('--force-with-lease') || f === '--force-if-includes');
  if (leaseForce) {
    const targets = (refspecs.length ? refspecs : ['HEAD']).map((ref) => {
      const destination = ref.includes(':') ? ref.split(':').pop() : ref;
      const branch = destination.replace(/^refs\/heads\//, '');
      return branch === 'HEAD' ? currentBranch() : branch;
    });
    const protectedTarget = targets.find((t) => t && PROTECTED_BRANCHES.has(t));
    if (protectedTarget) {
      return `Force-pushing to ${protectedTarget} is blocked. Push to a feature branch and open a pull request.`;
    }
  }
  return null;
}

// Return a reason to block editing this file, or null.
export function checkEnvFile(filePath) {
  const name = basename(filePath);
  if (/^\.env(\..+)?$/.test(name) && !ENV_FILES_ALLOWED.has(name)) {
    return `Editing ${name} is blocked because it can hold secrets. Change .env.example instead, and let a person set real values.`;
  }
  return null;
}

function gitCurrentBranch(cwd) {
  try {
    // symbolic-ref works before the first commit; it fails on a detached HEAD, which returns null.
    return execFileSync('git', ['symbolic-ref', '--short', '-q', 'HEAD'], {
      cwd,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
  } catch {
    return null;
  }
}

// Return a reason to block the tool call described by a PreToolUse payload, or null.
export function evaluate(payload) {
  const tool = payload?.tool_name;
  const input = payload?.tool_input ?? {};
  const baseDir = payload?.cwd ?? process.cwd();

  if (tool === 'Bash' && typeof input.command === 'string') {
    for (const segment of splitCommands(input.command)) {
      const push = parseGitPush(tokenize(segment));
      if (!push) continue;
      const dir = push.dir ? resolve(baseDir, push.dir) : baseDir;
      const reason = checkPush(push.args, () => gitCurrentBranch(dir));
      if (reason) return reason;
    }
    return null;
  }

  if (EDIT_TOOLS.has(tool)) {
    const filePath = input.file_path ?? input.notebook_path;
    if (typeof filePath === 'string') return checkEnvFile(filePath);
  }
  return null;
}

async function main() {
  let raw = '';
  process.stdin.setEncoding('utf8');
  for await (const chunk of process.stdin) raw += chunk;

  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    process.exit(0);
  }

  const reason = evaluate(payload);
  if (reason) {
    process.stderr.write(`toolkit guard: ${reason}\n`);
    process.exit(2);
  }
  process.exit(0);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
