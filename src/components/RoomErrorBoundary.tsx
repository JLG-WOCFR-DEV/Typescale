import { Component, createRef, type ErrorInfo, type ReactNode } from 'react';

type RoomErrorBoundaryProps = {
    children: ReactNode;
    resetKey: string;
    title: string;
    message: string;
    retryLabel: string;
    reloadLabel: string;
    onRetry: () => void;
};

type RoomErrorBoundaryState = {
    error: Error | null;
    resetKey: string;
};

export class RoomErrorBoundary extends Component<RoomErrorBoundaryProps, RoomErrorBoundaryState> {
    state: RoomErrorBoundaryState = { error: null, resetKey: this.props.resetKey };
    private readonly alertRef = createRef<HTMLElement>();

    static getDerivedStateFromError(error: Error): Partial<RoomErrorBoundaryState> {
        return { error };
    }

    static getDerivedStateFromProps(
        props: RoomErrorBoundaryProps,
        state: RoomErrorBoundaryState
    ): Partial<RoomErrorBoundaryState> | null {
        return props.resetKey === state.resetKey ? null : { error: null, resetKey: props.resetKey };
    }

    componentDidCatch(error: Error, info: ErrorInfo) {
        console.error('Room rendering failed', error, info.componentStack);
        this.alertRef.current?.focus();
    }

    render() {
        if (!this.state.error) return this.props.children;
        return (
            <section
                ref={this.alertRef}
                tabIndex={-1}
                role="alert"
                aria-labelledby="room-error-title"
                className="m-6 max-w-[42rem] border border-(--color-proof) p-6 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-proof)"
            >
                <h1 id="room-error-title" className="text-xl leading-tight">
                    {this.props.title}
                </h1>
                <p className="mt-3 text-ui-control leading-relaxed text-(--color-ink-soft)">
                    {this.props.message}
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                    <button
                        type="button"
                        onClick={this.props.onRetry}
                        className="min-h-11 border border-(--color-ink) px-4 text-ui-control"
                    >
                        {this.props.retryLabel}
                    </button>
                    <button
                        type="button"
                        onClick={() => window.location.reload()}
                        className="min-h-11 border border-(--color-rule) px-4 text-ui-control"
                    >
                        {this.props.reloadLabel}
                    </button>
                </div>
            </section>
        );
    }
}
