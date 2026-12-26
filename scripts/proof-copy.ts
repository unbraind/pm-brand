/** Disposable package copies in which a proof removes one behavior and expects a test to notice. */
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

/** Run a proof in a copy of the named paths; linked directories stay shared and are never written. */
export function withProofCopy(prefix: string, copied: readonly string[], linked: readonly string[], prove: (root: string) => void): void {
  const root = mkdtempSync(join(tmpdir(), prefix));
  try {
    for (const path of copied) cpSync(path, join(root, path), { recursive: true });
    for (const path of linked) symlinkSync(resolve(path), join(root, path), 'dir');
    prove(root);
  } finally { rmSync(root, { recursive: true, force: true }); }
}

/** Replace one exact source text while `check` runs, then restore the file. */
export function withRevert(path: string, from: string, to: string, check: () => void): void {
  const original = readFileSync(path, 'utf8');
  assert.ok(original.includes(from), `${path} no longer contains the text to revert`);
  writeFileSync(path, original.replace(from, to));
  try { check(); } finally { writeFileSync(path, original); }
}

/** Compile the copy with the package's own compiler. */
export function compileCopy(root: string): void {
  execFileSync(process.execPath, [resolve('node_modules/typescript/bin/tsc')], { cwd: root, stdio: 'pipe' });
}

/** Run the selected tests of the copy. */
function runTests(root: string, args: readonly string[]) {
  return spawnSync(process.execPath, ['--test', ...args], { cwd: root, encoding: 'utf8', timeout: 30000 });
}

/** Control run: without a removed behavior the selected tests must run and pass, or a later failure proves nothing. */
export function expectPass(root: string, args: readonly string[]): void {
  const result = runTests(root, args);
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.doesNotMatch(result.stdout, /^ℹ pass 0$/mu, 'no test was selected');
}

/** Require that the selected tests of the copy run and fail with the expected message. */
export function expectRegression(root: string, args: readonly string[], message: RegExp = /AssertionError/u): void {
  const result = runTests(root, args);
  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stdout, message);
}
