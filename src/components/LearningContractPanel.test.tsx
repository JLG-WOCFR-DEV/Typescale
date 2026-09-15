import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { FACES } from '../data/library';
import { LearningContractPanel } from './LearningContractPanel';

describe('LearningContractPanel', () => {
    it('keeps export actions out of the tree until the contract is open', async () => {
        render(<LearningContractPanel room="specimen" face={FACES[0]} />);

        expect(
            screen.queryByRole('button', { name: /Exporter la progression JSON/i })
        ).not.toBeInTheDocument();
        expect(screen.queryByRole('heading', { name: 'Objectifs' })).not.toBeInTheDocument();

        fireEvent.click(screen.getByText('Contrat d’apprentissage'));

        expect(
            await screen.findByRole('button', { name: /Exporter la progression JSON/i })
        ).toBeVisible();
    });
});
