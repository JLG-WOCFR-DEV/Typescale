import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { FontTables } from './FontTables';

it('distinguishes an unavailable directory from a verified absent table', () => {
    const { rerender } = render(<FontTables />);
    expect(screen.getByText(/Répertoire indisponible/)).toBeVisible();
    expect(screen.queryByText('absente')).not.toBeInTheDocument();
    rerender(<FontTables tables={['cmap', 'CFF ', 'GSUB']} />);
    expect(screen.getByText('cmap · CFF · GSUB', { exact: false })).toBeInTheDocument();
    expect(screen.queryByText(/Répertoire indisponible/)).not.toBeInTheDocument();
    expect(screen.getByText('GPOS').parentElement).toHaveTextContent('absente');
    expect(screen.getByText('GSUB').parentElement).toHaveTextContent('présente');
    expect(screen.getByText('CFF').parentElement).toHaveTextContent('présente');
});
