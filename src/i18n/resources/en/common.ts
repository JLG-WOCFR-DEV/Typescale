import { fileCapabilitiesEn } from './file-capabilities';
import { readingPreferenceEn } from './reading-preference';
import type { LocaleShape } from '../../catalog-shape';
import { commonFr } from '../fr/common';

export const commonEn = {
    fileCapabilities: fileCapabilitiesEn,
    readingPreference: readingPreferenceEn,
    workspace: {
        recoveryStorageMemory:
            'The original copy is preserved. Local saving is unavailable; your changes remain in memory. Export your project.',
        recoveryTitle: 'Recovered workspace',
        recovery:
            'Some items were repaired or excluded. The complete original copy is available to download.',
        recoveryMemory:
            'The recovery copy could not be saved locally. The original has not been replaced; your changes stay in memory. Download the original copy and export your project.',
        downloadRecovery: 'Download original copy',
        invalidMutation:
            'This change exceeds the project limits or contains invalid data. The previous value has been kept.',
        capacityTitle: 'The project limit has been reached',
        capacity:
            'All {{max}} projects have been kept. This face has no project yet; export and manage your existing projects before working here.',
        manage: 'Manage projects for {{face}}',
        memoryNotice:
            'Local storage is unavailable or full: your changes remain in memory only. Save a full backup before leaving.',
        loadErrorNotice:
            'Project storage could not be opened. Atelier started in memory-only mode without overwriting existing data; retry loading or save a backup.',
        retryHydration: 'Retry loading storage',
        openBackup: 'Save full atelier backup',
        conflictTitle: 'Concurrent changes detected',
        conflictBody:
            'Another tab saved a newer revision of “{{name}}”. Your local draft stays protected in memory.',
        conflictLegacyBody:
            'An older tab wrote to legacy storage for “{{name}}”. Compare both versions or keep a copy.',
        conflictCompare: 'Compare',
        conflictKeepCopy: 'Keep a copy',
        conflictReload: 'Reload',
    },
    resume: {
        action: 'Resume my session',
        target: '{{number}} {{room}} · {{face}}',
    },
    welcome: {
        region: 'Atelier welcome',
        title: 'Choose your starting point',
        continueSpecimen: 'Continue in Specimen',
        discoverTitle: 'Discover',
        discoverBody: 'First guided example: 03 Anatomy ({{face}}) to name letterform parts.',
        resumeTitle: 'Resume',
        resumeProject: 'Project: {{project}}',
        resumeEmpty:
            'No saved session in this browser yet. Your work saves here automatically; you can also restore a backup (.json).',
        restoreBackup: 'Restore a backup (.json)',
        drawTitle: 'Draw',
        drawBody: 'Open 01 Ductus ({{face}}) to practice stroke order and direction.',
    },
    app: {
        title: 'Atelier — typography',
        description:
            'A teaching atelier covering anatomy, classification, composition, spacing and typeface production.',
        loadingRoom: 'Loading room…',
        roomErrorTitle: 'This room could not be displayed',
        roomErrorMessage:
            'The rest of Atelier and your project remain available. Retry the room, or reload the application if the problem persists.',
        retryRoom: 'Retry room',
        retryFont: 'Retry typeface',
        reloadApp: 'Reload application',
        shellErrorTitle: 'The atelier could not be displayed',
        shellErrorMessage:
            'Projects already saved remain in this browser. Reload the application to continue.',
    },
    brand: {
        eyebrow: 'Atelier',
        name: 'Typography',
        mobile: 'Atelier typography',
    },
    navigation: {
        continueCourse: 'Continue the course',
        search: 'Search',
        resources: 'Resources',
        settings: 'Settings',
        historyAtlas: 'Historical atlas',
        creationGuide: 'Creation guide',
        fullBackup: 'Full backup',
        fontLicenses: 'Font licenses',
        opensInNewTab: '(new tab)',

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
        searchLabel: 'Search for a concept, room or command',
        searchPlaceholder: 'E.g. ligature, x-height, non-breaking space…',
        actions: 'Commands',
        rooms: 'Rooms',
        resultCount: 'Rooms found: {{count}}',
        noResults: 'No room found. Try another concept or a room number.',
        openHelp: 'Show keyboard shortcuts',
        items: {
            previousRoom: 'Previous room',
            nextRoom: 'Next room',
            undoProject: 'Undo the last project change',
            redoProject: 'Redo the last project change',
            openPalette: 'Open the command palette',
            openHelp: 'Show this help',
            openReferenceFonts: 'Reference fonts',
            openBackup: 'Full atelier backup',
        },
    },
    confirm: {
        cancel: 'Cancel',
    },
    language: {
        label: 'Interface language',
        french: 'Français',
        english: 'English',
        changed: 'Interface language changed to English',
        failed: 'English could not be loaded; the interface stays in French.',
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
        project: 'Available in this workshop’s local fonts.',
        memory: 'Available for this session only: local storage is unavailable.',
        assigned: 'Styles for this face',
        bundled: 'File bundled with the course',
        removed: 'File removed; the workshop’s default style has been restored.',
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
            restore: 'Some local fonts could not be loaded. You can import them again.',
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
            overshoot: 'Overshoot',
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
        saving: 'Saving…',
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
