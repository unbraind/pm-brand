/** Revert individual behaviors only in disposable copies, never in the package checkout. */
import { join } from 'node:path';
import { expectPass, expectRegression, withProofCopy, withRevert } from './proof-copy.ts';

const mutations = [
  { name: 'consumer measurements', file: 'accessibility.js', from: 'const ratio = contrast(pair.foreground.color, pair.background.color);',
    to: "const ratio = contrast('#000000', '#FFFFFF');", test: 'consumer fixtures' },
  { name: 'decorative classification', file: 'accessibility.js', from: "if (pair.rule === 'decorative')", to: 'if (false)', test: 'consumer fixtures' },
  { name: 'exact fault locator', file: 'accessibility.js', from: 'failures.push({ index, locator: pair.locator,', to: "failures.push({ index, locator: 'unknown',", test: 'consumer fixtures' },
  { name: 'unrounded threshold', file: 'accessibility.js', from: 'if (ratio >= minimum)', to: 'if (Math.round(ratio * 10) / 10 >= minimum)', test: 'WCAG decisions' },
  { name: 'strict dense arrays', file: 'accessibility.js', from: 'if (Reflect.ownKeys(data.pairs).length !== data.pairs.length + 1)', to: 'if (false)', test: 'one strict schema' },
  { name: 'requested output budget', file: 'accessibility-report.js', from: 'if (required <= (parsed.budget ?? 1600))', to: 'if (true)', test: 'JSON and TOON budgets' },
];
withProofCopy('brand-accessibility-reverts-', ['test', 'dist', 'package.json'], ['node_modules'], root => {
  /** Select the tests that guard one behavior. */
  const guard = (name: string) => ['--test-concurrency=2', `--test-name-pattern=${name}`, 'test/accessibility.test.ts'];
  for (const name of new Set(mutations.map(mutation => mutation.test))) expectPass(root, guard(name));
  for (const mutation of mutations) {
    withRevert(join(root, 'dist', mutation.file), mutation.from, mutation.to, () => expectRegression(root, guard(mutation.test)));
    console.log(`Caught behavioral revert: ${mutation.name}`);
  }
  console.log(`${mutations.length}/${mutations.length} behavioral reverts caught in disposable copies`);
});
