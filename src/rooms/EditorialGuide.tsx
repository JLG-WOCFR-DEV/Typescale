import { EDITORIAL_ROOMS, type EditorialRoom } from '../data/editorial-workshop';
import type { Face } from '../data/library';
import { placeHash } from '../data/place';
import { useEditorialCopy, type useEditorialWorkshop } from '../lib/use-editorial-workshop';

export function EditorialGuide({
    face,
    room,
    workshop,
}: {
    face: Face;
    room: EditorialRoom;
    workshop: ReturnType<typeof useEditorialWorkshop>;
}) {
    const { copy, t } = useEditorialCopy();
    const count = EDITORIAL_ROOMS.filter(step => workshop.guide[step]).length;
    return (
        <details className="editorial-guide">
            <summary>
                {copy.guide.title}
                <span>{t($ => $.editorialWorkshop.guide.progress, { count, total: 3 })}</span>
            </summary>
            <p>{copy.guide.brief}</p>
            <ol>
                {EDITORIAL_ROOMS.map(step => (
                    <li key={step} aria-current={step === room ? 'step' : undefined}>
                        <h2>{copy.rooms[step].label}</h2>
                        <p>{copy.guide.steps[step].task}</p>
                        <p className="editorial-guide-check">{copy.guide.steps[step].check}</p>
                        <label>
                            <input
                                type="checkbox"
                                checked={workshop.guide[step]}
                                disabled={workshop.draft.unavailableReason !== null}
                                onChange={event =>
                                    workshop.update(`guide.${step}.completed`, event.target.checked)
                                }
                            />
                            {copy.guide.steps[step].complete}
                        </label>
                        <a
                            href={placeHash(step, face.id)}
                            aria-current={step === room ? 'page' : undefined}
                        >
                            {copy.guide.steps[step].open}
                        </a>
                    </li>
                ))}
            </ol>
            <p className="text-ui-caption">{copy.guide.declared}</p>
        </details>
    );
}
