import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import { FACES } from '../data/library';
import { i18n } from '../i18n/config';
import { ensureProject, getActiveProject, setProjectSetting } from '../lib/project-workspace';
import { EditorialWorkshop } from './EditorialWorkshop';

const downloadBlob = vi.hoisted(() => vi.fn());
vi.mock('../lib/zip-store', async importOriginal => ({
    ...(await importOriginal<typeof import('../lib/zip-store')>()),
    downloadBlob,
}));
beforeEach(() => downloadBlob.mockReset());

it('shares page and text settings across workshops, retaining separate observations', () => {
    const { unmount } = render(<EditorialWorkshop face={FACES[0]} room="maquette" />);
    fireEvent.change(screen.getByRole('slider', { name: /Marge intérieure/ }), {
        target: { value: '31' },
    });
    fireEvent.change(screen.getByLabelText('Texte commun aux trois ateliers'), {
        target: { value: 'Premier paragraphe.\n\nSecond paragraphe.' },
    });
    fireEvent.change(screen.getByLabelText('Mes observations'), {
        target: { value: 'Comparer la reliure.' },
    });
    expect(getActiveProject('garamond')?.settings).toMatchObject({
        'editorial.inner': 31,
        'editorial.maquette.observation': 'Comparer la reliure.',
    });
    unmount();
    render(<EditorialWorkshop face={FACES[0]} room="livre" />);
    expect(screen.getByRole('slider', { name: /Marge intérieure/ })).toHaveValue('31');
    expect(screen.getByLabelText('Texte commun aux trois ateliers')).toHaveValue(
        'Premier paragraphe.\n\nSecond paragraphe.'
    );
    expect(screen.getByLabelText('Mes observations')).toHaveValue('');
    fireEvent.change(screen.getByLabelText('Mes observations'), {
        target: { value: 'Vérifier la dernière page.' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Exporter JSON' }));
    expect(downloadBlob).toHaveBeenCalledWith(expect.any(Blob), 'atelier-livre-garamond.json');
});

it('provides keyboard access to the complete unscaled text', () => {
    ensureProject('garamond', 'Livre');
    setProjectSetting('garamond', 'editorial.text', 'Début.\n\nFin complète du livre.');
    render(<EditorialWorkshop face={FACES[0]} room="livre" />);
    const proof = screen.getByRole('radio', { name: 'Voir la maquette' });
    proof.focus();
    fireEvent.keyDown(proof, { key: 'ArrowRight' });
    expect(screen.getByRole('radio', { name: 'Lire le contenu' })).toHaveFocus();
    expect(screen.getByRole('article')).toHaveTextContent('Fin complète du livre.');
    expect(screen.queryByRole('button', { name: 'Double page suivante' })).not.toBeInTheDocument();
});

it('keeps note navigation inside the room and restores the marker focus', () => {
    render(<EditorialWorkshop face={FACES[0]} room="edition" />);
    const after = screen.getByRole('region', { name: 'Votre traitement' });
    const marker = within(after).getByRole('link', { name: 'Lire la note 1' });
    fireEvent.click(marker);
    expect(document.activeElement).toHaveTextContent('Les valeurs de cet exercice sont fictives');
    fireEvent.click(within(after).getByRole('link', { name: 'Retour à l’appel de note 1' }));
    expect(marker).toHaveFocus();
    expect(window.location.hash).toBe('');
    expect(within(after).getByRole('table')).toHaveAccessibleName('Trois essais de lecture');
});

it('bounds observations and exposes all controls and explanations in English', async () => {
    await i18n.changeLanguage('en');
    render(<EditorialWorkshop face={FACES[0]} room="edition" />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
        'Organise the voices of text'
    );
    expect(screen.getByLabelText('My observations')).toHaveAttribute('maxlength', '20000');
    fireEvent.click(screen.getByRole('checkbox', { name: 'Request tabular figures' }));
    expect(getActiveProject('garamond')?.settings['editorial.tabular']).toBe(false);
    expect(screen.getByText(/Its effect depends on the loaded font/)).toBeVisible();
});

it('keeps the same specimen when switching interface language and renders the full editing text', async () => {
    const { unmount } = render(<EditorialWorkshop face={FACES[0]} room="maquette" />);
    const source = (screen.getByLabelText('Texte commun aux trois ateliers') as HTMLTextAreaElement)
        .value;
    unmount();
    await i18n.changeLanguage('en');
    render(<EditorialWorkshop face={FACES[0]} room="edition" />);
    expect(screen.getByLabelText('Text shared by all three workshops')).toHaveValue(source);
    fireEvent.click(screen.getByRole('radio', { name: 'Read the content' }));
    for (const article of screen.getAllByRole('article')) {
        expect(article).toHaveTextContent(
            'La dernière page du livre invite alors à relire la première'
        );
        expect(article.querySelector('p span')).toHaveAttribute('lang', 'fr');
    }
});

it('rejects oversized observations without losing the previous text', () => {
    render(<EditorialWorkshop face={FACES[0]} room="maquette" />);
    const observation = screen.getByLabelText('Mes observations');
    fireEvent.change(observation, { target: { value: 'a'.repeat(20_000) } });
    expect(observation).toHaveValue('a'.repeat(20_000));
    fireEvent.change(observation, { target: { value: 'b'.repeat(20_001) } });
    expect(observation).toHaveValue('a'.repeat(20_000));
    expect(screen.getByText(/Ce réglage n’a pas pu être appliqué/)).toBeVisible();
});

it('announces memory-only settings and still permits a proof export when storage fails', () => {
    const write = vi.spyOn(localStorage, 'setItem').mockImplementation(() => {
        throw new Error('Storage unavailable');
    });
    try {
        render(<EditorialWorkshop face={FACES[0]} room="edition" />);
        fireEvent.click(
            screen.getByRole('checkbox', { name: 'Distinguer les rôles typographiques' })
        );
        expect(screen.getByText(/Réglages en mémoire/)).toBeVisible();
        expect(
            screen.queryByText('Réglages conservés dans ce navigateur.')
        ).not.toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'Exporter JSON' }));
        expect(downloadBlob).toHaveBeenCalledTimes(1);
    } finally {
        write.mockRestore();
    }
});
