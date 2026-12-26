/** Boundary checks that every request parser of this package shares. */
/** Copy known own data properties of a plain object; prototypes, accessors, symbols and other keys are refused. */
export function plainRecord(value, keys, refuse) {
    if (value === null || typeof value !== 'object' || Array.isArray(value) || ![Object.prototype, null].includes(Object.getPrototypeOf(value)))
        return refuse('shape');
    const data = Object.create(null);
    for (const key of Reflect.ownKeys(value)) {
        const descriptor = Object.getOwnPropertyDescriptor(value, key);
        if (typeof key !== 'string' || !keys.includes(key) || !Object.hasOwn(descriptor, 'value'))
            return refuse('field');
        data[key] = descriptor.value;
    }
    return data;
}
/** Keep only the output options that a validated request names. */
export function outputOptions(data) {
    return { ...(data.format === undefined ? {} : { format: data.format }),
        ...(data.budget === undefined ? {} : { budget: data.budget }) };
}
