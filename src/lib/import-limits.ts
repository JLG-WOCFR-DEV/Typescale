export const MAX_TEXT_IMPORT_BYTES = 8 * 1024 * 1024;
export const MAX_FONT_IMPORT_BYTES = 16 * 1024 * 1024;
export const MAX_SVG_TEXT_LENGTH = 2_000_000;
export const MAX_SVG_PATHS = 4_096;
export const MAX_SVG_COMMANDS = 100_000;

/**
 * Explicit UTF-8 byte, object-count, and memory ceilings for the full pedagogical
 * backup format (`atelier-backup-v1`, ticket 0.2). Sized deliberately above the
 * legacy 8 MiB single-project threshold so a multi-project atelier with full
 * revisions can be exported and read-only verified without self-refusal.
 */
export const BACKUP_LIMITS = {
    maxBackupBytes: 64 * 1024 * 1024,
    maxProjectBytes: 16 * 1024 * 1024,
    maxProjects: 100,
    maxRevisionsPerProject: 20,
    maxTotalRevisions: 2_000,
    maxGlyphsPerMaster: 2_048,
    maxCommandsPerGlyph: 20_000,
    maxTotalCommands: 2_000_000,
    maxSettingsPerProject: 512,
    maxTextSettingBytes: 60_000,
    maxExcludedAssets: 512,
    maxJsonDepth: 16,
} as const;

const utf8Encoder = new TextEncoder();

export function utf8ByteLength(text: string): number {
    return utf8Encoder.encode(text).byteLength;
}

export function mebibytes(bytes: number): number {
    return bytes / (1024 * 1024);
}
