import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { test } from 'node:test';

test('the isolated local gate forwards public tag authentication and both telemetry opt-outs', t => {
  const root = mkdtempSync(join(tmpdir(), 'pm-brand-coverage-env-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  mkdirSync(join(root, 'scripts'));
  writeFileSync(join(root, 'scripts/coverage.ts'), [
    'import assert from "node:assert/strict";',
    'assert.equal(process.env.GH_TOKEN, "local-fixture");',
    'assert.equal(process.env.PM_TELEMETRY_DISABLED, "1");',
    'assert.equal(process.env.PM_SENTRY_DISABLED, "1");',
    'assert.equal(process.env.EXTRA_FIXTURE_VARIABLE, undefined);',
  ].join('\n'));
  const result = spawnSync(process.execPath, [resolve('scripts/local-ci-tests.ts')], {
    cwd: root, encoding: 'utf8', timeout: 15_000,
    env: { ...process.env, GH_TOKEN: 'local-fixture', EXTRA_FIXTURE_VARIABLE: 'omit-me' },
  });
  assert.ifError(result.error);
  assert.equal(result.status, 0, result.stderr);
});

test('coverage launcher merges split process coverage within a constrained reporter heap', t => {
  const root = mkdtempSync(join(tmpdir(), 'pm-brand-coverage-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  for (const directory of ['dist', 'scripts/nested', 'test', 'node_modules/c8/bin']) {
    mkdirSync(join(root, directory), { recursive: true });
  }
  copyFileSync(new URL('../scripts/coverage.ts', import.meta.url), join(root, 'scripts/coverage.ts'));
  writeFileSync(join(root, 'package.json'), JSON.stringify({ private: true, type: 'module', coverageGate: {
    sources: ['src', 'scripts/nested/guard.ts'],
    tests: ['test/*.test.ts'],
    thresholds: { statements: 100, branches: 100, functions: 100, lines: 100 },
    ignore: [],
    manualScripts: { 'scripts/inspect.ts': 'Reads a local export on demand.' },
  } }));
  writeFileSync(join(root, 'dist/choose.js'), 'export function choose(value) {\n  if (value) return 1;\n  return 2;\n}\n');
  writeFileSync(join(root, 'scripts/nested/guard.ts'), 'export function guard(value: boolean) {\n  return value ? 1 : 2;\n}\n');
  writeFileSync(join(root, 'scripts/inspect.ts'), 'throw new Error("operator tool");\n');

  const c8 = createRequire(import.meta.url).resolve('c8/bin/c8.js');
  writeFileSync(join(root, 'node_modules/c8/bin/c8.js'), [
    'const { spawnSync } = require("node:child_process");',
    `const result = spawnSync(process.execPath, ["--max-old-space-size=64", ${JSON.stringify(c8)}, ...process.argv.slice(2)], { stdio: "inherit", timeout: 60_000 });`,
    'if (result.error) throw result.error;',
    'process.exitCode = result.status ?? 1;',
  ].join('\n'));

  // Distinct raw inputs need only one physical copy of the excluded payload.
  const ranges = Array.from({ length: 80_000 }, (_, offset) => ({
    startOffset: offset, endOffset: offset + 1, count: offset % 2,
  }));
  writeFileSync(join(root, 'noise.json'), JSON.stringify({ result: [{
    scriptId: '1', url: 'node:coverage-fixture-unmeasured',
    functions: [{ functionName: 'unmeasured', isBlockCoverage: true, ranges: [
      { startOffset: 0, endOffset: ranges.length, count: 1 }, ...ranges,
    ] }],
  }] }));
  const imports = [
    'import assert from "node:assert/strict";',
    'import { test } from "node:test";',
    'import { choose } from "../dist/choose.js";',
    'import { guard } from "../scripts/nested/guard.ts";',
  ];
  writeFileSync(join(root, 'test/left.test.ts'), [...imports,
    'import { linkSync } from "node:fs";',
    'import { join } from "node:path";',
    'test("left branch", () => assert.deepEqual([choose(true), guard(true)], [1, 1]));',
    'const counters = process.env.NODE_V8_COVERAGE;',
    'assert.ok(counters);',
    'for (let index = 0; index < 24; index++) {',
    '  linkSync(new URL("../noise.json", import.meta.url), join(counters, `noise-${index}.json`));',
    '}',
  ].join('\n'));
  const rightFile = join(root, 'test/right.test.ts');
  const rightTest = [...imports, 'test("right branch", () => assert.deepEqual([choose(false), guard(false)], [2, 2]));'].join('\n');
  writeFileSync(rightFile, rightTest);

  /** Launch c8 in the fixture without inheriting the surrounding test run. */
  const run = () => spawnSync(process.execPath, ['scripts/coverage.ts'], {
    cwd: root, encoding: 'utf8', timeout: 65_000,
    env: { ...process.env, NODE_TEST_CONTEXT: undefined, NODE_V8_COVERAGE: undefined },
  });
  const report = join(root, 'coverage/coverage-summary.json');
  const covered = run();
  assert.equal(covered.status, 0, covered.stderr);
  assert.match(covered.stdout, /All files\s+\|\s+100\s+\|\s+100\s+\|\s+100\s+\|\s+100/u);
  assert.ok(existsSync(report));
  const files = Object.keys(JSON.parse(readFileSync(report, 'utf8'))).filter(key => key !== 'total');
  assert.deepEqual(files.map(file => file.slice(root.length + 1).replaceAll('\\', '/')).sort(), ['dist/choose.js', 'scripts/nested/guard.ts']);

  const newScript = join(root, 'scripts/nested/unclassified.ts');
  writeFileSync(newScript, 'export const extra = 1;\n');
  const unclassified = run();
  assert.equal(unclassified.status, 1, unclassified.stdout);
  assert.match(unclassified.stderr, /Unclassified script: scripts\/nested\/unclassified\.ts/u);
  assert.equal(existsSync(report), false);
  rmSync(newScript);

  rmSync(rightFile);
  try {
    const uncovered = run();
    assert.equal(uncovered.status, 1, uncovered.stderr);
    assert.match(uncovered.stderr, /Coverage for branches .* does not meet global threshold \(100%\)/u);
    assert.equal(existsSync(report), false);
  } finally {
    writeFileSync(rightFile, rightTest);
  }
  const restored = run();
  assert.equal(restored.status, 0, restored.stderr);
  assert.ok(existsSync(report));
});
