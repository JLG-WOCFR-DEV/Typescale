/** CSS for a live proof face. `font-display:swap` avoids FOIT on the proof text. */
export function liveFontFaceCss(family: string, url: string): string {
    const src = url.startsWith('data:') ? url : `'${url}'`;
    // Sources may be TrueType/glyf or OpenType/CFF. Omitting the format hint lets
    // the browser inspect the sfnt header instead of receiving a false claim.
    return `@font-face{font-family:'${family}';src:url(${src});font-display:swap;}`;
}

export const WEB_FONT_DISPLAY = 'swap' as const;
