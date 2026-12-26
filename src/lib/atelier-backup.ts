import type { PathCommand } from 'fontkit';
import { isFaceId, isRoomId, type AtelierPlace } from '../data/place';
import { readLocalePreference, type UiLocale } from '../i18n/locale';
import type { RoomId } from '../rooms/registry';
import { BACKUP_LIMITS, MAX_TEXT_IMPORT_BYTES, utf8ByteLength } from './import-limits';
import { cloneProjectKerning, hasAnyKerningPairs, isProjectKerning } from './kerning';
import { getLearningSnapshot } from './learning-progress';
import { loadProjectFont } from './project-assets';
import {
    getWorkspaceSnapshot,
    type AtelierProject,
    type ProjectSettings,
    type WorkspaceStorageStatus,
} from './project-workspace';
import {
    getReadingPreferenceSnapshot,
    READING_PREFERENCES,
    type ReadingPreference,
} from './reading-preference';
import { getReferenceSnapshot, REFERENCE_SLOTS, type ReferenceSlot } from './reference-fonts';
import { safeLocalStorage } from './safe-storage';
import { readSessionPlace } from './session-place';
import { getSpecimenComparison } from './specimen-comparison';
import type { TdGlyph } from './td-outline';
import { getThemeMode, THEME_MODES, type ThemeMode } from './theme-preference';

export const ATELIER_BACKUP_FORMAT = 'atelier-backup-v1';
export const ATELIER_BACKUP_SCHEMA_VERSION = 1;
export const ATELIER_BACKUP_PURPOSE = 'pedagogical-workspace-backup';

const MAX_ID_LENGTH = 128;
const MAX_FACE_ID_LENGTH = 100;
const MAX_FAMILY_NAME_LENGTH = 200;
const MAX_REVISION_LABEL_LENGTH = 120;
const MAX_SETTING_KEY_LENGTH = 120;
const MAX_ASSET_NAME_LENGTH = 256;
const MAX_COORDINATE = 10_000_000;

const COMMAND_ARG_COUNTS = {
    moveTo: 2,
    lineTo: 2,
    quadraticCurveTo: 4,
    bezierCurveTo: 6,
    closePath: 0,
} as const satisfies Record<PathCommand['command'], number>;

const STORAGE_STATUSES: readonly WorkspaceStorageStatus[] = [
    'saved',
    'saving',
    'memory',
    'recovered',
];
const VALID_LOCALES: readonly UiLocale[] = ['fr', 'en'];

export type AtelierBackupExcludedAssetKind =
    | 'reference-font'
    | 'proof-font'
    | 'specimen-comparison'
    | 'undo-history';

export type AtelierBackupReattachHint =
    | 'reference-fonts-dialog'
    | 'proof-room-upload'
    | 'specimen-comparison-repin'
    | 'session-only';

export type AtelierBackupExcludedAsset = {
    kind: AtelierBackupExcludedAssetKind;
    reason: 'binary-excluded' | 'session-only';
    reattachHint: AtelierBackupReattachHint;
    faceId?: string;
    projectId?: string;
    slot?: ReferenceSlot;
    familyName?: string;
    fileName?: string;
    contentHash?: string;
};

export type AtelierBackupProjectInventory = {
    id: string;
    faceId: string;
    familyName: string;
    isActiveForFace: boolean;
    revisionCount: number;
    regularGlyphCount: number;
    boldGlyphCount: number;
    settingCount: number;
    observationCount: number;
    updatedAt: number;
};

export type AtelierBackupCounts = {
    projects: number;
    revisions: number;
    regularGlyphs: number;
    boldGlyphs: number;
    commands: number;
    settings: number;
    observations: number;
    completedRooms: number;
    excludedAssets: number;
};

export type AtelierBackupManifest = {
    generator: 'atelier-typographie';
    storageModeAtExport: WorkspaceStorageStatus;
    includesInMemoryChanges: boolean;
    distinctFromSubmissionDossier: true;
    counts: AtelierBackupCounts;
    limits: typeof BACKUP_LIMITS;
    inventory: AtelierBackupProjectInventory[];
};

export type AtelierBackup = {
    format: typeof ATELIER_BACKUP_FORMAT;
    schemaVersion: typeof ATELIER_BACKUP_SCHEMA_VERSION;
    purpose: typeof ATELIER_BACKUP_PURPOSE;
    exportedAt: string;
    manifest: AtelierBackupManifest;
    workspace: {
        version: 1;
        activeByFace: Record<string, string>;
        projects: AtelierProject[];
    };
    learning: {
        version: 1;
        completed: RoomId[];
    };
    preferences: {
        readingMode: ReadingPreference;
        themeMode: ThemeMode;
        locale: UiLocale | null;
    };
    session: {
        place: AtelierPlace | null;
    };
    excludedAssets: AtelierBackupExcludedAsset[];
};

export type BackupVerificationErrorCode =
    | 'aborted'
    | 'too-large'
    | 'truncated-json'
    | 'invalid-json'
    | 'wrong-format'
    | 'unsupported-version'
    | 'invalid-structure';

export type BackupVerificationMetrics = {
    utf8Bytes: number;
    utf16Length: number;
    usageRatio: number;
    exceedsLegacyProjectLimit: boolean;
    counts: AtelierBackupCounts;
    perProjectBytes: Record<string, number>;
};

export type BackupVerificationResult =
    | {
          ok: true;
          backup: AtelierBackup;
          metrics: BackupVerificationMetrics;
          warnings: string[];
      }
    | {
          ok: false;
          error: {
              code: BackupVerificationErrorCode;
              detail: string;
              foundFormat?: string;
              foundVersion?: unknown;
          };
          utf8Bytes: number;
      };

export type BackupComparisonResult = {
    matches: boolean;
    differences: string[];
};

export type PreparedAtelierBackup = {
    backup: AtelierBackup;
    json: string;
    fileName: string;
    verification: Extract<BackupVerificationResult, { ok: true }>;
    comparison: BackupComparisonResult;
};

export class BackupAbortedError extends Error {
    constructor() {
        super('Backup preparation cancelled');
        this.name = 'AbortError';
    }
}

function checkAborted(signal?: AbortSignal) {
    if (signal?.aborted) throw new BackupAbortedError();
}

/**
 * Strip any filesystem path segments, drive letters, or control characters so
 * private machine paths never enter the exported backup JSON.
 */
export function sanitizeAssetFileName(raw: string): string {
    const cleaned = Array.from(raw)
        .filter(ch => {
            const code = ch.charCodeAt(0);
            return code >= 0x20 && code !== 0x7f;
        })
        .join('')
        .trim();
    if (!cleaned) return 'unnamed-asset';
    const parts = cleaned.split(/[/\\]+/).filter(Boolean);
    const last = parts[parts.length - 1] ?? 'unnamed-asset';
    const withoutDrive = last.replace(/^[A-Za-z]:/, '').replace(/^\.+/, '') || 'unnamed-asset';
    return withoutDrive.slice(0, MAX_ASSET_NAME_LENGTH);
}

export function hasPrivatePathSegment(value: string): boolean {
    return (
        value.includes('/') ||
        value.includes('\\') ||
        /^[A-Za-z]:/.test(value) ||
        value.includes('..')
    );
}

export function isObservationSettingKey(key: string): boolean {
    return (
        key.endsWith('.evidence') ||
        key.endsWith('.note') ||
        key.endsWith('.notes') ||
        key.endsWith('.observation') ||
        key.endsWith('.observations') ||
        key === 'production.provenance'
    );
}

function countObservationsInSettings(settings: ProjectSettings): number {
    let count = 0;
    for (const [key, value] of Object.entries(settings)) {
        if (isObservationSettingKey(key) && typeof value === 'string' && value.trim().length > 0) {
            count++;
        }
    }
    return count;
}

function cloneGlyphs(glyphs: TdGlyph[]): TdGlyph[] {
    return glyphs.map(glyph => ({
        ...glyph,
        commands: glyph.commands.map(command => ({
            ...command,
            args: [...command.args],
        })),
    }));
}

function cloneSettings(settings: ProjectSettings): ProjectSettings {
    return { ...settings };
}

function cloneProject(project: AtelierProject): AtelierProject {
    return {
        id: project.id,
        faceId: project.faceId,
        familyName: project.familyName,
        createdAt: project.createdAt,
        updatedAt: project.updatedAt,
        glyphs: cloneGlyphs(project.glyphs),
        bold: cloneGlyphs(project.bold),
        settings: cloneSettings(project.settings),
        ...(hasAnyKerningPairs(project.kerning)
            ? { kerning: cloneProjectKerning(project.kerning) }
            : {}),
        revisions: project.revisions.map(revision => ({
            id: revision.id,
            label: revision.label,
            createdAt: revision.createdAt,
            familyName: revision.familyName,
            glyphs: cloneGlyphs(revision.glyphs),
            bold: cloneGlyphs(revision.bold),
            settings: cloneSettings(revision.settings),
            ...(hasAnyKerningPairs(revision.kerning)
                ? { kerning: cloneProjectKerning(revision.kerning) }
                : {}),
        })),
    };
}

function countCommandsInGlyphs(glyphs: readonly TdGlyph[]): number {
    let total = 0;
    for (const glyph of glyphs) total += glyph.commands.length;
    return total;
}

function computeCounts(
    projects: readonly AtelierProject[],
    completedRooms: readonly RoomId[],
    excludedAssets: readonly AtelierBackupExcludedAsset[]
): AtelierBackupCounts {
    let revisions = 0;
    let regularGlyphs = 0;
    let boldGlyphs = 0;
    let commands = 0;
    let settings = 0;
    let observations = 0;

    for (const project of projects) {
        revisions += project.revisions.length;
        regularGlyphs += project.glyphs.length;
        boldGlyphs += project.bold.length;
        commands += countCommandsInGlyphs(project.glyphs) + countCommandsInGlyphs(project.bold);
        settings += Object.keys(project.settings).length;
        observations += countObservationsInSettings(project.settings);
        for (const rev of project.revisions) {
            commands += countCommandsInGlyphs(rev.glyphs) + countCommandsInGlyphs(rev.bold);
        }
    }

    return {
        projects: projects.length,
        revisions,
        regularGlyphs,
        boldGlyphs,
        commands,
        settings,
        observations,
        completedRooms: completedRooms.length,
        excludedAssets: excludedAssets.length,
    };
}

function buildInventory(
    projects: readonly AtelierProject[],
    activeByFace: Readonly<Record<string, string>>
): AtelierBackupProjectInventory[] {
    return projects.map(project => ({
        id: project.id,
        faceId: project.faceId,
        familyName: project.familyName,
        isActiveForFace: activeByFace[project.faceId] === project.id,
        revisionCount: project.revisions.length,
        regularGlyphCount: project.glyphs.length,
        boldGlyphCount: project.bold.length,
        settingCount: Object.keys(project.settings).length,
        observationCount: countObservationsInSettings(project.settings),
        updatedAt: project.updatedAt,
    }));
}

export function buildBackupFileName(now = new Date()): string {
    const isoDay = now.toISOString().slice(0, 10);
    return `atelier-sauvegarde-${isoDay}.json`;
}

/**
 * Snapshot the full pedagogical state (including in-memory-only workspace and
 * learning changes) without ever embedding font binaries or private file paths.
 */
export async function createAtelierBackup(
    options: {
        now?: Date;
        signal?: AbortSignal;
        includeProofFontMetadata?: boolean;
    } = {}
): Promise<AtelierBackup> {
    const { now = new Date(), signal, includeProofFontMetadata = true } = options;
    checkAborted(signal);

    const workspaceSnap = getWorkspaceSnapshot();
    const learningSnap = getLearningSnapshot();
    const readingSnap = getReadingPreferenceSnapshot();
    const storage = safeLocalStorage();
    const locale = storage ? readLocalePreference(storage) : null;
    const sessionPlace = readSessionPlace();
    const themeMode = getThemeMode();

    const projects = workspaceSnap.workspace.projects.map(cloneProject);
    const projectById = new Map(projects.map(project => [project.id, project]));
    const activeByFace: Record<string, string> = {};
    for (const [faceId, projectId] of Object.entries(workspaceSnap.workspace.activeByFace)) {
        const target = projectById.get(projectId);
        if (target && target.faceId === faceId) {
            activeByFace[faceId] = projectId;
        }
    }

    const completed: RoomId[] = [...learningSnap.completed];
    const excludedAssets: AtelierBackupExcludedAsset[] = [];

    // 1. Imported / local reference fonts: metadata only, never binaries or paths.
    for (const font of getReferenceSnapshot().fonts) {
        checkAborted(signal);
        excludedAssets.push({
            kind: 'reference-font',
            reason: 'binary-excluded',
            reattachHint: 'reference-fonts-dialog',
            faceId: font.faceId,
            slot: font.slot,
            familyName: font.familyName.slice(0, MAX_FAMILY_NAME_LENGTH),
            fileName: sanitizeAssetFileName(font.name),
            ...(font.contentHash ? { contentHash: font.contentHash } : {}),
        });
    }

    // 2. Per-project proof fonts stored in IndexedDB/memory: metadata only.
    if (includeProofFontMetadata) {
        for (const project of projects) {
            checkAborted(signal);
            try {
                const proof = await loadProjectFont(project.id);
                if (proof) {
                    excludedAssets.push({
                        kind: 'proof-font',
                        reason: 'binary-excluded',
                        reattachHint: 'proof-room-upload',
                        projectId: project.id,
                        faceId: project.faceId,
                        fileName: sanitizeAssetFileName(proof.name),
                    });
                }
            } catch {
                // IndexedDB may be disabled in private browsing; ignore cleanly.
            }
        }
    }

    // 3. Specimen A/B comparison binary snapshot (lives in IndexedDB outside exports).
    const comparison = getSpecimenComparison();
    if (comparison) {
        excludedAssets.push({
            kind: 'specimen-comparison',
            reason: 'binary-excluded',
            reattachHint: 'specimen-comparison-repin',
            faceId: comparison.pinned.entry.courseFaceId,
        });
    }

    // 4. Undo/redo history is session-only RAM.
    if (projects.length > 0) {
        excludedAssets.push({
            kind: 'undo-history',
            reason: 'session-only',
            reattachHint: 'session-only',
        });
    }

    checkAborted(signal);
    const counts = computeCounts(projects, completed, excludedAssets);
    const inventory = buildInventory(projects, activeByFace);

    return {
        format: ATELIER_BACKUP_FORMAT,
        schemaVersion: ATELIER_BACKUP_SCHEMA_VERSION,
        purpose: ATELIER_BACKUP_PURPOSE,
        exportedAt: now.toISOString(),
        manifest: {
            generator: 'atelier-typographie',
            storageModeAtExport: workspaceSnap.storageStatus,
            includesInMemoryChanges:
                workspaceSnap.storageStatus === 'memory' ||
                workspaceSnap.storageStatus === 'saving' ||
                learningSnap.storageStatus === 'memory',
            distinctFromSubmissionDossier: true,
            counts,
            limits: BACKUP_LIMITS,
            inventory,
        },
        workspace: {
            version: 1,
            activeByFace,
            projects,
        },
        learning: {
            version: 1,
            completed,
        },
        preferences: {
            readingMode: readingSnap.mode,
            themeMode,
            locale,
        },
        session: {
            place: sessionPlace,
        },
        excludedAssets,
    };
}

/** Compact JSON serialization (no indentation bloat) with exact UTF-8 byte measurement. */
export function serializeAtelierBackup(backup: AtelierBackup): {
    json: string;
    utf8Bytes: number;
    utf16Length: number;
} {
    const json = JSON.stringify(backup);
    return {
        json,
        utf8Bytes: utf8ByteLength(json),
        utf16Length: json.length,
    };
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function exceedsJsonDepth(value: unknown, maxDepth: number, depth = 0): boolean {
    if (depth > maxDepth) return true;
    if (Array.isArray(value)) {
        for (const item of value) {
            if (exceedsJsonDepth(item, maxDepth, depth + 1)) return true;
        }
        return false;
    }
    if (isPlainObject(value)) {
        for (const child of Object.values(value)) {
            if (exceedsJsonDepth(child, maxDepth, depth + 1)) return true;
        }
    }
    return false;
}

function isPathCommand(value: unknown): value is PathCommand {
    if (!isPlainObject(value)) return false;
    const command = value.command;
    const args = value.args;
    if (typeof command !== 'string' || !(command in COMMAND_ARG_COUNTS) || !Array.isArray(args)) {
        return false;
    }
    const expected = COMMAND_ARG_COUNTS[command as PathCommand['command']];
    return (
        args.length === expected &&
        args.every(
            item =>
                typeof item === 'number' &&
                Number.isFinite(item) &&
                Math.abs(item) <= MAX_COORDINATE
        )
    );
}

function validateGlyphList(value: unknown, label: string): string | null {
    if (!Array.isArray(value)) return `${label} is not an array`;
    if (value.length > BACKUP_LIMITS.maxGlyphsPerMaster) {
        return `${label} exceeds maxGlyphsPerMaster (${BACKUP_LIMITS.maxGlyphsPerMaster})`;
    }
    for (let i = 0; i < value.length; i++) {
        const g = value[i];
        if (!isPlainObject(g)) return `${label}[${i}] is not an object`;
        if (typeof g.char !== 'string' || Array.from(g.char).length !== 1) {
            return `${label}[${i}].char is invalid`;
        }
        if (
            typeof g.advance !== 'number' ||
            !Number.isFinite(g.advance) ||
            g.advance <= 0 ||
            g.advance > MAX_COORDINATE
        ) {
            return `${label}[${i}].advance is invalid`;
        }
        if (g.source !== 'figma' && g.source !== 'construction') {
            return `${label}[${i}].source is invalid`;
        }
        if (!Array.isArray(g.commands)) return `${label}[${i}].commands is not an array`;
        if (g.commands.length > BACKUP_LIMITS.maxCommandsPerGlyph) {
            return `${label}[${i}].commands exceeds maxCommandsPerGlyph (${BACKUP_LIMITS.maxCommandsPerGlyph})`;
        }
        for (const cmd of g.commands) {
            if (!isPathCommand(cmd)) return `${label}[${i}] has invalid path command`;
        }
    }
    return null;
}

function validateSettings(value: unknown, label: string): string | null {
    if (!isPlainObject(value)) return `${label} is not an object`;
    const entries = Object.entries(value);
    if (entries.length > BACKUP_LIMITS.maxSettingsPerProject) {
        return `${label} exceeds maxSettingsPerProject (${BACKUP_LIMITS.maxSettingsPerProject})`;
    }
    for (const [key, item] of entries) {
        if (
            !key ||
            key.length > MAX_SETTING_KEY_LENGTH ||
            key === '__proto__' ||
            key === 'constructor' ||
            key === 'prototype'
        ) {
            return `${label} contains invalid key "${key}"`;
        }
        if (item === null || typeof item === 'boolean') continue;
        if (typeof item === 'number') {
            if (!Number.isFinite(item)) return `${label}.${key} is not finite`;
            continue;
        }
        if (typeof item === 'string') {
            if (utf8ByteLength(item) > BACKUP_LIMITS.maxTextSettingBytes) {
                return `${label}.${key} exceeds maxTextSettingBytes (${BACKUP_LIMITS.maxTextSettingBytes})`;
            }
            continue;
        }
        return `${label}.${key} has unsupported type`;
    }
    return null;
}

function validateRevision(
    value: unknown,
    projectIndex: number,
    revisionIndex: number,
    seenRevisionIds: Set<string>
): string | null {
    const label = `projects[${projectIndex}].revisions[${revisionIndex}]`;
    if (!isPlainObject(value)) return `${label} is not an object`;
    if (typeof value.id !== 'string' || !value.id || value.id.length > MAX_ID_LENGTH) {
        return `${label}.id is invalid`;
    }
    if (seenRevisionIds.has(value.id)) return `${label}.id "${value.id}" is duplicated`;
    seenRevisionIds.add(value.id);
    if (typeof value.label !== 'string' || value.label.length > MAX_REVISION_LABEL_LENGTH) {
        return `${label}.label is invalid`;
    }
    if (typeof value.createdAt !== 'number' || !Number.isFinite(value.createdAt)) {
        return `${label}.createdAt is invalid`;
    }
    if (typeof value.familyName !== 'string' || value.familyName.length > MAX_FAMILY_NAME_LENGTH) {
        return `${label}.familyName is invalid`;
    }
    if (value.kerning !== undefined && !isProjectKerning(value.kerning)) {
        return `${label}.kerning is invalid`;
    }
    return (
        validateGlyphList(value.glyphs, `${label}.glyphs`) ??
        validateGlyphList(value.bold, `${label}.bold`) ??
        validateSettings(value.settings, `${label}.settings`)
    );
}

function validateExcludedAsset(value: unknown, index: number): string | null {
    const label = `excludedAssets[${index}]`;
    if (!isPlainObject(value)) return `${label} is not an object`;
    const validKinds: readonly AtelierBackupExcludedAssetKind[] = [
        'reference-font',
        'proof-font',
        'specimen-comparison',
        'undo-history',
    ];
    const validHints: readonly AtelierBackupReattachHint[] = [
        'reference-fonts-dialog',
        'proof-room-upload',
        'specimen-comparison-repin',
        'session-only',
    ];
    if (!validKinds.includes(value.kind as AtelierBackupExcludedAssetKind)) {
        return `${label}.kind is invalid`;
    }
    if (value.reason !== 'binary-excluded' && value.reason !== 'session-only') {
        return `${label}.reason is invalid`;
    }
    if (!validHints.includes(value.reattachHint as AtelierBackupReattachHint)) {
        return `${label}.reattachHint is invalid`;
    }
    if (value.slot !== undefined && !REFERENCE_SLOTS.includes(value.slot as ReferenceSlot)) {
        return `${label}.slot is invalid`;
    }
    if (value.fileName !== undefined) {
        if (
            typeof value.fileName !== 'string' ||
            value.fileName.length > MAX_ASSET_NAME_LENGTH ||
            hasPrivatePathSegment(value.fileName)
        ) {
            return `${label}.fileName contains a private path or invalid length`;
        }
    }
    if (value.familyName !== undefined) {
        if (
            typeof value.familyName !== 'string' ||
            value.familyName.length > MAX_FAMILY_NAME_LENGTH
        ) {
            return `${label}.familyName is invalid`;
        }
    }
    if (value.contentHash !== undefined) {
        if (typeof value.contentHash !== 'string' || !/^[a-f0-9]{64}$/i.test(value.contentHash)) {
            return `${label}.contentHash is invalid`;
        }
    }
    // Reject accidental binary payloads attached to asset records.
    if ('buffer' in value || 'bytes' in value || 'dataUrl' in value || 'base64' in value) {
        return `${label} must not embed binary font data`;
    }
    return null;
}

function looksTruncatedJson(text: string): boolean {
    const trimmed = text.trim();
    if (!trimmed) return true;
    if (trimmed.startsWith('{') && !trimmed.endsWith('}')) return true;
    let inString = false;
    let escaped = false;
    let depth = 0;
    for (let i = 0; i < trimmed.length; i++) {
        const ch = trimmed[i];
        if (inString) {
            if (escaped) escaped = false;
            else if (ch === '\\') escaped = true;
            else if (ch === '"') inString = false;
            continue;
        }
        if (ch === '"') inString = true;
        else if (ch === '{' || ch === '[') depth++;
        else if (ch === '}' || ch === ']') depth--;
    }
    return inString || depth > 0;
}

const utf8Decoder = new TextDecoder('utf-8', { fatal: false });

/**
 * Pure, read-only verifier for `atelier-backup-v1` archives.
 * Never mutates localStorage, IndexedDB, or any in-memory store.
 */
export function parseAndVerifyAtelierBackup(
    input: string | Uint8Array,
    options: { signal?: AbortSignal } = {}
): BackupVerificationResult {
    if (options.signal?.aborted) {
        return {
            ok: false,
            error: { code: 'aborted', detail: 'Verification cancelled' },
            utf8Bytes: 0,
        };
    }

    const utf8Bytes = typeof input === 'string' ? utf8ByteLength(input) : input.byteLength;
    if (utf8Bytes > BACKUP_LIMITS.maxBackupBytes) {
        return {
            ok: false,
            error: {
                code: 'too-large',
                detail: `Backup exceeds maxBackupBytes (${utf8Bytes} > ${BACKUP_LIMITS.maxBackupBytes})`,
            },
            utf8Bytes,
        };
    }

    const text = typeof input === 'string' ? input : utf8Decoder.decode(input);
    if (options.signal?.aborted) {
        return {
            ok: false,
            error: { code: 'aborted', detail: 'Verification cancelled' },
            utf8Bytes,
        };
    }

    let raw: unknown;
    try {
        raw = JSON.parse(text);
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Invalid JSON';
        const isTruncated =
            looksTruncatedJson(text) || /unexpected end|unterminated/i.test(message);
        return {
            ok: false,
            error: {
                code: isTruncated ? 'truncated-json' : 'invalid-json',
                detail: message,
            },
            utf8Bytes,
        };
    }

    if (!isPlainObject(raw)) {
        return {
            ok: false,
            error: { code: 'invalid-structure', detail: 'Root value must be a JSON object' },
            utf8Bytes,
        };
    }

    if (exceedsJsonDepth(raw, BACKUP_LIMITS.maxJsonDepth)) {
        return {
            ok: false,
            error: {
                code: 'invalid-structure',
                detail: `JSON depth exceeds maxJsonDepth (${BACKUP_LIMITS.maxJsonDepth})`,
            },
            utf8Bytes,
        };
    }

    if (raw.format !== ATELIER_BACKUP_FORMAT) {
        return {
            ok: false,
            error: {
                code: 'wrong-format',
                detail: `Expected format "${ATELIER_BACKUP_FORMAT}", found "${String(raw.format ?? 'none')}"`,
                foundFormat: typeof raw.format === 'string' ? raw.format : undefined,
            },
            utf8Bytes,
        };
    }

    if (raw.schemaVersion !== ATELIER_BACKUP_SCHEMA_VERSION) {
        return {
            ok: false,
            error: {
                code: 'unsupported-version',
                detail: `Unsupported schemaVersion: ${String(raw.schemaVersion)}`,
                foundVersion: raw.schemaVersion,
            },
            utf8Bytes,
        };
    }

    const fail = (detail: string): BackupVerificationResult => ({
        ok: false,
        error: { code: 'invalid-structure', detail },
        utf8Bytes,
    });

    if (raw.purpose !== ATELIER_BACKUP_PURPOSE) {
        return fail('Invalid backup purpose');
    }
    if (typeof raw.exportedAt !== 'string' || Number.isNaN(Date.parse(raw.exportedAt))) {
        return fail('Invalid exportedAt timestamp');
    }
    if (!isPlainObject(raw.manifest)) return fail('Missing manifest');
    if (raw.manifest.generator !== 'atelier-typographie') return fail('Invalid manifest.generator');
    if (raw.manifest.distinctFromSubmissionDossier !== true) {
        return fail('manifest.distinctFromSubmissionDossier must be true');
    }
    if (!STORAGE_STATUSES.includes(raw.manifest.storageModeAtExport as WorkspaceStorageStatus)) {
        return fail('Invalid manifest.storageModeAtExport');
    }
    if (typeof raw.manifest.includesInMemoryChanges !== 'boolean') {
        return fail('Invalid manifest.includesInMemoryChanges');
    }

    // Validate workspace
    if (!isPlainObject(raw.workspace)) return fail('Missing workspace');
    if (raw.workspace.version !== 1) return fail('Invalid workspace.version');
    if (!isPlainObject(raw.workspace.activeByFace)) return fail('Invalid workspace.activeByFace');
    if (!Array.isArray(raw.workspace.projects)) return fail('Invalid workspace.projects');
    if (raw.workspace.projects.length > BACKUP_LIMITS.maxProjects) {
        return fail(
            `Too many projects (${raw.workspace.projects.length} > ${BACKUP_LIMITS.maxProjects})`
        );
    }

    const seenProjectIds = new Set<string>();
    const projectById = new Map<string, AtelierProject>();
    const perProjectBytes: Record<string, number> = {};
    let totalRevisions = 0;

    for (let i = 0; i < raw.workspace.projects.length; i++) {
        if (options.signal?.aborted) {
            return {
                ok: false,
                error: { code: 'aborted', detail: 'Verification cancelled' },
                utf8Bytes,
            };
        }
        const p = raw.workspace.projects[i];
        if (!isPlainObject(p)) return fail(`projects[${i}] is not an object`);
        if (typeof p.id !== 'string' || !p.id || p.id.length > MAX_ID_LENGTH) {
            return fail(`projects[${i}].id is invalid`);
        }
        if (seenProjectIds.has(p.id)) return fail(`Duplicate project id "${p.id}"`);
        seenProjectIds.add(p.id);
        if (typeof p.faceId !== 'string' || !p.faceId || p.faceId.length > MAX_FACE_ID_LENGTH) {
            return fail(`projects[${i}].faceId is invalid`);
        }
        if (typeof p.familyName !== 'string' || p.familyName.length > MAX_FAMILY_NAME_LENGTH) {
            return fail(`projects[${i}].familyName is invalid`);
        }
        if (
            typeof p.createdAt !== 'number' ||
            !Number.isFinite(p.createdAt) ||
            typeof p.updatedAt !== 'number' ||
            !Number.isFinite(p.updatedAt)
        ) {
            return fail(`projects[${i}] timestamps are invalid`);
        }
        const glyphError =
            validateGlyphList(p.glyphs, `projects[${i}].glyphs`) ??
            validateGlyphList(p.bold, `projects[${i}].bold`) ??
            validateSettings(p.settings, `projects[${i}].settings`) ??
            (p.kerning !== undefined && !isProjectKerning(p.kerning)
                ? `projects[${i}].kerning is invalid`
                : null);
        if (glyphError) return fail(glyphError);

        if (!Array.isArray(p.revisions)) return fail(`projects[${i}].revisions is not an array`);
        if (p.revisions.length > BACKUP_LIMITS.maxRevisionsPerProject) {
            return fail(
                `projects[${i}].revisions exceeds maxRevisionsPerProject (${BACKUP_LIMITS.maxRevisionsPerProject})`
            );
        }
        totalRevisions += p.revisions.length;
        if (totalRevisions > BACKUP_LIMITS.maxTotalRevisions) {
            return fail(
                `Total revisions exceed maxTotalRevisions (${BACKUP_LIMITS.maxTotalRevisions})`
            );
        }
        const seenRevIds = new Set<string>();
        for (let r = 0; r < p.revisions.length; r++) {
            const revError = validateRevision(p.revisions[r], i, r, seenRevIds);
            if (revError) return fail(revError);
        }

        const projectBytes = utf8ByteLength(JSON.stringify(p));
        if (projectBytes > BACKUP_LIMITS.maxProjectBytes) {
            return fail(
                `Project "${p.id}" exceeds maxProjectBytes (${projectBytes} > ${BACKUP_LIMITS.maxProjectBytes})`
            );
        }
        perProjectBytes[p.id] = projectBytes;
        projectById.set(p.id, p as AtelierProject);
    }

    // Validate activeByFace relations
    for (const [faceId, projectId] of Object.entries(raw.workspace.activeByFace)) {
        if (typeof projectId !== 'string' || !projectId) {
            return fail(`activeByFace["${faceId}"] must be a project id string`);
        }
        const target = projectById.get(projectId);
        if (!target || target.faceId !== faceId) {
            return fail(
                `activeByFace["${faceId}"] references unknown or mismatched project "${projectId}"`
            );
        }
    }

    // Validate learning
    if (
        !isPlainObject(raw.learning) ||
        raw.learning.version !== 1 ||
        !Array.isArray(raw.learning.completed)
    ) {
        return fail('Invalid learning section');
    }
    const completedSet = new Set<RoomId>();
    for (const roomId of raw.learning.completed) {
        if (typeof roomId !== 'string' || !isRoomId(roomId)) {
            return fail(`Invalid learning.completed room "${String(roomId)}"`);
        }
        completedSet.add(roomId);
    }

    // Validate preferences
    if (!isPlainObject(raw.preferences)) return fail('Missing preferences section');
    if (!READING_PREFERENCES.includes(raw.preferences.readingMode as ReadingPreference)) {
        return fail('Invalid preferences.readingMode');
    }
    if (!THEME_MODES.includes(raw.preferences.themeMode as ThemeMode)) {
        return fail('Invalid preferences.themeMode');
    }
    if (
        raw.preferences.locale !== null &&
        !VALID_LOCALES.includes(raw.preferences.locale as UiLocale)
    ) {
        return fail('Invalid preferences.locale');
    }

    // Validate session
    if (!isPlainObject(raw.session)) return fail('Missing session section');
    if (raw.session.place !== null) {
        if (
            !isPlainObject(raw.session.place) ||
            typeof raw.session.place.room !== 'string' ||
            !isRoomId(raw.session.place.room) ||
            typeof raw.session.place.faceId !== 'string' ||
            !isFaceId(raw.session.place.faceId)
        ) {
            return fail('Invalid session.place');
        }
    }

    // Validate excludedAssets
    if (!Array.isArray(raw.excludedAssets)) return fail('Missing excludedAssets array');
    if (raw.excludedAssets.length > BACKUP_LIMITS.maxExcludedAssets) {
        return fail(
            `excludedAssets exceeds maxExcludedAssets (${BACKUP_LIMITS.maxExcludedAssets})`
        );
    }
    for (let i = 0; i < raw.excludedAssets.length; i++) {
        const assetErr = validateExcludedAsset(raw.excludedAssets[i], i);
        if (assetErr) return fail(assetErr);
    }

    const backup = raw as AtelierBackup;
    const computedCounts = computeCounts(
        backup.workspace.projects,
        [...completedSet],
        backup.excludedAssets
    );

    if (computedCounts.commands > BACKUP_LIMITS.maxTotalCommands) {
        return fail(
            `Total path commands exceed maxTotalCommands (${computedCounts.commands} > ${BACKUP_LIMITS.maxTotalCommands})`
        );
    }

    const warnings: string[] = [];
    if (utf8Bytes > MAX_TEXT_IMPORT_BYTES) {
        warnings.push('exceeds-legacy-project-limit');
    }
    if (backup.manifest.includesInMemoryChanges) {
        warnings.push('includes-in-memory-changes');
    }
    if (backup.excludedAssets.some(asset => asset.reason === 'binary-excluded')) {
        warnings.push('has-excluded-binaries');
    }

    return {
        ok: true,
        backup,
        metrics: {
            utf8Bytes,
            utf16Length: text.length,
            usageRatio: utf8Bytes / BACKUP_LIMITS.maxBackupBytes,
            exceedsLegacyProjectLimit: utf8Bytes > MAX_TEXT_IMPORT_BYTES,
            counts: computedCounts,
            perProjectBytes,
        },
        warnings,
    };
}

/**
 * Read-only structural comparison between a verified backup and an expected
 * snapshot (used for pre-download self-verification).
 */
export function compareBackupWithCurrent(
    verified: AtelierBackup,
    expected: AtelierBackup
): BackupComparisonResult {
    const differences: string[] = [];

    if (verified.workspace.projects.length !== expected.workspace.projects.length) {
        differences.push(
            `project count: ${verified.workspace.projects.length} !== ${expected.workspace.projects.length}`
        );
    }

    const verifiedById = new Map(verified.workspace.projects.map(p => [p.id, p]));
    for (const exp of expected.workspace.projects) {
        const got = verifiedById.get(exp.id);
        if (!got) {
            differences.push(`missing project ${exp.id}`);
            continue;
        }
        if (got.faceId !== exp.faceId || got.familyName !== exp.familyName) {
            differences.push(`project ${exp.id} identity mismatch`);
        }
        if (JSON.stringify(got.glyphs) !== JSON.stringify(exp.glyphs)) {
            differences.push(`project ${exp.id} regular glyphs mismatch`);
        }
        if (JSON.stringify(got.bold) !== JSON.stringify(exp.bold)) {
            differences.push(`project ${exp.id} bold glyphs mismatch`);
        }
        if (JSON.stringify(got.settings) !== JSON.stringify(exp.settings)) {
            differences.push(`project ${exp.id} settings/observations mismatch`);
        }
        if (
            JSON.stringify(cloneProjectKerning(got.kerning)) !==
            JSON.stringify(cloneProjectKerning(exp.kerning))
        ) {
            differences.push(`project ${exp.id} kerning mismatch`);
        }
        const gotRevOrder = got.revisions.map(r => r.id);
        const expRevOrder = exp.revisions.map(r => r.id);
        if (JSON.stringify(gotRevOrder) !== JSON.stringify(expRevOrder)) {
            differences.push(`project ${exp.id} revision order mismatch`);
        } else if (JSON.stringify(got.revisions) !== JSON.stringify(exp.revisions)) {
            differences.push(`project ${exp.id} revision content mismatch`);
        }
    }

    if (
        JSON.stringify(verified.workspace.activeByFace) !==
        JSON.stringify(expected.workspace.activeByFace)
    ) {
        differences.push('activeByFace mismatch');
    }
    if (
        JSON.stringify([...verified.learning.completed].sort()) !==
        JSON.stringify([...expected.learning.completed].sort())
    ) {
        differences.push('learning.completed mismatch');
    }
    if (JSON.stringify(verified.preferences) !== JSON.stringify(expected.preferences)) {
        differences.push('preferences mismatch');
    }
    if (JSON.stringify(verified.session) !== JSON.stringify(expected.session)) {
        differences.push('session mismatch');
    }
    if (JSON.stringify(verified.excludedAssets) !== JSON.stringify(expected.excludedAssets)) {
        differences.push('excludedAssets mismatch');
    }

    return { matches: differences.length === 0, differences };
}

/**
 * Full pre-download pipeline: snapshot current state (including in-memory),
 * serialize compact UTF-8 JSON, re-read with the read-only verifier, and
 * compare with the source snapshot before offering download.
 */
export async function prepareVerifiedAtelierBackup(
    options: {
        now?: Date;
        signal?: AbortSignal;
        includeProofFontMetadata?: boolean;
    } = {}
): Promise<PreparedAtelierBackup> {
    const now = options.now ?? new Date();
    const backup = await createAtelierBackup({ ...options, now });
    checkAborted(options.signal);
    const { json } = serializeAtelierBackup(backup);
    checkAborted(options.signal);
    const verification = parseAndVerifyAtelierBackup(json, { signal: options.signal });
    if (!verification.ok) {
        if (verification.error.code === 'aborted') throw new BackupAbortedError();
        throw new Error(
            `Backup verification failed: ${verification.error.code} (${verification.error.detail})`
        );
    }
    const comparison = compareBackupWithCurrent(verification.backup, backup);
    return {
        backup,
        json,
        fileName: buildBackupFileName(now),
        verification,
        comparison,
    };
}
