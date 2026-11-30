import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useFirstScreenFit } from './useFirstScreenFit';

/** The sheet keeps its typography and line breaks while the fitted preview scales. */
export function FitProof({ children }: { children: ReactNode }) {
    const { i18n } = useTranslation();
    const en = i18n.resolvedLanguage?.startsWith('en');
    const root = useFirstScreenFit('.proof-fit-frame', '.proof-fit-controls');
    const sheet = useRef<HTMLDivElement>(null);
    const frame = useRef<HTMLDivElement>(null);
    const [fit, setFit] = useState(true);
    const [layout, setLayout] = useState({ height: 0, scale: 1 });
    useLayoutEffect(() => {
        const content = sheet.current,
            container = frame.current;
        if (!content || !container) return;
        const measure = () => {
            const height = content.offsetHeight;
            if (!height) return;
            const available = container.clientHeight;
            const scale = Math.min(1, available / height);
            setLayout(previous =>
                previous.height === height && previous.scale === scale
                    ? previous
                    : { height, scale }
            );
        };
        const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null;
        observer?.observe(content);
        observer?.observe(container);
        measure();
        window.addEventListener('resize', measure);
        return () => {
            observer?.disconnect();
            window.removeEventListener('resize', measure);
        };
    }, []);
    const scale = fit ? layout.scale : 1;
    return (
        <div ref={root} className="min-w-0 px-4 py-3">
            <div ref={frame} className="proof-fit-frame">
                <div style={{ height: layout.height ? layout.height * scale : undefined }}>
                    <div
                        ref={sheet}
                        style={{ transform: 'scale(' + scale + ')', transformOrigin: 'top center' }}
                    >
                        {children}
                    </div>
                </div>
            </div>
            <div className="proof-fit-controls">
                <button type="button" aria-pressed={fit} onClick={() => setFit(true)}>
                    {en ? 'Fit page' : 'Ajuster la page'}
                </button>
                <button type="button" aria-pressed={!fit} onClick={() => setFit(false)}>
                    100 %
                </button>
            </div>
        </div>
    );
}
