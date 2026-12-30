import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { i18n } from '../i18n/config';
import { importSvgGlyph } from '../lib/svg-path';
import { downloadBlob } from '../lib/zip-store';
import { FigmaConstruction } from './FigmaConstruction';
import { OpticalPractice } from './OpticalPractice';
import { ProofPractice } from './ProofPractice';
import { PunctuationPractice } from './PunctuationPractice';
import { ShapingPractice } from './ShapingPractice';
import { WritingStudy } from './WritingStudy';

vi.mock('../lib/zip-store', async load => ({
    ...(await load<typeof import('../lib/zip-store')>()),
    downloadBlob: vi.fn(),
}));

describe.each(['fr', 'en'] as const)('Guided exercises in %s', lang => {
    const en = lang === 'en';
    it('identifies two independent features of textura', () => {
        render(<WritingStudy era="caroline" en={en} />);
        fireEvent.click(
            screen.getByRole('button', { name: en ? 'Enlarge the detail' : 'Agrandir le détail' })
        );
        expect(screen.getByRole('img', { name: 'mi' })).toBeVisible();
        fireEvent.click(
            screen.getByRole('checkbox', { name: en ? 'Angled joints' : 'Raccords anguleux' })
        );
        fireEvent.click(
            screen.getByRole('checkbox', {
                name: en ? 'Narrow, repeated gaps' : 'Blancs étroits et répétés',
            })
        );
        fireEvent.click(
            screen.getByRole('button', { name: en ? 'Check my clues' : 'Vérifier mes indices' })
        );
        expect(screen.getByText(en ? /^Correct\./ : /^Exact\./)).toBeVisible();
    });
    it('exports a real compound glyph with its counter into the Font importer', async () => {
        await i18n.changeLanguage(lang);
        render(<FigmaConstruction en={en} faceId="garamond" />);
        fireEvent.click(
            screen.getByRole('button', { name: en ? 'Boolean operation' : 'Opération booléenne' })
        );
        fireEvent.click(
            screen.getByRole('button', { name: en ? 'Export copy' : 'Copie pour l’export' })
        );
        fireEvent.click(
            screen.getByRole('button', { name: en ? 'Download o.svg' : 'Télécharger o.svg' })
        );
        const [blob, name] = vi.mocked(downloadBlob).mock.lastCall!;
        expect(name).toBe('atelier-o.svg');
        const text = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result));
            reader.onerror = () => reject(reader.error);
            reader.readAsText(blob);
        });
        const glyph = importSvgGlyph(
            text,
            {
                ascent: 800,
                descent: -200,
                capHeight: 700,
                xHeight: 500,
                unitsPerEm: 1000,
                lineGap: 0,
                familyName: 'Test',
                capFromOs2: true,
                xFromOs2: true,
            },
            600
        );
        expect(glyph.commands.filter(c => c.command === 'closePath')).toHaveLength(2);
        expect(glyph.warnings).toEqual([]);
    });
    it('diagnoses a missing capital and compares the corrected word', async () => {
        await i18n.changeLanguage(lang);
        const onInspect = vi.fn();
        const view = render(
            <ProofPractice en={en} faceId="garamond" coverage={new Set()} onInspect={onInspect} />
        );
        fireEvent.click(
            screen.getByRole('button', { name: en ? 'Diagnose a gap' : 'Diagnostiquer un manque' })
        );
        expect(onInspect).toHaveBeenCalledWith('manques');
        expect(
            screen.getByText(en ? 'É is missing from this source.' : 'É manque dans cette source.')
        ).toBeVisible();
        view.rerender(
            <ProofPractice
                en={en}
                faceId="garamond"
                coverage={new Set(['É'])}
                onInspect={onInspect}
            />
        );
        expect(
            screen.getByText(
                en ? 'É is present in this source.' : 'É est présent dans cette source.'
            )
        ).toBeVisible();
        fireEvent.click(
            screen.getByRole('button', {
                name: en ? 'Check the correction' : 'Vérifier la correction',
            })
        );
        fireEvent.click(
            screen.getByRole('button', {
                name: en ? 'Compare the correction' : 'Comparer la correction',
            })
        );
        expect(screen.getByText('Édition')).toBeVisible();
    });
    it('uses the real space character and reveals its code', () => {
        const { container } = render(<PunctuationPractice en={en} family="serif" />);
        const line = container.querySelector('[data-space-example]')!;
        expect(line.textContent).toBe('Alors, vraiment\u202f?');
        fireEvent.click(
            screen.getByRole('button', { name: en ? 'Word space' : 'Espace ordinaire' })
        );
        fireEvent.click(
            screen.getByRole('button', { name: en ? 'exclamation mark' : 'point d’exclamation' })
        );
        expect(line.textContent).toBe('Alors, vraiment !');
        fireEvent.click(
            screen.getByRole('button', { name: en ? 'Inspect the space' : 'Inspecter l’espace' })
        );
        expect(screen.getByText(/U\+0020/)).toBeVisible();
    });
    it('varies the optical axis at identical weight and size', () => {
        render(<OpticalPractice en={en} />);
        fireEvent.change(screen.getByRole('slider'), { target: { value: 144 } });
        const lines = screen.getAllByText(en ? 'Reading the light' : 'Lire la lumière');
        expect(lines[0].style.fontVariationSettings).toContain('"opsz" 9');
        expect(lines[1].style.fontVariationSettings).toContain('"opsz" 144');
        expect(lines[1].style.fontSize).toBe(lines[0].style.fontSize);
        fireEvent.click(
            screen.getByRole('button', { name: en ? 'Caption · 12 px' : 'Légende · 12 px' })
        );
        expect(lines[1].style.fontSize).toBe('12px');
        expect(lines[1].style.fontWeight).toBe('400');
        fireEvent.click(
            screen.getByRole('button', {
                name: en ? 'The letters draw closer' : 'Les lettres se resserrent',
            })
        );
        expect(screen.getByText(en ? /^Correct\./ : /^Exact\./)).toBeVisible();
    });
    it('accepts « identical » only while both lines share the same optical size', () => {
        render(<OpticalPractice en={en} />);
        const right = en ? /^Correct\./ : /^Exact\./;
        const closer = screen.getByRole('button', {
            name: en ? 'The letters draw closer' : 'Les lettres se resserrent',
        });
        const same = screen.getByRole('button', {
            name: en ? 'Both designs are identical' : 'Les deux dessins sont identiques',
        });
        fireEvent.click(closer);
        expect(screen.queryByText(right)).not.toBeInTheDocument();
        fireEvent.click(same);
        expect(screen.getByText(right)).toBeVisible();
        // The verdict follows the slider without a new answer.
        fireEvent.change(screen.getByRole('slider'), { target: { value: 144 } });
        expect(screen.queryByText(right)).not.toBeInTheDocument();
        fireEvent.click(closer);
        expect(screen.getByText(right)).toBeVisible();
    });
    it('maps a real ffi cluster and toggles ligatures on the displayed word', () => {
        render(<ShapingPractice en={en} />);
        fireEvent.click(
            screen.getByRole('button', { name: en ? 'Glyphs chosen' : 'Glyphes choisis' })
        );
        const figure = within(screen.getByRole('figure'));
        expect(figure.getByText('ffi')).toBeVisible();
        expect(
            figure.getByText(en ? /Six letters, four glyphs/ : /Six lettres, quatre glyphes/)
        ).toBeVisible();
        fireEvent.click(
            screen.getByRole('button', {
                name: en ? 'Placed on the line' : 'Placement sur la ligne',
            })
        );
        fireEvent.click(
            screen.getByRole('button', { name: en ? 'Common ligatures' : 'Ligatures courantes' })
        );
        expect(figure.getByText('office').style.fontFeatureSettings).toBe('"liga" 0');
    });
});
