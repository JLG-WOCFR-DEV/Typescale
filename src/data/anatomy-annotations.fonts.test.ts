import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { create, type Font } from 'fontkit';
import { describe, expect, it } from 'vitest';
import { ANATOMY_TERMS } from './anatomy';
import { ANATOMY_ANNOTATION_REGISTRY, resolveAnatomyAnnotation } from './anatomy-annotations';
import { outlineFromGlyph } from '../lib/font-outline-parse';

const require = createRequire(import.meta.url);
const fonts = new Map<string, Font>();

describe('anatomy annotations on the actual packaged fonts', () => {
    it('covers every canonical example and both variations with matching real outlines', () => {
        for (const term of ANATOMY_TERMS) {
            for (const study of term.examples.filter(item => item.role !== 'counterexample')) {
                const key = `${study.faceId}:${term.id}:${study.char}`;
                const entry = ANATOMY_ANNOTATION_REGISTRY.find(item => item.key === key);
                expect(entry, key).toBeDefined();
                if (!entry) throw new Error(key);
                const path = `${entry.verification.fontPackage}/files/${entry.verification.fontFile}`;
                if (!fonts.has(path))
                    fonts.set(path, create(readFileSync(require.resolve(path))) as Font);
                const font = fonts.get(path)!;
                const glyph = outlineFromGlyph(
                    font.glyphForCodePoint(study.char.codePointAt(0)!),
                    study.char
                )!;
                const metrics = {
                    familyName: font.familyName,
                    unitsPerEm: font.unitsPerEm,
                    ascent: font.ascent,
                    descent: font.descent,
                    lineGap: font.lineGap,
                    capHeight: font.capHeight,
                    xHeight: font.xHeight,
                    capFromOs2: true,
                    xFromOs2: true,
                };
                expect(
                    resolveAnatomyAnnotation({
                        faceId: study.faceId,
                        term: term.id,
                        glyph,
                        metrics,
                    }).status,
                    key
                ).toBe('ready');
                expect(
                    resolveAnatomyAnnotation({
                        faceId: study.faceId,
                        term: term.id,
                        glyph: { ...glyph, advanceWidth: glyph.advanceWidth + 2 },
                        metrics,
                    }),
                    key
                ).toMatchObject({ status: 'unavailable', reason: 'outline-mismatch' });
            }
        }
    });
});
