import type { LocaleShape } from '../../catalog-shape';
import { commonFr } from '../fr/common';

export const commonEn = {
    app: {
        title: 'Workshop — typography',
        description:
            'A teaching workshop covering anatomy, classification, composition, spacing and typeface production.',
        loadingRoom: 'Loading room…',
        roomErrorTitle: 'This room could not be displayed',
        roomErrorMessage:
            'The rest of the workshop and your project remain available. Retry the room, or reload the application if the problem persists.',
        retryRoom: 'Retry room',
        retryFont: 'Retry typeface',
        reloadApp: 'Reload application',
    },
    brand: {
        eyebrow: 'Workshop',
        name: 'Typography',
        mobile: 'Typography workshop',
    },
    navigation: {
        skipToContent: 'Skip to content',
        rooms: 'Rooms',
        courseRooms: 'Course rooms',
        close: 'Close',
        roomList: 'Course rooms',
        keyboardHint: '← → · change room · ? · help',
    },
    commands: {
        eyebrow: 'Navigation',
        paletteTitle: 'Command palette',
        helpTitle: 'Keyboard shortcuts',
        helpIntro:
            'Navigation and project shortcuts do not run while an interactive control already owns the keyboard.',
        searchLabel: 'Search for a room or command',
        searchPlaceholder: 'E.g. anatomy, next room…',
        actions: 'Commands',
        rooms: 'Rooms',
        noResults: 'No room matches this search.',
        openHelp: 'Show keyboard shortcuts',
        items: {
            previousRoom: 'Previous room',
            nextRoom: 'Next room',
            undoProject: 'Undo the last project change',
            redoProject: 'Redo the last project change',
            openPalette: 'Open the command palette',
            openHelp: 'Show this help',
            openReferenceFonts: 'Reference fonts',
        },
    },
    language: {
        label: 'Interface language',
        french: 'Français',
        english: 'English',
        changed: 'Interface language changed to English',
    },
    selectionGroups: {
        charsetCategories: 'Character categories',
        charsetGlyphs: 'Characters in the group',
    },
    referenceFonts: {
        title: 'Reference fonts',
        intro: 'Choose a course face and style, then drop your file. It replaces that style in the rooms and in outline inspection.',
        target: 'Face to replace',
        style: 'File style',
        drop: 'Drop a font here or choose a file',
        formats: 'OTF, TTF, WOFF or WOFF2 · one file at a time · 16 MiB maximum',
        oneFile: 'Drop one file for the selected style.',
        loading: 'Reading font…',
        imported: '{{name}} is now in use.',
        local: 'Saved in this browser.',
        memory: 'Available for this session only: local storage is unavailable.',
        assigned: 'Styles for this face',
        bundled: 'File bundled with the course',
        removed: 'File removed; the course style has been restored.',
        removeStyle: 'Remove {{style}} style',
        scope: 'Files stay on this device, separate from student projects. Assign each cut to its style; importing another file replaces the selected cut. Variable fonts use their default axis values.',
        localSuffix: 'local',
        banner: 'Local reference for {{face}}: {{files}}.',
        partial:
            'Styles not imported still use the course files. Historical names and commentary do not certify the provenance of the uploaded file.',
        slots: {
            regular: 'Roman · Regular',
            italic: 'Italic',
            bold: 'Bold',
            boldItalic: 'Bold italic',
        },
        errors: {
            size: 'This file exceeds the 16 MiB limit.',
            invalid:
                'Unreadable or unsupported font. Choose an individual OTF, TTF, WOFF or WOFF2 font.',
            storage: 'Removal could not be saved. The file is retained; please try again.',
            restore: 'Some saved fonts could not be restored. You can import them again.',
        },
    },
    facePicker: {
        label: 'Course typeface',
        substituteSuffix: 'substitute',
    },
    substitute: {
        label: 'Substitute',
        summary:
            'The course typeface {{face}} is not loaded. Displayed: {{rendered}}. Expected original: {{original}}.',
    },
    glyph: {
        accessibleName: 'Glyph {{char}}',
        metrics: {
            ascender: 'ascenders',
            capHeight: 'cap height',
            xHeight: 'x-height',
            baseline: 'baseline',
            descender: 'descenders',
        },
    },
    tdOrder: {
        intro: 'For {{face}}, start with these letters, in this order. They provide the reference for the rest of the character set.',
    },
    storage: {
        saved: 'Saved locally',
        memory: 'Memory only — export the project to keep it.',
    },
    actions: {
        open: 'Open',
        download: 'Download',
        remove: 'Remove',
        clear: 'Clear',
        copy: 'Copy',
        copied: 'Copied',
    },
    accessibility: {
        scrollableCode: 'Horizontally scrollable code sample',
    },
} as const satisfies LocaleShape<typeof commonFr>;
