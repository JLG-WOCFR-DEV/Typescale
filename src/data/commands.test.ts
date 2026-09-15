import { describe, expect, it } from 'vitest';
import { commandForKeyboardEvent } from './commands';

function keyboard(key: string, init: KeyboardEventInit = {}) {
    return new KeyboardEvent('keydown', { key, ...init });
}

describe('application command registry', () => {
    it('matches the documented navigation and help keys', () => {
        expect(commandForKeyboardEvent(keyboard('ArrowLeft'))?.id).toBe('previousRoom');
        expect(commandForKeyboardEvent(keyboard('ArrowRight'))?.id).toBe('nextRoom');
        expect(commandForKeyboardEvent(keyboard('?', { shiftKey: true }))?.id).toBe('openHelp');
    });

    it('accepts either platform primary modifier for the palette', () => {
        expect(commandForKeyboardEvent(keyboard('k', { metaKey: true }))?.id).toBe('openPalette');
        expect(commandForKeyboardEvent(keyboard('K', { ctrlKey: true }))?.id).toBe('openPalette');
    });

    it('distinguishes project undo from redo with Shift', () => {
        expect(commandForKeyboardEvent(keyboard('z', { metaKey: true }))?.id).toBe('undoProject');
        expect(commandForKeyboardEvent(keyboard('z', { ctrlKey: true, shiftKey: true }))?.id).toBe(
            'redoProject'
        );
    });

    it('rejects modified or unrelated shortcuts', () => {
        expect(commandForKeyboardEvent(keyboard('ArrowRight', { altKey: true }))).toBeNull();
        expect(commandForKeyboardEvent(keyboard('k'))).toBeNull();
        expect(commandForKeyboardEvent(keyboard('p', { metaKey: true }))).toBeNull();
    });

    it('keeps reference fonts in the palette without a dedicated shortcut', () => {
        expect(commandForKeyboardEvent(keyboard(''))).toBeNull();
        expect(commandForKeyboardEvent(keyboard('f', { metaKey: true }))).toBeNull();
        expect(commandForKeyboardEvent(keyboard('r', { metaKey: true }))).toBeNull();
    });
});
