import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { FaceId } from '../data/library';
import { placeHash } from '../data/place';
import { ROOMS, ROOM_BY_ID, type RoomId } from '../rooms/registry';

export function RoomLink({
    room,
    faceId,
    children,
}: {
    room: RoomId;
    faceId: FaceId;
    children?: string;
}) {
    const { t } = useTranslation('course');
    const title = t($ => $.rooms[room].title);
    return (
        <a
            href={placeHash(room, faceId)}
            aria-label={children ? `${children} · ${title}` : undefined}
            className="inline-flex min-h-11 items-center underline decoration-(--color-rule) underline-offset-4 hover:decoration-current"
        >
            {children ?? `${ROOM_BY_ID[room].num} ${title}`}
        </a>
    );
}

/** Link the numbered room references already present in the FR/EN course copy. */
export function RoomReferences({ children, faceId }: { children: string; faceId: FaceId }) {
    const parts: ReactNode[] = [];
    let offset = 0;
    for (const match of children.matchAll(/\b(?:salle|room)\s+(\d{2})\b/gi)) {
        const room = ROOMS.find(item => item.num === match[1]);
        if (!room) continue;
        parts.push(children.slice(offset, match.index));
        parts.push(
            <RoomLink key={`${room.id}:${match.index}`} room={room.id} faceId={faceId}>
                {match[0]}
            </RoomLink>
        );
        offset = match.index + match[0].length;
    }
    parts.push(children.slice(offset));
    return <>{parts}</>;
}
