import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { FACES } from '../data/library';
import { SubstituteBanner } from './SubstituteBanner';

describe('SubstituteBanner', () => {
    it('keeps substitute copy fully opaque on the proof field', () => {
        const { container } = render(<SubstituteBanner face={FACES[0]} />);

        expect(container.querySelector('[class*="opacity-"]')).toBeNull();
        expect(screen.getByText(/Substitut/i)).toBeVisible();
    });
});
