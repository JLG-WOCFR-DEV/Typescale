import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { FaceLoadError } from './FaceLoadError';

it('announces the load failure and retries on demand', () => {
    const onRetry = vi.fn();
    render(<FaceLoadError message="Police illisible" onRetry={onRetry} />);

    expect(screen.getByRole('alert')).toHaveTextContent('Police illisible');
    fireEvent.click(screen.getByRole('button', { name: 'Réessayer la police' }));
    expect(onRetry).toHaveBeenCalledOnce();
});
