import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { StrictMode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ReferenceFontsDialog } from './ReferenceFontsDialog';

const imports = vi.hoisted(() => ({
    import: vi.fn(),
    remove: vi.fn(),
    fonts: [] as {
        faceId: 'garamond';
        slot: 'regular';
        familyName: string;
        name: string;
        storage: 'project';
    }[],
}));
vi.mock('../lib/reference-fonts', () => ({
    REFERENCE_SLOTS: ['regular', 'italic', 'bold', 'boldItalic'],
    useReferenceFonts: () => ({ fonts: imports.fonts, loading: false, restoreError: false }),
    importReferenceFont: imports.import,
    removeReferenceFont: imports.remove,
}));
vi.mock('./FileCapabilities', () => ({
    FileCapabilities: ({ slot }: { slot: string }) => (
        <section data-testid="file-capabilities">{slot}</section>
    ),
}));
describe('ReferenceFontsDialog', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        imports.fonts.length = 0;
        imports.import.mockResolvedValue({ familyName: 'Reference', storage: 'local' });
        HTMLDialogElement.prototype.showModal = function () {
            this.setAttribute('open', '');
        };
        HTMLDialogElement.prototype.close = function () {
            this.removeAttribute('open');
        };
    });
    it('assigns a dropped font to the selected family and style', async () => {
        render(<ReferenceFontsDialog initialFaceId="garamond" onClose={vi.fn()} />);
        expect(screen.getByRole('option', { name: 'Inter · Helvetica' })).toBeInTheDocument();
        const selectors = screen.getAllByRole('combobox');
        fireEvent.change(selectors[0], { target: { value: 'helvetica' } });
        fireEvent.change(selectors[1], { target: { value: 'italic' } });
        expect(screen.getByTestId('file-capabilities')).toHaveTextContent('italic');
        const source = new File(['font'], 'Reference.ttf');
        fireEvent.drop(screen.getByRole('button', { name: /Déposer une police/ }), {
            dataTransfer: { files: [source] },
        });
        await waitFor(() =>
            expect(imports.import).toHaveBeenCalledWith('helvetica', 'italic', source)
        );
        expect(await screen.findByRole('status')).toHaveTextContent('Reference');
        expect(screen.getByRole('dialog')).toHaveAttribute('data-keyboard-scope', 'local');
    });
    it('offers the file chooser and rejects ambiguous multi-file drops', async () => {
        const { container } = render(
            <ReferenceFontsDialog initialFaceId="garamond" onClose={vi.fn()} />
        );
        const input = container.querySelector('input[type=file]')!;
        const chooser = vi.spyOn(input as HTMLInputElement, 'click');
        fireEvent.click(screen.getByRole('button', { name: /Déposer une police/ }));
        expect(chooser).toHaveBeenCalledOnce();
        fireEvent.drop(screen.getByRole('button', { name: /Déposer une police/ }), {
            dataTransfer: { files: [new File(['a'], 'a.ttf'), new File(['b'], 'b.ttf')] },
        });
        expect(screen.getByRole('alert')).toBeInTheDocument();
        expect(imports.import).not.toHaveBeenCalled();
    });
    it('identifies project fonts without offering browser-storage removal', () => {
        imports.fonts.push({
            faceId: 'garamond',
            slot: 'regular',
            familyName: 'Adobe Garamond Pro',
            name: 'Original.otf',
            storage: 'project',
        });
        render(<ReferenceFontsDialog initialFaceId="garamond" onClose={vi.fn()} />);
        expect(screen.getByText('Adobe Garamond Pro · Original.otf')).toBeVisible();
        expect(
            screen.getByText('Disponible dans les polices locales de cet atelier.')
        ).toBeVisible();
        expect(screen.queryByRole('button', { name: /Retirer le style/ })).toBeNull();
    });

    it('does not queue a native close event during StrictMode effect replay', () => {
        const close = vi.spyOn(HTMLDialogElement.prototype, 'close');
        render(
            <StrictMode>
                <ReferenceFontsDialog initialFaceId="garamond" onClose={vi.fn()} />
            </StrictMode>
        );
        expect(close).not.toHaveBeenCalled();
        expect(screen.getByRole('dialog')).toHaveAttribute('open');
    });
});
