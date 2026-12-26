import { createElement, lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { DEFAULT_FACE, FACES, type Face, type FaceId } from './data/library';
import { neighborRoom, parsePlace, placeHash, placeTitle, type AtelierPlace } from './data/place';
import { AtelierShell } from './components/AtelierShell';
import { AtelierWelcome } from './components/AtelierWelcome';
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
    const [navigation, setNavigation] = useState(() => {
        const hasHash = Boolean(window.location.hash);
        const directEntry = new URLSearchParams(window.location.search).get('direct') === '1';
        return {
            place: initialPlace(),
            resume: hasHash ? null : readSessionPlace(),
            welcome: !hasHash && !directEntry,
            record: Boolean(parsePlace(window.location.hash)),
        };
    });
    const [backupRequestId, setBackupRequestId] = useState(0);
    const { room, faceId } = navigation.place;
    const resume = navigation.resume;
    const showWelcome = navigation.welcome;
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
            setNavigation(cur => ({
                ...cur,
                place: next,
                resume: null,
                welcome: false,
                record: true,
            }));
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
            welcome: false,
            record: true,
        }));
    }, []);
    const onFace = useCallback((id: FaceId) => {
        flushPendingWorkspaceWrite();
        setNavigation(current => ({
            place: { ...current.place, faceId: id },
            resume: null,
            welcome: false,
            record: true,
        }));
    }, []);
    const onStep = useCallback((delta: number) => {
        flushPendingWorkspaceWrite();
        setNavigation(current => ({
            place: { ...current.place, room: neighborRoom(current.place.room, delta) },
            resume: null,
            welcome: false,
            record: true,
        }));
    }, []);
    const onPlace = useCallback((place: AtelierPlace) => {
        flushPendingWorkspaceWrite();
        const hash = placeHash(place.room, place.faceId);
        // Save the outgoing page's scroll position before React replaces its content.
        if (window.location.hash !== hash) history.pushState(null, '', hash);
        setNavigation({ place, resume: null, welcome: false, record: true });
    }, []);

    const focusCourseMain = useCallback(() => {
        queueMicrotask(() => {
            const main = document.getElementById('course-content');
            main?.scrollIntoView({ block: 'start' });
            main?.focus({ preventScroll: true });
        });
    }, []);

    const navigateFromWelcome = useCallback(
        (place: AtelierPlace) => {
            flushPendingWorkspaceWrite();
            setNavigation({ place, resume: null, welcome: false, record: true });
            focusCourseMain();
        },
        [focusCourseMain]
    );

    return (
        <AtelierShell
            room={room}
            onRoom={onRoom}
            face={face}
            onFace={onFace}
            onStep={onStep}
            onPlace={onPlace}
            backupRequestId={backupRequestId}
        >
            {showWelcome && (
                <AtelierWelcome
                    faceId={face.id}
                    sessionPlace={resume}
                    onDiscover={() => navigateFromWelcome({ room: 'anatomie', faceId: face.id })}
                    onResume={target => navigateFromWelcome(target)}
                    onDraw={() => navigateFromWelcome({ room: 'ductus', faceId: face.id })}
                    onContinueSpecimen={() => {
                        setNavigation(cur => ({ ...cur, welcome: false, resume: null }));
                        focusCourseMain();
                    }}
                    onOpenBackup={() => setBackupRequestId(n => n + 1)}
                />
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
