import { useEffect, useSyncExternalStore } from 'react';

export const READING_PREFERENCE_KEY = 'atelier-reading-preference-v1';
export const READING_PREFERENCES = ['standard', 'comfort', 'projection'] as const;

export type ReadingPreference = (typeof READING_PREFERENCES)[number];

export type ReadingPreferenceSnapshot = {
    mode: ReadingPreference;
    storageStatus: 'saved' | 'memory';
};

type StoredReadingPreference = {
    version: 1;
    mode: ReadingPreference;
};

const DEFAULT_SNAPSHOT: ReadingPreferenceSnapshot = {
    mode: 'standard',
    storageStatus: 'saved',
};

let snapshot: ReadingPreferenceSnapshot | null = null;
const listeners = new Set<() => void>();

function isReadingPreference(value: unknown): value is ReadingPreference {
    return READING_PREFERENCES.includes(value as ReadingPreference);
}

function parse(raw: string | null): ReadingPreference | null {
    if (!raw) return null;
    try {
        const value: unknown = JSON.parse(raw);
        if (!value || typeof value !== 'object') return null;
        const stored = value as Partial<StoredReadingPreference>;
        return stored.version === 1 && isReadingPreference(stored.mode) ? stored.mode : null;
    } catch {
        return null;
    }
}

function load(): ReadingPreferenceSnapshot {
    try {
        const mode = parse(localStorage.getItem(READING_PREFERENCE_KEY));
        return mode ? { mode, storageStatus: 'saved' } : DEFAULT_SNAPSHOT;
    } catch {
        return { mode: 'standard', storageStatus: 'memory' };
    }
}

function current(): ReadingPreferenceSnapshot {
    snapshot ??= load();
    return snapshot;
}

function apply(mode: ReadingPreference) {
    if (typeof document !== 'undefined') {
        document.documentElement.dataset.readingPreference = mode;
    }
}

function emit() {
    listeners.forEach(listener => listener());
}

function persist(mode: ReadingPreference): ReadingPreferenceSnapshot {
    try {
        localStorage.setItem(
            READING_PREFERENCE_KEY,
            JSON.stringify({ version: 1, mode } satisfies StoredReadingPreference)
        );
        return { mode, storageStatus: 'saved' };
    } catch {
        return { mode, storageStatus: 'memory' };
    }
}

function applyExternalPreference(raw: string | null) {
    const mode = raw === null ? 'standard' : parse(raw);
    if (!mode) return;
    snapshot = { mode, storageStatus: 'saved' };
    apply(mode);
    emit();
}

if (typeof window !== 'undefined') {
    window.addEventListener('storage', event => {
        if (event.key !== null && event.key !== READING_PREFERENCE_KEY) return;
        if (event.key === null) {
            snapshot = load();
            apply(snapshot.mode);
            emit();
            return;
        }
        applyExternalPreference(event.newValue);
    });
}

export function subscribeReadingPreference(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
}

export function getReadingPreferenceSnapshot() {
    return current();
}

export function initializeReadingPreference() {
    const state = current();
    apply(state.mode);
    return state;
}

export function setReadingPreference(mode: ReadingPreference): ReadingPreferenceSnapshot;
export function setReadingPreference(mode: unknown) {
    if (!isReadingPreference(mode)) return current();
    snapshot = persist(mode);
    apply(mode);
    emit();
    return snapshot;
}

export function useReadingPreference() {
    const state = useSyncExternalStore(
        subscribeReadingPreference,
        getReadingPreferenceSnapshot,
        getReadingPreferenceSnapshot
    );
    useEffect(() => {
        initializeReadingPreference();
    }, []);
    return state;
}

export function resetReadingPreferenceForTests() {
    snapshot = null;
    listeners.clear();
    if (typeof document !== 'undefined') {
        delete document.documentElement.dataset.readingPreference;
    }
}
