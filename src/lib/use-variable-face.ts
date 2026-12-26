import { useEffect, useState } from 'react';
import type { OutlineMetrics } from './font-outline';
import type { ProjectKerning } from './kerning';
import type { MasterSet } from './variable-masters';
import {
    compileVariableFont,
    VARIABLE_WEIGHT_MAX,
    VARIABLE_WEIGHT_MIN,
    type VariableFont,
} from './variable-ttf';

/** Short enough to follow a drag, long enough to skip intermediate frames. */
export const VARIABLE_COMPILE_DEBOUNCE_MS = 40;

export type VariableFace = {
    /** CSS family of the loaded font, or null where the FontFace API is missing. */
    family: string | null;
    font: VariableFont;
};

let faceSequence = 0;

/**
 * Compiles the masters to a variable font and registers it with the document.
 * Each build gets its own family name and replaces the previous one only once
 * loaded, so text set in the live font never falls back between two edits.
 */
export function useVariableFace(
    metrics: OutlineMetrics | null,
    familyName: string,
    masters: MasterSet | null,
    kerning?: ProjectKerning
): VariableFace | null {
    const [face, setFace] = useState<(VariableFace & { handle: FontFace | null }) | null>(null);

    useEffect(() => {
        if (!metrics || !masters?.regular.length) {
            setFace(null);
            return;
        }
        let cancelled = false;
        const timer = window.setTimeout(() => {
            let font: VariableFont;
            try {
                font = compileVariableFont({
                    metrics,
                    familyName,
                    regular: masters.regular,
                    bold: masters.bold,
                    kerning,
                });
            } catch (error) {
                console.error('Compilation de la fonte variable impossible', error);
                return;
            }
            if (typeof FontFace === 'undefined' || !document.fonts) {
                setFace({ family: null, font, handle: null });
                return;
            }
            const family = `Atelier VF Live ${++faceSequence}`;
            const handle = new FontFace(family, font.buffer, {
                weight: `${VARIABLE_WEIGHT_MIN} ${VARIABLE_WEIGHT_MAX}`,
            });
            handle.load().then(
                () => {
                    if (cancelled) return;
                    document.fonts.add(handle);
                    setFace({ family, font, handle });
                },
                error => {
                    if (!cancelled)
                        console.error('Fonte variable refusée par le navigateur', error);
                }
            );
        }, VARIABLE_COMPILE_DEBOUNCE_MS);
        return () => {
            cancelled = true;
            window.clearTimeout(timer);
        };
    }, [metrics, familyName, masters, kerning]);

    // Runs after the next build is on screen, and on unmount.
    useEffect(() => {
        const handle = face?.handle;
        if (!handle) return;
        return () => {
            document.fonts.delete(handle);
        };
    }, [face]);

    return face;
}
