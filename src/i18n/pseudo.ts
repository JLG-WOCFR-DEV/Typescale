const PLACEHOLDER = /({{\s*[\w.]+\s*}})/g;
const VOWEL = /[aeiouyàâäéèêëîïôöùûüÿ]/gi;

function expandText(text: string): string {
    if (!text.trim()) return text;
    const expanded = text
        .split(PLACEHOLDER)
        .map(part => {
            if (part.startsWith('{{') && part.endsWith('}}')) return part;
            return part.replace(VOWEL, vowel => `${vowel}${vowel.toLowerCase()}`);
        })
        .join('');
    const targetPadding = Math.max(1, Math.ceil(text.length * 0.1));
    return `⟦${expanded}${'·'.repeat(targetPadding)}⟧`;
}

export function pseudoLocalize<T>(value: T): T {
    if (typeof value === 'string') return expandText(value) as T;
    if (Array.isArray(value)) return value.map(item => pseudoLocalize(item)) as T;
    if (!value || typeof value !== 'object') return value;
    return Object.fromEntries(
        Object.entries(value).map(([key, child]) => [key, pseudoLocalize(child)])
    ) as T;
}
