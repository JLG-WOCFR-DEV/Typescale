export const MAX_TEXT_IMPORT_BYTES = 8 * 1024 * 1024;
export const MAX_FONT_IMPORT_BYTES = 16 * 1024 * 1024;
export const MAX_SVG_TEXT_LENGTH = 2_000_000;
export const MAX_SVG_PATHS = 4_096;
export const MAX_SVG_COMMANDS = 100_000;

export function mebibytes(bytes: number): number {
    return bytes / (1024 * 1024);
}
