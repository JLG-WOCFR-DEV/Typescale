import { moveSelection } from './move-selection';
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
            onKeyDown={moveSelection}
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
