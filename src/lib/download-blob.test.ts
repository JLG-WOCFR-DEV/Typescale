import { afterEach, expect, it, vi } from 'vitest';
import { downloadBlob } from './zip-store';

afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.useRealTimers();
});

it('keeps the attached download URL alive while the browser starts reading it, then releases it', () => {
    vi.useFakeTimers();
    const create = vi.fn(() => 'blob:comparison');
    const revoke = vi.fn();
    vi.stubGlobal('URL', { createObjectURL: create, revokeObjectURL: revoke });
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(
        function (this: HTMLAnchorElement) {
            expect(document.body.contains(this)).toBe(true);
            expect(this.href).toBe('blob:comparison');
            expect(this.download).toBe('comparaison.pdf');
            expect(revoke).not.toHaveBeenCalled();
        }
    );
    const blob = new Blob(['pdf'], { type: 'application/pdf' });
    downloadBlob(blob, 'comparaison.pdf');
    expect(create).toHaveBeenCalledWith(blob);
    expect(document.querySelector('a[download="comparaison.pdf"]')).toBeNull();
    vi.advanceTimersByTime(1000);
    expect(revoke).not.toHaveBeenCalled();
    vi.advanceTimersByTime(59_000);
    expect(revoke).toHaveBeenCalledExactlyOnceWith('blob:comparison');
});
