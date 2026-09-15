export type ShapingGlyph = {
    gid: number;
    cluster: number;
    xAdvance: number;
    yAdvance: number;
    xOffset: number;
    yOffset: number;
};

export type ShapingTraceFont = {
    id: string;
    family: string;
    package: string;
    packageVersion: string;
    license: 'OFL-1.1';
    sourceAsset: string;
    sourceSha256: string;
};

export type ShapingTraceCase = {
    id: string;
    text: string;
    fontId: string;
    direction: 'ltr' | 'rtl';
    script: string;
    language: string;
    glyphs: readonly ShapingGlyph[];
};

export type ShapingTraceCorpus = {
    schemaVersion: 1;
    generator: {
        command: 'hb-shape';
        version: string;
    };
    clusterUnit: 'unicode-character-index';
    fonts: readonly ShapingTraceFont[];
    cases: readonly ShapingTraceCase[];
};
