/** Additive compatibility with main is the contract; main's existing browser limitations are not removed. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import * as root from 'pm-brand';
import { renderFontCoverageReport as fontReport } from 'pm-brand/font-coverage';
import { compareSemanticAssets } from 'pm-brand/svg-compare';
import { renderFontCoverageReport as aliasReport } from 'pm-brand/font-coverage-report';
import * as sdk from '@unbrained/pm-cli/sdk';
import { assertBrowserEntryPoints, mainBaseline } from '../scripts/browser-acceptance.ts';
import { mainApiBaseline, recordedApiBaseline } from '../scripts/main-api-baseline.ts';
import { assertBrowserCompatibility, assertPublicApiCompatibility, browserInventory, declarationInventory, inventoryPublicApi, runtimeTarget } from '../scripts/public-api-compatibility.ts';

let liveMain: ReturnType<typeof mainApiBaseline> | undefined;
/** Current main, regenerated once per test file. */
const liveMainBaseline = () => liveMain ??= mainApiBaseline();

test('main baseline regenerates from its recorded main commit and every existing API signature is preserved', async () => {
  // The fixture records an ancestor of main, so a later merge cannot turn main red before the fixture is refreshed.
  execFileSync('git', ['merge-base', '--is-ancestor', mainBaseline.source_ref, 'origin/main']);
  // Dependency bundle chunk names change with the installed CLI. Rebundle the
  // recorded package sources with that same dependency graph, as the browser
  // compatibility gate does. Every package-owned signature and source stays exact.
  const expected = { ...mainBaseline, browser: await browserInventory(process.cwd(), mainBaseline) };
  assert.deepEqual(JSON.parse(JSON.stringify(await recordedApiBaseline(mainBaseline.source_ref))), expected);
  assertPublicApiCompatibility(process.cwd(), mainBaseline);
  // Current main is the live contract, so APIs merged after the recorded commit are preserved too.
  assertPublicApiCompatibility(process.cwd(), await liveMainBaseline());
  // The branch inventories like main will after merge, so an entry without a runtime condition fails here.
  assert.equal((await inventoryPublicApi(process.cwd(), 'branch')).source_ref, 'branch');
});

test('runtime targets follow Node condition order, nesting, fallbacks and terminal null', () => {
  assert.equal(runtimeTarget('./dist/plain.js', '.'), './dist/plain.js');
  assert.equal(runtimeTarget({ types: './x.d.ts', node: './dist/node.js', import: './dist/import.js' }, '.'), './dist/node.js');
  assert.equal(runtimeTarget({ import: './dist/import.js', node: './dist/node.js' }, '.'), './dist/import.js');
  assert.equal(runtimeTarget({ 'node-addons': './dist/addon.js', node: './dist/node.js' }, '.'), './dist/addon.js');
  assert.equal(runtimeTarget({ import: { browser: './dist/b.js', node: './dist/n.js', default: './dist/d.js' } }, '.'), './dist/n.js');
  assert.equal(runtimeTarget({ browser: './dist/b.js', default: ['./dist/first.js', './dist/second.js'] }, '.'), './dist/first.js');
  assert.throws(() => runtimeTarget({ node: null, default: './dist/entry.js' }, './gone'), /\.\/gone resolves to null/);
  assert.equal(runtimeTarget({ types: './x.d.ts', node: [null, './dist/x.js'] }, '.'), './dist/x.js');
  assert.equal(runtimeTarget({ node: [{ browser: './dist/b.js' }, './dist/n.js'] }, '.'), './dist/n.js');
  assert.throws(() => runtimeTarget({ node: [], default: './dist/d.js' }, './empty'), /\.\/empty resolves to null/);
  assert.throws(() => runtimeTarget({ node: [null], default: './dist/d.js' }, './nulls'), /\.\/nulls resolves to null/);
  assert.equal(runtimeTarget({ node: [{ browser: './dist/b.js' }], default: './dist/d.js' }, '.'), './dist/d.js');
  assert.throws(() => runtimeTarget({ types: './x.d.ts', browser: './dist/b.js' }, './typed'), /\.\/typed has no node, import or default runtime condition/);
});

test('an unloadable recorded baseline names the commit and the fixture refresh', async () => {
  await assert.rejects(recordedApiBaseline('0'.repeat(40)), /Recorded API baseline 0{40} cannot be regenerated .*node scripts\/main-api-baseline\.ts/s);
});

test('the baseline launcher recreates the recorded fixture from a disposable Git ref', async () => {
  const cwd = mkdtempSync(join(tmpdir(), 'pm-brand-api-launcher-'));
  try {
    execFileSync('git', ['init', '-q'], { cwd });
    execFileSync('git', ['fetch', '-q', resolve('.'), `${mainBaseline.source_ref}:refs/remotes/origin/main`], { cwd });
    mkdirSync(join(cwd, 'test/fixtures'), { recursive: true });
    symlinkSync(resolve('node_modules'), join(cwd, 'node_modules'), 'junction');
    const output = execFileSync(process.execPath, [resolve('scripts/main-api-baseline.ts')], {
      cwd, encoding: 'utf8', timeout: 35_000,
      env: { ...process.env, PM_TELEMETRY_DISABLED: '1', PM_SENTRY_DISABLED: '1' },
    });
    assert.match(output, /Generated main API baseline/u);
    const recorded = JSON.parse(readFileSync(join(cwd, 'test/fixtures/public-api-main.json'), 'utf8'));
    assert.deepEqual(recorded, { ...mainBaseline, browser: await browserInventory(process.cwd(), mainBaseline) });
  } finally { rmSync(cwd, { recursive: true, force: true }); }
});

test('the measured declaration inventory keeps anonymous default signatures', () => {
  const { coverageGate } = JSON.parse(readFileSync('package.json', 'utf8')) as { coverageGate: { sources: string[] } };
  assert.ok(coverageGate.sources.includes('scripts/public-api-compatibility.ts'));
  const cwd = mkdtempSync(join(tmpdir(), 'pm-brand-anonymous-api-'));
  try {
    mkdirSync(join(cwd, 'dist'));
    writeFileSync(join(cwd, 'package.json'), '{"type":"module","exports":{".":{"types":"./dist/index.d.ts","default":"./dist/index.js"}}}');
    writeFileSync(join(cwd, 'dist/index.d.ts'), 'export default function (): number;\n');
    const before = declarationInventory(cwd);
    assert.match(before.declarations['dist/index.d.ts/statement-0'], /^[a-f0-9]{64}$/u);
    assert.match(before.names['.'].default, /^[a-f0-9]{64}$/u);
    writeFileSync(join(cwd, 'dist/index.d.ts'), 'export default function (): string;\n');
    assert.notEqual(declarationInventory(cwd).names['.'].default, before.names['.'].default);
  } finally { rmSync(cwd, { recursive: true, force: true }); }
});

test('root browser graph gains no Node edge or dependency relative to main', async () => {
  await assertBrowserEntryPoints(process.cwd(), await liveMainBaseline());
  const consumer = mkdtempSync(join(tmpdir(), 'brand-api-consumer-'));
  try {
    writeFileSync(join(consumer, 'package.json'), '{\"private\":true,\"type\":\"module\"}');
    mkdirSync(join(consumer, 'node_modules'));
    symlinkSync(process.cwd(), join(consumer, 'node_modules/pm-brand'), 'dir');
    await assertBrowserEntryPoints(consumer, await liveMainBaseline());
  } finally { rmSync(consumer, { recursive: true, force: true }); }
});

test('existing report imports retain behavior and new comparison stays off the root', async () => {
  assert.equal('compareSemanticAssets' in root, false); assert.equal('renderSemanticAssetReport' in root, false);
  assert.equal(root.renderFontCoverageReport, fontReport); assert.equal(aliasReport, fontReport);
  for (const format of ['json', 'toon'] as const) {
    const request = { version: 1, labels: [{ locator: '#title', role: 'display', text: 'Ship 🚀' }], format };
    assert.deepEqual(await root.renderFontCoverageReport(request, sdk), await fontReport(request, sdk));
  }
  const svg = '<svg xmlns="http://www.w3.org/2000/svg"/>';
  assert.equal(compareSemanticAssets({ version: 1, before: svg, after: svg }).summary?.changes, 0);
});

test('main compatibility catches removed exports and changed signatures plus new root Node imports', async () => {
  const scratch = mkdtempSync(join(tmpdir(), 'brand-api-revert-'));
  try {
    for (const path of ['src', 'package.json', 'tsconfig.json', 'tokens.css', 'fonts.css', 'fonts', 'logo', 'icons', 'CONTRACT.md']) cpSync(path, join(scratch, path), { recursive: true });
    symlinkSync(resolve('node_modules'), join(scratch, 'node_modules'), 'dir');
    for (const [file, from, to, kind] of [
      ['index.ts', 'preflightFontCoverage, renderFontCoverageReport', 'preflightFontCoverage', 'api'],
      ['font-coverage.ts', 'export async function renderFontCoverageReport', 'async function renderFontCoverageReport', 'api'],
      ['font-coverage.ts', 'renderFontCoverageReport(input: unknown', 'renderFontCoverageReport(input: number', 'api'],
      ['index.ts', '', "export { compareSemanticAssets } from './svg-compare.js';", 'browser'],
    ]) {
      const path = join(scratch, 'src', file), original = readFileSync(path, 'utf8');
      try {
        assert.ok(!from || original.includes(from));
        const signatureOnly = to.includes('input: number');
        writeFileSync(path, signatureOnly ? original : from ? original.replace(from, to) : `${original}\n${to}\n`);
        // The font subpath deletion also breaks the root re-export: remove its
        // reference in the disposable copy so the behavioral declaration gate runs.
        const indexPath = join(scratch, 'src/index.ts'), index = readFileSync(indexPath, 'utf8');
        if (file === 'font-coverage.ts' && kind === 'api' && to.startsWith('async')) {
          writeFileSync(indexPath, index.replace('preflightFontCoverage, renderFontCoverageReport', 'preflightFontCoverage'));
          writeFileSync(join(scratch, 'src/font-coverage-report.ts'), "export {};\n");
          writeFileSync(join(scratch, 'src/cli.ts'), "export {};\n");
        }
        try {
          execFileSync(process.execPath, [resolve('node_modules/typescript/bin/tsc')], { cwd: scratch, stdio: 'pipe' });
          if (signatureOnly) {
            const declaration = join(scratch, 'dist/font-coverage.d.ts');
            writeFileSync(declaration, readFileSync(declaration, 'utf8').replace('renderFontCoverageReport(input: unknown', 'renderFontCoverageReport(input: number'));
          }
          if (kind === 'api') assert.throws(() => assertPublicApiCompatibility(scratch, mainBaseline), /Removed export|changed type signature|Changed main declaration/u);
          else await assert.rejects(assertBrowserCompatibility(scratch, mainBaseline), /New browser/u);
        } finally {
          if (file === 'font-coverage.ts') {
            writeFileSync(indexPath, readFileSync('src/index.ts'));
            for (const extra of ['font-coverage-report.ts', 'cli.ts']) writeFileSync(join(scratch, 'src', extra), readFileSync(join('src', extra)));
          }
        }
      } finally { writeFileSync(path, original); }
    }
    execFileSync(process.execPath, [resolve('node_modules/typescript/bin/tsc')], { cwd: scratch, stdio: 'pipe' });
    assertPublicApiCompatibility(scratch, mainBaseline); await assertBrowserCompatibility(scratch, mainBaseline);
    console.log('Main compatibility: 4/4 behavioral reverts caught; restored API signatures and browser graph pass');
  } finally { rmSync(scratch, { recursive: true, force: true }); }
});
