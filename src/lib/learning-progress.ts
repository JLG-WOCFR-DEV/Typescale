import { useCallback, useSyncExternalStore } from 'react';
import { isRoomId } from '../data/place';
import { ROOMS, type RoomId } from '../rooms/registry';
import {
    getActiveProject,
    getWorkspaceSnapshot,
    stripProjectSettingPrefix,
    subscribeWorkspace,
} from './project-workspace';

export const LEARNING_KEY = 'atelier-learning-v1';
const SETTING_PREFIX = 'learning.completed.';

export type LearningProgressRow = {
    roomId: RoomId;
    number: string;
    title: string;
    group: string;
    level: string;
    completed: boolean;
};

export type LearningProgressReport = {
    format: 'atelier-learning-progress-v1';
    exportedAt: string;
    project: {
        id: string;
        faceId: string;
        familyName: string;
    };
    completed: number;
    total: number;
    rooms: LearningProgressRow[];
};

type LearningRecord = {
    version: 1;
    completed: RoomId[];
};

type LearningSnapshot = {
    completed: ReadonlySet<RoomId>;
    storageStatus: 'saved' | 'memory';
};

const listeners = new Set<() => void>();
let snapshot: LearningSnapshot | null = null;

function settingKey(room: RoomId): string {
    return `${SETTING_PREFIX}${room}`;
}

function emit() {
    for (const listener of listeners) listener();
}

function parseRecord(raw: string): RoomId[] | null {
    try {
        const value: unknown = JSON.parse(raw);
        if (!value || typeof value !== 'object') return null;
        const record = value as Partial<LearningRecord>;
        if (record.version !== 1 || !Array.isArray(record.completed)) return null;
        return [...new Set(record.completed.filter((item): item is RoomId => isRoomId(item)))];
    } catch {
        return null;
    }
}

function migrateFromProjects(): RoomId[] {
    const completed: RoomId[] = [];
    const seen = new Set<RoomId>();
    for (const project of getWorkspaceSnapshot().workspace.projects) {
        for (const room of ROOMS) {
            if (project.settings[settingKey(room.id)] === true && !seen.has(room.id)) {
                seen.add(room.id);
                completed.push(room.id);
            }
        }
    }
    return completed;
}

function persist(completed: ReadonlySet<RoomId>): LearningSnapshot {
    const record: LearningRecord = { version: 1, completed: [...completed] };
    let storageStatus: LearningSnapshot['storageStatus'] = 'saved';
    try {
        localStorage.setItem(LEARNING_KEY, JSON.stringify(record));
    } catch {
        storageStatus = 'memory';
    }
    return { completed, storageStatus };
}

function load(): LearningSnapshot {
    try {
        const raw = localStorage.getItem(LEARNING_KEY);
        if (raw) {
            const completed = parseRecord(raw);
            if (completed) return { completed: new Set(completed), storageStatus: 'saved' };
        }
    } catch {
        return { completed: new Set(), storageStatus: 'memory' };
    }
    const migrated = migrateFromProjects();
    if (!migrated.length) return { completed: new Set(), storageStatus: 'saved' };
    const next = persist(new Set(migrated));
    queueMicrotask(() => stripProjectSettingPrefix(SETTING_PREFIX));
    return next;
}

function current(): LearningSnapshot {
    snapshot ??= load();
    return snapshot;
}

function applyExternalLearning(raw: string | null) {
    if (raw === null) {
        snapshot = { completed: new Set(), storageStatus: 'saved' };
        emit();
        return;
    }
    const completed = parseRecord(raw);
    if (!completed) return;
    snapshot = { completed: new Set(completed), storageStatus: 'saved' };
    emit();
}

if (typeof window !== 'undefined') {
    window.addEventListener('storage', event => {
        if (event.key !== null && event.key !== LEARNING_KEY) return;
        if (event.key === null) {
            snapshot = load();
            emit();
            return;
        }
        applyExternalLearning(event.newValue);
    });
}

export function subscribeLearningProgress(listener: () => void): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
}

export function getLearningSnapshot(): LearningSnapshot {
    return current();
}

export function replaceLearningCompletedRooms(rooms: readonly RoomId[]): LearningSnapshot {
    const unique = new Set(rooms.filter((item): item is RoomId => isRoomId(item)));
    snapshot = persist(unique);
    emit();
    return snapshot;
}

export function useLearningProgress(faceId: string) {
    const workspace = useSyncExternalStore(
        subscribeWorkspace,
        getWorkspaceSnapshot,
        getWorkspaceSnapshot
    );
    const learning = useSyncExternalStore(
        subscribeLearningProgress,
        getLearningSnapshot,
        getLearningSnapshot
    );
    const activeId = workspace.workspace.activeByFace[faceId];
    const project =
        workspace.workspace.projects.find(item => item.id === activeId && item.faceId === faceId) ??
        getActiveProject(faceId);
    const completed = learning.completed;
    const setCompleted = useCallback((room: RoomId, value: boolean) => {
        const state = current();
        const next = new Set(state.completed);
        if (value) next.add(room);
        else next.delete(room);
        snapshot = persist(next);
        emit();
    }, []);
    const reset = useCallback(() => {
        snapshot = persist(new Set());
        emit();
    }, []);

    return {
        projectId: project?.id ?? 'none',
        familyName: project?.familyName ?? 'Atelier TD',
        completed,
        count: completed.size,
        total: ROOMS.length,
        setCompleted,
        reset,
    };
}

export function createLearningProgressReport({
    projectId,
    faceId,
    familyName,
    rows,
    exportedAt = new Date(),
}: {
    projectId: string;
    faceId: string;
    familyName: string;
    rows: LearningProgressRow[];
    exportedAt?: Date;
}): LearningProgressReport {
    return {
        format: 'atelier-learning-progress-v1',
        exportedAt: exportedAt.toISOString(),
        project: { id: projectId, faceId, familyName },
        completed: rows.filter(row => row.completed).length,
        total: rows.length,
        rooms: rows,
    };
}

function csvCell(value: string | number | boolean): string {
    const text = String(value);
    return /[",\n\r;]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

export function learningProgressCsv(report: LearningProgressReport): string {
    const header = ['number', 'roomId', 'title', 'group', 'level', 'completed'];
    const rows = report.rooms.map(room => [
        room.number,
        room.roomId,
        room.title,
        room.group,
        room.level,
        room.completed,
    ]);
    return [header, ...rows].map(row => row.map(csvCell).join(';')).join('\n');
}

export function resetLearningProgressForTests() {
    snapshot = null;
    listeners.clear();
}
