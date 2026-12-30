/** Rebuild the tracked font outputs with the Python toolchain in fonts/SOURCES.md. */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { test } from 'node:test';

test('the pinned font rebuild reproduces all tracked font outputs byte for byte', t => {
  const root = resolve(import.meta.dirname, '..');
  const scratch = mkdtempSync(join(tmpdir(), 'pm-brand-font-rebuild-'));
  t.after(() => rmSync(scratch, { recursive: true, force: true }));
  for (const script of ['fonts.ts', 'font-paths.ts']) {
    execFileSync(process.execPath, [join(root, 'scripts', script)], {
      cwd: scratch, timeout: 70_000, stdio: 'pipe',
      env: { ...process.env, PM_TELEMETRY_DISABLED: '1', PM_SENTRY_DISABLED: '1' },
    });
  }
  for (const file of [
    'fonts.css', 'fonts/OFL.txt', 'fonts/SOURCES.md', 'src/font-data.ts',
    'fonts/archivo-latin.woff2', 'fonts/publicsans-latin.woff2', 'fonts/martianmono-latin.woff2',
  ]) {
    assert.ok(readFileSync(join(scratch, file)).equals(readFileSync(join(root, file))), `Rebuilt bytes differ for ${file}`);
  }
});
