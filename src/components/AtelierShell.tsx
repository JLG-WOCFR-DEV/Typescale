import { lazy, Suspense, useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { commandForKeyboardEvent, type AppCommandId } from '../data/commands';
import { FACES, VOX_I18N_KEY, type Face, type FaceId } from '../data/library';
import { useLocaleController } from '../i18n/use-locale';
import type { UiLocale } from '../i18n/locale';
import { I18N_PREVIEW_ENABLED } from '../i18n/preview';
import { useLearningProgress } from '../lib/learning-progress';
import { useProjectHistory } from '../lib/td-draft';
import { LEARNING_GROUPS, ROOMS, ROOM_BY_ID, type RoomId } from '../rooms/registry';
import { LearningContractPanel } from './LearningContractPanel';
import { CommandDialog, type CommandDialogMode } from './CommandDialog';
import { useReferenceFonts } from '../lib/reference-fonts';

const ReferenceFontsDialog = lazy(() =>
    import('./ReferenceFontsDialog').then(module => ({ default: module.ReferenceFontsDialog }))
);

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
    children: React.ReactNode;
};

export function AtelierShell({ room, onRoom, face, onFace, onStep, children }: Props) {
    const { t } = useTranslation(['common', 'course']);
    const localeController = useLocaleController();
    const [mobileRoomsOpen, setMobileRoomsOpen] = useState(false);
    const [fontsOpen, setFontsOpen] = useState(false);
    const [commandDialogMode, setCommandDialogMode] = useState<CommandDialogMode | null>(null);
    const mobileDialogRef = useRef<HTMLDialogElement>(null);
    const mobileTriggerRef = useRef<HTMLButtonElement>(null);
    const mainRef = useRef<HTMLElement>(null);
    const previousRoomRef = useRef(room);
    const focusMainAfterRoomChangeRef = useRef(false);
    const restoreMobileTriggerRef = useRef(true);
    const pendingReferenceFontsRef = useRef(false);
    const isDesktop = useDesktopLayout();
    const currentRoom = ROOM_BY_ID[room];
    const currentRoomTitle = t($ => $.rooms[currentRoom.id].title, { ns: 'course' });
    const learningProgress = useLearningProgress(face.id);
    const { canUndo, canRedo, undo, redo } = useProjectHistory(face.id);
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
            focusMainAfterRoomChangeRef.current = true;
            setCommandDialogMode(null);
            onStep(command === 'previousRoom' ? -1 : 1);
        },
        [commandDialogMode, onStep, redo, undo]
    );

    useEffect(() => {
        if (commandDialogMode !== null || !pendingReferenceFontsRef.current) return;
        pendingReferenceFontsRef.current = false;
        setFontsOpen(true);
    }, [commandDialogMode]);

    useEffect(() => {
        function onKey(e: KeyboardEvent) {
            if (fontsOpen) return;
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
    }, [disabledCommands, fontsOpen, room, runCommand]);

    useEffect(() => {
        document
            .querySelector(`[data-room-navigation="desktop"] [data-room="${room}"]`)
            ?.scrollIntoView({ block: 'nearest' });
    }, [room]);

    useEffect(() => {
        if (previousRoomRef.current === room) return;
        previousRoomRef.current = room;
        if (!focusMainAfterRoomChangeRef.current) return;
        focusMainAfterRoomChangeRef.current = false;
        queueMicrotask(() => mainRef.current?.focus());
    }, [room]);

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
        if (restoreMobileTriggerRef.current) mobileTriggerRef.current?.focus();
        restoreMobileTriggerRef.current = true;
        setMobileRoomsOpen(false);
    }

    return (
        <div className="min-h-dvh md:flex">
            <CourseAnnouncements
                localeAnnouncement={localeController.announcement}
                currentRoomLabel={`${currentRoom.num} ${currentRoomTitle}`}
                onSkipToContent={() => mainRef.current?.focus()}
            />

            {!isDesktop && (
                <>
                    <header className="mobile-course-bar sticky top-0 z-20 flex min-h-14 items-center justify-between gap-4 border-b border-(--color-rule) bg-(--color-paper-2) px-4">
                        <div className="min-w-0 py-2">
                            <p className="text-ui-micro tracking-[0.16em] text-(--color-ink-soft) uppercase">
                                {t($ => $.brand.mobile)}
                            </p>
                            <p className="truncate text-ui-control font-medium">
                                <span className="mr-2 tabular text-ui-caption text-(--color-ink-muted)">
                                    {currentRoom.num}
                                </span>
                                {currentRoomTitle}
                            </p>
                        </div>
                        <div className="flex shrink-0 gap-2">
                            <button
                                type="button"
                                aria-label={t($ => $.commands.openHelp)}
                                onClick={() => {
                                    restoreMobileTriggerRef.current = false;
                                    setMobileRoomsOpen(false);
                                    setCommandDialogMode('help');
                                }}
                                className="min-h-11 min-w-11 border border-(--color-rule) px-3 text-ui-body font-medium"
                            >
                                ?
                            </button>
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
                                className="min-h-11 border border-(--color-rule) px-4 text-ui-control font-medium"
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
                            onCancel={event => {
                                event.preventDefault();
                                closeMobileRooms();
                            }}
                            onClose={closeMobileRooms}
                            className="mobile-room-dialog inset-y-0 left-0 m-0 h-dvh max-h-none w-[min(22rem,calc(100vw-1.5rem))] max-w-none border-0 bg-(--color-paper-2) p-0 text-(--color-ink)"
                        >
                            <div className="flex h-full flex-col">
                                <div className="flex min-h-16 items-center justify-between gap-4 border-b border-(--color-rule) px-4">
                                    <div>
                                        <p className="text-ui-caption tracking-[0.18em] text-(--color-ink-soft) uppercase">
                                            {t($ => $.brand.eyebrow)}
                                        </p>
                                        <p
                                            id="mobile-room-title"
                                            className="mt-0.5 text-ui-heading font-medium"
                                        >
                                            {t($ => $.navigation.courseRooms)}
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={closeMobileRooms}
                                        className="min-h-11 border border-(--color-rule) px-4 text-ui-control"
                                    >
                                        {t($ => $.navigation.close)}
                                    </button>
                                </div>
                                <RoomNavigation
                                    room={room}
                                    onRoom={onRoom}
                                    completed={learningProgress.completed}
                                    onSelect={() => setMobileRoomsOpen(false)}
                                    onNavigate={() => {
                                        restoreMobileTriggerRef.current = false;
                                        focusMainAfterRoomChangeRef.current = true;
                                    }}
                                    className="flex-1 overflow-y-auto py-2"
                                />
                                <FacePicker
                                    id="mobile-course-face"
                                    onManageFonts={() => {
                                        restoreMobileTriggerRef.current = false;
                                        setMobileRoomsOpen(false);
                                        setFontsOpen(true);
                                    }}
                                    face={face}
                                    onFace={onFace}
                                    className="border-t border-(--color-rule) p-4"
                                />
                                {I18N_PREVIEW_ENABLED && (
                                    <LanguagePicker
                                        controller={localeController}
                                        className="border-t border-(--color-rule) p-4"
                                    />
                                )}
                            </div>
                        </dialog>
                    ) : null}
                </>
            )}

            {isDesktop && (
                <aside className="sticky top-0 flex h-dvh w-[220px] shrink-0 flex-col border-r border-(--color-rule) bg-(--color-paper-2)">
                    <div className="border-b border-(--color-rule) px-4 py-5">
                        <p className="text-ui-caption tracking-[0.18em] text-(--color-ink-soft) uppercase">
                            {t($ => $.brand.eyebrow)}
                        </p>
                        <p className="mt-1 font-[family-name:var(--font-ui)] text-ui-body font-medium">
                            {t($ => $.brand.name)}
                        </p>
                    </div>
                    <div data-room-navigation="desktop" className="flex min-h-0 flex-1 flex-col">
                        <RoomNavigation
                            room={room}
                            onRoom={onRoom}
                            completed={learningProgress.completed}
                            onNavigate={() => {
                                focusMainAfterRoomChangeRef.current = true;
                            }}
                            className="flex-1 overflow-y-auto py-2"
                        />
                    </div>
                    <button
                        type="button"
                        onClick={() => setCommandDialogMode('help')}
                        className="flex min-h-11 min-w-0 items-center gap-3 border-t border-(--color-rule) px-4 text-left text-ui-meta text-(--color-ink-soft) hover:text-(--color-ink)"
                    >
                        <span className="shrink-0 font-medium text-(--color-ink)">?</span>
                        <span className="min-w-0 truncate">{t($ => $.commands.openHelp)}</span>
                    </button>
                    <FacePicker
                        id="course-face"
                        onManageFonts={() => setFontsOpen(true)}
                        face={face}
                        onFace={onFace}
                        className="border-t border-(--color-rule) p-4"
                        showKeyboardHint
                    />
                    {I18N_PREVIEW_ENABLED && (
                        <LanguagePicker
                            controller={localeController}
                            className="border-t border-(--color-rule) p-4"
                        />
                    )}
                </aside>
            )}
            <main
                ref={mainRef}
                id="course-content"
                tabIndex={-1}
                aria-label={`${currentRoom.num} ${currentRoomTitle}`}
                className="min-w-0 flex-1"
            >
                <LearningContractPanel room={room} face={face} />
                {children}
            </main>
            {fontsOpen && (
                <Suspense fallback={<p role="status">{t($ => $.app.loadingRoom)}</p>}>
                    <ReferenceFontsDialog
                        initialFaceId={face.id}
                        onClose={() => setFontsOpen(false)}
                    />
                </Suspense>
            )}
            {commandDialogMode ? (
                <CommandDialog
                    mode={commandDialogMode}
                    room={room}
                    onRoom={onRoom}
                    onCommand={runCommand}
                    disabledCommands={disabledCommands}
                    onClose={() => setCommandDialogMode(null)}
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
                const labelId = `${groupLabelPrefix}-${group}`;
                return (
                    <div key={group} role="group" aria-labelledby={labelId} className="py-1">
                        <p
                            id={labelId}
                            className="px-4 pt-2 pb-1 text-ui-micro font-medium tracking-[0.16em] text-(--color-ink-soft) uppercase"
                        >
                            {t($ => $.groups[group], { ns: 'learning' })}
                        </p>
                        {groupRooms.map(item => {
                            const active = item.id === room;
                            const done = completed?.has(item.id) ?? false;
                            const title = t($ => $.rooms[item.id].title);
                            return (
                                <button
                                    key={item.id}
                                    type="button"
                                    data-room={item.id}
                                    aria-label={`${item.num} ${title}${
                                        done
                                            ? ` · ${t($ => $.panel.completedStatus, {
                                                  ns: 'learning',
                                              })}`
                                            : ''
                                    }`}
                                    aria-current={active ? 'page' : undefined}
                                    onClick={() => {
                                        onNavigate?.();
                                        onRoom(item.id);
                                        onSelect?.();
                                    }}
                                    className={`flex min-h-11 w-full items-center gap-3 px-4 text-left transition-colors ${
                                        active
                                            ? 'bg-(--color-ink) text-(--color-paper)'
                                            : 'text-(--color-ink-soft) hover:text-(--color-ink)'
                                    }`}
                                >
                                    <span
                                        className={`w-5 font-medium tabular text-ui-caption ${
                                            active
                                                ? 'text-(--color-paper-soft)'
                                                : 'text-(--color-ink-muted)'
                                        }`}
                                    >
                                        {item.num}
                                    </span>
                                    <span className="text-ui-control">{title}</span>
                                    {done && (
                                        <span aria-hidden="true" className="ml-auto text-ui-meta">
                                            ✓
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                );
            })}
        </nav>
    );
}

function FacePicker({
    id,
    onManageFonts,
    face,
    onFace,
    className,
    showKeyboardHint = false,
}: {
    id: string;
    onManageFonts: () => void;
    face: Face;
    onFace: (id: FaceId) => void;
    className?: string;
    showKeyboardHint?: boolean;
}) {
    const { t } = useTranslation(['common', 'course']);
    const voxKey = VOX_I18N_KEY[face.vox];
    const { fonts } = useReferenceFonts();
    return (
        <div className={className}>
            <label
                htmlFor={id}
                className="text-ui-caption tracking-[0.16em] text-(--color-ink-soft) uppercase"
            >
                {t($ => $.facePicker.label)}
            </label>
            <select
                id={id}
                value={face.id}
                onChange={event => onFace(event.target.value as FaceId)}
                className="mt-2 min-h-11 w-full appearance-none border-0 border-b border-(--color-ink) bg-transparent py-2 text-ui-input outline-none md:text-ui-control"
            >
                {FACES.map(item => (
                    <option key={item.id} value={item.id}>
                        {t($ => $.faces[item.id].name, { ns: 'course' })}
                        {fonts.some(font => font.faceId === item.id)
                            ? ` · ${t($ => $.referenceFonts.localSuffix)}`
                            : item.substitute
                              ? ` · ${t($ => $.facePicker.substituteSuffix)}`
                              : ''}
                    </option>
                ))}
            </select>
            <button
                type="button"
                onClick={onManageFonts}
                aria-haspopup="dialog"
                className="mt-2 min-h-11 w-full border border-(--color-rule) px-2 text-ui-control"
            >
                {t($ => $.referenceFonts.title)}
            </button>
            <p className="mt-2 text-ui-caption leading-snug text-(--color-ink-soft)">
                {t($ => $.vox[voxKey], { ns: 'course' })}
            </p>
            {showKeyboardHint && (
                <p className="mt-3 text-ui-caption tracking-[0.08em] text-(--color-ink-soft)">
                    {t($ => $.navigation.keyboardHint)}
                </p>
            )}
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
                            className="flex min-h-11 flex-1 items-center justify-center border border-(--color-rule) px-3 text-ui-meta"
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
