import { create, type Font, type FontCollection } from "fontkit";

export function charsInTtf(buf: ArrayBuffer, chars: string[]): Set<string> {
  const font = create(new Uint8Array(buf) as never);
  if (isCollection(font)) return new Set();
  const have = new Set<string>();
  for (const ch of chars) {
    const cp = ch.codePointAt(0);
    if (cp != null && font.hasGlyphForCodePoint(cp)) have.add(ch);
  }
  return have;
}

function isCollection(font: Font | FontCollection): font is FontCollection {
  return "fonts" in font;
}
