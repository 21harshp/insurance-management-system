import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import './DeleteConfirmModal.css';

const DeleteConfirmModal = ({
    isOpen,
    title = 'Confirm Delete',
    message = 'Enter your login password to permanently delete this entry.',
    loading = false,
    error = '',
    onConfirm,
    onClose,
}) => {
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setPassword('');
            setShowPassword(false);
            document.body.style.overflow = 'hidden';
        }

        return () => {
            document.body.style.overflow = '';
        };
    }, [isOpen]);

    useEffect(() => {
        if (!isOpen) return undefined;

        const handleKeyDown = (event) => {
            if (event.key === 'Escape' && !loading) {
                onClose();
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, loading, onClose]);

    if (!isOpen) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!password.trim() || loading) return;
        onConfirm(password);
    };

    const handleClose = () => {
        if (loading) return;
        setPassword('');
        onClose();
    };

    return createPortal(
        <div className="modal-overlay delete-confirm-overlay" onClick={handleClose}>
            <div
                className="modal delete-confirm-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="delete-confirm-title"
                aria-describedby="delete-confirm-description"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="delete-confirm-header">
                    <div className="delete-confirm-icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24" width="26" height="26">
                            <path d="M3 6h18M9 6V4h6v2m4 0-1 15H6L5 6m4 4v7m6-7v7" />
                        </svg>
                    </div>
                    <div className="delete-confirm-heading">
                        <span className="delete-confirm-eyebrow">Permanent action</span>
                        <h3 id="delete-confirm-title">{title}</h3>
                    </div>
                    <button
                        type="button"
                        className="delete-confirm-close"
                        onClick={handleClose}
                        disabled={loading}
                        aria-label="Close"
                    >
                        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                            <path d="m6 6 12 12M18 6 6 18" />
                        </svg>
                    </button>
                </div>

                <div className="delete-confirm-body">
                    <p id="delete-confirm-description" className="delete-confirm-message">
                        {message}
                    </p>

                    <div className="delete-confirm-warning">
                        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                            <path d="M12 9v4m0 4h.01M10.3 4.6 2.6 18a2 2 0 0 0 1.7 3h15.4a2 2 0 0 0 1.7-3L13.7 4.6a2 2 0 0 0-3.4 0Z" />
                        </svg>
                        <span>This entry cannot be recovered after deletion.</span>
                    </div>

                    {error && (
                        <div className="delete-confirm-error" role="alert">
                            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                                <circle cx="12" cy="12" r="9" />
                                <path d="M12 7v6m0 4h.01" />
                            </svg>
                            <span>{error}</span>
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div className="delete-confirm-field">
                            <label htmlFor="delete-confirm-password">Login password</label>
                            <span className="delete-confirm-hint">Required for security verification</span>
                            <div className="delete-confirm-input-wrap">
                                <svg className="delete-confirm-lock" viewBox="0 0 24 24" width="19" height="19" aria-hidden="true">
                                    <rect x="4" y="10" width="16" height="11" rx="2" />
                                    <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                                </svg>
                                <input
                                    id="delete-confirm-password"
                                    type={showPassword ? 'text' : 'password'}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Enter your login password"
                                    autoFocus
                                    autoComplete="current-password"
                                    required
                                    disabled={loading}
                                />
                                <button
                                    type="button"
                                    className="delete-confirm-password-toggle"
                                    onClick={() => setShowPassword((visible) => !visible)}
                                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                                    disabled={loading}
                                >
                                    {showPassword ? (
                                        <svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true">
                                            <path d="m3 3 18 18M10.6 10.7a2 2 0 0 0 2.7 2.7M9.9 4.2A10.8 10.8 0 0 1 12 4c5.5 0 9 5.5 9 5.5a16 16 0 0 1-2.1 2.7M6.6 6.6C4.3 8 3 10 3 10s3.5 5.5 9 5.5a9.8 9.8 0 0 0 3-.5" />
                                        </svg>
                                    ) : (
                                        <svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true">
                                            <path d="M3 12s3.5-5.5 9-5.5S21 12 21 12s-3.5 5.5-9 5.5S3 12 3 12Z" />
                                            <circle cx="12" cy="12" r="2.5" />
                                        </svg>
                                    )}
                                </button>
                            </div>
                        </div>

                        <div className="delete-confirm-actions">
                            <button
                                type="button"
                                className="delete-confirm-cancel"
                                onClick={handleClose}
                                disabled={loading}
                            >
                                Keep entry
                            </button>
                            <button
                                type="submit"
                                className="delete-confirm-submit"
                                disabled={loading || !password.trim()}
                            >
                                {loading ? (
                                    <>
                                        <span className="delete-confirm-spinner" aria-hidden="true" />
                                        Deleting...
                                    </>
                                ) : (
                                    <>
                                        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                                            <path d="M3 6h18M9 6V4h6v2m4 0-1 15H6L5 6" />
                                        </svg>
                                        Delete permanently
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>,
        document.body
    );
};

export default DeleteConfirmModal;
