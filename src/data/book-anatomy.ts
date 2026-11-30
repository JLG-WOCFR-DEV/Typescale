export type BookBinding = 'hardback' | 'paperback';
export type BookView = 'closed' | 'open' | 'exploded';
export type BookFinish = 'natural' | 'sprinkled' | 'stencil' | 'panorama';
export const BOOK_SPREADS = [
    { id: 'halfTitle', folios: [0, 1] },
    { id: 'title', folios: [2, 3] },
    { id: 'contents', folios: [4, 5] },
    { id: 'opening', folios: [8, 9] },
    { id: 'notes', folios: [22, 23] },
    { id: 'figure', folios: [34, 35] },
    { id: 'bibliography', folios: [116, 117] },
    { id: 'index', folios: [126, 127] },
] as const;
export type BookSpreadId = (typeof BOOK_SPREADS)[number]['id'];
export const BOOK_PARTS = [
    { id: 'front', view: 'closed' },
    { id: 'back', view: 'closed' },
    { id: 'spine', view: 'closed' },
    { id: 'joint', view: 'closed' },
    { id: 'head', view: 'closed' },
    { id: 'tail', view: 'closed' },
    { id: 'edge', view: 'closed' },
    { id: 'overhang', view: 'closed', only: 'hardback' },
    { id: 'boards', view: 'exploded', only: 'hardback' },
    { id: 'leaf', view: 'open' },
    { id: 'gathering', view: 'exploded', only: 'hardback' },
    { id: 'block', view: 'exploded' },
    { id: 'endpapers', view: 'exploded', only: 'hardback' },
    { id: 'sewing', view: 'exploded', only: 'hardback' },
    { id: 'glue', view: 'exploded', only: 'paperback' },
    { id: 'finish', view: 'closed' },
] as const;
export type BookPartId = (typeof BOOK_PARTS)[number]['id'];
export function partsForBinding(binding: BookBinding) {
    return BOOK_PARTS.filter(p => !('only' in p) || p.only === binding);
}
export type BookState = {
    binding: BookBinding;
    view: BookView;
    finish: BookFinish;
    fan: number;
    spread: number;
    part: BookPartId;
    yaw: number;
    pitch: number;
    zoom: number;
};
export const INITIAL_BOOK: BookState = {
    binding: 'hardback',
    view: 'closed',
    finish: 'stencil',
    fan: 0,
    spread: 0,
    part: 'front',
    yaw: 0.78,
    pitch: 0.65,
    zoom: 1,
};
export type BookAction =
    | { type: 'binding'; value: BookBinding }
    | { type: 'view'; value: BookView }
    | { type: 'finish'; value: BookFinish }
    | { type: 'fan'; value: number }
    | { type: 'spread'; value: number }
    | { type: 'part'; value: BookPartId }
    | { type: 'orbit'; yaw: number; pitch: number }
    | { type: 'zoom'; value: number }
    | { type: 'reset' };
const clamp = (n: number, low: number, high: number) => Math.max(low, Math.min(high, n));
export function bookReducer(state: BookState, action: BookAction): BookState {
    switch (action.type) {
        case 'binding':
            return {
                ...state,
                binding: action.value,
                ...(!partsForBinding(action.value).some(p => p.id === state.part)
                    ? { view: 'exploded' as const, pitch: 0.4 }
                    : {}),
                part: partsForBinding(action.value).some(p => p.id === state.part)
                    ? state.part
                    : 'block',
            };
        case 'view':
            return {
                ...state,
                view: action.value,
                part:
                    action.value === 'open'
                        ? 'leaf'
                        : action.value === 'exploded'
                          ? 'block'
                          : 'front',
                pitch: action.value === 'exploded' ? 0.4 : 0.65,
            };
        case 'fan':
            return {
                ...state,
                fan: clamp(action.value, 0, 1),
                part: 'finish',
                view: 'closed',
                yaw: 1.15,
                pitch: 0.28,
            };
        case 'finish':
            return {
                ...state,
                finish: action.value,
                part: 'finish',
                view: 'closed',
                yaw: 0.9,
                pitch: 0.55,
            };
        case 'spread':
            return {
                ...state,
                spread: clamp(Math.round(action.value), 0, BOOK_SPREADS.length - 1),
                view: 'open',
                part: 'leaf',
            };
        case 'part': {
            const part = partsForBinding(state.binding).find(p => p.id === action.value);
            if (!part) return state;
            return {
                ...state,
                part: part.id,
                view: part.view,
                yaw:
                    part.id === 'head'
                        ? Math.PI
                        : part.id === 'spine' || part.id === 'joint' || part.id === 'sewing'
                          ? -1.1
                          : part.id === 'edge' || part.id === 'finish'
                            ? 0.95
                            : -0.52,
                pitch:
                    part.view === 'exploded'
                        ? 0.22
                        : part.id === 'back'
                          ? -0.65
                          : ['head', 'tail', 'edge', 'finish'].includes(part.id)
                            ? 0.3
                            : 0.65,
            };
        }
        case 'orbit':
            return {
                ...state,
                yaw: state.yaw + action.yaw,
                pitch: clamp(state.pitch + action.pitch, -1.15, 1.35),
            };
        case 'zoom':
            return { ...state, zoom: clamp(action.value, 0.7, 1.65) };
        case 'reset':
            return { ...INITIAL_BOOK, binding: state.binding, finish: state.finish };
    }
}
