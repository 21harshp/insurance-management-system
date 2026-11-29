import { useId, useLayoutEffect, useRef } from 'react';

const focusableSelector = 'a[href], button, input, select, textarea, [tabindex]';

const Modal = ({ title, labelledBy, describedBy, className = '', onClose, busy = false, children }) => {
    const titleId = useId();
    const dialogRef = useRef(null);
    const pressedBackdrop = useRef(false);

    useLayoutEffect(() => {
        const dialog = dialogRef.current;
        const trigger = document.activeElement;
        dialog.showModal();

        return () => {
            dialog.close();
            if (trigger instanceof HTMLElement && trigger.isConnected) {
                trigger.focus({ preventScroll: true });
            }
        };
    }, []);

    const isBackdrop = (event) => {
        if (event.target !== event.currentTarget) return false;
        const bounds = event.currentTarget.getBoundingClientRect();
        return event.clientX < bounds.left || event.clientX > bounds.right
            || event.clientY < bounds.top || event.clientY > bounds.bottom;
    };

    const keepFocusInside = (event) => {
        if (event.key !== 'Tab') return;
        const focusable = [...event.currentTarget.querySelectorAll(focusableSelector)]
            .filter((element) => element.tabIndex >= 0 && !element.matches(':disabled')
                && element.getClientRects().length > 0 && getComputedStyle(element).visibility !== 'hidden');
        const first = focusable[0];
        const last = focusable.at(-1);

        if (!first || (event.shiftKey && document.activeElement === first)
            || (!event.shiftKey && document.activeElement === last)) {
            event.preventDefault();
            (event.shiftKey ? last : first)?.focus();
        }
    };

    return (
        <dialog
            ref={dialogRef}
            className={`modal ${className}`}
            aria-labelledby={labelledBy || titleId}
            aria-describedby={describedBy}
            onCancel={(event) => {
                event.preventDefault();
                if (!busy) onClose();
            }}
            onKeyDown={keepFocusInside}
            onPointerDown={(event) => { pressedBackdrop.current = isBackdrop(event); }}
            onClick={(event) => {
                if (pressedBackdrop.current && isBackdrop(event) && !busy) onClose();
                pressedBackdrop.current = false;
            }}
        >
            {title && (
                <header className="modal-header">
                    <h2 className="modal-title" id={titleId}>{title}</h2>
                    <button type="button" className="modal-close" onClick={onClose} disabled={busy} aria-label="Close">
                        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                            <path d="m6 6 12 12M18 6 6 18" />
                        </svg>
                    </button>
                </header>
            )}
            {children}
        </dialog>
    );
};

export default Modal;
