/** Prove either legacy copy value or disconnecting the generator fails an unchanged image regression. */
import { join } from 'node:path';
import { expectRegression, withProofCopy, withRevert } from './proof-copy.ts';

withProofCopy('brand-copy-proof-', ['scripts', 'test', 'package.json'], ['dist', 'node_modules', 'logo'], root => {
  const cases = [
    ['title', 'scripts/preview-copy.ts', 'Context for any agent and task', 'Work orders, in triplicate', 'test/images.test.ts'],
    ['eyebrow', 'scripts/preview-copy.ts', 'Context management', 'Project management', 'test/images.test.ts'],
    ['generator connection', 'scripts/previews.ts', '...OG_PREVIEW_COPY', "title: 'Work orders, in triplicate', eyebrow: 'Project management'", 'test/previews.test.ts'],
  ];
  for (const [name, path, from, to, test] of cases) {
    withRevert(join(root, path), from, to, () => expectRegression(root, [test]));
    console.log(`Caught preview ${name} revert (1 failing regression)`);
  }
});
