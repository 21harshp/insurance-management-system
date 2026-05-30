import { useState, useEffect } from 'react';
import { staffAPI } from '../../services/api';
import './StaffManagement.css';

const StaffManagement = () => {
    const [staffList, setStaffList] = useState([]);
    const [maxStaffAllowed, setMaxStaffAllowed] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showCreateModal, setShowCreateModal] = useState(false);
    
    // Form state
    const [name, setName] = useState('');
    const [password, setPassword] = useState('');
    const [formError, setFormError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Reset password state
    const [resetId, setResetId] = useState('');
    const [newPassword, setNewPassword] = useState('');

    const fetchStaff = async () => {
        try {
            setLoading(true);
            const response = await staffAPI.getStaff();
            setStaffList(response.data.staff || []);
            setMaxStaffAllowed(response.data.maxStaffAllowed || 0);
            setError('');
        } catch (err) {
            setError('Failed to fetch staff members');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStaff();
    }, []);

    const handleCreateStaff = async (e) => {
        e.preventDefault();
        setFormError('');

        if (password.length < 6) {
            setFormError('Password must be at least 6 characters');
            return;
        }

        setIsSubmitting(true);
        try {
            await staffAPI.createStaff({ name, password });
            setShowCreateModal(false);
            setName('');
            setPassword('');
            fetchStaff();
        } catch (err) {
            setFormError(err.response?.data?.message || 'Failed to create staff');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleResetPassword = async (id) => {
        if (newPassword.length < 6) {
            alert('Password must be at least 6 characters');
            return;
        }
        
        try {
            await staffAPI.resetPassword(id, { newPassword });
            setResetId('');
            setNewPassword('');
            alert('Password reset successfully');
        } catch (err) {
            alert('Failed to reset password');
            console.error(err);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this staff member?')) {
            return;
        }
        
        try {
            await staffAPI.deleteStaff(id);
            fetchStaff();
        } catch (err) {
            alert('Failed to delete staff member');
            console.error(err);
        }
    };

    if (loading) {
        return (
            <div className="text-center" style={{ padding: '2rem' }}>
                <div className="spinner"></div>
            </div>
        );
    }

    const canCreateStaff = maxStaffAllowed > 0 && staffList.length < maxStaffAllowed;

    return (
        <div className="staff-management">
            <div className="staff-header">
                <div>
                    <h3 className="staff-title">Manage Staff Accounts</h3>
                    {maxStaffAllowed === 0 ? (
                        <p className="text-muted">Staff creation is not enabled for your account. Contact admin to enable this feature.</p>
                    ) : (
                        <p className="staff-quota">
                            <span className="badge badge-primary">{staffList.length} / {maxStaffAllowed}</span> staff members created
                        </p>
                    )}
                </div>
                {maxStaffAllowed > 0 && (
                    <button
                        className="btn btn-primary"
                        onClick={() => setShowCreateModal(true)}
                        disabled={!canCreateStaff}
                        title={!canCreateStaff ? 'Staff limit reached' : ''}
                    >
                        + Create Staff
                    </button>
                )}
            </div>

            {error && <div className="alert alert-error">{error}</div>}

            {staffList.length === 0 ? (
                <div className="empty-state">
                    No staff members found.
                </div>
            ) : (
                <div className="staff-table-wrapper">
                    <table className="staff-table">
                        <thead>
                            <tr>
                                <th>Staff ID</th>
                                <th>Name</th>
                                <th>Created Date</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {staffList.map((staff) => (
                                <tr key={staff._id}>
                                    <td><span className="badge">{staff.userId}</span></td>
                                    <td>{staff.name || <em className="text-muted">—</em>}</td>
                                    <td>{new Date(staff.createdAt).toLocaleDateString()}</td>
                                    <td>
                                        <div className="staff-actions">
                                            {resetId === staff._id ? (
                                                <>
                                                    <input
                                                        type="password"
                                                        className="staff-inline-input"
                                                        placeholder="New password"
                                                        value={newPassword}
                                                        onChange={(e) => setNewPassword(e.target.value)}
                                                    />
                                                    <button
                                                        className="btn btn-sm btn-accent"
                                                        onClick={() => handleResetPassword(staff._id)}
                                                    >
                                                        Save
                                                    </button>
                                                    <button
                                                        className="btn btn-sm btn-outline"
                                                        onClick={() => { setResetId(''); setNewPassword(''); }}
                                                    >
                                                        Cancel
                                                    </button>
                                                </>
                                            ) : (
                                                <>
                                                    <button
                                                        className="btn btn-sm btn-outline"
                                                        onClick={() => setResetId(staff._id)}
                                                    >
                                                        Reset Password
                                                    </button>
                                                    <button
                                                        className="btn btn-sm btn-danger"
                                                        onClick={() => handleDelete(staff._id)}
                                                    >
                                                        Delete
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Create Staff Modal */}
            {showCreateModal && (
                <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3 className="modal-title">Create New Staff</h3>
                            <button className="modal-close" onClick={() => setShowCreateModal(false)}>×</button>
                        </div>
                        <div className="modal-body">
                            {formError && <div className="alert alert-error">{formError}</div>}
                            <form onSubmit={handleCreateStaff}>
                                <div className="form-group">
                                    <label className="form-label">Name (Optional)</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        placeholder="Staff member name"
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label required">Password</label>
                                    <input
                                        type="password"
                                        className="form-input"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="Minimum 6 characters"
                                        required
                                    />
                                    <small className="text-muted" style={{ display: 'block', marginTop: '0.25rem' }}>
                                        Staff ID will be generated automatically.
                                    </small>
                                </div>
                                <button
                                    type="submit"
                                    className="btn btn-primary w-full"
                                    disabled={isSubmitting}
                                >
                                    {isSubmitting ? 'Creating...' : 'Create Staff'}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default StaffManagement;
