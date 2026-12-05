import { useState } from 'react';
import Modal from './Modal';
import Icon from './Icon';
import './DeleteConfirmModal.css';

const DeleteConfirmModalContent = ({
    title = 'Confirm Delete',
    message = 'Enter your login password to permanently delete this entry.',
    loading = false,
    error = '',
    onConfirm,
    onClose,
}) => {
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);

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

    return (
        <Modal className="delete-confirm-modal" labelledBy="delete-confirm-title" describedBy="delete-confirm-description" onClose={handleClose} busy={loading}>
        <div className="delete-confirm-header">
            <div className="delete-confirm-icon" aria-hidden="true">
                <Icon name="delete" size={26} />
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
                <Icon name="close" size={20} />
            </button>
        </div>

        <div className="delete-confirm-body">
            <p id="delete-confirm-description" className="delete-confirm-message">
                {message}
            </p>

            <div className="delete-confirm-warning">
                <Icon name="warning" size={18} />
                <span>This entry cannot be recovered after deletion.</span>
            </div>

            {error && (
                <div className="delete-confirm-error" role="alert">
                    <Icon name="info" size={18} />
                    <span>{error}</span>
                </div>
            )}

            <form onSubmit={handleSubmit}>
                <div className="delete-confirm-field">
                    <label htmlFor="delete-confirm-password">Login password</label>
                    <span className="delete-confirm-hint">Required for security verification</span>
                    <div className="delete-confirm-input-wrap">
                        <Icon name="lock" size={19} className="delete-confirm-lock" />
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
                            aria-controls="delete-confirm-password"
                            disabled={loading}
                        >
                            <Icon name={showPassword ? 'eyeOff' : 'eye'} size={19} />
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
                                <Icon name="delete" size={18} />
                                Delete permanently
                            </>
                        )}
                    </button>
                </div>
            </form>
        </div>
        </Modal>
    );
};

const DeleteConfirmModal = ({ isOpen, ...props }) => (
    isOpen ? <DeleteConfirmModalContent {...props} /> : null
);

export default DeleteConfirmModal;
