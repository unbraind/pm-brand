/** Measure all four coverage dimensions across every authored source file. */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative, resolve, sep } from 'node:path';

/** Source roots, test commands, and named script classifications. */
interface CoverageConfig {
  sources: string[];
  tests: string[];
  thresholds: Record<'statements' | 'branches' | 'functions' | 'lines', number>;
  ignore: string[];
  manualScripts?: Record<string, string>;
  acceptanceScripts?: Record<string, string>;
}

/** Inventory actual package files using repository-relative paths. */
function filesIn(directory: string): string[] {
  return readdirSync(directory, { recursive: true, withFileTypes: true })
    .filter(entry => !entry.isDirectory())
    .map(entry => join(entry.parentPath, entry.name).split(sep).join('/'));
}

const reports = 'coverage';
const summary = join(reports, 'coverage-summary.json');
rmSync(summary, { force: true });

const { coverageGate: config } = JSON.parse(readFileSync('package.json', 'utf8')) as { coverageGate: CoverageConfig };
assert.deepEqual(config.thresholds, { statements: 100, branches: 100, functions: 100, lines: 100 });
assert.deepEqual(config.ignore, []);
assert.ok(config.sources.includes('src'), 'coverageGate.sources must include src');
const measured = config.sources.filter(path => path.startsWith('scripts/'));
const classifications = new Set(measured);
const scripts = new Set(filesIn('scripts').filter(file => file !== 'scripts/coverage.ts'));
for (const [category, entries] of [['manual', config.manualScripts], ['acceptance', config.acceptanceScripts]] as const) {
  for (const [file, reason] of Object.entries(entries ?? {})) {
    assert.ok(scripts.has(file), `Missing ${category} script: ${file}`);
    assert.ok(!classifications.has(file), `Multiple classifications: ${file}`);
    assert.ok(typeof reason === 'string' && reason.trim(), `Script needs a reason: ${file}`);
    classifications.add(file);
  }
}
for (const file of scripts) assert.ok(classifications.has(file), `Unclassified script: ${file}`);
for (const file of measured) assert.ok(scripts.has(file), `Missing measured script: ${file}`);

const counters = mkdtempSync(join(tmpdir(), 'pm-brand-coverage-counters-'));
try {
  execFileSync(process.execPath, [
    'node_modules/c8/bin/c8.js',
    '--merge-async',
    '--all',
    '--extension=.js',
    '--extension=.ts',
    '--include=dist/**/*.js',
    ...measured.map(file => `--include=${file}`),
    '--reporter=text',
    '--reporter=json-summary',
    '--reports-dir', reports,
    '--temp-directory', counters,
    '--check-coverage',
    ...Object.entries(config.thresholds).map(([dimension, value]) => `--${dimension}=${value}`),
    process.execPath, '--test', '--test-concurrency=2', ...config.tests,
  ], { stdio: 'inherit' });
  const report = JSON.parse(readFileSync(summary, 'utf8')) as Record<string, unknown>;
  const covered = new Set(Object.keys(report).filter(file => file !== 'total')
    .map(file => relative(process.cwd(), resolve(file)).split(sep).join('/')));
  const expected = [...filesIn('dist').filter(file => file.endsWith('.js')), ...measured];
  assert.ok(expected.length, 'Coverage selected no files');
  for (const file of expected) assert.ok(covered.has(file), `Missing coverage: ${file}`);
} catch (error) {
  // c8 writes the summary before judging thresholds.
  rmSync(summary, { force: true });
  throw error;
} finally {
  rmSync(counters, { recursive: true, force: true });
}
