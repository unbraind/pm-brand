/** Reproducible pseudo-random numbers for model tests; the same seed gives the same sequence. */
export function seededRandom(seed: number): () => number {
  let state = seed;
  return () => { state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return state >>> 8; };
}

/** One random entry of a non-empty list. */
export function pick<T>(list: readonly T[], random: () => number): T { return list[random() % list.length]; }

/** A list as it goes over the wire, beside the plain reference that a test compares with. */
export interface ModelLists<T> { state: T[]; model: T[] }

/** One random step of a list-shaped request: append, drop the first, replay an older request or reverse. True after a replay. */
export function stepLists<T>(random: () => number, lists: ModelLists<T>, older: readonly { wire: string; model: T[] }[], create: () => T, read: (wire: string) => T[]): boolean {
  const action = random() % 4;
  if (action === 0 || lists.state.length === 0) {
    const value = create();
    lists.state.push(value); lists.model.push(structuredClone(value));
  } else if (action === 1) { lists.state.shift(); lists.model.shift(); }
  else if (action === 2 && older.length > 0) {
    const old = older[random() % older.length];
    lists.state = read(old.wire); lists.model = structuredClone(old.model);
    return true;
  } else { lists.state.reverse(); lists.model.reverse(); }
  return false;
}
