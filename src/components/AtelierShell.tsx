import { UiIcon } from './UiIcon';
import { IconButton } from './IconButton';
import { lazy, Suspense, useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { commandForKeyboardEvent, type AppCommandId } from '../data/commands';
import { fontCatalogueEntry } from '../data/font-catalogue';
import { FACES, type Face, type FaceId } from '../data/library';
import { parsePlace, type AtelierPlace } from '../data/place';
import { useLocaleController } from '../i18n/use-locale';
import type { UiLocale } from '../i18n/locale';
import { I18N_PREVIEW_ENABLED } from '../i18n/preview';
import { useLearningProgress } from '../lib/learning-progress';
import { useProjectHistory } from '../lib/td-draft';
import { useReadingPreference } from '../lib/reading-preference';
import {
    cycleThemeMode,
    setThemeMode,
    THEME_MODES,
    useThemeMode,
    type ThemeMode,
} from '../lib/theme-preference';
import { getWorkspaceSnapshot, MAX_PROJECTS } from '../lib/project-workspace';
import { WorkspaceNotice } from './WorkspaceNotice';
import { LEARNING_GROUPS, ROOMS, ROOM_BY_ID, type RoomId } from '../rooms/registry';
import { ReadingPreference } from './ReadingPreference';
import { LearningContractPanel } from './LearningContractPanel';
import { RoomPagination } from './RoomPagination';
import { CommandDialog, type CommandDialogMode } from './CommandDialog';
import { useReferenceFonts } from '../lib/reference-fonts';
import { containDialogTab } from '../lib/dialog-focus';

import { ensureFrenchDialogResources } from '../i18n/room-packs';

const ReferenceFontsDialog = lazy(() =>
    import('./ReferenceFontsDialog').then(module => ({ default: module.ReferenceFontsDialog }))
);

const BackupDialog = lazy(() =>
    import('./BackupDialog').then(module => ({ default: module.BackupDialog }))
);

const HistoricalAtlas = lazy(async () => {
    const [, module] = await Promise.all([
        ensureFrenchDialogResources('historyAtlas'),
        import('./HistoricalAtlas'),
    ]);
    return { default: module.HistoricalAtlas };
});

const CreationGuide = lazy(async () => {
    const [, module] = await Promise.all([
        ensureFrenchDialogResources('creationGuide'),
        import('./CreationGuide'),
    ]);
    return { default: module.CreationGuide };
});

const DESKTOP_MQ = '(min-width: 768px)';

function useDesktopLayout() {
    const [desktop, setDesktop] = useState(() =>
        typeof window.matchMedia === 'function' ? window.matchMedia(DESKTOP_MQ).matches : false
    );

    useEffect(() => {
        if (typeof window.matchMedia !== 'function') return;
        const media = window.matchMedia(DESKTOP_MQ);
        const sync = (event: MediaQueryListEvent | MediaQueryList) => setDesktop(event.matches);
        sync(media);
        media.addEventListener?.('change', sync);
        return () => media.removeEventListener?.('change', sync);
    }, []);

    return desktop;
}

const INTERACTIVE_SELECTOR = [
    'input',
    'textarea',
    'select',
    'button',
    'a[href]',
    "[contenteditable]:not([contenteditable='false'])",
    "[role='button']",
    "[role='checkbox']",
    "[role='menuitem']",
    "[role='option']",
    "[role='radio']",
    "[role='slider']",
    "[role='switch']",
    "[role='tab']",
    "[data-keyboard-scope='local']",
].join(',');

function ownsKeyboardInput(value: EventTarget | null): boolean {
    return value instanceof Element && Boolean(value.closest(INTERACTIVE_SELECTOR));
}

function isProtectedKeyboardContext(event: KeyboardEvent): boolean {
    const path = typeof event.composedPath === 'function' ? event.composedPath() : [];
    return (
        ownsKeyboardInput(event.target) ||
        ownsKeyboardInput(document.activeElement) ||
        path.some(ownsKeyboardInput)
    );
}

type Props = {
    room: RoomId;
    onRoom: (id: RoomId) => void;
    face: Face;
    onFace: (id: FaceId) => void;
    onStep: (delta: number) => void;
    onPlace?: (place: AtelierPlace) => void;
    backupRequestId?: number;
    children: React.ReactNode;
};

export function AtelierShell({
    room,
    onRoom,
    face,
    onFace,
    onStep,
    onPlace,
    backupRequestId = 0,
    children,
}: Props) {
    const { t } = useTranslation(['common', 'course']);
    const localeController = useLocaleController();
    const [mobileRoomsOpen, setMobileRoomsOpen] = useState(false);
    const [fontsOpen, setFontsOpen] = useState(false);
    const [backupOpen, setBackupOpen] = useState(false);
    const [atlasOpen, setAtlasOpen] = useState(false);
    const [guideOpen, setGuideOpen] = useState(false);
    const [auxiliaryPanel, setAuxiliaryPanel] = useState<'resources' | 'settings' | null>(null);
    const themeMode = useThemeMode();
    useReadingPreference();
    const [commandDialogMode, setCommandDialogMode] = useState<CommandDialogMode | null>(null);
    const mobileDialogRef = useRef<HTMLDialogElement>(null);
    const mobileTriggerRef = useRef<HTMLButtonElement>(null);
    const mainRef = useRef<HTMLElement>(null);
    const shellRef = useRef<HTMLDivElement>(null);
    const previousRoomRef = useRef(room);
    const focusMainAfterRoomChangeRef = useRef(false);
    const restoreMobileTriggerRef = useRef(true);
    const pendingReferenceFontsRef = useRef(false);
    const pendingBackupRef = useRef(false);
    const isDesktop = useDesktopLayout();
    const currentRoom = ROOM_BY_ID[room];
    const readOnlyEntry = 'readOnlyEntry' in currentRoom && currentRoom.readOnlyEntry;
    const focusMain = useCallback(() => {
        mainRef.current?.scrollIntoView({ block: 'start' });
        mainRef.current?.focus({ preventScroll: true });
    }, []);
    const currentRoomTitle = t($ => $.rooms[currentRoom.id].title, { ns: 'course' });
    const learningProgress = useLearningProgress(face.id);
    const { canUndo, canRedo, undo, redo, unavailableReason } = useProjectHistory(
        face.id,
        !readOnlyEntry
    );
    const managedFace = FACES.find(item =>
        getWorkspaceSnapshot().workspace.projects.some(project => project.faceId === item.id)
    );
    const disabledCommands = useMemo(() => {
        const disabled = new Set<AppCommandId>();
        if (!canUndo) disabled.add('undoProject');
        if (!canRedo) disabled.add('redoProject');
        return disabled;
    }, [canRedo, canUndo]);

    const runCommand = useCallback(
        (command: AppCommandId) => {
            if (command === 'undoProject' || command === 'redoProject') {
                setCommandDialogMode(null);
                if (command === 'undoProject') undo();
                else redo();
                return;
            }
            if (command === 'openPalette') {
                restoreMobileTriggerRef.current = false;
                setMobileRoomsOpen(false);
                setCommandDialogMode('palette');
                return;
            }
            if (command === 'openHelp') {
                restoreMobileTriggerRef.current = false;
                setMobileRoomsOpen(false);
                setCommandDialogMode('help');
                return;
            }
            if (command === 'openReferenceFonts') {
                restoreMobileTriggerRef.current = false;
                setMobileRoomsOpen(false);
                if (commandDialogMode) {
                    pendingReferenceFontsRef.current = true;
                    setCommandDialogMode(null);
                } else {
                    setFontsOpen(true);
                }
                return;
            }
            if (command === 'openBackup') {
                restoreMobileTriggerRef.current = false;
                setMobileRoomsOpen(false);
                if (commandDialogMode) {
                    pendingBackupRef.current = true;
                    setCommandDialogMode(null);
                } else {
                    setBackupOpen(true);
                }
                return;
            }
            focusMainAfterRoomChangeRef.current = true;
            setCommandDialogMode(null);
            onStep(command === 'previousRoom' ? -1 : 1);
        },
        [commandDialogMode, onStep, redo, undo]
    );

    useEffect(() => {
        if (backupRequestId > 0) setBackupOpen(true);
    }, [backupRequestId]);

    useEffect(() => {
        if (commandDialogMode !== null) return;
        if (pendingReferenceFontsRef.current) {
            pendingReferenceFontsRef.current = false;
            setFontsOpen(true);
        } else if (pendingBackupRef.current) {
            pendingBackupRef.current = false;
            setBackupOpen(true);
        }
    }, [commandDialogMode]);

    useEffect(() => {
        function onKey(e: KeyboardEvent) {
            if (fontsOpen || backupOpen) return;
            if (e.defaultPrevented || e.isComposing) return;
            const command = commandForKeyboardEvent(e);
            if (!command) return;
            if (disabledCommands.has(command.id)) return;
            if (command.scope === 'canvas' && isProtectedKeyboardContext(e)) return;
            if (
                room === 'histoire' &&
                (command.id === 'previousRoom' || command.id === 'nextRoom')
            ) {
                return;
            }
            e.preventDefault();
            runCommand(command.id);
        }
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [backupOpen, disabledCommands, fontsOpen, room, runCommand]);

    useEffect(() => {
        const navigation = document.querySelector('[data-room-navigation="desktop"] nav');
        const target = navigation?.querySelector(`[data-room="${room}"]`);
        if (!navigation || !target) return;
        const viewport = navigation.getBoundingClientRect();
        const bounds = target.getBoundingClientRect();
        if (bounds.top < viewport.top) navigation.scrollTop -= viewport.top - bounds.top;
        else if (bounds.bottom > viewport.bottom)
            navigation.scrollTop += bounds.bottom - viewport.bottom;
    }, [room]);

    useEffect(() => {
        if (previousRoomRef.current === room) return;
        previousRoomRef.current = room;
        if (!focusMainAfterRoomChangeRef.current) return;
        focusMainAfterRoomChangeRef.current = false;
        queueMicrotask(focusMain);
    }, [focusMain, room]);

    useEffect(() => {
        if (!isDesktop) return;
        restoreMobileTriggerRef.current = false;
        setMobileRoomsOpen(false);
    }, [isDesktop]);

    useEffect(() => {
        const dialog = mobileDialogRef.current;
        if (!dialog || !mobileRoomsOpen) return;
        if (!dialog.open) {
            if (typeof dialog.showModal === 'function') dialog.showModal();
            else dialog.setAttribute('open', '');
        }
        document.body.style.overflow = 'hidden';
        queueMicrotask(() => {
            dialog.querySelector<HTMLElement>("[aria-current='page']")?.focus();
        });
        return () => {
            document.body.style.overflow = '';
        };
    }, [mobileRoomsOpen]);

    function closeMobileRooms() {
        document.body.style.overflow = '';
        const restoreFocus = restoreMobileTriggerRef.current;
        restoreMobileTriggerRef.current = true;
        setMobileRoomsOpen(false);
        if (restoreFocus) queueMicrotask(() => mobileTriggerRef.current?.focus());
    }

    useEffect(() => {
        if (!onPlace) return;
        const followCourseLink = (event: MouseEvent) => {
            if (
                event.defaultPrevented ||
                event.button !== 0 ||
                event.metaKey ||
                event.ctrlKey ||
                event.shiftKey ||
                event.altKey
            )
                return;
            const link =
                event.target instanceof Element
                    ? event.target.closest<HTMLAnchorElement>('a[href]')
                    : null;
            if (
                !link ||
                !shellRef.current?.contains(link) ||
                link.hasAttribute('download') ||
                (link.target && link.target !== '_self')
            )
                return;
            const destination = new URL(link.href);
            if (
                destination.origin !== location.origin ||
                destination.pathname !== location.pathname ||
                destination.search !== location.search
            )
                return;
            const place = parsePlace(destination.hash);
            if (!place) return;
            event.preventDefault();
            if (place.room !== room) focusMainAfterRoomChangeRef.current = true;
            else queueMicrotask(focusMain);
            onPlace(place);
        };
        // Observe native link activation after React's child handlers, including Enter.
        document.addEventListener('click', followCourseLink);
        return () => document.removeEventListener('click', followCourseLink);
    }, [focusMain, onPlace, room]);

    return (
        <div ref={shellRef} className="min-h-dvh md:flex">
            <CourseAnnouncements
                localeAnnouncement={localeController.announcement}
                currentRoomLabel={`${currentRoom.num} ${currentRoomTitle}`}
                onSkipToContent={focusMain}
            />

            {!isDesktop && (
                <>
                    <header className="mobile-course-bar sticky top-0 z-20 flex min-h-14 flex-wrap items-center justify-between gap-4 border-b border-(--color-rule) bg-(--color-paper-2) px-4">
                        <div className="min-w-0 py-2">
                            <p className="text-ui-micro tracking-[0.16em] wrap-anywhere text-(--color-ink-soft) uppercase">
                                {t($ => $.brand.eyebrow)}
                            </p>
                            <p className="truncate text-ui-control font-medium">
                                <span className="mr-2 tabular text-ui-caption text-(--color-ink-muted)">
                                    {currentRoom.num}
                                </span>
                                {currentRoomTitle}
                            </p>
                        </div>
                        <div className="flex min-w-0 gap-2">
                            <IconButton
                                icon="keyboard"
                                label={t($ => $.commands.openHelp)}
                                onClick={() => runCommand('openHelp')}
                            />
                            <button
                                ref={mobileTriggerRef}
                                type="button"
                                aria-haspopup="dialog"
                                aria-expanded={mobileRoomsOpen}
                                aria-controls={mobileRoomsOpen ? 'mobile-room-dialog' : undefined}
                                onClick={() => {
                                    restoreMobileTriggerRef.current = true;
                                    setMobileRoomsOpen(true);
                                }}
                                className="min-h-11 wrap-anywhere border border-(--color-rule) px-4 text-ui-control font-medium"
                            >
                                {t($ => $.navigation.rooms)}
                            </button>
                        </div>
                    </header>

                    {mobileRoomsOpen ? (
                        <dialog
                            ref={mobileDialogRef}
                            id="mobile-room-dialog"
                            aria-labelledby="mobile-room-title"
                            onKeyDown={containDialogTab}
                            onCancel={event => {
                                event.preventDefault();
                                closeMobileRooms();
                            }}
                            onClose={closeMobileRooms}
                            className="mobile-room-dialog inset-y-0 left-0 m-0 h-dvh max-h-none w-[min(22rem,calc(100vw-1.5rem))] max-w-none border-0 bg-(--color-paper-2) p-0 text-(--color-ink)"
                        >
                            <div className="mobile-room-layout flex h-full flex-col">
                                <div className="flex min-h-16 items-center justify-between gap-4 border-b border-(--color-rule) px-4">
                                    <div>
                                        <p
                                            id="mobile-room-title"
                                            className="mt-0.5 text-ui-heading font-medium"
                                        >
                                            {t($ => $.navigation.courseRooms)}
                                        </p>
                                    </div>
                                    <IconButton
                                        type="button"
                                        onClick={closeMobileRooms}
                                        icon="close"
                                        label={t($ => $.navigation.close)}
                                    />
                                </div>
                                <RoomNavigation
                                    room={room}
                                    onRoom={onRoom}
                                    completed={learningProgress.completed}
                                    onSelect={() => setMobileRoomsOpen(false)}
                                    onNavigate={() => {
                                        restoreMobileTriggerRef.current = false;
                                        focusMainAfterRoomChangeRef.current = true;
                                        queueMicrotask(focusMain);
                                    }}
                                    className="min-h-44 flex-1 overflow-y-auto py-2"
                                />
                                <div className="navigation-tools shrink-0 overflow-y-auto border-t border-(--color-rule)">
                                    <FacePicker
                                        id="mobile-course-face"
                                        face={face}
                                        onFace={onFace}
                                    />
                                    <AuxiliaryPanels
                                        prefix="mobile"
                                        panel={auxiliaryPanel}
                                        onPanel={setAuxiliaryPanel}
                                        themeMode={themeMode}
                                        localeController={localeController}
                                        onHelp={() => runCommand('openHelp')}
                                        onSearch={() => runCommand('openPalette')}
                                        onManageFonts={() => runCommand('openReferenceFonts')}
                                        onOpenBackup={() => runCommand('openBackup')}
                                        onOpenAtlas={() => {
                                            restoreMobileTriggerRef.current = false;
                                            setMobileRoomsOpen(false);
                                            setGuideOpen(false);
                                            setAtlasOpen(true);
                                        }}
                                        onOpenGuide={() => {
                                            restoreMobileTriggerRef.current = false;
                                            setMobileRoomsOpen(false);
                                            setAtlasOpen(false);
                                            setGuideOpen(true);
                                        }}
                                        guideDisabled={unavailableReason === 'capacity'}
                                    />
                                </div>
                            </div>
                        </dialog>
                    ) : null}
                </>
            )}

            {isDesktop && (
                <aside className="course-sidebar sticky top-0 flex h-dvh w-[268px] shrink-0 flex-col overflow-y-auto border-r border-(--color-rule) bg-(--color-paper-2)">
                    <div className="border-b border-(--color-rule) px-4 py-4">
                        <div className="flex items-center justify-between gap-2">
                            <div className="flex min-w-0 items-center gap-3">
                                <span
                                    aria-hidden="true"
                                    className="flex size-10 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-(--color-ink) text-[1.15rem] leading-none text-(--color-paper)"
                                    style={{ fontFamily: face.cssFamily }}
                                >
                                    Aa
                                </span>
                                <div className="min-w-0">
                                    <p className="truncate text-[0.7rem] font-medium tracking-[0.18em] text-(--color-ink-muted) uppercase">
                                        {t($ => $.brand.eyebrow)}
                                    </p>
                                    <p className="truncate font-[family-name:var(--font-ui)] text-ui-body font-semibold tracking-[-0.01em]">
                                        {t($ => $.brand.name)}
                                    </p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={cycleThemeMode}
                                title={
                                    themeMode === 'dark'
                                        ? 'Thème sombre (cliquer pour auto)'
                                        : themeMode === 'light'
                                          ? 'Thème clair (cliquer pour sombre)'
                                          : 'Thème auto (cliquer pour clair)'
                                }
                                aria-label={
                                    themeMode === 'dark'
                                        ? 'Thème : sombre'
                                        : themeMode === 'light'
                                          ? 'Thème : clair'
                                          : 'Thème : système'
                                }
                                className="flex size-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-(--color-rule) bg-(--color-surface) text-ui-caption text-(--color-ink-soft) transition-colors hover:border-(--color-ink) hover:text-(--color-ink)"
                            >
                                <span aria-hidden="true">
                                    {themeMode === 'dark' ? '☾' : themeMode === 'light' ? '☀' : '◐'}
                                </span>
                            </button>
                        </div>
                        <div className="mt-3 flex items-center gap-2.5">
                            <div
                                className="h-1.5 flex-1 overflow-hidden rounded-full bg-(--color-rule)"
                                aria-hidden="true"
                            >
                                <div
                                    className="h-full rounded-full bg-(--color-ink) transition-all duration-300"
                                    style={{
                                        width: `${Math.round((learningProgress.count / Math.max(1, learningProgress.total)) * 100)}%`,
                                    }}
                                />
                            </div>
                            <span className="tabular text-[0.75rem] font-medium text-(--color-ink-muted)">
                                {learningProgress.count}/{learningProgress.total}
                            </span>
                        </div>
                    </div>
                    <div data-room-navigation="desktop" className="flex min-h-44 flex-1 flex-col">
                        <RoomNavigation
                            room={room}
                            onRoom={onRoom}
                            completed={learningProgress.completed}
                            onNavigate={() => {
                                focusMainAfterRoomChangeRef.current = true;
                                queueMicrotask(focusMain);
                            }}
                            className="min-h-44 flex-1 overflow-y-auto px-2 py-2"
                        />
                    </div>
                    <div className="navigation-tools shrink-0 overflow-y-auto border-t border-(--color-rule) bg-(--color-paper-2)">
                        <FacePicker id="course-face" face={face} onFace={onFace} />
                        <AuxiliaryPanels
                            prefix="desktop"
                            panel={auxiliaryPanel}
                            onPanel={setAuxiliaryPanel}
                            themeMode={themeMode}
                            localeController={localeController}
                            onHelp={() => setCommandDialogMode('help')}
                            onSearch={() => setCommandDialogMode('palette')}
                            onManageFonts={() => setFontsOpen(true)}
                            onOpenBackup={() => setBackupOpen(true)}
                            onOpenAtlas={() => {
                                setGuideOpen(false);
                                setAtlasOpen(true);
                            }}
                            onOpenGuide={() => {
                                setAtlasOpen(false);
                                setGuideOpen(true);
                            }}
                            guideDisabled={unavailableReason === 'capacity'}
                        />
                    </div>
                </aside>
            )}
            <main
                ref={mainRef}
                id="course-content"
                tabIndex={-1}
                aria-label={`${currentRoom.num} ${currentRoomTitle}`}
                className="min-w-0 flex-1"
            >
                <WorkspaceNotice onOpenBackup={() => setBackupOpen(true)} />
                {atlasOpen && (
                    <Suspense fallback={<p role="status">{t($ => $.app.loadingRoom)}</p>}>
                        <HistoricalAtlas
                            key={face.id}
                            face={face}
                            onClose={() => {
                                setAtlasOpen(false);
                                mainRef.current?.focus();
                            }}
                        />
                    </Suspense>
                )}
                {guideOpen && unavailableReason !== 'capacity' && (
                    <Suspense fallback={<p role="status">{t($ => $.app.loadingRoom)}</p>}>
                        <CreationGuide
                            key={face.id}
                            face={face}
                            onClose={() => {
                                setGuideOpen(false);
                                mainRef.current?.focus();
                            }}
                        />
                    </Suspense>
                )}
                {unavailableReason === 'capacity' && !readOnlyEntry ? (
                    <section className="p-4 sm:p-8">
                        <h1 className="text-ui-heading font-medium">
                            {t($ => $.workspace.capacityTitle)}
                        </h1>
                        <p className="mt-3 max-w-prose text-ui-body">
                            {t($ => $.workspace.capacity, { max: MAX_PROJECTS })}
                        </p>
                        {managedFace && (
                            <button
                                type="button"
                                className="mt-4 min-h-11 border border-(--color-rule) px-4 text-ui-control"
                                onClick={() => {
                                    onFace(managedFace.id);
                                    onRoom('fonte');
                                    focusMainAfterRoomChangeRef.current = true;
                                }}
                            >
                                {t($ => $.workspace.manage, {
                                    face: t($ => $.faces[managedFace.id].name, { ns: 'course' }),
                                })}
                            </button>
                        )}
                    </section>
                ) : (
                    <>
                        <LearningContractPanel room={room} face={face} />
                        {children}
                        <RoomPagination room={room} faceId={face.id} />
                    </>
                )}
            </main>
            {fontsOpen && (
                <Suspense fallback={<p role="status">{t($ => $.app.loadingRoom)}</p>}>
                    <ReferenceFontsDialog
                        initialFaceId={face.id}
                        onClose={() => {
                            setFontsOpen(false);
                            if (!isDesktop) queueMicrotask(() => mobileTriggerRef.current?.focus());
                        }}
                    />
                </Suspense>
            )}
            {backupOpen && (
                <Suspense fallback={<p role="status">{t($ => $.app.loadingRoom)}</p>}>
                    <BackupDialog
                        onClose={() => {
                            setBackupOpen(false);
                            if (!isDesktop) queueMicrotask(() => mobileTriggerRef.current?.focus());
                        }}
                    />
                </Suspense>
            )}
            {commandDialogMode ? (
                <CommandDialog
                    fallbackFocusRef={isDesktop ? mainRef : mobileTriggerRef}
                    mode={commandDialogMode}
                    room={room}
                    onRoom={id => {
                        focusMainAfterRoomChangeRef.current = true;
                        onRoom(id);
                        queueMicrotask(focusMain);
                    }}
                    onCommand={runCommand}
                    disabledCommands={disabledCommands}
                    onClose={() => {
                        setCommandDialogMode(null);
                        if (!isDesktop) queueMicrotask(() => mobileTriggerRef.current?.focus());
                    }}
                />
            ) : null}
        </div>
    );
}

function CourseAnnouncements({
    localeAnnouncement,
    currentRoomLabel,
    onSkipToContent,
}: {
    localeAnnouncement: string;
    currentRoomLabel: string;
    onSkipToContent: () => void;
}) {
    const { t } = useTranslation('common');
    return (
        <>
            {I18N_PREVIEW_ENABLED && (
                <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
                    {localeAnnouncement}
                </p>
            )}
            <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
                {currentRoomLabel}
            </p>
            <a
                href="#course-content"
                onClick={event => {
                    event.preventDefault();
                    onSkipToContent();
                }}
                className="fixed top-2 left-2 z-50 -translate-y-20 bg-(--color-ink) px-4 py-3 text-(--color-paper) transition-transform focus:translate-y-0"
            >
                {t($ => $.navigation.skipToContent)}
            </a>
        </>
    );
}

function RoomNavigation({
    room,
    onRoom,
    onSelect,
    onNavigate,
    completed,
    className,
}: {
    room: RoomId;
    onRoom: (id: RoomId) => void;
    onSelect?: () => void;
    onNavigate?: () => void;
    completed?: ReadonlySet<RoomId>;
    className?: string;
}) {
    const { t } = useTranslation(['course', 'common', 'learning']);
    const groupLabelPrefix = useId();
    return (
        <nav aria-label={t($ => $.navigation.roomList, { ns: 'common' })} className={className}>
            {LEARNING_GROUPS.map(group => {
                const groupRooms = ROOMS.filter(item => item.contract.group === group);
                const groupDone = groupRooms.filter(item => completed?.has(item.id)).length;
                const labelId = `${groupLabelPrefix}-${group}`;
                return (
                    <div key={group} role="group" aria-labelledby={labelId} className="mb-2 py-0.5">
                        <div className="flex items-center justify-between px-3 pt-2.5 pb-1">
                            <p
                                id={labelId}
                                className="text-[0.72rem] font-semibold tracking-[0.14em] text-(--color-ink-muted) uppercase"
                            >
                                {t($ => $.groups[group], { ns: 'learning' })}
                            </p>
                            {groupDone > 0 && (
                                <span
                                    aria-hidden="true"
                                    className="tabular text-[0.7rem] text-(--color-gloss)"
                                >
                                    {groupDone}/{groupRooms.length}
                                </span>
                            )}
                        </div>
                        <div className="space-y-0.5">
                            {groupRooms.map(item => {
                                const active = item.id === room;
                                const done = completed?.has(item.id) ?? false;
                                const title = t($ => $.rooms[item.id].title);
                                return (
                                    <button
                                        key={item.id}
                                        type="button"
                                        data-room={item.id}
                                        aria-current={active ? 'page' : undefined}
                                        onClick={() => {
                                            onNavigate?.();
                                            onRoom(item.id);
                                            onSelect?.();
                                        }}
                                        className={`flex min-h-11 w-full items-center gap-2.5 rounded-[var(--radius-sm)] px-3 text-left transition-colors ${
                                            active
                                                ? 'bg-(--color-ink) font-medium text-(--color-paper)'
                                                : 'text-(--color-ink-soft) hover:bg-(--color-surface) hover:text-(--color-ink)'
                                        }`}
                                    >
                                        <span
                                            className={`w-5 shrink-0 font-medium tabular text-[0.78rem] ${
                                                active
                                                    ? 'text-(--color-paper-soft)'
                                                    : 'text-(--color-ink-muted)'
                                            }`}
                                        >
                                            {item.num}
                                        </span>{' '}
                                        <span className="truncate text-ui-control">{title}</span>
                                        {done && (
                                            <span className="sr-only">
                                                {' '}
                                                ·{' '}
                                                {t($ => $.panel.completedStatus, {
                                                    ns: 'learning',
                                                })}
                                            </span>
                                        )}
                                        {done && (
                                            <span
                                                aria-hidden="true"
                                                className={`ml-auto text-ui-caption font-semibold ${
                                                    active
                                                        ? 'text-(--color-gloss-inverted)'
                                                        : 'text-(--color-gloss)'
                                                }`}
                                            >
                                                ✓
                                            </span>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                );
            })}
        </nav>
    );
}

function FacePicker({
    id,
    face,
    onFace,
}: {
    id: string;
    face: Face;
    onFace: (id: FaceId) => void;
}) {
    const { t } = useTranslation(['common', 'course']);
    const { fonts } = useReferenceFonts();
    return (
        <div className="px-4 py-2">
            <label
                htmlFor={id}
                className="text-ui-caption tracking-[0.16em] text-(--color-ink-soft) uppercase"
            >
                {t($ => $.facePicker.label)}
            </label>
            <div className="face-select">
                <select
                    id={id}
                    value={face.id}
                    onChange={event => onFace(event.target.value as FaceId)}
                    className="min-h-11 w-full appearance-none border-0 border-b border-(--color-ink) bg-transparent py-2 text-ui-input outline-none"
                >
                    {FACES.map(item => (
                        <option key={item.id} value={item.id}>
                            {fontCatalogueEntry(item, fonts).renderedFamily}
                            {fontCatalogueEntry(item, fonts).renderedFamily !== item.name
                                ? ` · ${t($ => $.faces[item.id].name, { ns: 'course' })}`
                                : ''}
                            {fonts.some(font => font.faceId === item.id)
                                ? ` · ${t($ => $.referenceFonts.localSuffix)}`
                                : item.substitute
                                  ? ` · ${t($ => $.facePicker.substituteSuffix)}`
                                  : ''}
                        </option>
                    ))}
                </select>
                <UiIcon name="chevronDown" />
            </div>
        </div>
    );
}

function AuxiliaryPanels({
    prefix,
    panel,
    onPanel,
    themeMode,
    localeController,
    onHelp,
    onSearch,
    onManageFonts,
    onOpenBackup,
    onOpenAtlas,
    onOpenGuide,
    guideDisabled,
}: {
    prefix: string;
    panel: 'resources' | 'settings' | null;
    onPanel: (panel: 'resources' | 'settings' | null) => void;
    themeMode: ThemeMode;
    localeController: ReturnType<typeof useLocaleController>;
    onHelp: () => void;
    onSearch: () => void;
    onManageFonts: () => void;
    onOpenBackup: () => void;
    onOpenAtlas: () => void;
    onOpenGuide: () => void;
    guideDisabled: boolean;
}) {
    const { t } = useTranslation('common');
    const toggles = ['resources', 'settings'] as const;
    const optionsRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const options = optionsRef.current?.querySelector<HTMLElement>(`#${prefix}-${panel}`);
        if (!options) return;
        options.scrollTop = 0;
        const tools = options.closest('.navigation-tools');
        if (tools) tools.scrollTop = 0;
    }, [panel, prefix]);
    return (
        <div ref={optionsRef}>
            <div className="flex border-t border-(--color-rule)">
                {toggles.map(key => (
                    <button
                        key={key}
                        type="button"
                        aria-expanded={panel === key}
                        aria-controls={`${prefix}-${key}`}
                        onClick={() => onPanel(panel === key ? null : key)}
                        className="navigation-panel-toggle action-with-icon min-h-11 min-w-0 flex-1 text-ui-control"
                    >
                        <UiIcon name={key} />
                        {t($ => $.navigation[key])}
                    </button>
                ))}
            </div>
            <div className="flex items-center border-t border-(--color-rule)">
                <button
                    type="button"
                    onClick={onSearch}
                    aria-haspopup="dialog"
                    className="action-with-icon min-h-11 flex-1 px-3 text-ui-control"
                >
                    <UiIcon name="search" />
                    {t($ => $.navigation.search)}
                </button>
                <IconButton icon="keyboard" label={t($ => $.commands.openHelp)} onClick={onHelp} />
            </div>
            <div
                id={`${prefix}-resources`}
                hidden={panel !== 'resources'}
                className="auxiliary-options border-t border-(--color-rule) px-4 py-2"
            >
                <button
                    type="button"
                    onClick={onManageFonts}
                    aria-haspopup="dialog"
                    className="min-h-11 w-full border border-(--color-rule) px-2 text-ui-control"
                >
                    {t($ => $.referenceFonts.title)}
                </button>
                <button
                    type="button"
                    onClick={onOpenBackup}
                    aria-haspopup="dialog"
                    className="mt-2 min-h-11 w-full border border-(--color-rule) px-2 text-ui-control"
                >
                    {t($ => $.navigation.fullBackup)}
                </button>
                <button
                    type="button"
                    onClick={onOpenAtlas}
                    className="mt-2 min-h-11 w-full border border-(--color-rule) px-2 text-ui-control"
                >
                    {t($ => $.navigation.historyAtlas)}
                </button>
                <button
                    type="button"
                    onClick={onOpenGuide}
                    disabled={guideDisabled}
                    className="mt-2 min-h-11 w-full border border-(--color-rule) px-2 text-ui-control disabled:opacity-50"
                >
                    {t($ => $.navigation.creationGuide)}
                </button>
                <a
                    href="./licenses/NOTICE.txt"
                    target="_blank"
                    rel="noopener"
                    className="mt-2 flex min-h-11 w-full items-center justify-center border border-(--color-rule) px-2 text-ui-control"
                >
                    {t($ => $.navigation.fontLicenses)}
                    <span className="sr-only"> {t($ => $.navigation.opensInNewTab)}</span>
                </a>
            </div>
            <div
                id={`${prefix}-settings`}
                hidden={panel !== 'settings'}
                className="auxiliary-options border-t border-(--color-rule)"
            >
                <ThemePicker mode={themeMode} />
                <ReadingPreference compact />
                {I18N_PREVIEW_ENABLED && (
                    <LanguagePicker
                        controller={localeController}
                        className="border-t border-(--color-rule) px-4 py-3"
                    />
                )}
            </div>
        </div>
    );
}

function ThemePicker({ mode }: { mode: ThemeMode }) {
    const { i18n } = useTranslation('common');
    const isEn = i18n.resolvedLanguage?.startsWith('en');
    const labels: Record<ThemeMode, string> = isEn
        ? { system: 'Auto', light: 'Light', dark: 'Dark' }
        : { system: 'Auto', light: 'Clair', dark: 'Sombre' };
    return (
        <div className="border-b border-(--color-rule) px-4 py-3">
            <p className="text-ui-caption tracking-[0.16em] text-(--color-ink-soft) uppercase">
                {isEn ? 'Appearance' : 'Apparence'}
            </p>
            <div className="mt-2 flex gap-1">
                {THEME_MODES.map(option => {
                    const active = mode === option;
                    return (
                        <button
                            key={option}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setThemeMode(option)}
                            className="flex min-h-10 flex-1 items-center justify-center rounded-[var(--radius-sm)] border border-(--color-rule) px-2 text-ui-caption font-medium transition-colors"
                            style={
                                active
                                    ? {
                                          background: 'var(--color-ink)',
                                          color: 'var(--color-paper)',
                                      }
                                    : undefined
                            }
                        >
                            {labels[option]}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}

function LanguagePicker({
    controller,
    className,
}: {
    controller: ReturnType<typeof useLocaleController>;
    className?: string;
}) {
    const { t } = useTranslation('common');
    const options: Array<{ locale: UiLocale; label: string }> = [
        { locale: 'fr', label: t($ => $.language.french) },
        { locale: 'en', label: t($ => $.language.english) },
    ];

    return (
        <nav aria-label={t($ => $.language.label)} className={className}>
            <p className="text-ui-caption tracking-[0.16em] text-(--color-ink-soft) uppercase">
                {t($ => $.language.label)}
            </p>
            <div className="mt-2 flex gap-1">
                {options.map(option => {
                    const active = controller.locale === option.locale;
                    return (
                        <button
                            key={option.locale}
                            type="button"
                            lang={option.locale}
                            aria-current={active ? 'true' : undefined}
                            onClick={() => void controller.selectLocale(option.locale)}
                            className="flex min-h-11 flex-1 items-center justify-center border border-(--color-rule) px-3 text-ui-control"
                            style={
                                active
                                    ? {
                                          background: 'var(--color-ink)',
                                          color: 'var(--color-paper)',
                                      }
                                    : undefined
                            }
                        >
                            {option.label}
                        </button>
                    );
                })}
            </div>
        </nav>
    );
}
