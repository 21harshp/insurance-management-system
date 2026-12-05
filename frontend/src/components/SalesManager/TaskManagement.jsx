import Icon from '../Common/Icon';
import TableRegion from '../Common/TableRegion';
import Modal from '../Common/Modal';
import ConfirmAction from '../Common/ConfirmAction';
import { useState, useEffect, useCallback } from 'react';
import { taskAPI, staffAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { successMessage, errorMessage } from '../../utils/message';
import './TaskManagement.css';

const STATUS_OPTIONS = [
    { value: 'pending', label: 'Pending' },
    { value: 'in_progress', label: 'In Progress' },
    { value: 'done', label: 'Done' },
];

const statusLabel = (status) => STATUS_OPTIONS.find((o) => o.value === status)?.label || status;

const TaskManagement = ({ onTasksChange }) => {
    const { user } = useAuth();
    const isSalesManager = user?.role === 'salesManager';

    const [listTab, setListTab] = useState('todo');
    const [tasks, setTasks] = useState([]);
    const [staffList, setStaffList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [staffFilter, setStaffFilter] = useState('');
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [confirmation, setConfirmation] = useState(null);
    const [loadError, setLoadError] = useState(false);

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [assignedTo, setAssignedTo] = useState('');
    const [formError, setFormError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const fetchStaff = useCallback(async () => {
        if (!isSalesManager) return;
        try {
            const res = await staffAPI.getStaff();
            setStaffList(res.data.staff || []);
        } catch {
            setStaffList([]);
        }
    }, [isSalesManager]);

    const fetchTasks = useCallback(async () => {
        try {
            setLoading(true);
            setLoadError(false);
            const params = {
                archived: listTab === 'history' ? 'true' : 'false',
            };
            if (isSalesManager && staffFilter) {
                params.assignedTo = staffFilter;
            }
            const res = await taskAPI.getAll(params);
            setTasks(res.data || []);
        } catch {
            setLoadError(true);
            setTasks([]);
        } finally {
            setLoading(false);
        }
    }, [listTab, staffFilter, isSalesManager]);

    useEffect(() => {
        fetchStaff();
    }, [fetchStaff]);

    useEffect(() => {
        fetchTasks();
    }, [fetchTasks]);

    const resetForm = () => {
        setTitle('');
        setDescription('');
        setAssignedTo('');
        setFormError('');
    };

    const handleCreateTask = async (e) => {
        e.preventDefault();
        setFormError('');

        if (!title.trim()) {
            setFormError('Title is required');
            return;
        }
        if (isSalesManager && !assignedTo) {
            setFormError('Please select a staff member');
            return;
        }

        setIsSubmitting(true);
        try {
            const payload = {
                title: title.trim(),
                description: description.trim(),
            };
            if (isSalesManager) {
                payload.assignedTo = assignedTo;
            }
            await taskAPI.create(payload);
            successMessage('Task created');
            setShowCreateModal(false);
            resetForm();
            setListTab('todo');
            fetchTasks();
            onTasksChange?.();
        } catch (err) {
            setFormError(err.response?.data?.message || 'Failed to create task');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleStatusChange = async (taskId, status) => {
        try {
            await taskAPI.updateStatus(taskId, status);
            successMessage('Status updated');
            fetchTasks();
            onTasksChange?.();
        } catch (err) {
            errorMessage(err.response?.data?.message || 'Failed to update status');
        }
    };

    const handleTaskAction = async () => {
        if (confirmation.archive) {
            await taskAPI.archive(confirmation.id);
            successMessage('Task moved to history');
        } else {
            await taskAPI.delete(confirmation.id);
            successMessage('Task deleted');
        }
        fetchTasks();
        onTasksChange?.();
    };

    const formatDate = (date) => {
        if (!date) return '—';
        return new Date(date).toLocaleString();
    };

    const showTaskActions = isSalesManager || listTab === 'history';

    return (
        <div className="task-management">
            <header className="workspace-page-heading">
                <div>
                    <h1>Task Management</h1>
                    <p>
                        {isSalesManager
                            ? 'Create tasks for your team. Confirm staff-completed tasks to move them to history.'
                            : 'View and update your assigned tasks.'}
                    </p>
                </div>
                {listTab === 'todo' && (
                    <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => {
                            resetForm();
                            setShowCreateModal(true);
                        }}
                    >
                        <Icon name="plus" size={18} /> Create Task
                    </button>
                )}
            </header>

            <section className="card workspace-card" aria-label="Task records">
                <div className="task-toolbar">
                    <div className="task-list-tabs" role="group" aria-label="Task lists">
                        <button
                            type="button"
                            aria-pressed={listTab === 'todo'}
                            className={`task-list-tab${listTab === 'todo' ? ' active' : ''}`}
                            onClick={() => setListTab('todo')}
                        >
                            To Do
                        </button>
                        <button
                            type="button"
                            aria-pressed={listTab === 'history'}
                            className={`task-list-tab${listTab === 'history' ? ' active' : ''}`}
                            onClick={() => setListTab('history')}
                        >
                            History
                        </button>
                    </div>

                    {isSalesManager && listTab === 'todo' && staffList.length > 0 && (
                        <select
                            aria-label="Filter by staff member"
                            className="form-input task-staff-filter"
                            value={staffFilter}
                            onChange={(e) => setStaffFilter(e.target.value)}
                        >
                            <option value="">All staff</option>
                            {staffList.map((s) => (
                                <option key={s._id} value={s._id}>
                                    {s.name ? `${s.name} (${s.userId})` : s.userId}
                                </option>
                            ))}
                        </select>
                    )}
                </div>

                {loading ? (
                    <div className="table-status" role="status">
                        <span className="spinner spinner-sm" aria-hidden="true" />
                        Loading tasks…
                    </div>
                ) : loadError ? (
                    <div className="table-status">
                        <p role="alert">Tasks could not be loaded.</p>
                        <button type="button" className="btn btn-outline" onClick={fetchTasks}>Retry</button>
                    </div>
                ) : tasks.length === 0 ? (
                    <div className="empty-state">
                        {listTab === 'history' ? 'No completed tasks in history yet.' : 'No tasks yet. Create one to get started.'}
                    </div>
                ) : (
                    <TableRegion className="task-table-wrapper" label="Tasks">
                        <table className="task-table compact-record-table" role="table">
                            <thead role="rowgroup">
                                <tr role="row">
                                    <th scope="col" role="columnheader">Title</th>
                                    {isSalesManager && <th scope="col" role="columnheader">Assigned To</th>}
                                    <th scope="col" role="columnheader">Status</th>
                                    <th scope="col" role="columnheader">Created By</th>
                                    <th scope="col" role="columnheader">Updated</th>
                                    {showTaskActions && <th scope="col" role="columnheader">{listTab === 'history' ? 'Closed' : 'Actions'}</th>}
                                </tr>
                            </thead>
                            <tbody role="rowgroup">
                                {tasks.map((task) => (
                                    <tr role="row" key={task._id} className={task.awaitingSmConfirmation ? 'task-row-awaiting' : ''}>
                                        <td role="cell" className="record-primary">
                                            <div className="task-cell-title">{task.title}</div>
                                            {task.description && (
                                                <div className="task-cell-desc">{task.description}</div>
                                            )}
                                        </td>
                                        {isSalesManager && (
                                            <td role="cell"><span className="record-label" aria-hidden="true">Assigned to</span>
                                                <span className="badge">
                                                    {task.assignedTo?.name || task.assignedTo?.userId || '—'}
                                                </span>
                                            </td>
                                        )}
                                        <td role="cell"><span className="record-label" aria-hidden="true">Status</span>
                                            {!isSalesManager && listTab === 'todo' ? (
                                                <select
                                                    aria-label={`Status for ${task.title}`}
                                                    className="form-input task-status-select"
                                                    value={task.status}
                                                    onChange={(e) => handleStatusChange(task._id, e.target.value)}
                                                >
                                                    {STATUS_OPTIONS.map((opt) => (
                                                        <option key={opt.value} value={opt.value}>
                                                            {opt.label}
                                                        </option>
                                                    ))}
                                                </select>
                                            ) : (
                                                <span className={`task-status-badge status-${task.status}`}>
                                                    {statusLabel(task.status)}
                                                    {task.awaitingSmConfirmation && isSalesManager && (
                                                        <span className="task-awaiting-label"> · Awaiting you</span>
                                                    )}
                                                </span>
                                            )}
                                        </td>
                                        <td role="cell"><span className="record-label" aria-hidden="true">Created by</span>
                                            {task.createdBy?.name || task.createdBy?.userId || '—'}
                                        </td>
                                        <td role="cell"><span className="record-label" aria-hidden="true">Updated</span>{formatDate(task.updatedAt)}</td>
                                        {showTaskActions && (
                                            <td role="cell" className="record-actions">
                                                <div className="task-actions">
                                                    {isSalesManager && listTab === 'todo' && task.awaitingSmConfirmation && (
                                                        <button
                                                            type="button"
                                                            className="btn btn-sm btn-accent"
                                                            onClick={() => setConfirmation({ id: task._id, archive: true })}
                                                        >
                                                            <Icon name="check" size={16} /> Confirm Done
                                                        </button>
                                                    )}
                                                    {isSalesManager && listTab === 'todo' && !task.isArchived && (
                                                        <button
                                                            type="button"
                                                            className="btn btn-sm btn-danger-outline"
                                                            onClick={() => setConfirmation({ id: task._id, archive: false })}
                                                        >
                                                            <Icon name="delete" size={16} /> Delete
                                                        </button>
                                                    )}
                                                    {listTab === 'history' && task.archivedAt && (
                                                        <span className="text-muted task-archived-date">
                                                            <span className="record-label" aria-hidden="true">Closed</span>
                                                            {formatDate(task.archivedAt)}
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                        )}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </TableRegion>
                )}
            </section>

            {confirmation && (
                <ConfirmAction
                    title={confirmation.archive ? 'Complete task' : 'Delete task'}
                    message={confirmation.archive ? 'Mark this task complete and move it to history.' : 'Permanently delete this task?'}
                    action={confirmation.archive ? 'Complete task' : 'Delete task'}
                    destructive={!confirmation.archive}
                    onClose={() => setConfirmation(null)}
                    onConfirm={handleTaskAction}
                />
            )}

            {showCreateModal && (
                <Modal onClose={() => setShowCreateModal(false)} title="Create New Task" busy={isSubmitting}>
                    <div className="modal-body">
                        {formError && <div className="alert alert-error" role="alert">{formError}</div>}
                        <form onSubmit={handleCreateTask}>
                            <div className="form-group">
                                <label className="form-label required" htmlFor="task-title">Title</label>
                                <input
                                    id="task-title"
                                    type="text"
                                    className="form-input"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder="Task title"
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label" htmlFor="task-description">Description</label>
                                <textarea
                                    id="task-description"
                                    className="form-input task-textarea"
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder="Optional details"
                                    rows={3}
                                />
                            </div>
                            {isSalesManager && (
                                <div className="form-group">
                                    <label className="form-label required" htmlFor="task-assignee">Assign to</label>
                                    {staffList.length === 0 ? (
                                        <p className="text-muted">No staff members. Create staff accounts first.</p>
                                    ) : (
                                        <select
                                            className="form-input"
                                            id="task-assignee"
                                            value={assignedTo}
                                            onChange={(e) => setAssignedTo(e.target.value)}
                                            required
                                        >
                                            <option value="">Select staff member</option>
                                            {staffList.map((s) => (
                                                <option key={s._id} value={s._id}>
                                                    {s.name ? `${s.name} (${s.userId})` : s.userId}
                                                </option>
                                            ))}
                                        </select>
                                    )}
                                </div>
                            )}
                            <button
                                type="submit"
                                className="btn btn-primary w-full"
                                disabled={isSubmitting || (isSalesManager && staffList.length === 0)}
                            >
                                {isSubmitting ? 'Creating...' : 'Create Task'}
                            </button>
                        </form>
                    </div>
                </Modal>
            )}
        </div>
    );
};

export default TaskManagement;
