/** Boundary checks that every request parser of this package shares. */
/** Copy known own data properties of a plain object; prototypes, accessors, symbols and other keys are refused. */
export declare function plainRecord(value: unknown, keys: readonly string[], refuse: (reason: 'shape' | 'field') => never): Record<string, unknown>;
/** Keep only the output options that a validated request names. */
export declare function outputOptions(data: Record<string, unknown>): {
    format?: 'json' | 'toon';
    budget?: number;
};
