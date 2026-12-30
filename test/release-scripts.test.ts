import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { devNull, tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { test, type TestContext } from 'node:test';
import { testTime } from './support/time.ts';

const packageRoot = resolve(import.meta.dirname, '..');
const { coverageGate } = JSON.parse(readFileSync(join(packageRoot, 'package.json'), 'utf8')) as { coverageGate: { sources: string[] } };

/** Create a disposable package that resolves only the installed test dependencies. */
function fixture(t: TestContext, fields: Record<string, unknown> = {}) {
  const cwd = mkdtempSync(join(tmpdir(), 'pm-brand-release-script-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const env = {
    ...process.env, HOME: cwd, GIT_CONFIG_GLOBAL: devNull, GIT_CONFIG_NOSYSTEM: '1',
    GIT_AUTHOR_NAME: 'Fixture', GIT_AUTHOR_EMAIL: 'fixture@example.invalid',
    GIT_COMMITTER_NAME: 'Fixture', GIT_COMMITTER_EMAIL: 'fixture@example.invalid',
    PM_PATH: undefined, PM_GLOBAL_PATH: undefined, PM_TELEMETRY_DISABLED: '1', PM_SENTRY_DISABLED: '1',
    NPM_CONFIG_USERCONFIG: devNull, npm_config_userconfig: devNull,
  };
  writeFileSync(join(cwd, 'package.json'), JSON.stringify({ name: 'brand-fixture', version: '1.0.0', type: 'module', ...fields }));
  symlinkSync(join(packageRoot, 'node_modules'), join(cwd, 'node_modules'), 'junction');
  /** Launch a CLI without resolving a project outside the fixture. */
  const command = (binary: string, args: string[]) =>
    execFileSync(binary, args, { cwd, env, encoding: 'utf8', timeout: testTime(20_000) });
  /** Exercise the measured source rather than a copy with a different coverage path. */
  const run = (name: string, status = 0, args: string[] = [], extra: NodeJS.ProcessEnv = {}) => {
    assert.ok(coverageGate.sources.includes(`scripts/${name}`), `coverage gate must measure ${name}`);
    const result = spawnSync(process.execPath, [join(packageRoot, 'scripts', name), ...args], {
      cwd, env: { ...env, ...extra }, encoding: 'utf8', timeout: testTime(25_000),
    });
    assert.ifError(result.error);
    const output = result.stdout + result.stderr;
    assert.equal(result.status, status, output);
    return output;
  };
  return { cwd, command, run };
}

test('quality gates accept documented TypeScript and report bad inputs', t => {
  const { cwd, run } = fixture(t, { docstringGate: { sources: ['src'] }, duplicationGate: { threshold: 0 } });
  for (const dir of ['src', 'scripts', 'test']) mkdirSync(join(cwd, dir));
  for (const dir of ['scripts', 'test']) writeFileSync(join(cwd, dir, 'fixture.ts'), 'export {};\n');
  const input = join(cwd, 'src', 'fixture.ts');
  writeFileSync(input, '/** Return a deterministic integer for release validation. */\nexport function fixture() { return 7; }\n');
  run('lint.ts');
  assert.match(run('docstrings.ts'), /1 declarations/u);
  assert.match(run('duplication-gate.ts'), /0% duplicated/u);
  writeFileSync(input, 'export function fixture() { debugger; return 7; }\n');
  assert.match(run('lint.ts', 1), /no-debugger/u);
  assert.match(run('docstrings.ts', 1), /fixture\.ts:.*fixture/u);
  writeFileSync(join(cwd, 'package.json'), '{"type":"module"}');
  assert.match(run('duplication-gate.ts', 1), /has no `duplicationGate` block/u);
});

test('the offline audit and real npm pack gates pass and refuse their package inputs', t => {
  const { cwd, run } = fixture(t, { files: ['dist', 'outside.txt'] });
  const offline = { NPM_CONFIG_OFFLINE: 'true' };
  assert.match(run('audit.ts', 1, [], offline), /EAUDITNOLOCK|existing lockfile/u);
  writeFileSync(join(cwd, 'package-lock.json'), JSON.stringify({
    name: 'brand-fixture', version: '1.0.0', lockfileVersion: 3,
    packages: { '': { name: 'brand-fixture', version: '1.0.0' } },
  }));
  assert.match(run('audit.ts', 0, [], offline), /0 vulnerabilities/u);
  run('audit.ts', 1, [], { PATH: cwd });
  mkdirSync(join(cwd, 'dist'));
  writeFileSync(join(cwd, 'dist', 'index.js'), 'export const brand = true;\n');
  assert.match(run('pack.ts'), /Verified \d+ intended packed files/u);
  writeFileSync(join(cwd, 'outside.txt'), 'Unexpected package member');
  assert.match(run('pack.ts', 1), /Unintended packed file: outside\.txt/u);
});

test('the font gate accepts all three shipped faces and refuses missing and oversized sets', t => {
  const { cwd, run } = fixture(t);
  const fonts = join(cwd, 'fonts');
  cpSync(join(packageRoot, 'fonts'), fonts, { recursive: true });
  assert.match(run('font-budget.ts'), /Font payload: \d+ \/ 120000 bytes/u);
  const face = join(fonts, 'archivo-latin.woff2');
  rmSync(face);
  assert.match(run('font-budget.ts', 1), /Font payload/u);
  writeFileSync(face, Buffer.alloc(120_001));
  assert.match(run('font-budget.ts', 1), /Font payload/u);
});

test('prepare builds a plain package and configures a real Git tracker before dist verification', t => {
  const { cwd, command, run } = fixture(t);
  mkdirSync(join(cwd, 'src'));
  writeFileSync(join(cwd, 'src', 'index.ts'), 'export const brand = true;\n');
  writeFileSync(join(cwd, 'tsconfig.json'), '{"compilerOptions":{"module":"nodenext","rootDir":"src","outDir":"dist","types":[]},"include":["src"]}');
  run('prepare.ts');
  command('git', ['init', '-q']);
  const tracker = join(cwd, '.agents', 'pm');
  command(process.execPath, [join(packageRoot, 'node_modules/@unbrained/pm-cli/dist/cli.js'), '--pm-path', tracker, 'init', '--defaults', '--agent-guidance', 'skip']);
  run('prepare.ts', 0, [], { PM_PATH: tracker });
  assert.match(command('git', ['config', '--local', '--get-regexp', '^merge\\..*\\.driver$']), /pm/u);
  assert.match(run('dist-check.ts', 1), /Compiled files must be committed/u);
  command('git', ['add', 'dist']);
  command('git', ['commit', '-qm', 'Fixture build']);
  assert.match(run('dist-check.ts'), /committed compiled files match/u);
  writeFileSync(join(cwd, 'dist', 'index.js'), 'export const brand = false;\n');
  assert.match(run('dist-check.ts', 1), /Compiled output drift/u);
});

test('mark generation reproduces the checked-in assets and the gate rejects drift', t => {
  const { cwd, run } = fixture(t);
  mkdirSync(join(cwd, 'src'));
  run('marks.ts');
  for (const folder of ['icons', 'logo']) {
    const tracked = readdirSync(join(packageRoot, folder)).sort();
    assert.deepEqual(readdirSync(join(cwd, folder)).sort(), tracked);
    for (const file of tracked) {
      assert.deepEqual(readFileSync(join(cwd, folder, file)), readFileSync(join(packageRoot, folder, file)), file);
    }
  }
  assert.deepEqual(readFileSync(join(cwd, 'src', 'mark-data.ts')), readFileSync(join(packageRoot, 'src', 'mark-data.ts')));
  mkdirSync(join(cwd, 'scripts'));
  cpSync(join(packageRoot, 'scripts', 'marks.ts'), join(cwd, 'scripts', 'marks.ts'));
  for (const file of ['font-data.ts', 'glyph-run.ts']) cpSync(join(packageRoot, 'src', file), join(cwd, 'src', file));
  assert.match(run('assets-check.ts'), /generated asset files agree/u);
  writeFileSync(join(cwd, 'logo', 'mark.svg'), '<svg/>');
  assert.match(run('assets-check.ts', 1), /Generated asset drift: logo\/mark\.svg/u);
});

test('the banner launcher reproduces the checked-in catalog assets', t => {
  const { cwd, run } = fixture(t);
  const directory = join(cwd, 'banners');
  mkdirSync(directory);
  cpSync(join(packageRoot, 'banners', 'packages.json'), join(directory, 'packages.json'));
  assert.match(run('banners.ts'), /52 deterministic package banners verified/u);
  assert.match(run('banners.ts', 0, ['--check']), /52 deterministic package banners verified/u);
  const files = readdirSync(join(packageRoot, 'banners')).sort();
  assert.deepEqual(readdirSync(directory).sort(), files);
  for (const file of files) assert.deepEqual(readFileSync(join(directory, file)), readFileSync(join(packageRoot, 'banners', file)), file);
});
