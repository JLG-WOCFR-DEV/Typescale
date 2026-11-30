import { bookEdgeUrl } from '../lib/book-edge-art';
import type { BookCopy } from '../lib/book-pages';
import { BOOK_SPREADS, type BookState, type BookPartId } from '../data/book-anatomy';
export function BookDiagram({ state, copy }: { state: BookState; copy: BookCopy }) {
    const hard = state.binding === 'hardback',
        closed = state.view === 'closed',
        open = state.view === 'open';
    const fraction = BOOK_SPREADS[state.spread].folios[0] / 128;
    const anchors: Record<BookPartId, [number, number]> = {
        front: [260, 145],
        back: [260, 145],
        spine: [137, 145],
        joint: [154, 145],
        head: [265, 52],
        tail: [265, 254],
        edge: [398, 145],
        overhang: [388, 230],
        finish: [398, 178],
        boards: [360, 35],
        block: hard ? [395, 196] : [395, 134],
        endpapers: [370, 83],
        gathering: [370, 130],
        sewing: [48, 130],
        glue: [114, 134],
        leaf: [350, 120],
    };
    const [x, y] = anchors[state.part];
    return (
        <figure className="book-diagram">
            <svg
                viewBox="0 0 520 300"
                role="img"
                aria-label={copy.bindings[state.binding] + ' — ' + copy.views[state.view]}
            >
                <title>{copy.partsCopy[state.part][0]}</title>
                <desc>{copy.partsCopy[state.part][1]}</desc>
                <g fill="var(--color-paper-2)" stroke="currentColor" strokeWidth="1.5">
                    {closed ? (
                        <>
                            <rect x="140" y="48" width="260" height="210" />
                            <path d="M150 48V258M157 48V258M390 53V253H157" fill="none" />
                            <path d="M400 56H409V250H400" fill="none" />
                            {hard && (
                                <path d="M133 48Q120 150 133 258" fill="none" strokeWidth="3" />
                            )}
                        </>
                    ) : open ? (
                        <>
                            <path d="M72 242H448" strokeWidth={hard ? 7 : 2} />
                            <rect
                                x="80"
                                y={230 - 40 * fraction}
                                width="173"
                                height={Math.max(0.5, 40 * fraction)}
                            />
                            <rect
                                x="267"
                                y={230 - 40 * (1 - fraction)}
                                width="173"
                                height={40 * (1 - fraction)}
                            />
                            <path d="M80 75Q180 45 260 88Q340 45 440 75V222Q340 192 260 235Q180 192 80 222Z" />
                            <path d="M260 88V235" fill="none" />
                        </>
                    ) : hard ? (
                        <>
                            <path d="M90 35H425M90 273H425" strokeWidth="10" />
                            <path
                                d="M105 75H415M415 89H112Q96 89 105 75M105 246H415M415 257H112Q96 257 105 246"
                                fill="none"
                            />
                            <rect x="110" y="172" width="305" height="49" />
                            {[0, 1, 2, 3].map(i => (
                                <path
                                    key={i}
                                    d={
                                        'M415 ' +
                                        (158 + i * 2) +
                                        'H115Q' +
                                        (88 - i * 3) +
                                        ' 142 115 ' +
                                        (134 - i * 4) +
                                        'L415 ' +
                                        (113 - i * 9)
                                    }
                                    fill="none"
                                />
                            ))}
                            <path
                                d="M106 120C87 120 87 144 106 144S126 132 106 132V154"
                                stroke="var(--color-proof-text)"
                                fill="none"
                            />
                        </>
                    ) : (
                        <>
                            <path
                                d="M62 251Q130 228 225 244H286Q380 228 456 251"
                                fill="none"
                                strokeWidth="3"
                            />
                            <path d="M225 244V233M286 244V233" fill="none" />
                            <rect x="125" y="105" width="290" height="58" />
                            <path
                                d="M114 105V163"
                                stroke="var(--color-proof-text)"
                                strokeWidth="5"
                            />
                        </>
                    )}
                    {closed && (
                        <svg
                            x="399"
                            y="56"
                            width={11 + state.fan * 42}
                            height="194"
                            viewBox="0 0 128 614"
                            preserveAspectRatio="none"
                            overflow="hidden"
                        >
                            <g transform="translate(128 0) rotate(90)">
                                <image
                                    x="-461"
                                    width="1536"
                                    height="128"
                                    href={bookEdgeUrl(state.finish)}
                                    preserveAspectRatio="none"
                                />
                                {Array.from({ length: 11 }, (_, i) => (
                                    <line
                                        key={i}
                                        x1="0"
                                        x2="614"
                                        y1={((i + 1) * 128) / 12}
                                        y2={((i + 1) * 128) / 12}
                                        stroke="var(--color-paper)"
                                        strokeWidth={state.fan * 3}
                                    />
                                ))}
                            </g>
                        </svg>
                    )}
                </g>
                <g aria-hidden="true" stroke="var(--color-proof-text)" strokeWidth="2">
                    {state.part === 'sewing' && <path d="M67 130H87" fill="none" />}
                    <circle cx={x} cy={y} r="19" fill="var(--color-paper)" />
                    <path
                        d={
                            'M' +
                            (x - 27) +
                            ' ' +
                            y +
                            'h7M' +
                            (x + 20) +
                            ' ' +
                            y +
                            'h7M' +
                            x +
                            ' ' +
                            (y - 27) +
                            'v7M' +
                            x +
                            ' ' +
                            (y + 20) +
                            'v7'
                        }
                    />
                    <text
                        x={x}
                        y={y + 6}
                        textAnchor="middle"
                        fill="var(--color-proof-text)"
                        stroke="none"
                        fontSize="18"
                    >
                        1
                    </text>
                </g>
            </svg>
            <figcaption>
                {copy.bindings[state.binding]} · {copy.diagramViews[state.view]} ·{' '}
                {copy.finishes[state.finish]}
            </figcaption>
            <p className="book-diagram-key">1. {copy.partsCopy[state.part][0]}</p>
        </figure>
    );
}
