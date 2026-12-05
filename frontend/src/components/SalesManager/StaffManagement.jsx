import Icon from '../Common/Icon';
import TableRegion from '../Common/TableRegion';
import Modal from '../Common/Modal';
import ConfirmAction from '../Common/ConfirmAction';
import { errorMessage, successMessage } from '../../utils/message';
import { useState, useEffect } from 'react';
import { staffAPI } from '../../services/api';
import './StaffManagement.css';

const StaffManagement = () => {
    const [staffList, setStaffList] = useState([]);
    const [maxStaffAllowed, setMaxStaffAllowed] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [deleteId, setDeleteId] = useState(null);
    const [resetting, setResetting] = useState(false);
    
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
            errorMessage('Password must be at least 6 characters');
            return;
        }
        
        setResetting(true);
        try {
            await staffAPI.resetPassword(id, { newPassword });
            setResetId('');
            setNewPassword('');
            successMessage('Password reset successfully');
        } catch (err) {
            errorMessage(err.response?.data?.message || 'Failed to reset password');
        } finally {
            setResetting(false);
        }
    };

    const handleDelete = async () => {
        await staffAPI.deleteStaff(deleteId);
        successMessage('Staff member deleted');
        fetchStaff();
    };

    if (loading) {
        return (
            <div className="table-status" role="status">
                <span className="spinner spinner-sm" aria-hidden="true" />
                Loading staff…
            </div>
        );
    }

    const canCreateStaff = maxStaffAllowed > 0 && staffList.length < maxStaffAllowed;

    return (
        <div className="staff-management">
            <header className="workspace-page-heading">
                <div>
                    <h1>Staff Accounts</h1>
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
                        onClick={() => {
                            setName('');
                            setPassword('');
                            setFormError('');
                            setShowCreateModal(true);
                        }}
                        disabled={!canCreateStaff}
                        title={!canCreateStaff ? 'Staff limit reached' : ''}
                    >
                        <Icon name="plus" size={18} /> Create Staff
                    </button>
                )}
            </header>

            <section className="card workspace-card" aria-label="Staff records">
                {error && (
                    <div className="table-status">
                        <p role="alert">{error}</p>
                        <button type="button" className="btn btn-outline" onClick={fetchStaff}>Retry</button>
                    </div>
                )}

                {staffList.length === 0 ? (!error && (
                    <div className="empty-state">
                        No staff members found.
                    </div>
                )) : (
                    <TableRegion className="staff-table-wrapper" label="Staff accounts">
                        <table className="staff-table compact-record-table" role="table">
                            <thead role="rowgroup">
                                <tr role="row">
                                    <th scope="col" role="columnheader">Staff ID</th>
                                    <th scope="col" role="columnheader">Name</th>
                                    <th scope="col" role="columnheader">Created Date</th>
                                    <th scope="col" role="columnheader">Actions</th>
                                </tr>
                            </thead>
                            <tbody role="rowgroup">
                                {staffList.map((staff) => (
                                    <tr role="row" key={staff._id}>
                                        <td role="cell"><span className="record-label" aria-hidden="true">Staff ID</span><span className="badge">{staff.userId}</span></td>
                                        <td role="cell" className="record-primary">{staff.name || <em className="text-muted">—</em>}</td>
                                        <td role="cell"><span className="record-label" aria-hidden="true">Created date</span>{new Date(staff.createdAt).toLocaleDateString()}</td>
                                        <td role="cell" className="record-actions">
                                            <div className="staff-actions">
                                                {resetId === staff._id ? (
                                                    <>
                                                        <input
                                                            type="password"
                                                            className="form-input staff-inline-input"
                                                            placeholder="New password"
                                                            aria-label={`New password for ${staff.userId}`}
                                                            autoComplete="new-password"
                                                            disabled={resetting}
                                                            value={newPassword}
                                                            onChange={(e) => setNewPassword(e.target.value)}
                                                        />
                                                        <button
                                                            className="btn btn-sm btn-accent"
                                                            onClick={() => handleResetPassword(staff._id)}
                                                            disabled={resetting}
                                                        >
                                                            {resetting ? 'Saving…' : 'Save password'}
                                                        </button>
                                                        <button
                                                            className="btn btn-sm btn-outline"
                                                            onClick={() => { setResetId(''); setNewPassword(''); }}
                                                            disabled={resetting}
                                                        >
                                                            Cancel
                                                        </button>
                                                    </>
                                                ) : (
                                                    <>
                                                        <button
                                                            className="btn btn-sm btn-outline"
                                                            onClick={() => { setResetId(staff._id); setNewPassword(''); }}
                                                        >
                                                            <Icon name="key" size={16} /> Reset Password
                                                        </button>
                                                        <button
                                                            className="btn btn-sm btn-danger-outline"
                                                            onClick={() => setDeleteId(staff._id)}
                                                        >
                                                            <Icon name="delete" size={16} /> Delete
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </TableRegion>
                )}
            </section>

            {deleteId && (
                <ConfirmAction
                    title="Delete staff member"
                    message="Permanently delete this staff account?"
                    action="Delete staff member"
                    destructive
                    onClose={() => setDeleteId(null)}
                    onConfirm={handleDelete}
                />
            )}

            {/* Create Staff Modal */}
            {showCreateModal && (
                <Modal onClose={() => setShowCreateModal(false)} title="Create New Staff" busy={isSubmitting}>
                    <div className="modal-body">
                        {formError && <div className="alert alert-error" role="alert">{formError}</div>}
                        <form onSubmit={handleCreateStaff}>
                            <div className="form-group">
                                <label className="form-label" htmlFor="staff-name">Name (Optional)</label>
                                <input
                                    id="staff-name"
                                    type="text"
                                    className="form-input"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="Staff member name"
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label required" htmlFor="staff-password">Password</label>
                                <input
                                    id="staff-password"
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
                </Modal>
            )}
        </div>
    );
};

export default StaffManagement;
