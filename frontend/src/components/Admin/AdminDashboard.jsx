import Icon from '../Common/Icon';
import Modal from '../Common/Modal';
import ConfirmAction from '../Common/ConfirmAction';
import { useState, useEffect, useRef } from 'react';
import Navbar from '../Common/Navbar';
import SalesManagerForm from './SalesManagerForm';
import SalesManagerTable from './SalesManagerTable';
import { userAPI } from '../../services/api';
import { errorMessage, successMessage } from '../../utils/message';
import './AdminDashboard.css';

const AdminDashboard = () => {
    const [salesManagers, setSalesManagers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [creatingManager, setCreatingManager] = useState(false);
    const [deleteId, setDeleteId] = useState(null);
    const latestRequest = useRef(0);

    const fetchSalesManagers = async () => {
        const request = ++latestRequest.current;
        try {
            const response = await userAPI.getSalesManagers();
            if (request === latestRequest.current) {
                setSalesManagers(response.data);
                setError('');
            }
        } catch (err) {
            if (request === latestRequest.current) setError('Failed to load sales managers.');
            console.error(err);
        } finally {
            if (request === latestRequest.current) setLoading(false);
        }
    };

    useEffect(() => {
        fetchSalesManagers();
    }, []);

    const handleManagerCreated = () => {
        fetchSalesManagers();
        setShowModal(false);
    };

    const handlePasswordReset = async (id, newPassword) => {
        try {
            await userAPI.resetPassword(id, { newPassword });
            successMessage('Password reset successfully');
            return true;
        } catch (err) {
            errorMessage(err.response?.data?.message || 'Failed to reset password');
            return false;
        }
    };

    const handleToggleStatus = async (id) => {
        try {
            await userAPI.toggleStatus(id);
            fetchSalesManagers();
        } catch (err) {
            errorMessage('Failed to update status');
            console.error(err);
        }
    };

    const handleUpdateNotes = async (id, notes) => {
        try {
            await userAPI.updateNotes(id, notes);
        } catch (err) {
            console.error(err);
            throw err;
        }
    };

    const handleUpdateProfile = async (id, data) => {
        try {
            await userAPI.updateProfile(id, data);
            fetchSalesManagers();
        } catch (err) {
            const msg = err.response?.data?.message || 'Failed to update profile';
            errorMessage(msg);
            console.error(err);
            throw err;
        }
    };

    const handleDeleteManager = async () => {
        await userAPI.deleteSalesManager(deleteId);
        successMessage('Sales manager deleted');
        fetchSalesManagers();
    };

    const handleUpdateMaxStaff = async (id, maxStaffAllowed) => {
        try {
            await userAPI.updateMaxStaff(id, maxStaffAllowed);
            fetchSalesManagers();
        } catch (err) {
            errorMessage(err.response?.data?.message || 'Failed to update staff limit');
            console.error(err);
            throw err;
        }
    };

    return (
        <div className="admin-workspace">
            <Navbar />

            <main className="container">
                {/* ── Page Header ── */}
                <div className="admin-header">
                    <div className="admin-header__left">
                        <h1>Admin Dashboard</h1>
                        <p className="text-muted">Manage Sales Managers</p>
                    </div>
                    <button
                        className="btn btn-primary admin-create-btn"
                        onClick={() => setShowModal(true)}
                    >
                        <Icon name="plus" size={18} /> Create Sales Manager
                    </button>
                </div>

                {error && (
                    <div className="alert alert-error admin-load-error">
                        <p role="alert">{error}</p>
                        <button type="button" className="btn btn-outline" onClick={fetchSalesManagers}>Retry</button>
                    </div>
                )}

                {/* ── Table Card ── */}
                <div className="card">
                    <div className="card-header">
                        <h3 className="card-title">Sales Managers</h3>
                        <span className="admin-count-badge">{salesManagers.length} total</span>
                    </div>
                    {loading ? (
                        <div className="table-status" role="status">
                            <span className="spinner spinner-sm" aria-hidden="true" />
                            Loading sales managers…
                        </div>
                    ) : !error || salesManagers.length > 0 ? (
                        <SalesManagerTable
                            salesManagers={salesManagers}
                            onPasswordReset={handlePasswordReset}
                            onToggleStatus={handleToggleStatus}
                            onUpdateNotes={handleUpdateNotes}
                            onUpdateProfile={handleUpdateProfile}
                            onDelete={setDeleteId}
                            onUpdateMaxStaff={handleUpdateMaxStaff}
                        />
                    ) : null}
                </div>
            </main>

            {deleteId && (
                <ConfirmAction
                    title="Delete sales manager"
                    message="Permanently delete this sales manager and their staff accounts?"
                    action="Delete sales manager"
                    destructive
                    onClose={() => setDeleteId(null)}
                    onConfirm={handleDeleteManager}
                />
            )}

            {/* ── Create Modal ── */}
            {showModal && (
                <Modal onClose={() => setShowModal(false)} title="Create Sales Manager" busy={creatingManager}>
                    <SalesManagerForm onSuccess={handleManagerCreated} loading={creatingManager} setLoading={setCreatingManager} />
                </Modal>
            )}
        </div>
    );
};

export default AdminDashboard;
