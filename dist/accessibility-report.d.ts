import type { attachOutputTokenAccounting } from '@unbrained/pm-cli/sdk';
import type { AccessibilityResult } from './accessibility.js';
/** Hosts can inject the real SDK capability instead of loading a second host instance. */
export interface AccessibilityOutputSdk {
    /** Core owns the canonical byte/token estimator and renderer accounting. */
    readonly attachOutputTokenAccounting: typeof attachOutputTokenAccounting;
}
/** Encoded report and typed value; only text is the budgeted wire payload. */
export interface AccessibilityReport {
    /** Complete diagnosis or explicit refusal, never shortened fault coordinates. */
    readonly result: AccessibilityResult;
    /** Exact CLI bytes, including the final newline. */
    readonly text: string;
    /** Actual chosen encoding; invalid requests are refused as JSON. */
    readonly format: 'json' | 'toon';
}
/** Obtain the SDK through its supported public module entry point, independent of argv and symlinks. */
export declare function loadAccessibilityOutputSdk(): Promise<AccessibilityOutputSdk>;
/** The injected or installed host, or undefined if it cannot account for output tokens. */
export declare function accountingHost(sdk?: AccessibilityOutputSdk): Promise<AccessibilityOutputSdk | undefined>;
/** Encode without custom TOON escaping, table logic or hand-written token estimates. */
export declare function serialize(value: unknown, format: AccessibilityReport['format']): string;
/** The encoded value and the host's token count for exactly that encoding. */
export declare function accountedOutput(host: AccessibilityOutputSdk, value: Record<string, unknown> | object, format: AccessibilityReport['format']): {
    text: string;
    required: number;
};
/** Produce a complete report or a budget refusal retaining every failure count. */
export declare function renderAccessibilityReport(input: unknown, sdk?: AccessibilityOutputSdk): Promise<AccessibilityReport>;
