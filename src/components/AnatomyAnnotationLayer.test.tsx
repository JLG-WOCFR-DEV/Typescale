import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { resolveAnatomyAnnotation, verifiedAnatomyExample } from '../data/anatomy-annotations';
import { matchingGlyph, matchingMetrics } from '../test/anatomy-annotations-fixture';
import { AnatomyAnnotationLayer } from './AnatomyAnnotationLayer';

describe('AnatomyAnnotationLayer', () => {
    it('renders a labelled SVG group and preserves signed negative sidebearings', () => {
        const example = verifiedAnatomyExample('sidebearing')!;
        const glyph = matchingGlyph(example);
        const result = resolveAnatomyAnnotation({
            faceId: example.faceId,
            term: example.term,
            glyph,
            metrics: matchingMetrics(example),
        });

        render(
            <svg>
                <AnatomyAnnotationLayer
                    result={result}
                    label="Approches vérifiées du A"
                    description="Valeurs signées du fichier"
                />
            </svg>
        );

        const layer = screen.getByRole('group', { name: 'Approches vérifiées du A' });
        expect(within(layer).getByText('Valeurs signées du fichier')).toBeInTheDocument();
        const spaces = layer.querySelectorAll('[data-anatomy-primitive="space"]');
        expect(spaces).toHaveLength(2);
        expect(spaces[0]).toHaveAttribute('data-value', '-2');
        expect(spaces[0]).toHaveAttribute('data-negative', 'true');
        expect(spaces[1]).toHaveAttribute('data-value', '-5');
        expect(spaces[1]).toHaveAttribute('data-negative', 'true');
        expect(spaces[0]).toHaveAttribute('stroke-dasharray', '10 8');
    });

    it('renders nothing for an unverified tuple', () => {
        const example = verifiedAnatomyExample('bowl')!;
        const unavailable = resolveAnatomyAnnotation({
            faceId: 'times',
            term: 'bowl',
            glyph: matchingGlyph(example),
            metrics: matchingMetrics(example),
        });

        const { container } = render(
            <svg>
                <AnatomyAnnotationLayer result={unavailable} label="Annotation indisponible" />
            </svg>
        );
        expect(container.querySelector('[data-anatomy-annotation]')).toBeNull();
    });
});
