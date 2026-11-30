import type { Comparison } from './specimen-comparison';
import { withComparisonRenderer, type ComparisonExportLabels } from './specimen-comparison-render';

export type ComparisonPngLabels = ComparisonExportLabels;

export function createComparisonPng(comparison: Comparison, labels: ComparisonPngLabels) {
    return withComparisonRenderer(comparison, labels, async ({ render }) => {
        const canvas = render();
        return new Promise<Blob>((resolve, reject) => {
            canvas.toBlob(
                blob => (blob ? resolve(blob) : reject(new Error('PNG encoding failed'))),
                'image/png'
            );
        });
    });
}
