import { useState } from 'react';
import Icon from './Icon';
import Modal from './Modal';

const ConfirmAction = ({ title, message, action, destructive, onClose, onConfirm }) => {
    const [pending, setPending] = useState(false);
    const [error, setError] = useState('');

    const submit = async (event) => {
        event.preventDefault();
        if (pending) return;
        setPending(true);
        setError('');
        try {
            await onConfirm();
            onClose();
        } catch (err) {
            setError(err.response?.data?.message || 'The action could not be completed. Try again.');
            setPending(false);
        }
    };

    return (
        <Modal title={title} onClose={onClose} busy={pending}>
            <p className="mb-4">{message}</p>
            {error && <p className="alert alert-error" role="alert">{error}</p>}
            <form className="form-actions" onSubmit={submit}>
                <button type="button" className="btn btn-outline" autoFocus disabled={pending} onClick={onClose}>
                    Cancel
                </button>
                <button type="submit" className={`btn ${destructive ? 'btn-danger' : 'btn-primary'}`} disabled={pending}>
                    {pending
                        ? <span className="spinner spinner-sm" aria-hidden="true" />
                        : <Icon name={destructive ? 'delete' : 'check'} size={16} />}
                    {pending ? 'Working…' : action}
                </button>
            </form>
        </Modal>
    );
};

export default ConfirmAction;
