import { useState } from 'react';
import Navbar from '../Common/Navbar';
import { useAuth } from '../../context/AuthContext';
import ChangePassword from '../Auth/ChangePassword';
import SalesManagerOverview from './SalesManagerOverview';
import HealthInsuranceForm from './HealthInsuranceForm';
import HealthInsuranceTable from './HealthInsuranceTable';
import MotorInsuranceForm from './MotorInsuranceForm';
import MotorInsuranceTable from './MotorInsuranceTable';
import LifeInsuranceForm from './LifeInsuranceForm';
import LifeInsuranceTable from './LifeInsuranceTable';
import StaffManagement from './StaffManagement';
import TaskManagement from './TaskManagement';
import './SalesManagerDashboard.css';

const INSURANCE_LABELS = {
    health: 'Health',
    motor: 'Motor',
    life: 'Life',
    staff: 'My Staff',
    tasks: 'Tasks',
};

const SalesManagerDashboard = () => {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState('dashboard');
    const [showChangePassword, setShowChangePassword] = useState(false);
    const [showFormModal, setShowFormModal] = useState(false);
    const [editingPolicy, setEditingPolicy] = useState(null);
    const [formMode, setFormMode] = useState('create');
    const [refreshTrigger, setRefreshTrigger] = useState(0);

    const isInsuranceTab = activeTab !== 'dashboard' && activeTab !== 'tasks';
    const isTasksTab = activeTab === 'tasks';
    const insuranceLabel = INSURANCE_LABELS[activeTab] || '';

    const bumpDashboardRefresh = () => setRefreshTrigger((prev) => prev + 1);

    const handlePolicyCreated = () => {
        setEditingPolicy(null);
        setShowFormModal(false);
        bumpDashboardRefresh();
    };

    const handleRenew = (policy) => {
        setEditingPolicy(policy);
        setFormMode('renew');
        setShowFormModal(true);
    };

    const handleEdit = (policy) => {
        setEditingPolicy(policy);
        setFormMode('edit');
        setShowFormModal(true);
    };

    const handleCloseModal = () => {
        setShowFormModal(false);
        setEditingPolicy(null);
        setFormMode('create');
    };

    const handleCreatePolicy = () => {
        setEditingPolicy(null);
        setFormMode('create');
        setShowFormModal(true);
    };

    return (
        <div>
            <Navbar
                onChangePassword={() => setShowChangePassword(true)}
                activeTab={activeTab}
                onActiveTabChange={setActiveTab}
            />

            <div className="container">
                {user?.planWarning && (
                    <div className="sm-plan-warning-banner">
                        Your plan ends in {user.planWarning.daysLeft} day{user.planWarning.daysLeft === 1 ? '' : 's'}. Contact your administrator.
                    </div>
                )}
                {activeTab === 'dashboard' ? (
                    <div className="sm-dashboard-page">
                        <SalesManagerOverview
                            onNavigate={setActiveTab}
                            refreshTrigger={refreshTrigger}
                        />
                    </div>
                ) : isTasksTab ? (
                    <div className="dashboard-table-full">
                        <div className="card">
                            <TaskManagement onTasksChange={bumpDashboardRefresh} />
                        </div>
                    </div>
                ) : (
                    <>
                    <div className="dashboard-header">
                        <h1>{insuranceLabel} Insurance</h1>
                    </div>
                    <div className="dashboard-table-full">
                        <div className="card">
                            <div className="card-header card-header-with-actions">
                                <h3 className="card-title">
                                    {insuranceLabel} Insurance Policies
                                </h3>
                                <button
                                    className="btn btn-primary btn-sm"
                                    onClick={handleCreatePolicy}
                                >
                                    + Add New Policy
                                </button>
                            </div>

                            {activeTab === 'health' ? (
                                <HealthInsuranceTable
                                    refreshTrigger={refreshTrigger}
                                    onRenew={handleRenew}
                                    onEdit={handleEdit}
                                />
                            ) : activeTab === 'motor' ? (
                                <MotorInsuranceTable
                                    refreshTrigger={refreshTrigger}
                                    onRenew={handleRenew}
                                    onEdit={handleEdit}
                                />
                            ) : activeTab === 'life' ? (
                                <LifeInsuranceTable
                                    refreshTrigger={refreshTrigger}
                                    onEdit={handleEdit}
                                />
                            ) : activeTab === 'staff' ? (
                                <StaffManagement />
                            ) : null}
                        </div>
                    </div>
                    </>
                )}
            </div>

            {showFormModal && isInsuranceTab && (
                <div className="modal-overlay" onClick={handleCloseModal}>
                    <div className="modal modal-lg" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3 className="modal-title">
                                {formMode === 'edit'
                                    ? `Edit ${insuranceLabel} Policy`
                                    : formMode === 'renew'
                                        ? `Renew ${insuranceLabel} Policy`
                                        : `Create New ${insuranceLabel} Policy`}
                            </h3>
                            <button className="modal-close" onClick={handleCloseModal}>×</button>
                        </div>

                        {activeTab === 'health' ? (
                            <HealthInsuranceForm
                                onSuccess={handlePolicyCreated}
                                editingPolicy={editingPolicy}
                                formMode={formMode}
                            />
                        ) : activeTab === 'motor' ? (
                            <MotorInsuranceForm
                                onSuccess={handlePolicyCreated}
                                editingPolicy={editingPolicy}
                                formMode={formMode}
                            />
                        ) : activeTab === 'life' ? (
                            <LifeInsuranceForm
                                onSuccess={handlePolicyCreated}
                                editingPolicy={editingPolicy}
                                formMode={formMode}
                            />
                        ) : null}
                    </div>
                </div>
            )}

            <ChangePassword
                isOpen={showChangePassword}
                onClose={() => setShowChangePassword(false)}
            />
        </div>
    );
};

export default SalesManagerDashboard;
