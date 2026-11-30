import { fireEvent, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { FitProof } from './FitProof';

afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
});

it('keeps the sheet and controls inside the initial ultrawide viewport when the reader scrolls', () => {
    let wide = true;
    vi.stubGlobal('matchMedia', () => ({
        get matches() {
            return wide;
        },
    }));
    vi.stubGlobal('innerHeight', 1304);
    vi.stubGlobal('scrollY', 0);
    const { container, getByText } = render(
        <FitProof>
            <article>Double page</article>
        </FitProof>
    );
    const frame = container.querySelector<HTMLElement>('.proof-fit-frame')!;
    const controls = container.querySelector('.proof-fit-controls')!;
    vi.spyOn(frame, 'getBoundingClientRect').mockImplementation(
        () => new DOMRect(0, 507 - window.scrollY, 1600, 864)
    );
    vi.spyOn(controls, 'getBoundingClientRect').mockImplementation(
        () => new DOMRect(0, 1379 - window.scrollY, 1600, 44)
    );
    fireEvent.resize(window);
    const available = () => frame.style.getPropertyValue('--first-screen-height');
    expect(available()).toBe('733px');
    fireEvent.click(getByText('100 %'));
    vi.stubGlobal('scrollY', 300);
    fireEvent.resize(window);
    expect(available()).toBe('733px');
    wide = false;
    fireEvent.resize(window);
    expect(available()).toBe('');
});
