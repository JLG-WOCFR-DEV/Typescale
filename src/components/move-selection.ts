import type { KeyboardEvent } from 'react';
const ARROW_KEYS = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']);

export function moveSelection(event: KeyboardEvent<HTMLDivElement>) {
    const tabs = event.currentTarget.getAttribute('role') === 'tablist';
    if (tabs && (event.key === 'ArrowUp' || event.key === 'ArrowDown')) return;
    if (!ARROW_KEYS.has(event.key) && event.key !== 'Home' && event.key !== 'End') {
        return;
    }

    const buttons = Array.from(
        event.currentTarget.querySelectorAll<HTMLButtonElement>(
            tabs ? '[role="tab"]:not(:disabled)' : '[role="radio"]:not(:disabled)'
        )
    );
    if (!buttons.length) return;

    const current = buttons.indexOf(event.target as HTMLButtonElement);
    const forward = event.key === 'ArrowRight' || event.key === 'ArrowDown';
    const nextIndex =
        event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? buttons.length - 1
              : forward
                ? (Math.max(current, -1) + 1) % buttons.length
                : (current <= 0 ? buttons.length : current) - 1;
    const next = buttons[nextIndex];

    event.preventDefault();
    event.stopPropagation();
    next.focus();
    next.click();
}
