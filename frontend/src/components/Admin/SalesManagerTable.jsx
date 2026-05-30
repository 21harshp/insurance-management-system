import { useState, useRef, useCallback } from 'react';
import './SalesManagerTable.css';

const SalesManagerTable = ({ salesManagers, onPasswordReset, onToggleStatus, onUpdateNotes, onUpdateProfile, onDelete, onUpdateMaxStaff }) => {
    // Toggle enable/disable
    const [togglingStatus, setTogglingStatus] = useState({});

    // Reset password
    const [resetId, setResetId] = useState('');
    const [newPassword, setNewPassword] = useState('');

    // Edit profile (inline row editing)
    const [editingProfile, setEditingProfile] = useState({});
    const [profileDrafts, setProfileDrafts] = useState({});
    const [savingProfile, setSavingProfile] = useState({});
    const [profileErrors, setProfileErrors] = useState({});

    // Notes — auto-save via debounce
    const [noteDrafts, setNoteDrafts] = useState({});
    const [noteStatus, setNoteStatus] = useState({}); // 'saving' | 'saved' | ''
    const debounceTimers = useRef({});

    // Max staff dropdown
    const [staffSaving, setStaffSaving] = useState({});

    const formatDate = (value) => {
        if (!value) return '—';
        return new Date(value).toLocaleDateString();
    };
    const formatDateTime = (value) => {
        if (!value) return 'Never';
        return new Date(value).toLocaleString();
    };

    // ── Toggle handler ───────────────────────────────────────────
    const handleToggle = async (id) => {
        setTogglingStatus(prev => ({ ...prev, [id]: true }));
        try {
            await onToggleStatus(id);
        } finally {
            setTogglingStatus(prev => ({ ...prev, [id]: false }));
        }
    };

    // ── Reset password ───────────────────────────────────────────
    const handleReset = (id) => {
        if (newPassword.length < 6) {
            alert('Password must be at least 6 characters');
            return;
        }
        onPasswordReset(id, newPassword);
        setResetId('');
        setNewPassword('');
    };

    // ── Profile edit ─────────────────────────────────────────────
    const startEditProfile = (manager) => {
        setProfileDrafts(prev => ({
            ...prev,
            [manager._id]: {
                name: manager.name || '',
                email: manager.email || '',
                packageStartDate: manager.packageStartDate ? manager.packageStartDate.slice(0, 10) : '',
                packageEndDate: manager.packageEndDate ? manager.packageEndDate.slice(0, 10) : '',
            },
        }));
        setProfileErrors(prev => ({ ...prev, [manager._id]: '' }));
        setEditingProfile(prev => ({ ...prev, [manager._id]: true }));
    };

    const cancelEditProfile = (id) => {
        setEditingProfile(prev => ({ ...prev, [id]: false }));
        setProfileErrors(prev => ({ ...prev, [id]: '' }));
    };

    const handleSaveProfile = async (id) => {
        const draft = profileDrafts[id] || {};
        if (!draft.name?.trim()) {
            setProfileErrors(prev => ({ ...prev, [id]: 'Name is required' }));
            return;
        }
        if (!draft.email?.trim()) {
            setProfileErrors(prev => ({ ...prev, [id]: 'Email is required' }));
            return;
        }
        setSavingProfile(prev => ({ ...prev, [id]: true }));
        setProfileErrors(prev => ({ ...prev, [id]: '' }));
        try {
            await onUpdateProfile(id, {
                name: draft.name.trim(),
                email: draft.email.trim(),
                packageStartDate: draft.packageStartDate || null,
                packageEndDate: draft.packageEndDate || null,
            });
            setEditingProfile(prev => ({ ...prev, [id]: false }));
        } catch {
            // error shown via alert in AdminDashboard
        } finally {
            setSavingProfile(prev => ({ ...prev, [id]: false }));
        }
    };

    // ── Notes: auto-save with 1.2s debounce ─────────────────────
    const handleNoteChange = useCallback((id, value) => {
        setNoteDrafts(prev => ({ ...prev, [id]: value }));
        setNoteStatus(prev => ({ ...prev, [id]: '' }));

        if (debounceTimers.current[id]) {
            clearTimeout(debounceTimers.current[id]);
        }

        debounceTimers.current[id] = setTimeout(async () => {
            setNoteStatus(prev => ({ ...prev, [id]: 'saving' }));
            try {
                await onUpdateNotes(id, value);
                setNoteStatus(prev => ({ ...prev, [id]: 'saved' }));
                // Clear "Saved" indicator after 2s
                setTimeout(() => {
                    setNoteStatus(prev => ({ ...prev, [id]: '' }));
                }, 2000);
            } catch {
                setNoteStatus(prev => ({ ...prev, [id]: 'error' }));
            }
        }, 1200);
    }, [onUpdateNotes]);

    // ── Max staff change handler ─────────────────────────────────
    const handleMaxStaffChange = async (id, value) => {
        const num = parseInt(value, 10);
        setStaffSaving(prev => ({ ...prev, [id]: true }));
        try {
            await onUpdateMaxStaff(id, num);
        } catch {
            // error handled in parent
        } finally {
            setStaffSaving(prev => ({ ...prev, [id]: false }));
        }
    };


    if (salesManagers.length === 0) {
        return (
            <div className="text-center text-muted" style={{ padding: '2rem' }}>
                No sales managers created yet
            </div>
        );
    }

    return (
        <div className="sm-table-outer">
            <table className="sm-table">
                <thead>
                    <tr>
                        <th>User ID</th>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Status</th>
                        <th>Package Start</th>
                        <th>Package End</th>
                        <th>Plan Alert</th>
                        <th>Last Login</th>
                        <th>Notes</th>
                        <th>Staffs</th>
                        <th>Actions</th>
                        <th>Created</th>
                    </tr>
                </thead>
                <tbody>
                    {salesManagers.map((manager) => (
                        <>
                            {/* ── Main Data Row ── */}
                            <tr
                                key={manager._id}
                                className={manager.isEnabled === false ? 'sm-row--disabled' : ''}
                            >
                                {/* User ID */}
                                <td>
                                    <span className="badge badge-primary">{manager.userId}</span>
                                </td>

                                {/* Name */}
                                <td>
                                    {editingProfile[manager._id] ? (
                                        <input
                                            type="text"
                                            className="sm-inline-input sm-inline-input--tall"
                                            value={profileDrafts[manager._id]?.name || ''}
                                            onChange={(e) =>
                                                setProfileDrafts(prev => ({
                                                    ...prev,
                                                    [manager._id]: { ...prev[manager._id], name: e.target.value },
                                                }))
                                            }
                                            placeholder="Full name"
                                        />
                                    ) : (
                                        <span
                                            className="sm-cell-text"
                                        >
                                            {manager.name || <em className="text-muted">—</em>}
                                        </span>
                                    )}
                                </td>

                                {/* Email */}
                                <td>
                                    {editingProfile[manager._id] ? (
                                        <input
                                            type="email"
                                            className="sm-inline-input"
                                            value={profileDrafts[manager._id]?.email || ''}
                                            onChange={(e) =>
                                                setProfileDrafts(prev => ({
                                                    ...prev,
                                                    [manager._id]: { ...prev[manager._id], email: e.target.value },
                                                }))
                                            }
                                            placeholder="Email address"
                                        />
                                    ) : (
                                        <span className="sm-cell-text">{manager.email || <em className="text-muted">—</em>}</span>
                                    )}
                                </td>

                                {/* Status Toggle */}
                                <td>
                                    <label className="sm-toggle" title={manager.isEnabled === false ? 'Enable manager' : 'Disable manager'}>
                                        <input
                                            type="checkbox"
                                            checked={manager.isEnabled !== false}
                                            disabled={togglingStatus[manager._id]}
                                            onChange={() => handleToggle(manager._id)}
                                        />
                                        <span className="sm-toggle__track">
                                            <span className="sm-toggle__thumb" />
                                        </span>
                                    </label>
                                </td>

                                <td className="sm-date-cell">
                                    {editingProfile[manager._id] ? (
                                        <input
                                            type="date"
                                            className="sm-inline-input"
                                            value={profileDrafts[manager._id]?.packageStartDate || ''}
                                            onChange={(e) =>
                                                setProfileDrafts(prev => ({
                                                    ...prev,
                                                    [manager._id]: { ...prev[manager._id], packageStartDate: e.target.value },
                                                }))
                                            }
                                        />
                                    ) : (
                                        formatDate(manager.packageStartDate)
                                    )}
                                </td>

                                <td className="sm-date-cell">
                                    {editingProfile[manager._id] ? (
                                        <input
                                            type="date"
                                            className="sm-inline-input"
                                            value={profileDrafts[manager._id]?.packageEndDate || ''}
                                            onChange={(e) =>
                                                setProfileDrafts(prev => ({
                                                    ...prev,
                                                    [manager._id]: { ...prev[manager._id], packageEndDate: e.target.value },
                                                }))
                                            }
                                        />
                                    ) : (
                                        formatDate(manager.packageEndDate)
                                    )}
                                </td>

                                <td>
                                    {manager.plan?.isExpired ? (
                                        <span className="sm-plan-badge sm-plan-badge--expired">Expired</span>
                                    ) : manager.plan?.isExpiringSoon ? (
                                        <span className="sm-plan-badge sm-plan-badge--warning">
                                            {manager.plan.daysLeft} day{manager.plan.daysLeft === 1 ? '' : 's'} left
                                        </span>
                                    ) : (
                                        <span className="sm-plan-badge sm-plan-badge--ok">Active</span>
                                    )}
                                </td>

                                <td className="sm-date-cell">{formatDateTime(manager.lastLoginAt)}</td>

                                {/* Notes — auto-save textarea */}
                                <td className="sm-notes-cell">
                                    <div className="sm-notes-wrap">
                                        <textarea
                                            className="sm-notes-ta"
                                            rows={2}
                                            placeholder="Write notes…"
                                            value={noteDrafts[manager._id] ?? manager.notes ?? ''}
                                            onChange={(e) => handleNoteChange(manager._id, e.target.value)}
                                        />
                                        <span className={`sm-note-status sm-note-status--${noteStatus[manager._id] || 'idle'}`}>
                                            {noteStatus[manager._id] === 'saving' && '⏳ Saving…'}
                                            {noteStatus[manager._id] === 'saved' && '✓ Saved'}
                                            {noteStatus[manager._id] === 'error' && '✕ Error'}
                                        </span>
                                    </div>
                                </td>

                                {/* Staffs dropdown */}
                                <td>
                                    <div className="sm-staff-cell">
                                        <span className="sm-staff-count">{manager.staffCount ?? 0}</span>
                                        <span className="sm-staff-sep">/</span>
                                        <select
                                            className="sm-staff-select"
                                            value={manager.maxStaffAllowed ?? 0}
                                            onChange={(e) => handleMaxStaffChange(manager._id, e.target.value)}
                                            disabled={staffSaving[manager._id]}
                                        >
                                            {Array.from({ length: 26 }, (_, i) => (
                                                <option key={i} value={i}>{i}</option>
                                            ))}
                                        </select>
                                    </div>
                                </td>

                                {/* Actions */}
                                <td>
                                    <div className="sm-actions-cell">
                                        {editingProfile[manager._id] ? (
                                            <>
                                                {profileErrors[manager._id] && (
                                                    <span className="sm-profile-error">{profileErrors[manager._id]}</span>
                                                )}
                                                <button
                                                    className="btn btn-sm btn-primary"
                                                    onClick={() => handleSaveProfile(manager._id)}
                                                    disabled={savingProfile[manager._id]}
                                                >
                                                    {savingProfile[manager._id] ? 'Saving…' : 'Save'}
                                                </button>
                                                <button
                                                    className="btn btn-sm btn-outline"
                                                    onClick={() => cancelEditProfile(manager._id)}
                                                >
                                                    Cancel
                                                </button>
                                            </>
                                        ) : resetId === manager._id ? (
                                            <>
                                                <input
                                                    type="password"
                                                    className="sm-inline-input"
                                                    placeholder="New password"
                                                    value={newPassword}
                                                    onChange={(e) => setNewPassword(e.target.value)}
                                                    style={{ width: '130px' }}
                                                />
                                                <button
                                                    className="btn btn-sm btn-accent"
                                                    onClick={() => handleReset(manager._id)}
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
                                                    className="sm-icon-btn sm-icon-btn--edit"
                                                    onClick={() => startEditProfile(manager)}
                                                    title="Edit"
                                                >
                                                    <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24">
                                                        <path d="M0 0h24v24H0z" fill="none" />
                                                        <path fill="currentColor" d="M16.477 3.004c.167.015.24.219.12.338l-8.32 8.32a.75.75 0 0 0-.195.34l-1 3.83a.75.75 0 0 0 .915.915l3.829-1a.75.75 0 0 0 .34-.196l8.438-8.438a.198.198 0 0 1 .339.12a45.7 45.7 0 0 1-.06 10.073c-.223 1.905-1.754 3.4-3.652 3.613a47.5 47.5 0 0 1-10.461 0c-1.899-.213-3.43-1.708-3.653-3.613a45.7 45.7 0 0 1 0-10.611C3.34 4.789 4.871 3.294 6.77 3.082a47.5 47.5 0 0 1 9.707-.078" />
                                                        <path fill="currentColor" d="M17.823 4.237a.25.25 0 0 1 .354 0l1.414 1.415a.25.25 0 0 1 0 .353L11.298 14.3a.25.25 0 0 1-.114.065l-1.914.5a.25.25 0 0 1-.305-.305l.5-1.914a.25.25 0 0 1 .065-.114z" />
                                                    </svg>
                                                </button>
                                                <button
                                                    className="sm-icon-btn sm-icon-btn--reset"
                                                    onClick={() => setResetId(manager._id)}
                                                    title="Reset password"
                                                >
                                                    <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 48 48">
                                                        <path d="M0 0h48v48H0z" fill="none" />
                                                        <path fill="currentColor" d="M4 13.25A6.25 6.25 0 0 1 10.25 7h27.5A6.25 6.25 0 0 1 44 13.25v15.264a11 11 0 0 0-2.5-1.554V13.25a3.75 3.75 0 0 0-3.75-3.75h-27.5a3.75 3.75 0 0 0-3.75 3.75v15.5a3.75 3.75 0 0 0 3.75 3.75h13.654l2.5 2.5H10.25A6.25 6.25 0 0 1 4 28.75zM33.25 25c-.301 0-.578-.107-.794-.285a3.2 3.2 0 0 0-.44-1.171A1.25 1.25 0 0 1 33.25 22.5h4.5a1.25 1.25 0 1 1 0 2.5zm-6.482-4l1.244 1.244a3.2 3.2 0 0 0-1.06.708l-.884.884L25 22.768l-1.866 1.866a1.25 1.25 0 0 1-1.768-1.768L23.232 21l-1.866-1.866a1.25 1.25 0 0 1 1.768-1.768L25 19.232l1.866-1.866a1.25 1.25 0 0 1 1.768 1.768zm-16.402-3.634a1.25 1.25 0 0 1 1.768 0L14 19.232l1.866-1.866a1.25 1.25 0 0 1 1.768 1.768L15.768 21l1.866 1.866a1.25 1.25 0 0 1-1.768 1.768L14 22.768l-1.866 1.866a1.25 1.25 0 0 1-1.768-1.768L12.232 21l-1.866-1.866a1.25 1.25 0 0 1 0-1.768m19.768 8.768a1.25 1.25 0 0 0-1.768-1.768l-4 4a1.25 1.25 0 0 0 0 1.768l4 4a1.25 1.25 0 0 0 1.768-1.768L28.268 30.5H37a6.5 6.5 0 1 1-6.415 7.553a1.25 1.25 0 1 0-2.468.402C28.813 42.734 32.524 46 37 46a9 9 0 0 0 0-18h-8.732z" />
                                                    </svg>
                                                </button>
                                                <button
                                                    className="sm-icon-btn sm-icon-btn--delete"
                                                    onClick={() => onDelete(manager._id)}
                                                    title="Delete Sales Manager"
                                                >
                                                    <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24">
                                                        <path d="M0 0h24v24H0z" fill="none" />
                                                        <g fill="none">
                                                            <path fill="#ff808c" d="M12 22.542c5.822 0 10.542-4.72 10.542-10.542S17.822 1.458 12 1.458S1.458 6.178 1.458 12S6.178 22.542 12 22.542" />
                                                            <path fill="#ffbfc5" d="M4.546 19.454A10.542 10.542 0 0 1 19.454 4.546z" />
                                                            <path stroke="#191919" strokeLinecap="round" strokeLinejoin="round" d="M12 22.542c5.822 0 10.542-4.72 10.542-10.542S17.822 1.458 12 1.458S1.458 6.178 1.458 12S6.178 22.542 12 22.542M7.417 7.417l9.166 9.166m0-9.166l-9.166 9.166" />
                                                        </g>
                                                    </svg>
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </td>

                                {/* Created date */}
                                <td className="sm-date-cell">
                                    {new Date(manager.createdAt).toLocaleDateString()}
                                </td>
                            </tr>
                        </>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default SalesManagerTable;
