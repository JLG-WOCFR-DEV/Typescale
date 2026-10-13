const MAX_TABLES = 4096;
const SFNT_TRUE_TYPE = 0x00010000;
const SFNT_CFF = 0x4f54544f;
const TTC = 0x74746366;
const WOFF1 = 0x774f4646;
const WOFF2 = 0x774f4632;

const WOFF2_KNOWN_TAGS = [
    'cmap',
    'head',
    'hhea',
    'hmtx',
    'maxp',
    'name',
    'OS/2',
    'post',
    'cvt ',
    'fpgm',
    'glyf',
    'loca',
    'prep',
    'CFF ',
    'VORG',
    'EBDT',
    'EBLC',
    'gasp',
    'hdmx',
    'kern',
    'LTSH',
    'PCLT',
    'VDMX',
    'vhea',
    'vmtx',
    'BASE',
    'GDEF',
    'GPOS',
    'GSUB',
    'EBSC',
    'JSTF',
    'MATH',
    'CBDT',
    'CBLC',
    'COLR',
    'CPAL',
    'SVG ',
    'sbix',
    'acnt',
    'avar',
    'bdat',
    'bloc',
    'bsln',
    'cvar',
    'fdsc',
    'feat',
    'fmtx',
    'fvar',
    'gvar',
    'hsty',
    'just',
    'lcar',
    'mort',
    'morx',
    'opbd',
    'prop',
    'trak',
    'Zapf',
    'Silf',
    'Glat',
    'Gloc',
    'Feat',
    'Sill',
] as const;

class Cursor {
    readonly view: DataView;
    offset: number;

    constructor(bytes: Uint8Array, offset = 0) {
        this.view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
        this.offset = offset;
    }

    get length() {
        return this.view.byteLength;
    }

    u8(): number | undefined {
        if (this.offset + 1 > this.length) return undefined;
        return this.view.getUint8(this.offset++);
    }

    u16(at = this.offset): number | undefined {
        if (at + 2 > this.length) return undefined;
        if (at === this.offset) this.offset += 2;
        return this.view.getUint16(at, false);
    }

    u32(at = this.offset): number | undefined {
        if (at + 4 > this.length) return undefined;
        if (at === this.offset) this.offset += 4;
        return this.view.getUint32(at, false);
    }

    tag(): string | undefined {
        if (this.offset + 4 > this.length) return undefined;
        let tag = '';
        for (let index = 0; index < 4; index++) {
            const byte = this.view.getUint8(this.offset++);
            if (byte < 0x20 || byte > 0x7e) return undefined;
            tag += String.fromCharCode(byte);
        }
        return tag;
    }

    base128(): number | undefined {
        let value = 0;
        for (let index = 0; index < 5; index++) {
            const byte = this.u8();
            if (byte === undefined || (index === 0 && byte === 0x80)) return undefined;
            if (value > 0x1ffffff) return undefined;
            value = value * 128 + (byte & 0x7f);
            if (value > 0xffffffff) return undefined;
            if ((byte & 0x80) === 0) return value;
        }
        return undefined;
    }
}

function tableCount(value: number | undefined): value is number {
    return value !== undefined && value > 0 && value <= MAX_TABLES;
}

function uniqueSorted(tags: string[]): string[] | undefined {
    if (new Set(tags).size !== tags.length) return undefined;
    return [...tags].sort();
}

function rangeFits(offset: number, length: number, fileLength: number): boolean {
    return offset <= fileLength && length <= fileLength - offset;
}

function sfntDirectory(bytes: Uint8Array): string[] | undefined {
    const cursor = new Cursor(bytes);
    const flavor = cursor.u32();
    if (flavor !== SFNT_TRUE_TYPE && flavor !== SFNT_CFF) return undefined;
    const count = cursor.u16();
    if (!tableCount(count) || 12 + count * 16 > bytes.byteLength) return undefined;
    cursor.offset = 12;
    const tags: string[] = [];
    for (let index = 0; index < count; index++) {
        const tag = cursor.tag();
        const checksum = cursor.u32();
        const offset = cursor.u32();
        const length = cursor.u32();
        if (
            tag === undefined ||
            checksum === undefined ||
            offset === undefined ||
            length === undefined ||
            !rangeFits(offset, length, bytes.byteLength)
        )
            return undefined;
        tags.push(tag);
    }
    return uniqueSorted(tags);
}

function woff1Directory(bytes: Uint8Array): string[] | undefined {
    if (bytes.byteLength < 44) return undefined;
    const cursor = new Cursor(bytes);
    if (cursor.u32() !== WOFF1) return undefined;
    const flavor = cursor.u32();
    const length = cursor.u32();
    const count = cursor.u16();
    if (
        (flavor !== SFNT_TRUE_TYPE && flavor !== SFNT_CFF) ||
        length !== bytes.byteLength ||
        !tableCount(count) ||
        44 + count * 20 > bytes.byteLength
    )
        return undefined;
    cursor.offset = 44;
    const tags: string[] = [];
    for (let index = 0; index < count; index++) {
        const tag = cursor.tag();
        const offset = cursor.u32();
        const compressedLength = cursor.u32();
        const originalLength = cursor.u32();
        const checksum = cursor.u32();
        if (
            tag === undefined ||
            offset === undefined ||
            compressedLength === undefined ||
            originalLength === undefined ||
            checksum === undefined ||
            compressedLength > originalLength ||
            offset % 4 !== 0 ||
            !rangeFits(offset, compressedLength, bytes.byteLength)
        )
            return undefined;
        tags.push(tag);
    }
    return uniqueSorted(tags);
}

function woff2Directory(bytes: Uint8Array): string[] | undefined {
    if (bytes.byteLength < 48) return undefined;
    const header = new Cursor(bytes);
    if (header.u32() !== WOFF2) return undefined;
    const flavor = header.u32();
    const length = header.u32();
    const count = header.u16();
    const compressedLength = header.u32(20);
    if (
        flavor === TTC ||
        (flavor !== SFNT_TRUE_TYPE && flavor !== SFNT_CFF) ||
        length !== bytes.byteLength ||
        !tableCount(count) ||
        compressedLength === undefined
    )
        return undefined;

    const cursor = new Cursor(bytes, 48);
    const tags: string[] = [];
    for (let index = 0; index < count; index++) {
        const flags = cursor.u8();
        if (flags === undefined) return undefined;
        const tagIndex = flags & 0x3f;
        const transformVersion = flags >> 6;
        const tag = tagIndex === 63 ? cursor.tag() : WOFF2_KNOWN_TAGS[tagIndex];
        if (!tag || cursor.base128() === undefined) return undefined;

        let transformed = false;
        if (tag === 'glyf' || tag === 'loca') {
            if (transformVersion !== 0 && transformVersion !== 3) return undefined;
            transformed = transformVersion === 0;
        } else if (tag === 'hmtx') {
            if (transformVersion !== 0 && transformVersion !== 1) return undefined;
            transformed = transformVersion === 1;
        } else if (transformVersion !== 0) {
            return undefined;
        }

        if (transformed) {
            const transformLength = cursor.base128();
            if (transformLength === undefined || (tag === 'loca' && transformLength !== 0))
                return undefined;
        }
        tags.push(tag);
    }
    if (!rangeFits(cursor.offset, compressedLength, bytes.byteLength)) return undefined;
    return uniqueSorted(tags);
}

/**
 * Reads top-level table tags from public font container directories.
 * This proves directory presence only; table payloads are not decoded or validated.
 */
export function fontTableDirectory(input: ArrayBuffer | Uint8Array): string[] | undefined {
    const bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
    if (bytes.byteLength < 4) return undefined;
    const signature = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(
        0,
        false
    );
    if (signature === WOFF1) return woff1Directory(bytes);
    if (signature === WOFF2) return woff2Directory(bytes);
    if (signature === TTC) return undefined;
    return sfntDirectory(bytes);
}
