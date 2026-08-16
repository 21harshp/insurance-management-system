import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
    DEFAULT_BIRTHDAY_MESSAGE_TEMPLATE,
    getBirthdayWhatsAppMessage,
} from '../../utils/dashboardHelpers';
import './BirthdayMessageModal.css';

const CUSTOMER_NAME_TOKEN = '{customer_name}';
const PREVIEW_NAME = 'Rohit Sharma';

const BirthdayMessageModal = ({ isOpen, template, onSave, onClose }) => {
    const [draft, setDraft] = useState(template);
    const textareaRef = useRef(null);

    useEffect(() => {
        if (!isOpen) return undefined;

        setDraft(template);
        document.body.style.overflow = 'hidden';

        const handleKeyDown = (event) => {
            if (event.key === 'Escape') onClose();
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.body.style.overflow = '';
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [isOpen, template, onClose]);

    if (!isOpen) return null;

    const insertCustomerName = () => {
        const textarea = textareaRef.current;
        const start = textarea?.selectionStart ?? draft.length;
        const end = textarea?.selectionEnd ?? start;
        const nextDraft = `${draft.slice(0, start)}${CUSTOMER_NAME_TOKEN}${draft.slice(end)}`;

        setDraft(nextDraft);
        requestAnimationFrame(() => {
            textarea?.focus();
            const cursorPosition = start + CUSTOMER_NAME_TOKEN.length;
            textarea?.setSelectionRange(cursorPosition, cursorPosition);
        });
    };

    const handleSave = (event) => {
        event.preventDefault();
        const cleanedDraft = draft.trim();
        if (!cleanedDraft) return;
        onSave(cleanedDraft);
    };

    const hasCustomerName = /\{\s*customer_name\s*\}/i.test(draft);
    const preview = getBirthdayWhatsAppMessage(PREVIEW_NAME, draft);

    return createPortal(
        <div className="birthday-message-overlay" onMouseDown={onClose}>
            <div
                className="birthday-message-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="birthday-message-title"
                onMouseDown={(event) => event.stopPropagation()}
            >
                <header className="birthday-message-header">
                    <div className="birthday-message-header-icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24">
                            <path d="M4 5h16v11H7l-3 3V5Z" />
                            <path d="M8 9h8M8 12h5" />
                        </svg>
                    </div>
                    <div>
                        <span className="birthday-message-eyebrow">WhatsApp template</span>
                        <h3 id="birthday-message-title">Birthday message</h3>
                        <p>Customize the message sent to your customers.</p>
                    </div>
                    <button
                        type="button"
                        className="birthday-message-close"
                        onClick={onClose}
                        aria-label="Close"
                    >
                        <svg viewBox="0 0 24 24">
                            <path d="m6 6 12 12M18 6 6 18" />
                        </svg>
                    </button>
                </header>

                <form onSubmit={handleSave}>
                    <div className="birthday-message-content">
                        <section className="birthday-message-editor">
                            <div className="birthday-message-label-row">
                                <label htmlFor="birthday-message-template">Message template</label>
                                <span>{draft.length} characters</span>
                            </div>

                            <textarea
                                ref={textareaRef}
                                id="birthday-message-template"
                                value={draft}
                                onChange={(event) => setDraft(event.target.value)}
                                rows={10}
                                maxLength={1000}
                                autoFocus
                                placeholder="Write your birthday message..."
                            />

                            <div className="birthday-message-variable-row">
                                <div>
                                    <span className="birthday-message-variable-label">Dynamic field</span>
                                    <p>Insert this wherever the customer’s name should appear.</p>
                                </div>
                                <button type="button" onClick={insertCustomerName}>
                                    <span aria-hidden="true">＋</span>
                                    {CUSTOMER_NAME_TOKEN}
                                </button>
                            </div>

                            {!hasCustomerName && (
                                <div className="birthday-message-notice">
                                    <svg viewBox="0 0 24 24" aria-hidden="true">
                                        <path d="M12 9v4m0 4h.01M10.3 4.6 2.6 18a2 2 0 0 0 1.7 3h15.4a2 2 0 0 0 1.7-3L13.7 4.6a2 2 0 0 0-3.4 0Z" />
                                    </svg>
                                    Add {CUSTOMER_NAME_TOKEN} to personalize the message.
                                </div>
                            )}
                        </section>

                        <aside className="birthday-message-preview">
                            <div className="birthday-message-preview-label">
                                <span>Live preview</span>
                                <span className="birthday-message-preview-dot">Rohit Sharma</span>
                            </div>
                            <div className="birthday-message-phone">
                                <div className="birthday-message-phone-bar">
                                    <span className="birthday-message-phone-avatar">RS</span>
                                    <div>
                                        <strong>Rohit Sharma</strong>
                                        <span>online</span>
                                    </div>
                                </div>
                                <div className="birthday-message-chat">
                                    <div className="birthday-message-bubble">
                                        {preview}
                                        <span className="birthday-message-time">10:30 ✓✓</span>
                                    </div>
                                </div>
                            </div>
                        </aside>
                    </div>

                    <footer className="birthday-message-actions">
                        <button
                            type="button"
                            className="birthday-message-reset"
                            onClick={() => setDraft(DEFAULT_BIRTHDAY_MESSAGE_TEMPLATE)}
                        >
                            Reset default
                        </button>
                        <div>
                            <button type="button" className="birthday-message-cancel" onClick={onClose}>
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="birthday-message-save"
                                disabled={!draft.trim()}
                            >
                                Save message
                            </button>
                        </div>
                    </footer>
                </form>
            </div>
        </div>,
        document.body
    );
};

export default BirthdayMessageModal;
