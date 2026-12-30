import { useSyncExternalStore } from 'react';
import type { DuctusTool } from './ductus-alphabet';
import type { Pt } from './path-geom';

export type TrialMode = 'trace' | 'free';
export type Trial = readonly Pt[][];

const EMPTY: Trial = [];
/** Trials of the current session, kept in memory only and shared by every face. */
let trials: Readonly<Record<string, Trial>> = {};
const listeners = new Set<() => void>();

const keyOf = (character: string, tool: DuctusTool, mode: TrialMode) =>
    `${mode}|${tool}|${character}`;

function publish(next: typeof trials) {
    trials = next;
    for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => void listeners.delete(listener);
}

export function updateTrial(
    character: string,
    tool: DuctusTool,
    mode: TrialMode,
    change: (previous: Trial) => Trial
) {
    const key = keyOf(character, tool, mode);
    const previous = trials[key] ?? EMPTY;
    const next = change(previous);
    if (next !== previous) publish({ ...trials, [key]: next });
}

export function useTrials() {
    const current = useSyncExternalStore(subscribe, () => trials);
    return (character: string, tool: DuctusTool, mode: TrialMode) =>
        current[keyOf(character, tool, mode)] ?? EMPTY;
}

export function resetDuctusTrialsForTests() {
    publish({});
}
