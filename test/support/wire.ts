/** Compare what the command line prints with the result of the API. */
import assert from 'node:assert/strict';
import { decode } from '@toon-format/toon';
import * as sdk from '@unbrained/pm-cli/sdk';
import { renderSemanticAssetReport } from 'pm-brand/svg-compare';

/** Both encodings of a comparison must carry exactly the result that the API returned. */
export async function assertWire(request: { version: number; before: string; after: string }, result: unknown, name?: string): Promise<void> {
  for (const format of ['json', 'toon'] as const) {
    const report = await renderSemanticAssetReport({ ...request, format, budget: 1000000 }, sdk);
    assert.deepEqual(report.result, result, name);
    assert.deepEqual(format === 'json' ? JSON.parse(report.text) : decode(report.text), result, name);
  }
}
