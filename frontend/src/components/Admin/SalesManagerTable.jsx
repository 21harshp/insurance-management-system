import TableRegion from '../Common/TableRegion';
import { useState, useRef, useCallback } from 'react';
import { errorMessage } from '../../utils/message';
import './SalesManagerTable.css';

const SalesManagerTable = ({ salesManagers, onPasswordReset, onToggleStatus, onUpdateNotes, onUpdateProfile, onDelete, onUpdateMaxStaff }) => {
    // Toggle enable/disable
    const [togglingStatus, setTogglingStatus] = useState({});

    // Reset password
    const [resetId, setResetId] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [resetting, setResetting] = useState(false);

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
        const date = new Date(value);
        return value && Number.isFinite(date.getTime()) ? date.toLocaleDateString() : '—';
    };
    const formatDateTime = (value) => {
        const date = new Date(value);
        return value && Number.isFinite(date.getTime()) ? date.toLocaleString() : 'Never';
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
    const handleReset = async (id) => {
        if (newPassword.length < 6) {
            errorMessage('Password must be at least 6 characters');
            return;
        }
        setResetting(true);
        try {
            if (await onPasswordReset(id, newPassword)) {
                setResetId('');
                setNewPassword('');
            }
        } finally {
            setResetting(false);
        }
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
        <TableRegion className="sm-table-outer" label="Sales manager accounts">
            <table className="sm-table" role="table">
                <thead role="rowgroup">
                    <tr role="row">
                        <th scope="col" role="columnheader">User ID</th>
                        <th scope="col" role="columnheader">Name</th>
                        <th scope="col" role="columnheader">Email</th>
                        <th scope="col" role="columnheader">Status</th>
                        <th scope="col" role="columnheader">Package Start</th>
                        <th scope="col" role="columnheader">Package End</th>
                        <th scope="col" role="columnheader">Plan Alert</th>
                        <th scope="col" role="columnheader">Last Login</th>
                        <th scope="col" role="columnheader">Notes</th>
                        <th scope="col" role="columnheader">Staff</th>
                        <th scope="col" role="columnheader">Actions</th>
                        <th scope="col" role="columnheader">Created</th>
                    </tr>
                </thead>
                <tbody role="rowgroup">
                    {salesManagers.map((manager) => (
                        <tr
                            key={manager._id}
                            role="row"
                            className={manager.isEnabled === false ? 'sm-row--disabled' : ''}
                        >
                            {/* User ID */}
                            <td role="cell">
                                <span className="sm-account-field-label" aria-hidden="true">User ID</span>
                                <span className="badge badge-primary">{manager.userId}</span>
                            </td>

                            {/* Name */}
                            <td role="cell">
                                <span className="sm-account-field-label" aria-hidden="true">Name</span>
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
                                        aria-label={`Name for ${manager.userId}`}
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
                            <td role="cell">
                                <span className="sm-account-field-label" aria-hidden="true">Email</span>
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
                                        aria-label={`Email for ${manager.userId}`}
                                        placeholder="Email address"
                                    />
                                ) : (
                                    <span className="sm-cell-text">{manager.email || <em className="text-muted">—</em>}</span>
                                )}
                            </td>

                            {/* Status Toggle */}
                            <td role="cell">
                                <span className="sm-account-field-label" aria-hidden="true">Status</span>
                                <label className="sm-toggle" title={manager.isEnabled === false ? 'Enable manager' : 'Disable manager'}>
                                    <input
                                        type="checkbox"
                                        role="switch"
                                        aria-label={`Enabled for ${manager.userId}`}
                                        checked={manager.isEnabled !== false}
                                        disabled={togglingStatus[manager._id]}
                                        onChange={() => handleToggle(manager._id)}
                                    />
                                    <span className="sm-toggle__track" aria-hidden="true">
                                        <span className="sm-toggle__thumb" />
                                    </span>
                                    <span className="sm-toggle__label" aria-hidden="true">{manager.isEnabled === false ? 'Disabled' : 'Enabled'}</span>
                                </label>
                            </td>

                            <td className="sm-date-cell" role="cell">
                                <span className="sm-account-field-label" aria-hidden="true">Package Start</span>
                                {editingProfile[manager._id] ? (
                                    <input
                                        type="date"
                                        className="sm-inline-input"
                                        aria-label={`Package start for ${manager.userId}`}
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

                            <td className="sm-date-cell" role="cell">
                                <span className="sm-account-field-label" aria-hidden="true">Package End</span>
                                {editingProfile[manager._id] ? (
                                    <input
                                        type="date"
                                        className="sm-inline-input"
                                        aria-label={`Package end for ${manager.userId}`}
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

                            <td role="cell">
                                <span className="sm-account-field-label" aria-hidden="true">Plan Alert</span>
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

                            <td className="sm-date-cell" role="cell">
                                <span className="sm-account-field-label" aria-hidden="true">Last Login</span>
                                {formatDateTime(manager.lastLoginAt)}
                            </td>

                            {/* Notes — auto-save textarea */}
                            <td className="sm-notes-cell sm-account-wide" role="cell">
                                <span className="sm-account-field-label" aria-hidden="true">Notes</span>
                                <div className="sm-notes-wrap">
                                    <textarea
                                        className="sm-notes-ta"
                                        aria-label={`Notes for ${manager.userId}`}
                                        rows={2}
                                        placeholder="Write notes…"
                                        value={noteDrafts[manager._id] ?? manager.notes ?? ''}
                                        onChange={(e) => handleNoteChange(manager._id, e.target.value)}
                                    />
                                    <span role="status" className={`sm-note-status sm-note-status--${noteStatus[manager._id] || 'idle'}`}>
                                        {noteStatus[manager._id] === 'saving' && '⏳ Saving…'}
                                        {noteStatus[manager._id] === 'saved' && '✓ Saved'}
                                        {noteStatus[manager._id] === 'error' && '✕ Error'}
                                    </span>
                                </div>
                            </td>

                            {/* Staffs dropdown */}
                            <td role="cell">
                                <span className="sm-account-field-label" aria-hidden="true">Staff</span>
                                <div className="sm-staff-cell">
                                    <span className="sm-staff-count">{manager.staffCount ?? 0}</span>
                                    <span className="sm-staff-sep">/</span>
                                    <select
                                        className="sm-staff-select"
                                        aria-label={`Staff limit for ${manager.userId}`}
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
                            <td className="sm-account-wide" role="cell">
                                <span className="sm-account-field-label" aria-hidden="true">Actions</span>
                                <div className="sm-actions-cell">
                                    {editingProfile[manager._id] ? (
                                        <>
                                            {profileErrors[manager._id] && (
                                                <span className="sm-profile-error" role="alert">{profileErrors[manager._id]}</span>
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
                                                aria-label="New password"
                                                autoComplete="new-password"
                                                disabled={resetting}
                                                placeholder="New password"
                                                value={newPassword}
                                                onChange={(e) => setNewPassword(e.target.value)}
                                            />
                                            <button
                                                className="btn btn-sm btn-accent"
                                                onClick={() => handleReset(manager._id)}
                                                disabled={resetting}
                                            >
                                                {resetting ? 'Saving…' : 'Save password'}
                                            </button>
                                            <button
                                                className="btn btn-sm btn-outline"
                                                disabled={resetting}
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
                                                aria-label="Edit"
                                            >
                                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                                    <path d="m13.5 6.5 4 4M4 20l4.5-1 11-11a2.8 2.8 0 0 0-4-4l-11 11L4 20Z" />
                                                </svg>
                                            </button>
                                            <button
                                                className="sm-icon-btn sm-icon-btn--reset"
                                                onClick={() => { setResetId(manager._id); setNewPassword(''); }}
                                                title="Reset password"
                                                aria-label="Reset password"
                                            >
                                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                                    <path d="M13.5 9.5a5 5 0 1 0-5 5l2 .5 2 2h2v2h3v-3l-5-5Z" />
                                                </svg>
                                            </button>
                                            <button
                                                className="sm-icon-btn sm-icon-btn--delete"
                                                onClick={() => onDelete(manager._id)}
                                                title="Delete Sales Manager"
                                                aria-label="Delete Sales Manager"
                                            >
                                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                                    <path d="M3 6h18M9 6V4h6v2m4 0-1 15H6L5 6m5 4v7m4-7v7" />
                                                </svg>
                                            </button>
                                        </>
                                    )}
                                </div>
                            </td>

                            {/* Created date */}
                            <td className="sm-date-cell" role="cell">
                                <span className="sm-account-field-label" aria-hidden="true">Created</span>
                                {formatDate(manager.createdAt)}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </TableRegion>
    );
};

export default SalesManagerTable;
