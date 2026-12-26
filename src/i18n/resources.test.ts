import { describe, expect, it } from 'vitest';
import { englishResources } from './packs/en';
import { frenchResources } from './packs/fr';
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
    it('keeps only core French namespaces in the initial bundle and defers room/English packs', () => {
        expect(Object.keys(resources)).toEqual(['fr']);
        expect(Object.keys(resources.fr).sort()).toEqual(['common', 'course', 'learning']);
    });

    it('keeps French and English keys and placeholders aligned', () => {
        const fr = leaves(frenchResources);
        const en = leaves(englishResources);
        expect([...en.keys()].sort()).toEqual([...fr.keys()].sort());
        for (const [key, text] of fr) {
            expect(en.get(key), key).toBeTruthy();
            expect(variables(en.get(key) ?? ''), key).toEqual(variables(text));
        }
    });
});
