import type { CSSProperties, ReactNode } from 'react';

export interface SelectionOption {
    id: string;
    label: ReactNode;
    accessibleLabel?: string;
    disabled?: boolean;
    title?: string;
}

interface SelectionGroupProps {
    label: string;
    selectedId: string;
    options: readonly SelectionOption[];
    onSelect: (id: string) => void;
    className?: string;
    buttonClassName?: string | ((option: SelectionOption, selected: boolean) => string);
    buttonStyle?: (option: SelectionOption, selected: boolean) => CSSProperties | undefined;
    orientation?: 'horizontal' | 'vertical';
}

const ARROW_KEYS = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']);

/**
 * Groupe de choix exclusif affiché comme des boutons. Les flèches déplacent et
 * activent la sélection, comme dans un groupe de boutons radio natif.
 */
export function SelectionGroup({
    label,
    selectedId,
    options,
    onSelect,
    className,
    buttonClassName,
    buttonStyle,
    orientation = 'horizontal',
}: SelectionGroupProps) {
    const firstEnabled = options.find(option => !option.disabled)?.id;
    const hasEnabledSelection = options.some(
        option => option.id === selectedId && !option.disabled
    );

    return (
        <div
            role="radiogroup"
            aria-label={label}
            aria-orientation={orientation}
            tabIndex={-1}
            className={`selection-group ${className ?? ''}`}
            onKeyDown={event => {
                if (!ARROW_KEYS.has(event.key) && event.key !== 'Home' && event.key !== 'End') {
                    return;
                }

                const buttons = Array.from(
                    event.currentTarget.querySelectorAll<HTMLButtonElement>(
                        '[role="radio"]:not(:disabled)'
                    )
                );
                if (!buttons.length) return;

                const current = buttons.indexOf(event.target as HTMLButtonElement);
                const forward = event.key === 'ArrowRight' || event.key === 'ArrowDown';
                const nextIndex =
                    event.key === 'Home'
                        ? 0
                        : event.key === 'End'
                          ? buttons.length - 1
                          : forward
                            ? (Math.max(current, -1) + 1) % buttons.length
                            : (current <= 0 ? buttons.length : current) - 1;
                const next = buttons[nextIndex];

                event.preventDefault();
                event.stopPropagation();
                next.focus();
                next.click();
            }}
        >
            {options.map(option => {
                const selected = option.id === selectedId;
                const classes =
                    typeof buttonClassName === 'function'
                        ? buttonClassName(option, selected)
                        : buttonClassName;

                return (
                    <button
                        key={option.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        aria-label={option.accessibleLabel}
                        tabIndex={
                            (selected && !option.disabled) ||
                            (!hasEnabledSelection && option.id === firstEnabled)
                                ? 0
                                : -1
                        }
                        disabled={option.disabled}
                        title={option.title}
                        className={classes}
                        style={buttonStyle?.(option, selected)}
                        onClick={() => onSelect(option.id)}
                    >
                        {option.label}
                    </button>
                );
            })}
        </div>
    );
}
