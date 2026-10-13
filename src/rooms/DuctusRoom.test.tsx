import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { FACES } from '../data/library';
import { i18n } from '../i18n/config';
import { AtelierShell } from '../components/AtelierShell';
import { DuctusRoom } from './DuctusRoom';

vi.mock('../lib/font-outline', () => ({ useFaceOutline: () => ({ status: 'loading' }) }));

it.each([
    ['fr', 'Type de trait', 'Trait égal', 'Bec'],
    ['en', 'Stroke type', 'Even stroke', 'Broad nib'],
])(
    'exposes the selected stroke and keeps arrow keys inside Ductus (%s)',
    async (locale, label, even, nib) => {
        await i18n.changeLanguage(locale);
        const user = userEvent.setup();
        const face = FACES.find(face => face.id === 'inter')!;
        const onStep = vi.fn();
        render(
            <AtelierShell
                room="ductus"
                face={face}
                onRoom={vi.fn()}
                onFace={vi.fn()}
                onStep={onStep}
            >
                <DuctusRoom face={face} />
            </AtelierShell>
        );
        const group = screen.getByRole('radiogroup', { name: label });
        const equal = within(group).getByRole('radio', { name: even });
        const broad = within(group).getByRole('radio', { name: nib });
        expect(equal).toHaveAttribute('aria-checked', 'true');
        equal.focus();
        await user.keyboard('{ArrowLeft}');
        expect(broad).toHaveFocus();
        expect(broad).toHaveAttribute('aria-checked', 'true');
        expect(equal).toHaveAttribute('tabindex', '-1');
        expect(onStep).not.toHaveBeenCalled();
        await user.keyboard('{End}');
        expect(equal).toHaveFocus();
        expect(equal).toHaveAttribute('aria-checked', 'true');
        expect(onStep).not.toHaveBeenCalled();
    }
);
