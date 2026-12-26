/** Prove the collision regression rejects the generator with only its filename guard removed. */
import { join } from 'node:path';
import { expectRegression, withProofCopy, withRevert } from './proof-copy.ts';

withProofCopy('brand-banner-proof-', ['scripts', 'test', 'package.json'], ['dist'], root => {
  const guard = '    if (files.has(name)) throw new Error(`Banner filename collision: ${name}`);';
  withRevert(join(root, 'scripts/banners.ts'), guard, '', () =>
    expectRegression(root, ['--test-name-pattern=banner filename collisions', 'test/package-banners.test.ts'], /Missing expected exception/u));
  console.log('Caught collision-guard revert (1 failing regression)');
});
