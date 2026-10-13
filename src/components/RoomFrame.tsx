import type { CSSProperties, ReactNode, Ref } from 'react';
import type { Face } from '../data/library';
import { SubstituteBanner } from './SubstituteBanner';

function cx(...classes: Array<string | undefined>): string {
    return classes.filter(Boolean).join(' ');
}

export function RoomFrame({ face, children }: { face: Face; children: ReactNode }) {
    return (
        <div>
            <SubstituteBanner face={face} />
            <div className="grid min-h-[calc(100vh-2.5rem)] grid-cols-1 lg:grid-cols-[minmax(0,1.2fr)_minmax(18rem,0.8fr)]">
                {children}
            </div>
        </div>
    );
}

export function RoomStage({
    children,
    className,
    style,
}: {
    children: ReactNode;
    className?: string;
    style?: CSSProperties;
}) {
    return (
        <section className={cx('relative flex min-h-[70vh] flex-col', className)} style={style}>
            {children}
        </section>
    );
}

export function RoomAside({ children, className }: { children: ReactNode; className?: string }) {
    return (
        <aside
            className={cx(
                'flex flex-col border-t border-(--color-rule) lg:border-t-0 lg:border-l',
                className
            )}
        >
            {children}
        </aside>
    );
}

export function RoomHeader({
    title,
    label,
    titleClassName,
    labelClassName,
    titleRef,
}: {
    title: ReactNode;
    label: ReactNode;
    titleClassName?: string;
    labelClassName?: string;
    titleRef?: Ref<HTMLHeadingElement>;
}) {
    return (
        <div className="flex flex-wrap items-baseline justify-between gap-4 px-8 pt-8">
            <h1
                ref={titleRef}
                tabIndex={titleRef ? -1 : undefined}
                className={cx(
                    'max-w-[18ch] text-[clamp(1.75rem,3vw,2.35rem)] leading-[1.15] tracking-[-0.03em]',
                    titleClassName
                )}
            >
                {title}
            </h1>
            <p
                className={cx(
                    'text-ui-caption tracking-[0.16em] text-(--color-ink-soft) uppercase',
                    labelClassName
                )}
            >
                {label}
            </p>
        </div>
    );
}
