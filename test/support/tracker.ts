/** Throwaway trackers for tests that go through the real SDK. */
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { TestContext } from 'node:test';
import * as sdk from '@unbrained/pm-cli/sdk';

/** Create a tracker outside any Git repository; it is removed after the test. */
export async function scratchTracker(t: TestContext, prefix: string, name: string) {
  const root = mkdtempSync(join(tmpdir(), prefix));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const pmRoot = join(root, '.agents/pm');
  const client = new sdk.PmClient({ cwd: root, pmRoot, author: 'fixture-agent', noExtensions: true });
  await client.init(name, { defaults: true, withPackages: false, mergeFence: false, agentGuidance: 'skip' });
  return { root, pmRoot, client };
}

/** The stored form of one item and of the whole tracker, for a later comparison. */
export async function nativeState(client: sdk.PmClient, pmRoot: string, id: string) {
  const located = await sdk.locateItem(pmRoot, id);
  assert.ok(located);
  return { located, nativeModel: structuredClone((await sdk.readLocatedItem(located)).document),
    wholeModel: (await client.listAllComplete({ includeBody: true })).items };
}
