import { createElement, lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FACES, type Face, type FaceId } from './data/library';
import { neighborRoom, parsePlace, placeHash, placeTitle, type AtelierPlace } from './data/place';
import { AtelierShell } from './components/AtelierShell';
import { RoomErrorBoundary } from './components/RoomErrorBoundary';
import { ROOM_BY_ID, ROOMS, type RoomComponent, type RoomId } from './rooms/registry';
import { italicFileId } from './data/font-files';
import { retryFaceOutline } from './lib/font-outline';
import { useCourseFonts } from './lib/course-fonts';
import { referenceFace, useReferenceFonts } from './lib/reference-fonts';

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
            faceId: FACES[0].id,
        }
    );
}

export function App() {
    const { t, i18n } = useTranslation(['common', 'course']);
    const [{ room, faceId }, setPlace] = useState(initialPlace);
    const [roomAttempts, setRoomAttempts] = useState<Partial<Record<RoomId, number>>>({});
    const { fonts } = useReferenceFonts();
    useCourseFonts(room, faceId);
    const face = useMemo(
        () => referenceFace(FACES.find(f => f.id === faceId) ?? FACES[0], fonts),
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
        const onHash = () => {
            const next = parsePlace(window.location.hash);
            if (!next) return;
            setPlace(cur => (cur.room === next.room && cur.faceId === next.faceId ? cur : next));
        };
        window.addEventListener('hashchange', onHash);
        window.addEventListener('popstate', onHash);
        return () => {
            window.removeEventListener('hashchange', onHash);
            window.removeEventListener('popstate', onHash);
        };
    }, []);

    const onRoom = useCallback((id: RoomId) => {
        setPlace(p => ({ ...p, room: id }));
    }, []);
    const onFace = useCallback((id: FaceId) => {
        setPlace(p => ({ ...p, faceId: id }));
    }, []);
    const onStep = useCallback((delta: number) => {
        setPlace(p => ({ ...p, room: neighborRoom(p.room, delta) }));
    }, []);

    return (
        <AtelierShell room={room} onRoom={onRoom} face={face} onFace={onFace} onStep={onStep}>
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
                    <RoomView key={roomRenderKey} room={room} face={face} attempt={roomAttempt} />
                </Suspense>
            </RoomErrorBoundary>
        </AtelierShell>
    );
}

function RoomView({ room, face, attempt }: { room: RoomId; face: Face; attempt: number }) {
    return createElement(roomComponent(room, attempt), { face });
}
