import { describe, expect, it } from 'vitest';
import { ROOMS } from '../rooms/registry';
import { i18n } from './config';

const NAMESPACES = ['common', 'course', 'rooms', 'exports', 'learning'] as const;
const byNumber = new Map<string, string>(ROOMS.map(room => [room.num, room.id]));

function strings(node: unknown, path: string): [string, string][] {
    if (typeof node === 'string') return [[path, node]];
    if (!node || typeof node !== 'object') return [];
    return Object.entries(node).flatMap(([key, value]) => strings(value, `${path}.${key}`));
}

const catalog = (locale: string) =>
    NAMESPACES.flatMap(ns => strings(i18n.getResourceBundle(locale, ns), ns));

/** Room ids behind every number written by hand, keyed by its place in the catalog. */
function references(locale: string) {
    return Object.fromEntries(
        catalog(locale)
            .map(([path, text]) => [
                path,
                [...text.matchAll(/\b(?:salles?|rooms?)\s+(\d{1,2})\b/gi)].map(
                    match => byNumber.get(match[1]) ?? `inconnue ${match[1]}`
                ),
            ])
            .filter(([, ids]) => ids.length > 0)
    ) as Record<string, string[]>;
}

/**
 * What each closing sentence announces. Renumbering a room, or sending a lesson to
 * the wrong one, must fail here instead of misleading a student.
 */
const NEXT_ROOM: Record<string, string[]> = {
    'rooms.machine.copy.next': ['espace'],
    'rooms.file.next': ['raster'],
    'rooms.raster.next': ['espace'],
    'rooms.spacing.details.next': ['echelle'],
    'rooms.scale.details.next': ['appariement'],
    'rooms.pairing.details.next': ['fonte'],
    'rooms.figmaRoom.details.next': ['italique'],
    'rooms.variableRoom.details.next': ['italique'],
    'rooms.spacingWorkshop.next': ['optique'],
    'rooms.optical.next': ['neural'],
    'rooms.neural.next': ['shaping'],
    'rooms.italic.details.next': ['epreuve'],
    'rooms.proof.details.next': ['composition'],
    'rooms.fonte.aside.next': ['variable', 'italique'],
    'rooms.composition.next': ['approche'],
};

describe.each(['fr', 'en'])('hand-written room numbers (%s)', locale => {
    it('announce the room that teaches the next step', () => {
        const found = references(locale);
        const next = Object.fromEntries(
            Object.entries(found).filter(([path]) => path.endsWith('.next'))
        );
        expect(next).toEqual(NEXT_ROOM);
    });

    it('only name rooms that exist, under their own title', () => {
        expect(Object.values(references(locale)).flat().join()).not.toContain('inconnue');
        const titles = i18n.getResourceBundle(locale, 'course').rooms as Record<
            string,
            { title: string }
        >;
        const named = catalog(locale).flatMap(([path, text]) =>
            [...text.matchAll(/\b(?:salle|room)\s+(\d{2}) \(([^)]+)\)/gi)].map(match => [
                path,
                match[2],
                titles[byNumber.get(match[1]) ?? '']?.title,
            ])
        );
        expect(named.filter(([, written, title]) => written !== title)).toEqual([]);
    });

    it('match the number shown at the top of each room', () => {
        const labels = catalog(locale).filter(([path]) => path.endsWith('.roomLabel'));
        expect(labels.length).toBeGreaterThan(15);
        const unknown = labels.filter(([, text]) => !byNumber.has(text.slice(0, 2)));
        expect(unknown).toEqual([]);
    });
});

it('gives both languages the same directions', () => {
    const french = references('fr');
    const english = references('en');
    const shared = Object.keys(french).filter(path => path in english);
    expect(shared.length).toBeGreaterThan(20);
    expect(shared.map(path => [path, english[path]])).toEqual(
        shared.map(path => [path, french[path]])
    );
});
