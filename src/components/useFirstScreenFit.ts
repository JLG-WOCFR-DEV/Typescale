import { useLayoutEffect, useRef } from 'react';

/** Fit the stage and its controls below the content that precedes them on a wide screen. */
export function useFirstScreenFit(
    stageSelector: string,
    controlsSelector: string,
    onHeight?: (height: number) => void
) {
    const root = useRef<HTMLDivElement>(null);
    useLayoutEffect(() => {
        const group = root.current;
        const stage = group?.querySelector<HTMLElement | SVGSVGElement>(stageSelector);
        const controls = group?.querySelector(controlsSelector);
        if (!group || !stage || !controls) return;

        const wide = window.matchMedia?.('(min-width: 80rem) and (min-aspect-ratio: 2/1)');
        const measure = () => {
            if (!wide?.matches) {
                stage.style.removeProperty('--first-screen-height');
                onHeight?.(Infinity);
                return;
            }
            const bounds = stage.getBoundingClientRect();
            const controlsBelow = controls.getBoundingClientRect().bottom - bounds.bottom;
            // Document coordinates keep the stage stable while the reader scrolls.
            const origin = stage === controls ? group.getBoundingClientRect() : bounds;
            const top = origin.top + window.scrollY;
            const available = Math.max(
                192,
                Math.floor(window.innerHeight - top - controlsBelow - 12)
            );
            stage.style.setProperty('--first-screen-height', available + 'px');
            onHeight?.(available);
        };
        measure();
        const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
        observer?.observe(controls);
        // A heading, toolbar or notice above the stage can wrap without a window resize.
        for (
            let node: Element | null = stage;
            node && node !== document.body;
            node = node.parentElement
        ) {
            for (
                let sibling = node.previousElementSibling;
                sibling;
                sibling = sibling.previousElementSibling
            ) {
                observer?.observe(sibling);
            }
        }
        for (
            let sibling = stage.nextElementSibling;
            sibling;
            sibling = sibling.nextElementSibling
        ) {
            observer?.observe(sibling);
            if (sibling === controls) break;
        }
        window.addEventListener('resize', measure);
        document.fonts?.addEventListener('loadingdone', measure);
        return () => {
            observer?.disconnect();
            window.removeEventListener('resize', measure);
            document.fonts?.removeEventListener('loadingdone', measure);
            stage.style.removeProperty('--first-screen-height');
        };
    }, [stageSelector, controlsSelector, onHeight]);
    return root;
}
