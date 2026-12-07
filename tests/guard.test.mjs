// Tests for plugins/toolkit/scripts/guard.mjs. Run with: node --test tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync, execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { evaluate, checkPush, checkEnvFile } from '../plugins/toolkit/scripts/guard.mjs';

const GUARD = join(dirname(fileURLToPath(import.meta.url)), '../plugins/toolkit/scripts/guard.mjs');

const bash = (command, cwd) => ({ tool_name: 'Bash', tool_input: { command }, cwd });
const edit = (file_path) => ({ tool_name: 'Edit', tool_input: { file_path } });
const noBranch = () => null;

function runGuard(payload) {
  const input = typeof payload === 'string' ? payload : JSON.stringify(payload);
  return spawnSync(process.execPath, [GUARD], { input, encoding: 'utf8' });
}

test('allows an ordinary push', () => {
  assert.equal(evaluate(bash('git push origin feature/invoices')), null);
  assert.equal(evaluate(bash('git push -u origin HEAD')), null);
});

test('blocks --force and -f, alone or combined', () => {
  for (const cmd of ['git push --force', 'git push -f origin main', 'git push -uf origin feature', 'git push origin feature --force']) {
    assert.match(evaluate(bash(cmd)), /blocked/, cmd);
  }
});

test('blocks a +refspec', () => {
  assert.match(evaluate(bash('git push origin +feature')), /blocked/);
  assert.match(evaluate(bash('git push origin +HEAD:main')), /blocked/);
});

test('finds a push inside a chained command and after git -C', () => {
  assert.match(evaluate(bash('pnpm test && git push --force')), /blocked/);
  assert.match(evaluate(bash('git -C ../other push -f')), /blocked/);
});

test('allows --force-with-lease to a feature branch', () => {
  assert.equal(checkPush(['--force-with-lease', 'origin', 'feature/x'], noBranch), null);
  assert.equal(checkPush(['--force-with-lease', 'origin', 'HEAD:refs/heads/feature/x'], noBranch), null);
});

test('blocks --force-with-lease to main or master', () => {
  assert.match(checkPush(['--force-with-lease', 'origin', 'main'], noBranch), /main is blocked/);
  assert.match(checkPush(['--force-if-includes', '--force-with-lease', 'origin', 'HEAD:master'], noBranch), /master is blocked/);
});

test('uses the current branch when a lease push names no refspec', () => {
  const dir = mkdtempSync(join(tmpdir(), 'guard-'));
  try {
    execFileSync('git', ['init', '-q', '-b', 'main'], { cwd: dir });
    assert.match(evaluate(bash('git push --force-with-lease', dir)), /main is blocked/);
    execFileSync('git', ['checkout', '-q', '-b', 'feature'], { cwd: dir });
    assert.equal(evaluate(bash('git push --force-with-lease', dir)), null);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('blocks edits to .env files but not to example files', () => {
  assert.match(checkEnvFile('/repo/.env'), /blocked/);
  assert.match(checkEnvFile('/repo/apps/web/.env.local'), /blocked/);
  assert.match(checkEnvFile('.env.production'), /blocked/);
  assert.equal(checkEnvFile('/repo/.env.example'), null);
  assert.equal(checkEnvFile('/repo/src/env.ts'), null);
  assert.equal(checkEnvFile('/repo/.envrc-notes.md'), null);
});

test('ignores tools it does not guard', () => {
  assert.equal(evaluate({ tool_name: 'Read', tool_input: { file_path: '/repo/.env' } }), null);
});

test('exits 2 with the reason on stderr when blocking', () => {
  const result = runGuard(bash('git push --force'));
  assert.equal(result.status, 2);
  assert.match(result.stderr, /^toolkit guard: /);
});

test('exits 0 when allowing', () => {
  assert.equal(runGuard(edit('/repo/README.md')).status, 0);
});

test('exits 0 on input it cannot parse', () => {
  assert.equal(runGuard('not json').status, 0);
});
