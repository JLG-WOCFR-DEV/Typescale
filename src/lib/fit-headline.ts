export const HEADLINE_MEASURE_PX = 100;
export const HEADLINE_MIN_PX = 34;

export function fitHeadlinePx({
    measureWidth,
    measurePx,
    availableWidth,
    minPx,
    maxPx,
}: {
    measureWidth: number;
    measurePx: number;
    availableWidth: number;
    minPx: number;
    maxPx: number;
}): number {
    const floor = Math.max(0, minPx);
    if (measureWidth <= 0 || availableWidth <= 0 || measurePx <= 0) return floor;
    const next = (availableWidth / measureWidth) * measurePx;
    const ceiling = Math.max(floor, maxPx);
    return Math.round(Math.min(ceiling, Math.max(floor, next)) * 4) / 4;
}

export function headlineMaxPx(availableWidth: number, viewportHeight: number): number {
    return Math.min(viewportHeight * 0.42, availableWidth, 384);
}
