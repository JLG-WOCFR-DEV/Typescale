import { useLayoutEffect, useRef, useState } from 'react';
import {
    HEADLINE_MEASURE_PX,
    HEADLINE_MIN_PX,
    fitHeadlinePx,
    headlineMaxPx,
} from '../lib/fit-headline';

const TRACKING = '-0.035em';

export function FitHeadline({
    text,
    family,
    className,
}: {
    text: string;
    family: string;
    className?: string;
}) {
    const hostRef = useRef<HTMLDivElement>(null);
    const probeRef = useRef<HTMLSpanElement>(null);
    const titleRef = useRef<HTMLHeadingElement>(null);
    const [px, setPx] = useState<number | null>(null);

    useLayoutEffect(() => {
        const host = hostRef.current;
        const probe = probeRef.current;
        if (!host || !probe) return;

        let cancelled = false;
        let frame = 0;
        const apply = () => {
            if (cancelled) return;
            const available = host.clientWidth;
            const measured = Math.max(probe.scrollWidth, probe.getBoundingClientRect().width);
            const next = fitHeadlinePx({
                measureWidth: measured,
                measurePx: HEADLINE_MEASURE_PX,
                availableWidth: available,
                minPx: HEADLINE_MIN_PX,
                maxPx: headlineMaxPx(available, window.innerHeight),
            });
            setPx(next);
        };
        const schedule = () => {
            if (cancelled) return;
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(apply);
        };

        schedule();
        const observer =
            typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(schedule);
        observer?.observe(host);
        observer?.observe(probe);

        const fonts = typeof document === 'undefined' ? undefined : document.fonts;
        const primary = family.split(',')[0]?.trim() || family;
        fonts?.addEventListener('loadingdone', schedule);
        void fonts?.ready.then(schedule);
        void fonts
            ?.load(`${HEADLINE_MEASURE_PX}px ${primary}`)
            .catch(() => undefined)
            .then(schedule);

        return () => {
            cancelled = true;
            cancelAnimationFrame(frame);
            observer?.disconnect();
            fonts?.removeEventListener('loadingdone', schedule);
        };
    }, [family, text]);

    useLayoutEffect(() => {
        const host = hostRef.current;
        const title = titleRef.current;
        if (px == null || !host || !title) return;
        const available = host.clientWidth;
        const range = document.createRange();
        range.selectNodeContents(title);
        const ink = range.getBoundingClientRect().width;
        if (ink <= available + 0.5) return;
        const corrected = fitHeadlinePx({
            measureWidth: ink,
            measurePx: px,
            availableWidth: available,
            minPx: HEADLINE_MIN_PX,
            maxPx: px,
        });
        if (Math.abs(corrected - px) > 0.25) setPx(corrected);
    }, [px]);

    return (
        <div ref={hostRef} className="relative w-full min-w-0">
            <span
                ref={probeRef}
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-0 w-max whitespace-nowrap"
                style={{
                    fontFamily: family,
                    fontSize: HEADLINE_MEASURE_PX,
                    letterSpacing: TRACKING,
                    opacity: 0,
                    fontOpticalSizing: 'auto',
                }}
            >
                {text}
            </span>
            <h1
                ref={titleRef}
                className={[className, px == null ? 'text-[clamp(2.15rem,18cqi,11rem)]' : undefined]
                    .filter(Boolean)
                    .join(' ')}
                style={{
                    fontFamily: family,
                    fontSize: px ?? undefined,
                    letterSpacing: TRACKING,
                    fontOpticalSizing: 'auto',
                    fontKerning: 'normal',
                    whiteSpace: 'nowrap',
                }}
            >
                {text}
            </h1>
        </div>
    );
}
