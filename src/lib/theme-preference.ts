import { useSyncExternalStore } from 'react';

export type ThemeMode = 'system' | 'light' | 'dark';

export const THEME_MODES: readonly ThemeMode[] = ['system', 'light', 'dark'];

const STORAGE_KEY = 'atelier-theme-mode-v1';
const listeners = new Set<() => void>();

function readStoredTheme(): ThemeMode {
    try {
        const value = window.localStorage.getItem(STORAGE_KEY);
        if (value === 'light' || value === 'dark' || value === 'system') return value;
    } catch {
        /* ignore storage errors */
    }
    return 'system';
}

let currentTheme: ThemeMode = typeof window !== 'undefined' ? readStoredTheme() : 'system';

export function getThemeMode(): ThemeMode {
    return currentTheme;
}

function applyThemeToDocument(mode: ThemeMode) {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    if (mode === 'system') {
        root.removeAttribute('data-theme');
    } else {
        root.dataset.theme = mode;
    }
}

applyThemeToDocument(currentTheme);

export function setThemeMode(mode: ThemeMode) {
    if (currentTheme === mode) return;
    currentTheme = mode;
    applyThemeToDocument(mode);
    try {
        window.localStorage.setItem(STORAGE_KEY, mode);
    } catch {
        /* ignore storage errors */
    }
    for (const listener of listeners) listener();
}

export function cycleThemeMode() {
    const next: Record<ThemeMode, ThemeMode> = {
        system: 'light',
        light: 'dark',
        dark: 'system',
    };
    setThemeMode(next[currentTheme]);
}

function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
}

export function useThemeMode(): ThemeMode {
    const mode = useSyncExternalStore<ThemeMode>(
        subscribe,
        () => currentTheme,
        () => 'system'
    );
    applyThemeToDocument(mode);
    return mode;
}
