/** Prove feature regressions in disposable source copies, leaving the package checkout untouched. */
import { join } from 'node:path';
import { compileCopy, expectRegression, withProofCopy, withRevert } from './proof-copy.ts';

withProofCopy('brand-font-revert-', ['src', 'test', 'tsconfig.json', 'package.json'], ['node_modules'], root => {
  const probes = [
    { name: 'ignore missing glyphs', from: '!supportsGlyph(point, label.role)', to: 'false', pattern: 'Latin, combining marks' },
    { name: 'ignore the XML rejection route', from: 'try { escapeXml(point); }', to: 'try { void point; }', pattern: 'Latin, combining marks' },
    { name: 'include passing labels by default', from: 'issues.length > 0 || request.include_all', to: 'true', pattern: 'a batch of 100 labels' },
    { name: 'drop the code point input cap', from: '[...label.text].length > MAX_TEXT_CODE_POINTS', to: 'false', pattern: 'a batch of 100 labels' },
  ];
  for (const probe of probes) {
    withRevert(join(root, 'src/font-coverage.ts'), probe.from, probe.to, () => {
      compileCopy(root);
      expectRegression(root, ['--test-concurrency=2', `--test-name-pattern=${probe.pattern}`, 'test/font-coverage.test.ts']);
    });
    console.log(`Caught behavioral revert: ${probe.name}`);
  }
  console.log(`${probes.length}/${probes.length} behavioral reverts caught in disposable copies`);
});
