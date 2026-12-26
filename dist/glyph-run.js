/** Path geometry for one run of glyphs, shared by the text API and the mark generator. */
/** Place glyphs side by side on one baseline, preserving their advances. */
export function glyphRun(glyphs, em, x, y, size) {
    let cursor = x;
    return glyphs.map(glyph => {
        const path = `<path transform="translate(${cursor.toFixed(3)} ${y}) scale(${size / em} ${-size / em})" d="${glyph.d}"/>`;
        cursor += glyph.advance * size / em;
        return path;
    }).join('');
}
