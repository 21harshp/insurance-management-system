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
            const params = {
                archived: listTab === 'history' ? 'true' : 'false',
            };
            if (isSalesManager && staffFilter) {
                params.assignedTo = staffFilter;
            }
            const res = await taskAPI.getAll(params);
            setTasks(res.data || []);
        } catch {
            errorMessage('Failed to load tasks');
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

    const handleArchive = async (taskId) => {
        if (!window.confirm('Mark this task as fully complete and move it to history?')) {
            return;
        }
        try {
            await taskAPI.archive(taskId);
            successMessage('Task moved to history');
            fetchTasks();
            onTasksChange?.();
        } catch (err) {
            errorMessage(err.response?.data?.message || 'Failed to archive task');
        }
    };

    const handleDelete = async (taskId) => {
        if (!window.confirm('Delete this task?')) return;
        try {
            await taskAPI.delete(taskId);
            successMessage('Task deleted');
            fetchTasks();
            onTasksChange?.();
        } catch (err) {
            errorMessage(err.response?.data?.message || 'Failed to delete task');
        }
    };

    const formatDate = (date) => {
        if (!date) return '—';
        return new Date(date).toLocaleString();
    };

    return (
        <div className="task-management">
            <div className="task-header">
                <div>
                    <h3 className="task-title">Task Management</h3>
                    <p className="text-muted task-subtitle">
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
                        + Create Task
                    </button>
                )}
            </div>

            <div className="task-toolbar">
                <div className="task-list-tabs" role="tablist" aria-label="Task lists">
                    <button
                        type="button"
                        role="tab"
                        aria-selected={listTab === 'todo'}
                        className={`task-list-tab${listTab === 'todo' ? ' active' : ''}`}
                        onClick={() => setListTab('todo')}
                    >
                        To Do
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={listTab === 'history'}
                        className={`task-list-tab${listTab === 'history' ? ' active' : ''}`}
                        onClick={() => setListTab('history')}
                    >
                        History
                    </button>
                </div>

                {isSalesManager && listTab === 'todo' && staffList.length > 0 && (
                    <select
                        className="form-input task-staff-filter"
                        value={staffFilter}
                        onChange={(e) => setStaffFilter(e.target.value)}
                        aria-label="Filter by staff"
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
                <div className="text-center" style={{ padding: '2rem' }}>
                    <div className="spinner" />
                </div>
            ) : tasks.length === 0 ? (
                <div className="empty-state">
                    {listTab === 'history' ? 'No completed tasks in history yet.' : 'No tasks yet. Create one to get started.'}
                </div>
            ) : (
                <div className="task-table-wrapper">
                    <table className="task-table">
                        <thead>
                            <tr>
                                <th>Title</th>
                                {isSalesManager && <th>Assigned To</th>}
                                <th>Status</th>
                                <th>Created By</th>
                                <th>Updated</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {tasks.map((task) => (
                                <tr key={task._id} className={task.awaitingSmConfirmation ? 'task-row-awaiting' : ''}>
                                    <td>
                                        <div className="task-cell-title">{task.title}</div>
                                        {task.description && (
                                            <div className="task-cell-desc">{task.description}</div>
                                        )}
                                    </td>
                                    {isSalesManager && (
                                        <td>
                                            <span className="badge">
                                                {task.assignedTo?.name || task.assignedTo?.userId || '—'}
                                            </span>
                                        </td>
                                    )}
                                    <td>
                                        {!isSalesManager && listTab === 'todo' ? (
                                            <select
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
                                    <td>
                                        {task.createdBy?.name || task.createdBy?.userId || '—'}
                                    </td>
                                    <td>{formatDate(task.updatedAt)}</td>
                                    <td>
                                        <div className="task-actions">
                                            {isSalesManager && listTab === 'todo' && task.awaitingSmConfirmation && (
                                                <button
                                                    type="button"
                                                    className="btn btn-sm btn-accent"
                                                    onClick={() => handleArchive(task._id)}
                                                >
                                                    Confirm Done
                                                </button>
                                            )}
                                            {isSalesManager && listTab === 'todo' && !task.isArchived && (
                                                <button
                                                    type="button"
                                                    className="btn btn-sm btn-danger"
                                                    onClick={() => handleDelete(task._id)}
                                                >
                                                    Delete
                                                </button>
                                            )}
                                            {listTab === 'history' && task.archivedAt && (
                                                <span className="text-muted task-archived-date">
                                                    Closed {formatDate(task.archivedAt)}
                                                </span>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {showCreateModal && (
                <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3 className="modal-title">Create New Task</h3>
                            <button type="button" className="modal-close" onClick={() => setShowCreateModal(false)}>×</button>
                        </div>
                        <div className="modal-body">
                            {formError && <div className="alert alert-error">{formError}</div>}
                            <form onSubmit={handleCreateTask}>
                                <div className="form-group">
                                    <label className="form-label required">Title</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        value={title}
                                        onChange={(e) => setTitle(e.target.value)}
                                        placeholder="Task title"
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Description</label>
                                    <textarea
                                        className="form-input task-textarea"
                                        value={description}
                                        onChange={(e) => setDescription(e.target.value)}
                                        placeholder="Optional details"
                                        rows={3}
                                    />
                                </div>
                                {isSalesManager && (
                                    <div className="form-group">
                                        <label className="form-label required">Assign to</label>
                                        {staffList.length === 0 ? (
                                            <p className="text-muted">No staff members. Create staff accounts first.</p>
                                        ) : (
                                            <select
                                                className="form-input"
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
                    </div>
                </div>
            )}
        </div>
    );
};

export default TaskManagement;
