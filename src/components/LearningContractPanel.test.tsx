import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { FACES } from '../data/library';
import { LearningContractPanel } from './LearningContractPanel';
import { i18n } from '../i18n/config';
import { ROOMS } from '../rooms/registry';

describe('LearningContractPanel', () => {
    it.each(['fr', 'en'] as const)(
        'shows an objective before opening any room contract (%s)',
        async locale => {
            await i18n.changeLanguage(locale);
            const { rerender } = render(<LearningContractPanel room="specimen" face={FACES[0]} />);
            for (const room of ROOMS) {
                rerender(<LearningContractPanel room={room.id} face={FACES[0]} />);
                expect(
                    screen.getByText(
                        i18n.t($ => $.rooms[room.id].objective1, { ns: 'learning' }),
                        { exact: false }
                    )
                ).toBeVisible();
                expect(
                    screen.queryByRole('button', { name: /Exporter|Export progress/ })
                ).not.toBeInTheDocument();
            }
        }
    );

    it('offers direct links to prerequisites using the active face', async () => {
        render(<LearningContractPanel room="echelle" face={FACES[0]} />);
        fireEvent.click(screen.getByText('Contrat d’apprentissage'));
        expect(await screen.findByRole('link', { name: '00 Spécimen' })).toHaveAttribute(
            'href',
            `#/specimen/${FACES[0].id}`
        );
    });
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
