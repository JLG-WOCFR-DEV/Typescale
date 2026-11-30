import { IconButton } from './IconButton';
import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { useTranslation } from 'react-i18next';
import { containDialogTab } from '../lib/dialog-focus';
import { APP_COMMANDS, type AppCommandId } from '../data/commands';
import { ROOMS, type RoomId } from '../rooms/registry';
import {
    matchesCourseSearch,
    normalizeCourseSearch,
    searchCourseRooms,
} from '../lib/course-search';

export type CommandDialogMode = 'palette' | 'help';

type Props = {
    mode: CommandDialogMode;
    room: RoomId;
    onRoom: (room: RoomId) => void;
    onCommand: (command: AppCommandId) => void;
    disabledCommands: ReadonlySet<AppCommandId>;
    onClose: () => void;
    fallbackFocusRef?: RefObject<HTMLElement | null>;
};

export function CommandDialog({
    mode,
    room,
    onRoom,
    onCommand,
    disabledCommands,
    onClose,
    fallbackFocusRef,
}: Props) {
    const { t } = useTranslation(['common', 'course', 'learning']);
    const dialogRef = useRef<HTMLDialogElement>(null);
    const searchRef = useRef<HTMLInputElement>(null);
    const closeRef = useRef<HTMLButtonElement>(null);
    const restoreFocusRef = useRef<HTMLElement | null>(null);
    const closingRef = useRef(false);
    const [query, setQuery] = useState('');

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;
        if (!dialog.open) {
            restoreFocusRef.current =
                document.activeElement instanceof HTMLElement ? document.activeElement : null;
            if (typeof dialog.showModal === 'function') dialog.showModal();
            else dialog.setAttribute('open', '');
        }
        queueMicrotask(() => (mode === 'palette' ? searchRef.current : closeRef.current)?.focus());
    }, [mode]);

    useEffect(() => {
        if (mode === 'palette') setQuery('');
    }, [mode]);

    const normalizedQuery = normalizeCourseSearch(query);
    const rooms = useMemo(
        () =>
            searchCourseRooms(
                ROOMS.map(item => ({
                    id: item.id,
                    number: item.num,
                    title: t($ => $.rooms[item.id].title, { ns: 'course' }),
                    blurb: t($ => $.rooms[item.id].blurb, { ns: 'course' }),
                    concepts: t($ => $.rooms[item.id].concepts, { ns: 'course' }),
                    objectives: `${t($ => $.rooms[item.id].objective1, { ns: 'learning' })} ${t($ => $.rooms[item.id].objective2, { ns: 'learning' })}`,
                })),
                normalizedQuery
            ),
        [normalizedQuery, t]
    );
    const commands = APP_COMMANDS.filter(command => {
        if (command.id === 'openPalette') return false;
        if (!normalizedQuery) return true;
        const label = t($ => $.commands.items[command.id], { ns: 'common' });
        return matchesCourseSearch(`${label} ${command.shortcut}`, normalizedQuery);
    });

    function requestClose() {
        if (closingRef.current) return;
        closingRef.current = true;
        const target = restoreFocusRef.current;
        restoreFocusRef.current = null;
        onClose();
        queueMicrotask(() => (target?.isConnected ? target : fallbackFocusRef?.current)?.focus());
    }

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby="command-dialog-title"
            onKeyDown={containDialogTab}
            onCancel={event => {
                event.preventDefault();
                requestClose();
            }}
            onClose={requestClose}
            className="m-auto w-[min(42rem,calc(100vw-2rem))] max-w-none border border-(--color-ink) bg-(--color-paper) p-0 text-(--color-ink) backdrop:bg-black/45"
        >
            <div className="flex min-h-16 items-center justify-between gap-4 border-b border-(--color-rule) px-5">
                <div>
                    <h1 id="command-dialog-title" className="text-ui-lead font-medium">
                        {mode === 'help'
                            ? t($ => $.commands.helpTitle)
                            : t($ => $.commands.paletteTitle)}
                    </h1>
                </div>
                <IconButton
                    ref={closeRef}
                    type="button"
                    onClick={requestClose}
                    icon="close"
                    label={t($ => $.navigation.close)}
                />
            </div>

            {mode === 'palette' ? (
                <div className="max-h-[min(70vh,42rem)] overflow-y-auto p-5">
                    <label htmlFor="command-search" className="text-ui-meta font-medium">
                        {t($ => $.commands.searchLabel)}
                    </label>
                    <input
                        ref={searchRef}
                        id="command-search"
                        type="search"
                        value={query}
                        onChange={event => setQuery(event.target.value)}
                        placeholder={t($ => $.commands.searchPlaceholder)}
                        className="mt-2 min-h-12 w-full border border-(--color-ink) bg-transparent px-3 text-ui-input outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-ink)"
                    />

                    {commands.length > 0 && (
                        <section aria-labelledby="command-actions-title" className="mt-6">
                            <h2
                                id="command-actions-title"
                                className="text-ui-caption font-medium tracking-[0.14em] text-(--color-ink-soft) uppercase"
                            >
                                {t($ => $.commands.actions)}
                            </h2>
                            <div className="mt-2 grid gap-1 sm:grid-cols-2">
                                {commands.map(command => (
                                    <button
                                        key={command.id}
                                        type="button"
                                        disabled={disabledCommands.has(command.id)}
                                        onClick={() => onCommand(command.id)}
                                        className="flex min-h-11 items-center justify-between gap-4 border border-(--color-rule) px-3 text-left text-ui-control disabled:cursor-not-allowed disabled:text-(--color-ink-muted) disabled:[&_kbd]:text-(--color-ink-muted)"
                                    >
                                        <span>{t($ => $.commands.items[command.id])}</span>
                                        <kbd
                                            aria-hidden="true"
                                            className="text-ui-caption text-(--color-ink-soft)"
                                        >
                                            {command.shortcut}
                                        </kbd>
                                    </button>
                                ))}
                            </div>
                        </section>
                    )}

                    <section aria-labelledby="command-rooms-title" className="mt-6">
                        <h2
                            id="command-rooms-title"
                            className="text-ui-caption font-medium tracking-[0.14em] text-(--color-ink-soft) uppercase"
                        >
                            {t($ => $.commands.rooms)}
                        </h2>
                        {normalizedQuery && rooms.length > 0 && (
                            <p
                                className="mt-2 text-ui-caption text-(--color-ink-soft)"
                                role="status"
                            >
                                {t($ => $.commands.resultCount, { count: rooms.length })}
                            </p>
                        )}
                        {rooms.length > 0 ? (
                            <div
                                className={`mt-2 grid gap-1 ${normalizedQuery ? '' : 'sm:grid-cols-2'}`}
                            >
                                {rooms.map(item => (
                                    <div
                                        key={item.id}
                                        className={`relative border px-3 py-3 hover:border-(--color-ink) focus-within:outline-2 focus-within:outline-(--color-ink) ${item.id === room ? 'border-(--color-ink)' : 'border-(--color-rule)'}`}
                                    >
                                        <button
                                            type="button"
                                            aria-current={item.id === room ? 'page' : undefined}
                                            aria-describedby={`search-room-${item.id}-description`}
                                            onClick={() => {
                                                onRoom(item.id);
                                                requestClose();
                                            }}
                                            className="block text-left text-ui-control after:absolute after:inset-0"
                                        >
                                            <span className="block font-medium">
                                                <span className="mr-3 tabular text-ui-caption text-(--color-ink-soft)">
                                                    {item.number}
                                                </span>{' '}
                                                {item.title}
                                            </span>
                                        </button>
                                        <span
                                            id={`search-room-${item.id}-description`}
                                            className="mt-1 block text-ui-caption leading-relaxed text-(--color-ink-soft)"
                                        >
                                            {normalizedQuery ? item.concepts : item.blurb}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p
                                className="mt-3 text-ui-control text-(--color-ink-soft)"
                                role="status"
                            >
                                {t($ => $.commands.noResults)}
                            </p>
                        )}
                    </section>
                </div>
            ) : (
                <div className="p-5">
                    <p className="max-w-[62ch] text-ui-control leading-relaxed text-(--color-ink-soft)">
                        {t($ => $.commands.helpIntro)}
                    </p>
                    <dl className="mt-5 divide-y divide-(--color-rule) border-y border-(--color-rule)">
                        {APP_COMMANDS.map(command => (
                            <div
                                key={command.id}
                                className="grid min-h-12 grid-cols-[6rem_1fr] items-center gap-4 py-2"
                            >
                                <dt>
                                    <kbd className="text-ui-meta font-medium">
                                        {command.shortcut}
                                    </kbd>
                                </dt>
                                <dd className="text-ui-control">
                                    {t($ => $.commands.items[command.id])}
                                </dd>
                            </div>
                        ))}
                    </dl>
                </div>
            )}
        </dialog>
    );
}
