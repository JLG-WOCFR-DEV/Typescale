import { findKerningValue, type KerningPairEntry } from './kerning';

/**
 * Pure binary writer for OpenType `GPOS` (PairPos Format 1 under `DFLT` & `latn` `kern`),
 * `GDEF` v1.3 (`ItemVariationStore` for variable kerning along `wght`), and SFNT table
 * patching for static OTF (`OTTO`) binaries produced by `opentype.js`.
 */

class BinWriter {
    private readonly bytes: number[] = [];

    get length(): number {
        return this.bytes.length;
    }

    u8(value: number): this {
        this.bytes.push(value & 0xff);
        return this;
    }

    u16(value: number): this {
        const v = value & 0xffff;
        this.bytes.push((v >>> 8) & 0xff, v & 0xff);
        return this;
    }

    i16(value: number): this {
        const clamped = Math.max(-32768, Math.min(32767, Math.round(value)));
        return this.u16(clamped & 0xffff);
    }

    u32(value: number): this {
        const v = value >>> 0;
        this.bytes.push((v >>> 24) & 0xff, (v >>> 16) & 0xff, (v >>> 8) & 0xff, v & 0xff);
        return this;
    }

    tag(text: string): this {
        for (let i = 0; i < 4; i++) this.bytes.push(text.charCodeAt(i) & 0xff);
        return this;
    }

    setU16(offset: number, value: number): this {
        const v = value & 0xffff;
        this.bytes[offset] = (v >>> 8) & 0xff;
        this.bytes[offset + 1] = v & 0xff;
        return this;
    }

    setU32(offset: number, value: number): this {
        const v = value >>> 0;
        this.bytes[offset] = (v >>> 24) & 0xff;
        this.bytes[offset + 1] = (v >>> 16) & 0xff;
        this.bytes[offset + 2] = (v >>> 8) & 0xff;
        this.bytes[offset + 3] = v & 0xff;
        return this;
    }

    appendBytes(src: Uint8Array): this {
        for (let i = 0; i < src.length; i++) this.bytes.push(src[i]);
        return this;
    }

    pad(alignment: number): this {
        while (this.bytes.length % alignment !== 0) this.bytes.push(0);
        return this;
    }

    toUint8Array(): Uint8Array {
        return new Uint8Array(this.bytes);
    }
}

export function sfntChecksum(bytes: Uint8Array): number {
    let sum = 0;
    const len = bytes.length;
    for (let i = 0; i < len; i += 4) {
        const b0 = bytes[i] ?? 0;
        const b1 = bytes[i + 1] ?? 0;
        const b2 = bytes[i + 2] ?? 0;
        const b3 = bytes[i + 3] ?? 0;
        sum = (sum + (((b0 << 24) | (b1 << 16) | (b2 << 8) | b3) >>> 0)) >>> 0;
    }
    return sum >>> 0;
}

export type ResolvedKerningPair = {
    leftChar: string;
    rightChar: string;
    leftGid: number;
    rightGid: number;
    regularValue: number;
    boldValue: number;
    delta: number;
};

export type BuiltKerningTables = {
    gpos: Uint8Array;
    gdef: Uint8Array | null;
    pairs: ResolvedKerningPair[];
    hasVariations: boolean;
};

/**
 * Linearly interpolate ordered kerning pairs between Regular (mix = 0) and Bold (mix = 1)
 * for static intermediate OTF exports.
 */
export function interpolateKerningPairs(
    regular: readonly KerningPairEntry[],
    bold: readonly KerningPairEntry[],
    mix: number
): KerningPairEntry[] {
    const t = Math.max(0, Math.min(1, mix));
    const keys = new Map<string, { left: string; right: string }>();
    for (const p of regular)
        keys.set(`${p.left}\u0000${p.right}`, { left: p.left, right: p.right });
    for (const p of bold) keys.set(`${p.left}\u0000${p.right}`, { left: p.left, right: p.right });
    const out: KerningPairEntry[] = [];
    for (const { left, right } of keys.values()) {
        const regVal = findKerningValue(regular, left, right);
        const boldVal = findKerningValue(bold, left, right);
        const value = Math.round(regVal + (boldVal - regVal) * t);
        if (value !== 0) out.push({ left, right, value });
    }
    return out;
}

/**
 * Resolve project kerning pairs against a compiled font's exact glyph ID table.
 * Pairs referencing glyphs absent from the font are omitted safely.
 */
export function resolveKerningPairsForGlyphs(
    glyphChars: readonly string[],
    regularPairs: readonly KerningPairEntry[],
    boldPairs?: readonly KerningPairEntry[]
): ResolvedKerningPair[] {
    const gidByChar = new Map<string, number>();
    for (let gid = 0; gid < glyphChars.length; gid++) {
        const ch = glyphChars[gid];
        if (!gidByChar.has(ch)) gidByChar.set(ch, gid);
    }

    const keys = new Map<string, { left: string; right: string }>();
    for (const p of regularPairs) {
        keys.set(`${p.left}\u0000${p.right}`, { left: p.left, right: p.right });
    }
    if (boldPairs) {
        for (const p of boldPairs) {
            keys.set(`${p.left}\u0000${p.right}`, { left: p.left, right: p.right });
        }
    }

    const resolved: ResolvedKerningPair[] = [];
    for (const { left, right } of keys.values()) {
        const leftGid = gidByChar.get(left);
        const rightGid = gidByChar.get(right);
        if (leftGid === undefined || rightGid === undefined) continue;
        const regularValue = Math.round(findKerningValue(regularPairs, left, right));
        const boldValue = boldPairs
            ? Math.round(findKerningValue(boldPairs, left, right))
            : regularValue;
        const delta = boldValue - regularValue;
        if (regularValue === 0 && delta === 0) continue;
        resolved.push({
            leftChar: left,
            rightChar: right,
            leftGid,
            rightGid,
            regularValue,
            boldValue,
            delta,
        });
    }
    return resolved.sort((a, b) => a.leftGid - b.leftGid || a.rightGid - b.rightGid);
}

function buildGdefWithItemVariationStore(uniqueDeltas: readonly number[]): Uint8Array {
    const w = new BinWriter();
    // GDEF Header v1.3 (18 bytes: 4 + 2 + 2 + 2 + 2 + 2 + 4 = 18)
    w.u16(1) // majorVersion
        .u16(3) // minorVersion
        .u16(0) // glyphClassDefOffset
        .u16(0) // attachListOffset
        .u16(0) // ligCaretListOffset
        .u16(0) // markAttachClassDefOffset
        .u16(0) // markGlyphSetsDefOffset
        .u32(18); // itemVarStoreOffset (starts immediately at byte 18)

    // ItemVariationStore (12 bytes header + 10 bytes RegionList + ItemVariationData)
    w.u16(1) // format
        .u32(12) // variationRegionListOffset (relative to ItemVariationStore)
        .u16(1) // itemVariationDataCount
        .u32(22); // itemVariationDataOffsets[0] = 12 + 10

    // VariationRegionList: 1 axis (wght), 1 region [0.0, 1.0, 1.0] in F2DOT14
    w.u16(1) // axisCount
        .u16(1) // regionCount
        .i16(0) // startCoord = 0.0
        .i16(0x4000) // peakCoord = 1.0
        .i16(0x4000); // endCoord = 1.0

    // ItemVariationData[0]: 16-bit signed deltas so full kerning range fits cleanly
    w.u16(uniqueDeltas.length) // itemCount
        .u16(1) // wordDeltaCount = 1 (each row has 1 int16 delta)
        .u16(1) // regionIndexCount = 1
        .u16(0); // regionIndexes[0] = 0
    for (const delta of uniqueDeltas) {
        w.i16(delta);
    }

    return w.toUint8Array();
}

function buildPairPosFormat1Constant(resolved: readonly ResolvedKerningPair[]): Uint8Array {
    // Group by leftGid (already sorted ascending by leftGid, then rightGid)
    const groups: Array<{ leftGid: number; entries: ResolvedKerningPair[] }> = [];
    for (const pair of resolved) {
        const last = groups.at(-1);
        if (last && last.leftGid === pair.leftGid) {
            last.entries.push(pair);
        } else {
            groups.push({ leftGid: pair.leftGid, entries: [pair] });
        }
    }

    const pairSetCount = groups.length;
    const coverageOffset = 10 + pairSetCount * 2;

    const w = new BinWriter();
    w.u16(1) // posFormat = 1 (Adjustments for Glyph Pairs)
        .u16(coverageOffset)
        .u16(0x0004) // valueFormat1 = X_ADVANCE
        .u16(0x0000) // valueFormat2 = none
        .u16(pairSetCount);

    const pairSetOffsetPositions: number[] = [];
    for (let i = 0; i < pairSetCount; i++) {
        pairSetOffsetPositions.push(w.length);
        w.u16(0);
    }

    // CoverageFormat1 (sorted ascending glyph IDs)
    w.u16(1).u16(pairSetCount);
    for (const group of groups) w.u16(group.leftGid);

    // PairSet tables
    for (let g = 0; g < pairSetCount; g++) {
        const group = groups[g];
        w.setU16(pairSetOffsetPositions[g], w.length);
        w.u16(group.entries.length);
        for (const entry of group.entries) {
            w.u16(entry.rightGid).i16(entry.regularValue);
        }
    }

    return w.toUint8Array();
}

/**
 * PairPos Format 2 (Class Pair Adjustment) for variable kerning.
 * Unlike Format 1 (whose PairSet subtable creates an offset-base discrepancy between
 * fontkit and HarfBuzz for VariationIndex device pointers), Format 2 places ValueRecords
 * directly inside the PairPosFormat2 subtable so every shaper (HarfBuzz, CoreText,
 * DirectWrite, Chromium, fontkit, opentype.js) resolves VariationIndex identically.
 */
function buildPairPosFormat2Variable(
    resolved: readonly ResolvedKerningPair[],
    deltaToInnerIndex: ReadonlyMap<number, number>,
    uniqueDeltas: readonly number[]
): Uint8Array {
    const leftGids = [...new Set(resolved.map(p => p.leftGid))].sort((a, b) => a - b);
    const rightGids = [...new Set(resolved.map(p => p.rightGid))].sort((a, b) => a - b);
    const class1Count = leftGids.length + 1; // class 0 = none, 1..N = leftGids
    const class2Count = rightGids.length + 1; // class 0 = none, 1..M = rightGids

    const pairLookup = new Map<string, ResolvedKerningPair>();
    for (const p of resolved) pairLookup.set(`${p.leftGid}:${p.rightGid}`, p);

    // Header (16 bytes) + class matrix (class1Count * class2Count * 4 bytes)
    const matrixBytes = class1Count * class2Count * 4;
    const coverageOffset = 16 + matrixBytes;
    const coverageSize = 4 + leftGids.length * 2;
    const classDef1Offset = coverageOffset + coverageSize;
    const classDef1Size = 4 + leftGids.length * 6;
    const classDef2Offset = classDef1Offset + classDef1Size;
    const classDef2Size = 4 + rightGids.length * 6;
    const varIndexBase = classDef2Offset + classDef2Size;

    const w = new BinWriter();
    w.u16(2) // posFormat = 2 (Class Pair Adjustment)
        .u16(coverageOffset)
        .u16(0x0044) // valueFormat1 = X_ADVANCE | X_ADVANCE_DEVICE
        .u16(0x0000) // valueFormat2 = none
        .u16(classDef1Offset)
        .u16(classDef2Offset)
        .u16(class1Count)
        .u16(class2Count);

    // Class1Records (class 0..class1Count-1) x Class2Records (class 0..class2Count-1)
    for (let c1 = 0; c1 < class1Count; c1++) {
        for (let c2 = 0; c2 < class2Count; c2++) {
            const entry =
                c1 > 0 && c2 > 0
                    ? pairLookup.get(`${leftGids[c1 - 1]}:${rightGids[c2 - 1]}`)
                    : undefined;
            if (!entry) {
                w.i16(0).u16(0);
            } else {
                const devOff =
                    entry.delta !== 0 ? varIndexBase + deltaToInnerIndex.get(entry.delta)! * 6 : 0;
                w.i16(entry.regularValue).u16(devOff);
            }
        }
    }

    // CoverageFormat1 (sorted ascending leftGids)
    w.u16(1).u16(leftGids.length);
    for (const gid of leftGids) w.u16(gid);

    // ClassDefFormat2 for classDef1 (sorted ascending single-glyph ranges)
    w.u16(2).u16(leftGids.length);
    for (let i = 0; i < leftGids.length; i++) {
        w.u16(leftGids[i])
            .u16(leftGids[i])
            .u16(i + 1);
    }

    // ClassDefFormat2 for classDef2 (sorted ascending single-glyph ranges)
    w.u16(2).u16(rightGids.length);
    for (let j = 0; j < rightGids.length; j++) {
        w.u16(rightGids[j])
            .u16(rightGids[j])
            .u16(j + 1);
    }

    // VariationIndex tables (6 bytes each, relative to start of PairPosFormat2)
    for (let innerIndex = 0; innerIndex < uniqueDeltas.length; innerIndex++) {
        w.u16(0) // deltaSetOuterIndex
            .u16(innerIndex) // deltaSetInnerIndex
            .u16(0x8000); // deltaFormat = VARIATION_INDEX
    }

    return w.toUint8Array();
}

/**
 * Build OpenType `GPOS` (and `GDEF` v1.3 when Regular and Bold kerning differ).
 * Returns `null` when no valid non-zero pairs exist for the font's glyphs.
 */
export function buildKerningTables(
    glyphChars: readonly string[],
    regularPairs: readonly KerningPairEntry[],
    boldPairs?: readonly KerningPairEntry[]
): BuiltKerningTables | null {
    const resolved = resolveKerningPairsForGlyphs(glyphChars, regularPairs, boldPairs);
    if (!resolved.length) return null;

    const deltaToInnerIndex = new Map<number, number>();
    const uniqueDeltas: number[] = [];
    for (const pair of resolved) {
        if (pair.delta !== 0 && !deltaToInnerIndex.has(pair.delta)) {
            deltaToInnerIndex.set(pair.delta, uniqueDeltas.length);
            uniqueDeltas.push(pair.delta);
        }
    }
    const hasVariations = uniqueDeltas.length > 0;
    const pairPosBytes = hasVariations
        ? buildPairPosFormat2Variable(resolved, deltaToInnerIndex, uniqueDeltas)
        : buildPairPosFormat1Constant(resolved);

    const gpos = new BinWriter();
    // GPOS Header v1.0 (10 bytes)
    const scriptListOffset = 10;
    const scriptListSize = 26;
    const featureListOffset = scriptListOffset + scriptListSize; // 36
    const featureListSize = 14;
    const lookupListOffset = featureListOffset + featureListSize; // 50

    gpos.u16(1) // majorVersion
        .u16(0) // minorVersion
        .u16(scriptListOffset)
        .u16(featureListOffset)
        .u16(lookupListOffset);

    // ScriptList (26 bytes): DFLT + latn both referencing the same ScriptTable -> LangSys -> feature 0 ('kern')
    gpos.u16(2) // scriptCount
        .tag('DFLT')
        .u16(14)
        .tag('latn')
        .u16(14)
        // ScriptTable at +14 (4 bytes)
        .u16(4) // defaultLangSysOffset
        .u16(0) // langSysCount
        // LangSysTable at +18 (8 bytes)
        .u16(0) // lookupOrderOffset
        .u16(0xffff) // requiredFeatureIndex = none
        .u16(1) // featureIndexCount
        .u16(0); // featureIndices[0] = 0 ('kern')

    // FeatureList (14 bytes): 1 feature 'kern' -> lookup 0
    gpos.u16(1) // featureCount
        .tag('kern')
        .u16(8)
        // FeatureTable at +8 (6 bytes)
        .u16(0) // featureParamsOffset
        .u16(1) // lookupIndexCount
        .u16(0); // lookupListIndices[0] = 0

    // LookupList (at 50): 1 PairPos lookup (type 2) -> 1 PairPosFormat1 subtable
    gpos.u16(1) // lookupCount
        .u16(4) // lookupOffsets[0]
        // LookupTable at +4 (8 bytes)
        .u16(2) // lookupType = PairPos
        .u16(0) // lookupFlag
        .u16(1) // subTableCount
        .u16(8) // subtableOffsets[0]
        .appendBytes(pairPosBytes);

    return {
        gpos: gpos.toUint8Array(),
        gdef: hasVariations ? buildGdefWithItemVariationStore(uniqueDeltas) : null,
        pairs: resolved,
        hasVariations,
    };
}

/**
 * Inject or replace OpenType tables in an existing SFNT (`OTTO` or TrueType) buffer,
 * keeping table directory sorted alphabetically, 4-byte aligned, and updating all
 * table checksums and `head.checkSumAdjustment`.
 */
export function injectSfntTables(
    sourceBuffer: ArrayBuffer,
    extraTables: ReadonlyArray<{ tag: string; bytes: Uint8Array }>
): ArrayBuffer {
    if (!extraTables.length) return sourceBuffer;

    const srcBytes = new Uint8Array(sourceBuffer);
    const view = new DataView(sourceBuffer);
    const sfntVersion = view.getUint32(0);
    const numTables = view.getUint16(4);
    const decoder = new TextDecoder('ascii');

    const tableMap = new Map<string, Uint8Array>();
    for (let i = 0; i < numTables; i++) {
        const recordOffset = 12 + i * 16;
        const tag = decoder.decode(srcBytes.subarray(recordOffset, recordOffset + 4));
        const offset = view.getUint32(recordOffset + 8);
        const length = view.getUint32(recordOffset + 12);
        tableMap.set(tag, srcBytes.slice(offset, offset + length));
    }
    for (const extra of extraTables) {
        tableMap.set(extra.tag, extra.bytes.slice());
    }

    // Zero head.checkSumAdjustment before computing checksums
    const headRaw = tableMap.get('head');
    if (headRaw && headRaw.length >= 12) {
        headRaw[8] = 0;
        headRaw[9] = 0;
        headRaw[10] = 0;
        headRaw[11] = 0;
    }

    const sortedTags = [...tableMap.keys()].sort();
    const tables = sortedTags.map(tag => {
        const raw = tableMap.get(tag)!;
        const paddedLen = (raw.length + 3) & ~3;
        const padded = new Uint8Array(paddedLen);
        padded.set(raw);
        return { tag, length: raw.length, padded };
    });

    const out = new BinWriter();
    const count = tables.length;
    const entrySelector = Math.floor(Math.log2(count));
    const searchRange = 2 ** entrySelector * 16;
    const rangeShift = count * 16 - searchRange;

    out.u32(sfntVersion).u16(count).u16(searchRange).u16(entrySelector).u16(rangeShift);

    let dataOffset = 12 + count * 16;
    let headOffset = -1;
    for (const table of tables) {
        if (table.tag === 'head') headOffset = dataOffset;
        out.tag(table.tag).u32(sfntChecksum(table.padded)).u32(dataOffset).u32(table.length);
        dataOffset += table.padded.length;
    }
    for (const table of tables) {
        out.appendBytes(table.padded);
    }

    const resultBytes = out.toUint8Array();
    if (headOffset >= 0 && headOffset + 12 <= resultBytes.length) {
        const adjustment = (0xb1b0afba - sfntChecksum(resultBytes)) >>> 0;
        const outView = new DataView(resultBytes.buffer);
        outView.setUint32(headOffset + 8, adjustment);
    }
    return resultBytes.buffer as ArrayBuffer;
}
