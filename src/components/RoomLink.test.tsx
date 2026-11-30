import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { i18n } from '../i18n/config';
import { RoomReferences } from './RoomLink';
import { RoomPagination } from './RoomPagination';

describe('direct course links', () => {
    it('links multiple references without changing the sentence or the chosen face', () => {
        const text = 'Axe wght, salle 13. Italique, salle 14 — après le romain. Salle 99.';
        const { container } = render(<RoomReferences faceId="garamond">{text}</RoomReferences>);
        expect(container).toHaveTextContent(text);
        expect(screen.getByRole('link', { name: 'salle 13 · Variable' })).toHaveAttribute(
            'href',
            '#/variable/garamond'
        );
        expect(screen.getByRole('link', { name: 'salle 14 · Italique' })).toHaveAttribute(
            'href',
            '#/italique/garamond'
        );
        expect(screen.getAllByRole('link')).toHaveLength(2);
    });

    it('supports English references and translated destination names', async () => {
        await i18n.changeLanguage('en');
        render(<RoomReferences faceId="inter">Continue to room 08.</RoomReferences>);
        expect(screen.getByRole('link', { name: 'room 08 · Spacing' })).toHaveAttribute(
            'href',
            '#/espace/inter'
        );
    });

    it('keeps the course endpoints explicit instead of wrapping around', () => {
        const { rerender } = render(<RoomPagination room="specimen" faceId="jenson" />);
        expect(screen.queryByRole('link', { name: /Salle précédente/ })).not.toBeInTheDocument();
        expect(screen.getByRole('link', { name: /Salle suivante 01 Ductus/ })).toHaveAttribute(
            'href',
            '#/ductus/jenson'
        );
        rerender(<RoomPagination room="impression" faceId="jenson" />);
        expect(screen.queryByRole('link', { name: /Salle suivante/ })).not.toBeInTheDocument();
        expect(screen.getByRole('link', { name: /Salle précédente 24 Édition/ })).toHaveAttribute(
            'href',
            '#/edition/jenson'
        );
    });
});
