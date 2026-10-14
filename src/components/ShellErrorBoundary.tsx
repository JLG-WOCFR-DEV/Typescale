import { Component, createRef, type ErrorInfo, type ReactNode } from 'react';
import { i18n } from '../i18n/config';

type ShellErrorBoundaryState = { error: Error | null };

/** Last resort around the whole atelier; rooms keep their own RoomErrorBoundary. */
export class ShellErrorBoundary extends Component<
    { children: ReactNode },
    ShellErrorBoundaryState
> {
    state: ShellErrorBoundaryState = { error: null };
    private readonly alertRef = createRef<HTMLElement>();

    static getDerivedStateFromError(error: Error): ShellErrorBoundaryState {
        return { error };
    }

    componentDidCatch(error: Error, info: ErrorInfo) {
        console.error('Atelier shell rendering failed', error, info.componentStack);
        this.alertRef.current?.focus();
    }

    render() {
        if (!this.state.error) return this.props.children;
        const t = i18n.getFixedT(null, 'common');
        return (
            <main className="min-h-screen bg-(--color-paper) text-(--color-ink)">
                <section
                    ref={this.alertRef}
                    tabIndex={-1}
                    role="alert"
                    aria-labelledby="shell-error-title"
                    className="m-6 max-w-[42rem] border border-(--color-proof) p-6 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-proof)"
                >
                    <h1 id="shell-error-title" className="text-xl leading-tight">
                        {t($ => $.app.shellErrorTitle)}
                    </h1>
                    <p className="mt-3 text-ui-control leading-relaxed text-(--color-ink-soft)">
                        {t($ => $.app.shellErrorMessage)}
                    </p>
                    <button
                        type="button"
                        onClick={() => window.location.reload()}
                        className="mt-5 min-h-11 border border-(--color-ink) px-4 text-ui-control"
                    >
                        {t($ => $.app.reloadApp)}
                    </button>
                </section>
            </main>
        );
    }
}
