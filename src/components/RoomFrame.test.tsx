import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { FACES } from '../data/library';
import { RoomAside, RoomFrame, RoomHeader, RoomStage } from './RoomFrame';

describe('RoomFrame', () => {
    it('conserve la structure sémantique scène et complément', () => {
        const { container } = render(
            <RoomFrame face={FACES[0]}>
                <RoomStage>
                    <RoomHeader title="Titre" label="01 · Salle" />
                </RoomStage>
                <RoomAside>Complément</RoomAside>
            </RoomFrame>
        );

        expect(screen.getByRole('heading', { level: 1, name: 'Titre' })).toBeInTheDocument();
        expect(container.querySelector('section')).toBeInTheDocument();
        expect(screen.getByRole('complementary')).toHaveTextContent('Complément');
    });
});
