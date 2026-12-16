/** Measure all four coverage dimensions across every authored source file. */
import { execFileSync } from 'node:child_process';
import { rmSync } from 'node:fs';
import { join } from 'node:path';

const reports = 'coverage';
const summary = join(reports, 'coverage-summary.json');
rmSync(summary, { force: true });
try {
  execFileSync('node', [
    'node_modules/c8/bin/c8.js',
    '--merge-async',
    '--all',
    '--include=dist/**/*.js',
    '--reporter=text',
    '--reporter=json-summary',
    '--reports-dir', reports,
    '--check-coverage',
    '--statements=100',
    '--branches=100',
    '--functions=100',
    '--lines=100',
    'node', '--test', '--test-concurrency=2', 'test/*.test.ts',
  ], { stdio: 'inherit' });
} catch (error) {
  // c8 writes the summary before judging thresholds.
  rmSync(summary, { force: true });
  throw error;
}
