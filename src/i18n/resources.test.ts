import { describe, expect, it } from 'vitest';
import { englishResources } from './packs/en';
import { resources } from './resources';

function leaves(value: unknown, prefix = ''): Map<string, string> {
    const result = new Map<string, string>();
    if (typeof value === 'string') {
        result.set(prefix, value);
        return result;
    }
    if (!value || typeof value !== 'object') return result;
    for (const [key, child] of Object.entries(value)) {
        const path = prefix ? `${prefix}.${key}` : key;
        for (const [childPath, text] of leaves(child, path)) result.set(childPath, text);
    }
    return result;
}

function variables(text: string): string[] {
    return [...text.matchAll(/{{\s*([\w.]+)\s*}}/g)].map(match => match[1]).sort();
}

describe('translation resources', () => {
    it('keeps French in the initial bundle and English as a separate pack', () => {
        expect(Object.keys(resources)).toEqual(['fr']);
    });

    it('keeps French and English keys and placeholders aligned', () => {
        const fr = leaves(resources.fr);
        const en = leaves(englishResources);
        expect([...en.keys()].sort()).toEqual([...fr.keys()].sort());
        for (const [key, text] of fr) {
            expect(en.get(key), key).toBeTruthy();
            expect(variables(en.get(key) ?? ''), key).toEqual(variables(text));
        }
    });
});
