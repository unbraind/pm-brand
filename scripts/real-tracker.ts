/** Read a public tracker copy for a measurement and prove afterwards that no byte changed. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { PmClient } from '@unbrained/pm-cli/sdk';

/** Hash sorted relative names and bytes. With `readOnly`, any writable file or directory is refused. */
export function digest(root: string, readOnly = false): string {
  const hash = createHash('sha256');
  /** Traverse only the explicitly supplied tracker copy. */
  function visit(directory: string, relative: string): void {
    if (readOnly) assert.equal(statSync(directory).mode & 0o222, 0, 'Tracker directories must be read-only');
    for (const entry of readdirSync(directory, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const path = join(directory, entry.name), name = `${relative}/${entry.name}`;
      if (entry.isDirectory()) { visit(path, name); continue; }
      if (readOnly) { assert.ok(entry.isFile()); assert.equal(statSync(path).mode & 0o222, 0); }
      hash.update(name); hash.update(readFileSync(path));
    }
  }
  visit(root, '');
  return hash.digest('hex');
}

/** Open the tracker named on the command line and take the state that the measurement must leave untouched. */
export async function openTracker(usage: string, readOnly = false) {
  const tracker = process.argv[2];
  if (!tracker) throw new Error(`Usage: node ${usage}`);
  const root = resolve(tracker), beforeDigest = digest(root, readOnly);
  const client = new PmClient({ pmRoot: root, noExtensions: true });
  return { root, beforeDigest, client, before: await client.listAllComplete({ includeBody: true }) };
}
