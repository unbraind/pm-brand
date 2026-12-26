/** Path geometry for one run of glyphs, shared by the text API and the mark generator. */
/** One outline, measured in the font's units. */
export interface Glyph {
    readonly d: string;
    readonly advance: number;
}
/** Place glyphs side by side on one baseline, preserving their advances. */
export declare function glyphRun(glyphs: readonly Glyph[], em: number, x: number, y: number, size: number): string;
