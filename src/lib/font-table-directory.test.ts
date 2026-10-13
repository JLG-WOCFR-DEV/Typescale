import { describe, expect, it } from 'vitest';
import { fontTableDirectory } from './font-table-directory';

function writeTag(view: DataView, offset: number, tag: string) {
    for (let index = 0; index < 4; index++) view.setUint8(offset + index, tag.charCodeAt(index));
}

function sfnt(tags: string[], flavor = 0x00010000): ArrayBuffer {
    const directoryEnd = 12 + tags.length * 16;
    const buffer = new ArrayBuffer(directoryEnd + tags.length * 4);
    const view = new DataView(buffer);
    view.setUint32(0, flavor, false);
    view.setUint16(4, tags.length, false);
    tags.forEach((tag, index) => {
        const record = 12 + index * 16;
        writeTag(view, record, tag);
        view.setUint32(record + 8, directoryEnd + index * 4, false);
        view.setUint32(record + 12, 1, false);
    });
    return buffer;
}

function woff1(tags: string[]): ArrayBuffer {
    const length = 44 + tags.length * 20;
    const buffer = new ArrayBuffer(length);
    const view = new DataView(buffer);
    view.setUint32(0, 0x774f4646, false);
    view.setUint32(4, 0x00010000, false);
    view.setUint32(8, length, false);
    view.setUint16(12, tags.length, false);
    tags.forEach((tag, index) => {
        const record = 44 + index * 20;
        writeTag(view, record, tag);
        view.setUint32(record + 4, length, false);
    });
    return buffer;
}

function woff2(directory: number[], count: number, flavor = 0x00010000): ArrayBuffer {
    const length = 48 + directory.length;
    const buffer = new ArrayBuffer(length);
    const view = new DataView(buffer);
    view.setUint32(0, 0x774f4632, false);
    view.setUint32(4, flavor, false);
    view.setUint32(8, length, false);
    view.setUint16(12, count, false);
    new Uint8Array(buffer, 48).set(directory);
    return buffer;
}

describe('fontTableDirectory', () => {
    it('reads bounded SFNT and WOFF1 directories', () => {
        expect(fontTableDirectory(sfnt(['name', 'head']))).toEqual(['head', 'name']);
        expect(fontTableDirectory(sfnt(['CFF ', 'name'], 0x4f54544f))).toEqual(['CFF ', 'name']);
        expect(fontTableDirectory(woff1(['post', 'cmap']))).toEqual(['cmap', 'post']);
    });

    it('consumes transformed WOFF2 glyf, loca and hmtx lengths', () => {
        const directory = [
            10,
            0x81,
            0x48,
            100, // glyf v0: orig 200, transformed 100
            11,
            12,
            0, // loca v0: orig 12, transformed 0
            0x43,
            100,
            50, // hmtx v1: orig 100, transformed 50
            63,
            0x54,
            0x45,
            0x53,
            0x54,
            1, // arbitrary TEST tag
        ];
        expect(fontTableDirectory(woff2(directory, 4))).toEqual(['TEST', 'glyf', 'hmtx', 'loca']);
    });

    it('fails closed for malformed variable lengths, transforms and collections', () => {
        expect(fontTableDirectory(woff2([0, 0x80, 0], 1))).toBeUndefined();
        expect(fontTableDirectory(woff2([10, 1], 1))).toBeUndefined();
        expect(fontTableDirectory(woff2([11, 12, 1], 1))).toBeUndefined();
        expect(fontTableDirectory(woff2([0x40, 1], 1))).toBeUndefined();
        expect(fontTableDirectory(woff2([0, 1], 1, 0x74746366))).toBeUndefined();
    });

    it('rejects truncated and duplicate directories', () => {
        const truncated = new Uint8Array(sfnt(['name', 'head'])).slice(0, 20);
        expect(fontTableDirectory(truncated)).toBeUndefined();
        expect(fontTableDirectory(sfnt(['name', 'name']))).toBeUndefined();
        expect(fontTableDirectory(new Uint8Array([0x77, 0x4f, 0x46]))).toBeUndefined();
    });
});
