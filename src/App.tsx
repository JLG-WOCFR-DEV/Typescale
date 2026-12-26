import { createElement, lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { DEFAULT_FACE, FACES, type Face, type FaceId } from './data/library';
import { neighborRoom, parsePlace, placeHash, placeTitle, type AtelierPlace } from './data/place';
import { AtelierShell } from './components/AtelierShell';
import { RoomErrorBoundary } from './components/RoomErrorBoundary';
import { ROOM_BY_ID, ROOMS, type RoomComponent, type RoomId } from './rooms/registry';
import { italicFileId } from './data/font-files';
import { retryFaceOutline } from './lib/font-outline';
import { flushPendingWorkspaceWrite } from './lib/project-workspace';
import { useCourseFonts } from './lib/course-fonts';
import { referenceFace, useReferenceFonts } from './lib/reference-fonts';
import { readSessionPlace, saveSessionPlace } from './lib/session-place';

function lazyRoom(loader: (typeof ROOMS)[number]['load']) {
    return lazy(async () => ({ default: await loader() }));
}

const ROOM_COMPONENTS = new Map<string, ReturnType<typeof lazy<RoomComponent>>>();

function roomComponent(room: RoomId, attempt: number) {
    const key = `${room}:${attempt}`;
    const cached = ROOM_COMPONENTS.get(key);
    if (cached) return cached;
    const component = lazyRoom(ROOM_BY_ID[room].load);
    ROOM_COMPONENTS.set(key, component);
    return component;
}

function initialPlace(): AtelierPlace {
    return (
        parsePlace(window.location.hash) ?? {
            room: 'specimen',
            faceId: DEFAULT_FACE.id,
        }
    );
}

export function App() {
    const { t, i18n } = useTranslation(['common', 'course']);
    const [navigation, setNavigation] = useState(() => ({
        place: initialPlace(),
        resume: window.location.hash ? null : readSessionPlace(),
        record: Boolean(parsePlace(window.location.hash)),
    }));
    const { room, faceId } = navigation.place;
    const resume = navigation.resume;
    const [roomAttempts, setRoomAttempts] = useState<Partial<Record<RoomId, number>>>({});
    const { fonts } = useReferenceFonts();
    useCourseFonts(room, faceId);
    const face = useMemo(
        () => referenceFace(FACES.find(f => f.id === faceId) ?? DEFAULT_FACE, fonts),
        [faceId, fonts]
    );
    const roomAttempt = roomAttempts[room] ?? 0;
    const roomRenderKey = `${room}:${face.id}:${roomAttempt}`;

    useEffect(() => {
        const hash = placeHash(room, face.id);
        if (window.location.hash !== hash) {
            if (!window.location.hash) history.replaceState(null, '', hash);
            else history.pushState(null, '', hash);
        }
        const roomTitle = t($ => $.rooms[room].title, { ns: 'course' });
        document.title = placeTitle(
            room,
            roomTitle,
            t($ => $.brand.eyebrow)
        );
        const description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
        if (description) description.content = t($ => $.app.description);
        const resolvedLanguage = i18n.resolvedLanguage ?? i18n.language;
        document.documentElement.lang =
            resolvedLanguage.toLowerCase() === 'en-xa'
                ? 'en-XA'
                : resolvedLanguage.startsWith('en')
                  ? 'en'
                  : 'fr';
    }, [face.id, i18n.language, i18n.resolvedLanguage, room, t]);

    useEffect(() => {
        if (navigation.record) saveSessionPlace(navigation.place);
    }, [navigation.place, navigation.record]);

    useEffect(() => {
        const onHash = () => {
            const next = parsePlace(window.location.hash);
            if (!next) return;
            flushPendingWorkspaceWrite();
            setNavigation(cur => ({ ...cur, place: next, resume: null, record: true }));
        };
        window.addEventListener('hashchange', onHash);
        window.addEventListener('popstate', onHash);
        return () => {
            window.removeEventListener('hashchange', onHash);
            window.removeEventListener('popstate', onHash);
        };
    }, []);

    const onRoom = useCallback((id: RoomId) => {
        flushPendingWorkspaceWrite();
        setNavigation(current => ({
            place: { ...current.place, room: id },
            resume: null,
            record: true,
        }));
    }, []);
    const onFace = useCallback((id: FaceId) => {
        flushPendingWorkspaceWrite();
        setNavigation(current => ({
            place: { ...current.place, faceId: id },
            resume: null,
            record: true,
        }));
    }, []);
    const onStep = useCallback((delta: number) => {
        flushPendingWorkspaceWrite();
        setNavigation(current => ({
            place: { ...current.place, room: neighborRoom(current.place.room, delta) },
            resume: null,
            record: true,
        }));
    }, []);
    const onPlace = useCallback((place: AtelierPlace) => {
        flushPendingWorkspaceWrite();
        const hash = placeHash(place.room, place.faceId);
        // Save the outgoing page's scroll position before React replaces its content.
        if (window.location.hash !== hash) history.pushState(null, '', hash);
        setNavigation({ place, resume: null, record: true });
    }, []);

    return (
        <AtelierShell
            room={room}
            onRoom={onRoom}
            face={face}
            onFace={onFace}
            onStep={onStep}
            onPlace={onPlace}
        >
            {resume && (
                <div className="border-b border-(--color-rule) px-4 py-3 sm:px-8">
                    <button
                        type="button"
                        className="min-h-11 border border-(--color-ink) px-4 py-2 text-left text-ui-control"
                        onClick={() => {
                            setNavigation({ place: resume, resume: null, record: true });
                            queueMicrotask(() => {
                                const main = document.getElementById('course-content');
                                main?.scrollIntoView({ block: 'start' });
                                main?.focus({ preventScroll: true });
                            });
                        }}
                    >
                        <span className="block font-medium">{t($ => $.resume.action)}</span>
                        <span className="block text-(--color-ink-soft)">
                            {t($ => $.resume.target, {
                                number: ROOM_BY_ID[resume.room].num,
                                room: t($ => $.rooms[resume.room].title, { ns: 'course' }),
                                face: t($ => $.faces[resume.faceId].name, { ns: 'course' }),
                            })}
                        </span>
                    </button>
                </div>
            )}
            <RoomErrorBoundary
                resetKey={roomRenderKey}
                title={t($ => $.app.roomErrorTitle)}
                message={t($ => $.app.roomErrorMessage)}
                retryLabel={t($ => $.app.retryRoom)}
                reloadLabel={t($ => $.app.reloadApp)}
                onRetry={() => {
                    retryFaceOutline(face.id);
                    const italic = italicFileId(face.id);
                    if (italic) retryFaceOutline(italic);
                    setRoomAttempts(attempts => ({
                        ...attempts,
                        [room]: (attempts[room] ?? 0) + 1,
                    }));
                }}
            >
                <Suspense
                    fallback={
                        <p
                            className="p-8 text-ui-control text-(--color-ink-muted)"
                            role="status"
                            aria-live="polite"
                        >
                            {t($ => $.app.loadingRoom)}
                        </p>
                    }
                >
                    <RoomView
                        key={room === 'specimen' ? `${room}:${roomAttempt}` : roomRenderKey}
                        room={room}
                        face={face}
                        attempt={roomAttempt}
                        onFace={onFace}
                    />
                </Suspense>
            </RoomErrorBoundary>
        </AtelierShell>
    );
}

function RoomView({
    room,
    face,
    attempt,
    onFace,
}: {
    room: RoomId;
    face: Face;
    attempt: number;
    onFace: (id: FaceId) => void;
}) {
    return createElement(roomComponent(room, attempt), { face, onFace });
}
