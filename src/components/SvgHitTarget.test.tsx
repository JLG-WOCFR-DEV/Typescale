import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { SvgHitTarget } from './SvgHitTarget';

describe('SvgHitTarget', () => {
    it('expose son nom, son état et une activation clavier', () => {
        const onActivate = vi.fn();

        render(
            <svg>
                <SvgHitTarget
                    x={0}
                    y={0}
                    width={100}
                    height={100}
                    label="Sélectionner le blanc n–o"
                    selected
                    onActivate={onActivate}
                />
            </svg>
        );

        const target = screen.getByRole('button', { name: 'Sélectionner le blanc n–o' });
        expect(target).toHaveAttribute('tabindex', '0');
        expect(target).toHaveAttribute('aria-pressed', 'true');

        fireEvent.keyDown(target, { key: 'Enter' });
        fireEvent.keyDown(target, { key: ' ' });

        expect(onActivate).toHaveBeenCalledTimes(2);
    });
});
