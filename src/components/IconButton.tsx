import {
    useEffect,
    useId,
    useRef,
    useState,
    useSyncExternalStore,
    type ComponentProps,
} from 'react';
import { UiIcon, type UiIconName } from './UiIcon';

type Props = Omit<ComponentProps<'button'>, 'children' | 'aria-label' | 'title'> & {
    icon: UiIconName;
    label: string;
};

// All icon actions share one tooltip owner, including actions inside native dialogs.
const tooltipListeners = new Set<() => void>();
let tooltipOwner: string | null = null;
function subscribeTooltip(listener: () => void) {
    if (tooltipListeners.size === 0)
        window.addEventListener('keydown', dismissTooltipOnEscape, true);
    tooltipListeners.add(listener);
    return () => {
        tooltipListeners.delete(listener);
        if (tooltipListeners.size === 0)
            window.removeEventListener('keydown', dismissTooltipOnEscape, true);
    };
}
function getTooltipOwner() {
    return tooltipOwner;
}
function getServerTooltipOwner() {
    return null;
}
function claimTooltip(id: string | null) {
    if (tooltipOwner === id) return;
    tooltipOwner = id;
    for (const listener of tooltipListeners) listener();
}
function dismissTooltipOnEscape(event: KeyboardEvent) {
    if (event.key === 'Escape') claimTooltip(null);
}
function releaseTooltip(id: string) {
    if (tooltipOwner === id) claimTooltip(null);
}

export function IconButton({
    icon,
    label,
    className = '',
    onClick,
    onFocus,
    onBlur,
    onPointerEnter,
    onPointerLeave,
    onKeyDownCapture,
    ...props
}: Props) {
    const id = useId();
    const activeTooltip = useSyncExternalStore(
        subscribeTooltip,
        getTooltipOwner,
        getServerTooltipOwner
    );
    const [position, setPosition] = useState<{ left: number; top: number; above: boolean } | null>(
        null
    );
    const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
    useEffect(
        () => () => {
            if (hideTimer.current) clearTimeout(hideTimer.current);
            releaseTooltip(id);
        },
        [id]
    );
    function reveal(button: HTMLButtonElement) {
        if (hideTimer.current) clearTimeout(hideTimer.current);
        claimTooltip(id);
        const rect = button.getBoundingClientRect();
        const above = rect.top > 64;
        setPosition({
            left: Math.max(8, Math.min(rect.left, window.innerWidth - 248)),
            top: above ? rect.top - 8 : rect.bottom + 8,
            above,
        });
    }
    return (
        <button
            {...props}
            type={props.type ?? 'button'}
            aria-label={label}
            className={`icon-button ${className}`}
            onFocus={event => {
                reveal(event.currentTarget);
                onFocus?.(event);
            }}
            onBlur={event => {
                setPosition(null);
                releaseTooltip(id);
                onBlur?.(event);
            }}
            onPointerEnter={event => {
                if (event.pointerType !== 'touch') reveal(event.currentTarget);
                onPointerEnter?.(event);
            }}
            onPointerLeave={event => {
                if (document.activeElement !== event.currentTarget) {
                    hideTimer.current = setTimeout(() => {
                        setPosition(null);
                        releaseTooltip(id);
                    }, 150);
                }
                onPointerLeave?.(event);
            }}
            onKeyDownCapture={event => {
                if (event.key === 'Escape' && position) {
                    setPosition(null);
                    claimTooltip(null);
                }
                onKeyDownCapture?.(event);
            }}
            onClick={event => {
                setPosition(null);
                releaseTooltip(id);
                onClick?.(event);
            }}
        >
            <UiIcon name={icon} />
            {position && activeTooltip === id && (
                <span
                    role="tooltip"
                    className="icon-tooltip"
                    style={{
                        left: position.left,
                        top: position.top,
                        transform: position.above ? 'translateY(-100%)' : undefined,
                    }}
                    onPointerEnter={event => {
                        if (hideTimer.current) clearTimeout(hideTimer.current);
                        event.stopPropagation();
                    }}
                >
                    {label}
                </span>
            )}
        </button>
    );
}
