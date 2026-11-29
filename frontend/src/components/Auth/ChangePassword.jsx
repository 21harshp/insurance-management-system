import Modal from '../Common/Modal';
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { successMessage } from '../../utils/message';

const ChangePassword = ({ isOpen, onClose }) => {
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const { changePassword } = useAuth();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (newPassword !== confirmPassword) {
            setError('New passwords do not match');
            return;
        }

        if (newPassword.length < 6) {
            setError('Password must be at least 6 characters');
            return;
        }

        setLoading(true);
        const result = await changePassword(currentPassword, newPassword);

        if (result.success) {
            successMessage('Password changed successfully');
            handleClose();
        } else {
            setError(result.message);
        }

        setLoading(false);
    };

    const handleClose = () => {
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setError('');
        onClose();
    };

    if (!isOpen) return null;

    return (
        <Modal onClose={handleClose} title="Change Password" busy={loading}>

            {error && <div className="alert alert-error" role="alert">{error}</div>}

            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label className="form-label required" htmlFor="password-currentPassword">Current Password</label>
                    <input
                        id="password-currentPassword"
                        autoComplete="current-password"
                        type="password"
                        className="form-input"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        required
                    />
                </div>

                <div className="form-group">
                    <label className="form-label required" htmlFor="password-newPassword">New Password</label>
                    <input
                        id="password-newPassword"
                        autoComplete="new-password"
                        type="password"
                        className="form-input"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        required
                    />
                </div>

                <div className="form-group">
                    <label className="form-label required" htmlFor="password-confirmPassword">Confirm New Password</label>
                    <input
                        id="password-confirmPassword"
                        autoComplete="new-password"
                        type="password"
                        className="form-input"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                    />
                </div>

                <div className="form-actions">
                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={loading}
                    >
                        {loading ? 'Changing...' : 'Change Password'}
                    </button>
                    <button
                        type="button"
                        className="btn btn-outline"
                        onClick={handleClose}
                        disabled={loading}
                    >
                        Cancel
                    </button>
                </div>
            </form>
        </Modal>
    );
};

export default ChangePassword;
