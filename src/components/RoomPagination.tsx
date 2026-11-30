import { useTranslation } from 'react-i18next';
import type { FaceId } from '../data/library';
import { placeHash } from '../data/place';
import { ROOMS, type RoomId } from '../rooms/registry';

export function RoomPagination({ room, faceId }: { room: RoomId; faceId: FaceId }) {
    const { t } = useTranslation(['common', 'course']);
    const index = ROOMS.findIndex(item => item.id === room);
    return (
        <nav
            aria-label={t($ => $.navigation.continueCourse)}
            className="grid grid-cols-2 gap-4 border-t border-(--color-rule) bg-(--color-paper-2) px-5 py-6 md:px-8"
        >
            {([-1, 1] as const).map(direction => {
                const next = ROOMS[index + direction];
                if (!next) return null;
                return (
                    <a
                        key={next.id}
                        href={placeHash(next.id, faceId)}
                        className={`studio-card group min-h-11 px-4 py-3 text-ui-control transition-colors hover:border-(--color-ink) ${direction === 1 ? 'col-start-2 text-right' : ''}`}
                    >
                        <span className="block text-[0.75rem] font-medium tracking-[0.12em] text-(--color-ink-muted) uppercase">
                            {direction === -1 ? (
                                <>
                                    <span aria-hidden="true">← </span>
                                    {t($ => $.commands.items.previousRoom)}
                                </>
                            ) : (
                                <>
                                    {t($ => $.commands.items.nextRoom)}
                                    <span aria-hidden="true"> →</span>
                                </>
                            )}
                        </span>{' '}
                        <span className="mt-0.5 block font-medium text-(--color-ink)">
                            <span className="mr-1.5 tabular text-(--color-ink-muted)">
                                {next.num}
                            </span>{' '}
                            {t($ => $.rooms[next.id].title, { ns: 'course' })}
                        </span>
                    </a>
                );
            })}
        </nav>
    );
}
