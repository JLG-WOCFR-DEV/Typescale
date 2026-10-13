import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
    HINTING_FIXTURES,
    HINTING_CORPUS_FONT_IDS,
    HINTING_GLYPHS,
    HINTING_MODES,
    HINTING_PPEMS,
    decodeHintingBitmap,
    differingPixels,
    hintingFont,
    hintingSample,
    type HintingFontId,
    type HintingGlyph,
    type HintingMode,
    type HintingPpem,
    type HintingSample,
} from '../data/hinting-fixtures';

export function HintingComparison() {
    const { t } = useTranslation('rooms');
    const copy = t($ => $.hinting, { returnObjects: true });
    const [fontId, setFontId] = useState<HintingFontId>('eb-garamond');
    const [glyph, setGlyph] = useState<HintingGlyph>('n');
    const [ppem, setPpem] = useState<HintingPpem>(11);
    const [mode, setMode] = useState<HintingMode>('native');
    const font = hintingFont(fontId);
    const glyphEvidence = font.glyphs[glyph];
    const sample = hintingSample(fontId, ppem, mode, glyph);
    const baseline = hintingSample(fontId, ppem, 'unhinted', glyph);
    const difference = differingPixels(sample, baseline);
    const applicability =
        mode === 'native'
            ? glyphEvidence.hasInstructions
                ? t($ => $.hinting.applicability.nativePresent, {
                      glyph,
                      bytes: glyphEvidence.instructionBytes,
                  })
                : t($ => $.hinting.applicability.nativeMissing, { glyph })
            : mode === 'autohint'
              ? copy.applicability.autohint
              : copy.applicability.unhinted;

    return (
        <section
            className="border-t border-(--color-rule) bg-(--color-paper) text-(--color-ink) lg:col-span-2"
            aria-labelledby="hinting-proof-title"
        >
            <div className="px-5 py-8 md:px-8">
                <h2 id="hinting-proof-title" className="text-ui-section">
                    {copy.title}
                </h2>
                <p className="mt-3 max-w-[65ch] text-ui-body leading-relaxed text-(--color-ink-soft)">
                    {copy.intro}
                </p>
                <div className="mt-6 grid gap-4 md:grid-cols-4">
                    <Select
                        label={copy.controls.font}
                        value={fontId}
                        onChange={value => setFontId(value as HintingFontId)}
                        options={HINTING_CORPUS_FONT_IDS.map(id => ({
                            value: id,
                            label: copy.fonts[id],
                        }))}
                    />
                    <Select
                        label={copy.controls.glyph}
                        value={glyph}
                        onChange={value => setGlyph(value as HintingGlyph)}
                        options={HINTING_GLYPHS.map(value => ({ value, label: value }))}
                    />
                    <Select
                        label={copy.controls.size}
                        value={String(ppem)}
                        onChange={value => setPpem(Number(value) as HintingPpem)}
                        options={HINTING_PPEMS.map(size => ({
                            value: String(size),
                            label: `${size} ppem`,
                        }))}
                    />
                    <Select
                        label={copy.controls.mode}
                        value={mode}
                        onChange={value => setMode(value as HintingMode)}
                        options={HINTING_MODES.map(id => ({ value: id, label: copy.modes[id] }))}
                    />
                </div>
            </div>

            <div className="grid border-y border-(--color-rule) md:grid-cols-2">
                <BitmapFigure
                    sample={sample}
                    scale={1}
                    label={copy.views.actual}
                    ariaLabel={t($ => $.hinting.views.aria, {
                        family: font.family,
                        glyph,
                        size: ppem,
                        mode: copy.modes[mode],
                        scale: '1:1',
                    })}
                />
                <BitmapFigure
                    sample={sample}
                    scale={8}
                    label={copy.views.zoom}
                    ariaLabel={t($ => $.hinting.views.aria, {
                        family: font.family,
                        glyph,
                        size: ppem,
                        mode: copy.modes[mode],
                        scale: '8×',
                    })}
                />
            </div>

            <div className="grid gap-px bg-(--color-rule) lg:grid-cols-2">
                <div className="bg-(--color-paper) px-5 py-8 md:px-8">
                    <h3 className="text-ui-title">{copy.metrics.title}</h3>
                    <p className="mt-3 text-ui-body leading-relaxed">
                        {t($ => $.hinting.metrics.bitmap, sample)}
                    </p>
                    <p className="mt-2 text-ui-body leading-relaxed">
                        {t($ => $.hinting.metrics.advance, {
                            advance: (sample.advanceX26d6 / 64).toFixed(2),
                            bearingX: (sample.bearingX26d6 / 64).toFixed(2),
                            bearingY: (sample.bearingY26d6 / 64).toFixed(2),
                        })}
                    </p>
                    <p className="mt-2 text-ui-body leading-relaxed">
                        {difference === null
                            ? copy.metrics.geometryChanged
                            : difference === 0
                              ? copy.metrics.same
                              : t($ => $.hinting.metrics.changed, { count: difference })}
                    </p>
                    <p className="mt-4 text-ui-body leading-relaxed text-(--color-proof-text)">
                        {applicability}
                    </p>
                </div>
                <div className="min-w-0 bg-(--color-paper) px-5 py-8 md:px-8">
                    <h3 className="text-ui-title">{copy.protocol.title}</h3>
                    <p className="mt-3 text-ui-body leading-relaxed">
                        {t($ => $.hinting.protocol.engine, {
                            engine: HINTING_FIXTURES.engine.name,
                            version: HINTING_FIXTURES.engine.version,
                        })}
                    </p>
                    <p className="mt-2 text-ui-body leading-relaxed">
                        {t($ => $.hinting.protocol.flags, {
                            flags: HINTING_FIXTURES.protocol.modes[mode],
                        })}
                    </p>
                    <p className="mt-2 text-ui-body leading-relaxed">
                        {t($ => $.hinting.protocol.tables, {
                            tables: font.instructionTables.join(', ') || copy.protocol.none,
                            glyph,
                            present: glyphEvidence.hasInstructions
                                ? copy.protocol.yes
                                : copy.protocol.no,
                        })}
                    </p>
                    <p className="mt-2 text-ui-body leading-relaxed">
                        {t($ => $.hinting.protocol.bounds, {
                            glyph,
                            ...glyphEvidence.bounds,
                            ...glyphEvidence.verticalDeltaFromN,
                        })}
                    </p>
                    <p className="mt-2 text-ui-body leading-relaxed">
                        <a
                            href={font.upstreamUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex min-h-11 items-center underline underline-offset-4"
                        >
                            {font.sourcePackage} · {font.licenseId}
                        </a>
                    </p>
                    <Hash label={copy.protocol.sourceHash} value={font.sourceSha256} />
                    <Hash label={copy.protocol.sfntHash} value={font.sfntSha256} />
                </div>
            </div>
            <div className="px-5 py-8 md:px-8">
                <p className="max-w-[75ch] text-ui-body leading-relaxed">{copy.observation}</p>
                <p className="mt-3 max-w-[75ch] text-ui-body leading-relaxed text-(--color-ink-soft)">
                    {t($ => $.hinting.limits, { version: HINTING_FIXTURES.engine.version })}
                </p>
                <p className="mt-4 text-ui-body">
                    <span className="mr-2">{copy.sources}:</span>
                    {HINTING_FIXTURES.sources.map((source, index) => (
                        <a
                            key={source}
                            href={source}
                            target="_blank"
                            rel="noreferrer"
                            className="mr-3 inline-flex min-h-11 items-center underline underline-offset-4"
                        >
                            {index === 0 ? copy.sourceRetrieval : copy.sourceRendering}
                        </a>
                    ))}
                </p>
            </div>
        </section>
    );
}

function BitmapFigure({
    sample,
    scale,
    label,
    ariaLabel,
}: {
    sample: HintingSample;
    scale: 1 | 8;
    label: string;
    ariaLabel: string;
}) {
    const ref = useRef<HTMLCanvasElement>(null);
    useEffect(() => {
        const canvas = ref.current;
        if (!canvas) return;
        const context = canvas.getContext('2d');
        if (!context) return;
        const coverage = decodeHintingBitmap(sample);
        const image = context.createImageData(sample.width, sample.height);
        for (let i = 0; i < coverage.length; i++) {
            const offset = i * 4;
            const ink = 255 - coverage[i];
            image.data[offset] = ink;
            image.data[offset + 1] = ink;
            image.data[offset + 2] = ink;
            image.data[offset + 3] = 255;
        }
        context.putImageData(image, 0, 0);
    }, [sample]);
    return (
        <figure className="flex min-h-48 flex-col items-center justify-center border-(--color-rule) p-6 first:border-b md:first:border-r md:first:border-b-0">
            <div className="flex min-h-32 items-center justify-center">
                <canvas
                    ref={ref}
                    width={sample.width}
                    height={sample.height}
                    style={{
                        width: sample.width * scale,
                        height: sample.height * scale,
                        imageRendering: 'pixelated',
                    }}
                    role="img"
                    aria-label={ariaLabel}
                />
            </div>
            <figcaption className="mt-4 text-ui-body">{label}</figcaption>
        </figure>
    );
}

function Select({
    label,
    value,
    options,
    onChange,
}: {
    label: string;
    value: string;
    options: { value: string; label: string }[];
    onChange: (value: string) => void;
}) {
    return (
        <label className="text-ui-body">
            {label}
            <select
                className="mt-2 min-h-11 w-full border-0 border-b border-(--color-ink) bg-transparent text-ui-input"
                value={value}
                onChange={event => onChange(event.target.value)}
            >
                {options.map(option => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>
        </label>
    );
}
function Hash({ label, value }: { label: string; value: string }) {
    return (
        <p className="mt-3 text-ui-body">
            <span className="block text-(--color-ink-soft)">{label}</span>
            <code className="mt-1 block break-all text-ui-body">{value}</code>
        </p>
    );
}
