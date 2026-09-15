/** CSS for a live proof face. `font-display:swap` avoids FOIT on the proof text. */
export function liveFontFaceCss(family: string, url: string): string {
    const src = url.startsWith('data:') ? url : `'${url}'`;
    return `@font-face{font-family:'${family}';src:url(${src}) format('truetype');font-display:swap;}`;
}

export const WEB_FONT_DISPLAY = 'swap' as const;
