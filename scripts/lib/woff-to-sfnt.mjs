import { inflateSync } from 'node:zlib';

const WOFF_SIGNATURE = 0x774f4646;
const CHECKSUM_MAGIC = 0xb1b0afba;
const HEADER_SIZE = 44;
const DIRECTORY_ENTRY_SIZE = 20;
const MAX_SFNT_SIZE = 64 * 1024 * 1024;

/**
 * Rebuild an SFNT (TTF/OTF) from a WOFF 1 file without dropping OpenType tables.
 * This is intentionally small and build-time only: hb-shape cannot read WOFF.
 */
export function woffToSfnt(input) {
    const source = Buffer.isBuffer(input) ? input : Buffer.from(input);
    if (source.length < HEADER_SIZE || source.readUInt32BE(0) !== WOFF_SIGNATURE) {
        throw new Error('Expected a WOFF 1 font.');
    }

    const declaredLength = source.readUInt32BE(8);
    const numTables = source.readUInt16BE(12);
    const totalSfntSize = source.readUInt32BE(16);
    const directoryEnd = HEADER_SIZE + numTables * DIRECTORY_ENTRY_SIZE;

    if (
        declaredLength !== source.length ||
        numTables === 0 ||
        directoryEnd > source.length ||
        totalSfntSize < 12 + numTables * 16 ||
        totalSfntSize > MAX_SFNT_SIZE
    ) {
        throw new Error('Invalid or unsupported WOFF directory.');
    }

    const tables = [];
    for (let index = 0; index < numTables; index += 1) {
        const entryOffset = HEADER_SIZE + index * DIRECTORY_ENTRY_SIZE;
        const tag = source.toString('latin1', entryOffset, entryOffset + 4);
        const offset = source.readUInt32BE(entryOffset + 4);
        const compressedLength = source.readUInt32BE(entryOffset + 8);
        const originalLength = source.readUInt32BE(entryOffset + 12);
        const checksum = source.readUInt32BE(entryOffset + 16);

        if (
            originalLength === 0 ||
            compressedLength === 0 ||
            compressedLength > originalLength ||
            offset < directoryEnd ||
            offset + compressedLength > source.length
        ) {
            throw new Error(`Invalid WOFF table ${JSON.stringify(tag)}.`);
        }

        const encoded = source.subarray(offset, offset + compressedLength);
        const data =
            compressedLength < originalLength ? Buffer.from(inflateSync(encoded)) : encoded;
        if (data.length !== originalLength) {
            throw new Error(`WOFF table ${JSON.stringify(tag)} has the wrong decoded length.`);
        }
        tables.push({ tag, checksum, data });
    }

    const output = Buffer.alloc(totalSfntSize);
    const flavor = source.readUInt32BE(4);
    const entrySelector = Math.floor(Math.log2(numTables));
    const searchRange = 2 ** entrySelector * 16;
    const rangeShift = numTables * 16 - searchRange;

    output.writeUInt32BE(flavor, 0);
    output.writeUInt16BE(numTables, 4);
    output.writeUInt16BE(searchRange, 6);
    output.writeUInt16BE(entrySelector, 8);
    output.writeUInt16BE(rangeShift, 10);

    let tableOffset = 12 + numTables * 16;
    let headOffset = -1;
    tables.forEach((table, index) => {
        const sfntEntryOffset = 12 + index * 16;
        output.write(table.tag, sfntEntryOffset, 4, 'latin1');
        output.writeUInt32BE(table.checksum, sfntEntryOffset + 4);
        output.writeUInt32BE(tableOffset, sfntEntryOffset + 8);
        output.writeUInt32BE(table.data.length, sfntEntryOffset + 12);
        table.data.copy(output, tableOffset);
        if (table.tag === 'head') headOffset = tableOffset;
        tableOffset += align4(table.data.length);
    });

    if (tableOffset !== totalSfntSize || headOffset < 0 || headOffset + 12 > output.length) {
        throw new Error('WOFF totalSfntSize or head table is invalid.');
    }

    output.writeUInt32BE(0, headOffset + 8);
    let checksum = 0;
    for (let offset = 0; offset < output.length; offset += 4) {
        checksum = (checksum + output.readUInt32BE(offset)) >>> 0;
    }
    output.writeUInt32BE((CHECKSUM_MAGIC - checksum) >>> 0, headOffset + 8);
    return output;
}

function align4(value) {
    return (value + 3) & ~3;
}
