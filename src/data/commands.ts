export type AppCommandId =
    | 'previousRoom'
    | 'nextRoom'
    | 'undoProject'
    | 'redoProject'
    | 'openPalette'
    | 'openHelp'
    | 'openReferenceFonts'
    | 'openBackup';

export type AppCommand = {
    id: AppCommandId;
    key: string;
    shortcut: string;
    modifier?: 'primary';
    shift?: boolean;
    allowShift?: boolean;
    paletteOnly?: boolean;
    scope: 'canvas' | 'global';
};

export const APP_COMMANDS = [
    {
        id: 'previousRoom',
        key: 'ArrowLeft',
        shortcut: '←',
        scope: 'canvas',
    },
    {
        id: 'nextRoom',
        key: 'ArrowRight',
        shortcut: '→',
        scope: 'canvas',
    },
    {
        id: 'undoProject',
        key: 'z',
        shortcut: '⌘/Ctrl Z',
        modifier: 'primary',
        scope: 'canvas',
    },
    {
        id: 'redoProject',
        key: 'z',
        shortcut: '⇧⌘/Ctrl Z',
        modifier: 'primary',
        shift: true,
        scope: 'canvas',
    },
    {
        id: 'openPalette',
        key: 'k',
        shortcut: '⌘/Ctrl K',
        modifier: 'primary',
        scope: 'global',
    },
    {
        id: 'openHelp',
        key: '?',
        shortcut: '?',
        allowShift: true,
        scope: 'canvas',
    },
    {
        id: 'openReferenceFonts',
        key: '',
        shortcut: '—',
        paletteOnly: true,
        scope: 'global',
    },
    {
        id: 'openBackup',
        key: '',
        shortcut: '—',
        paletteOnly: true,
        scope: 'global',
    },
] as const satisfies readonly AppCommand[];

export function commandForKeyboardEvent(
    event: KeyboardEvent
): (typeof APP_COMMANDS)[number] | null {
    for (const command of APP_COMMANDS) {
        if ('paletteOnly' in command && command.paletteOnly) continue;
        if (!command.key) continue;
        if ('modifier' in command && command.modifier === 'primary') {
            const expectsShift = 'shift' in command && command.shift;
            if (
                !(event.metaKey || event.ctrlKey) ||
                event.altKey ||
                event.shiftKey !== expectsShift
            ) {
                continue;
            }
        } else if (
            event.metaKey ||
            event.ctrlKey ||
            event.altKey ||
            (event.shiftKey && !('allowShift' in command && command.allowShift))
        ) {
            continue;
        }
        if (event.key.toLowerCase() === command.key.toLowerCase()) return command;
    }
    return null;
}
