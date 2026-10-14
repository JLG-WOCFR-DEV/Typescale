import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { containDialogTab } from '../lib/dialog-focus';

export type ConfirmRequest = {
    message: string;
    confirmLabel: string;
    /** Destructive requests open with focus on Cancel. */
    tone?: 'danger' | 'neutral';
};

type Pending = ConfirmRequest & {
    resolve: (confirmed: boolean) => void;
    trigger: HTMLElement | null;
};

/**
 * Accessible replacement for window.confirm, local to the component that asks.
 * Render `dialog` once; `confirm()` resolves true only on the explicit action.
 */
export function useConfirmDialog(): {
    confirm: (request: ConfirmRequest) => Promise<boolean>;
    dialog: ReactNode;
} {
    const [pending, setPending] = useState<Pending | null>(null);
    const pendingRef = useRef<Pending | null>(null);
    const restoreFocusRef = useRef<HTMLElement | null>(null);

    const settle = useCallback((confirmed: boolean) => {
        const current = pendingRef.current;
        if (!current) return;
        pendingRef.current = null;
        restoreFocusRef.current = current.trigger;
        setPending(null);
        current.resolve(confirmed);
    }, []);

    // Runs once the dialog has left the DOM, so the trigger is no longer inert.
    useEffect(() => {
        if (pending) return;
        const trigger = restoreFocusRef.current;
        restoreFocusRef.current = null;
        if (trigger?.isConnected) trigger.focus();
    }, [pending]);

    const confirm = useCallback(
        (request: ConfirmRequest) =>
            new Promise<boolean>(resolve => {
                pendingRef.current?.resolve(false);
                const trigger =
                    pendingRef.current?.trigger ??
                    (document.activeElement instanceof HTMLElement ? document.activeElement : null);
                const next = { ...request, resolve, trigger };
                pendingRef.current = next;
                setPending(next);
            }),
        []
    );

    useEffect(() => () => pendingRef.current?.resolve(false), []);

    return {
        confirm,
        dialog: pending ? <ConfirmDialog request={pending} onSettle={settle} /> : null,
    };
}

function ConfirmDialog({
    request,
    onSettle,
}: {
    request: ConfirmRequest;
    onSettle: (confirmed: boolean) => void;
}) {
    const { t } = useTranslation('common');
    const messageId = useId();
    const dialogRef = useRef<HTMLDialogElement>(null);
    const cancelRef = useRef<HTMLButtonElement>(null);
    const confirmRef = useRef<HTMLButtonElement>(null);
    const danger = request.tone !== 'neutral';

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;
        if (!dialog.open) {
            if (typeof dialog.showModal === 'function') dialog.showModal();
            else dialog.setAttribute('open', '');
        }
        (danger ? cancelRef : confirmRef).current?.focus();
    }, [danger]);

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby={messageId}
            onKeyDown={containDialogTab}
            onCancel={event => {
                event.preventDefault();
                onSettle(false);
            }}
            className="m-auto w-[min(32rem,calc(100vw-2rem))] max-w-none border border-(--color-ink) bg-(--color-paper) p-0 text-(--color-ink) backdrop:bg-black/45"
        >
            <p id={messageId} className="px-5 pt-5 text-ui-control leading-relaxed">
                {request.message}
            </p>
            <div className="flex flex-wrap justify-end gap-2 px-5 pt-4 pb-5">
                <button
                    ref={cancelRef}
                    type="button"
                    onClick={() => onSettle(false)}
                    className="min-h-11 border border-(--color-rule) px-4 text-ui-control"
                >
                    {t($ => $.confirm.cancel)}
                </button>
                <button
                    ref={confirmRef}
                    type="button"
                    onClick={() => onSettle(true)}
                    className={`min-h-11 border px-4 text-ui-control ${
                        danger ? 'border-2 border-(--color-proof)' : 'border-(--color-ink)'
                    }`}
                >
                    {request.confirmLabel}
                </button>
            </div>
        </dialog>
    );
}
