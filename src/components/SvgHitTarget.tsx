type Props = {
    x: number;
    y: number;
    width: number;
    height: number;
    label: string;
    selected: boolean;
    onActivate: () => void;
};

export function SvgHitTarget({ x, y, width, height, label, selected, onActivate }: Props) {
    return (
        <rect
            x={x}
            y={y}
            width={width}
            height={height}
            fill="transparent"
            className="cursor-pointer"
            role="button"
            tabIndex={0}
            aria-label={label}
            aria-pressed={selected}
            onClick={onActivate}
            onKeyDown={event => {
                if (event.key !== 'Enter' && event.key !== ' ') return;
                event.preventDefault();
                onActivate();
            }}
        />
    );
}
