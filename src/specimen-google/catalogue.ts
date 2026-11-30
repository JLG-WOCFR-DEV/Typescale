import index from './catalogue.json';

type Signature = [string, [string, number, number, number][], string];
const signatures = index.signatures as Signature[];
export const families = new Map(
    (index.items as [string, number][]).map(([name, id]) => [name, signatures[id]])
);
export type Choice = { family: string; cut: string; axes: Record<string, number> };

export function makeChoice(family: string): Choice {
    const cuts = families.get(family)?.[0].split(',') ?? ['400'];
    return { family, cut: cuts.includes('400') ? '400' : cuts[0], axes: {} };
}

export function restoreChoices(serialized: string): Choice[] {
    try {
        const value: unknown = JSON.parse(serialized);
        if (!Array.isArray(value)) return [];
        const result: Choice[] = [];
        for (const item of value) {
            if (
                !item ||
                typeof item.family !== 'string' ||
                result.some(v => v.family === item.family)
            )
                continue;
            const spec = families.get(item.family);
            if (!spec) continue;
            const choice = makeChoice(item.family);
            if (spec[0].split(',').includes(item.cut)) choice.cut = item.cut;
            for (const [tag, min, max] of spec[1]) {
                const n = item.axes?.[tag];
                if (typeof n === 'number' && Number.isFinite(n))
                    choice.axes[tag] = Math.min(max, Math.max(min, n));
            }
            result.push(choice);
            if (result.length === 4) break;
        }
        return result;
    } catch {
        return [];
    }
}

export function stylesheetUrl(choice: Choice) {
    const spec = families.get(choice.family)!;
    const axes: Record<string, number> = {
        ...choice.axes,
        wght: choice.axes.wght ?? parseInt(choice.cut),
    };
    if (spec[0].includes('i')) axes.ital = choice.cut.endsWith('i') ? 1 : 0;
    const tags = Object.keys(axes).sort(
        (a, b) => Number(/^[A-Z]/.test(a)) - Number(/^[A-Z]/.test(b)) || (a < b ? -1 : 1)
    );
    const url = new URL('https://fonts.googleapis.com/css2');
    url.searchParams.set(
        'family',
        choice.family + ':' + tags.join(',') + '@' + tags.map(tag => axes[tag]).join(',')
    );
    return url.toString();
}
