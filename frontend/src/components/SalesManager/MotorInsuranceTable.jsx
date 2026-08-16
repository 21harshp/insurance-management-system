import { useState, useEffect } from 'react';
import { motorInsuranceAPI, staffAPI } from '../../services/api';
import { successMessage } from '../../utils/message';
import { exportToExcel } from '../../utils/exportExcel';
import DeleteConfirmModal from '../Common/DeleteConfirmModal';

const MotorInsuranceTable = ({ refreshTrigger, onRenew, onEdit }) => {
    const [policies, setPolicies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchName, setSearchName] = useState('');
    const [selectedMonthYear, setSelectedMonthYear] = useState('');
    const [selectedCreatedBy, setSelectedCreatedBy] = useState('');
    const [appliedSearch, setAppliedSearch] = useState('');
    const [appliedMonthYear, setAppliedMonthYear] = useState('');
    const [appliedCreatedBy, setAppliedCreatedBy] = useState('');
    const [staffList, setStaffList] = useState([]);
    const [expandedRow, setExpandedRow] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleteLoading, setDeleteLoading] = useState(false);
    const [deleteError, setDeleteError] = useState('');



    const fetchPolicies = async () => {
        try {
            setLoading(true);
            const params = {};

            // Parse month-year picker value (format: YYYY-MM)
            if (appliedMonthYear) {
                const [year, month] = appliedMonthYear.split('-');
                params.year = year;
                params.month = parseInt(month) - 1;
            }

            if (appliedSearch) params.search = appliedSearch;
            if (appliedCreatedBy) params.addedBy = appliedCreatedBy;

            const response = await motorInsuranceAPI.getAll(params);
            setPolicies(response.data);
        } catch (err) {
            console.error('Failed to fetch policies:', err);
        } finally {
            setLoading(false);
        }
    };

    // Fetch staff list for creator filter
    useEffect(() => {
        const fetchStaff = async () => {
            try {
                const response = await staffAPI.getStaff();
                if (response.data && response.data.staff) {
                    setStaffList(response.data.staff);
                }
            } catch (err) {
                console.error('Failed to fetch staff for filters:', err);
            }
        };
        fetchStaff();
    }, []);

    useEffect(() => {
        fetchPolicies();
    }, [refreshTrigger, appliedSearch, appliedMonthYear, appliedCreatedBy]);

    const handleSearch = () => {
        setAppliedSearch(searchName);
        setAppliedMonthYear(selectedMonthYear);
        setAppliedCreatedBy(selectedCreatedBy);
    };

    const handleClearMonth = () => {
        setSelectedMonthYear('');
        setAppliedMonthYear('');
    };

    const handleReset = () => {
        setSearchName('');
        setSelectedMonthYear('');
        setSelectedCreatedBy('');
        setAppliedSearch('');
        setAppliedMonthYear('');
        setAppliedCreatedBy('');
    };

    const handleDelete = (insurance) => {
        setDeleteError('');
        setDeleteTarget(insurance);
    };

    const handleConfirmDelete = async (password) => {
        if (!deleteTarget) return;

        try {
            setDeleteLoading(true);
            setDeleteError('');
            const response = await motorInsuranceAPI.delete(deleteTarget._id, password);
            if (response.status === 200) {
                successMessage(response?.data?.message || 'Insurance deleted successfully');
                setDeleteTarget(null);
                fetchPolicies();
            }
        } catch (err) {
            console.error('Failed to delete insurance:', err);
            setDeleteError(err?.response?.data?.message || 'Failed to delete insurance');
        } finally {
            setDeleteLoading(false);
        }
    };

    const shouldShowRenewButton = (policyEndDate) => {
        const currentDate = new Date();
        const currentMonth = currentDate.getMonth();
        const currentYear = currentDate.getFullYear();

        const endDate = new Date(policyEndDate);
        const endMonth = endDate.getMonth();
        const endYear = endDate.getFullYear();

        // Show if current month equals end month OR current month equals end month + 1
        const sameMonthYear = currentMonth === endMonth && currentYear === endYear;
        const nextMonth = (currentMonth === (endMonth + 1) % 12) &&
            (endMonth === 11 ? currentYear === endYear + 1 : currentYear === endYear);

        return sameMonthYear || nextMonth;
    };

    const toggleRowExpansion = (policyId) => {
        setExpandedRow(expandedRow === policyId ? null : policyId);
    };

    const handleExport = () => {
        const rows = policies.map((p) => ({
            'Registration Number': p.registrationNumber || '',
            'Policy Number': p.policyNumber || '',
            'Policy Holder Name': p.policyHolderName || '',
            'Policy Holder DOB': formatDate(p.policyHolderDOB),
            'Mobile Number': p.mobileNumber || '',
            'Insurance Company': p.insuranceCompanyName || '',
            'Service Provider': p.serviceProviderCompanyName || '',
            'Policy Start Date': formatDate(p.policyStartDate),
            'Policy End Date': formatDate(p.policyEndDate),
            'Premium Amount': p.premiumAmount || '',
            'Nominee Name': p.nomineeName || '',
            'Nominee DOB': formatDate(p.nomineeDOB),
            'Agent Name': p.agentName || '',
            'Policy Copy Link': p.policyCopyLink || '',
        }));
        const label = selectedMonthYear ? `Motor_${selectedMonthYear}` : 'Motor_Insurance';
        exportToExcel(rows, label);
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    if (loading) {
        return (
            <div className="text-center" style={{ padding: '2rem' }}>
                <div className="spinner"></div>
            </div>
        );
    }

    return (
        <div>
            <div className="flex gap-3 mb-4 table-filters" style={{ marginBottom: '1.5rem', alignItems: 'center' }}>
                <div className="form-group" style={{ marginBottom: 0, flex: 1 }}>
                    <input
                        type="text"
                        className="form-input"
                        placeholder="Search by policy holder name..."
                        value={searchName}
                        onChange={(e) => setSearchName(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                    />
                </div>
                <div className="form-group" style={{ marginBottom: 0, minWidth: '220px', position: 'relative' }}>
                    <div style={{ position: 'relative' }}>
                        <input
                            type="month"
                            className="form-input"
                            value={selectedMonthYear}
                            onChange={(e) => setSelectedMonthYear(e.target.value)}
                            title="Click to select month and year"
                            style={{ paddingRight: selectedMonthYear ? '2.5rem' : '1rem', cursor: 'pointer' }}
                            onKeyDown={(e) => e.preventDefault()}
                        />
                        {selectedMonthYear && (
                            <button
                                onClick={handleClearMonth}
                                className="btn btn-sm"
                                style={{
                                    position: 'absolute',
                                    right: '0.5rem',
                                    top: '50%',
                                    transform: 'translateY(-50%)',
                                    padding: '0.25rem 0.5rem',
                                    fontSize: '0.75rem',
                                    background: 'var(--bg-tertiary)',
                                    border: 'none',
                                    color: 'var(--text-muted)',
                                    cursor: 'pointer',
                                    borderRadius: 'var(--radius-sm)'
                                }}
                                title="Clear filter"
                            >
                                ✕
                            </button>
                        )}
                    </div>
                </div>
                <div className="form-group" style={{ marginBottom: 0, minWidth: '200px' }}>
                    <select
                        className="form-input"
                        value={selectedCreatedBy}
                        onChange={(e) => setSelectedCreatedBy(e.target.value)}
                        style={{ cursor: 'pointer' }}
                    >
                        <option value="">All Created By</option>
                        <option value="sm">Sales Manager</option>
                        {staffList.map((staff) => (
                            <option key={staff._id} value={staff.userId}>
                                {staff.name ? `${staff.name} (${staff.userId})` : staff.userId}
                            </option>
                        ))}
                    </select>
                </div>
                <button
                    className="btn btn-primary btn-sm"
                    onClick={handleSearch}
                    style={{ whiteSpace: 'nowrap' }}
                >
                    Search
                </button>
                <button
                    className="btn btn-sm"
                    onClick={handleReset}
                    style={{ whiteSpace: 'nowrap', border: '1px solid #fecaca', color: '#ef4444', background: 'var(--bg-tertiary)' }}
                >
                    Reset
                </button>
                <button
                    onClick={handleExport}
                    disabled={policies.length === 0}
                    title="Download filtered data as Excel"
                    style={{
                        background: 'none',
                        border: 'none',
                        cursor: policies.length === 0 ? 'not-allowed' : 'pointer',
                        opacity: policies.length === 0 ? 0.4 : 1,
                        padding: '0.25rem',
                        display: 'flex',
                        alignItems: 'center'
                    }}
                >
                    <img src="/excel_icon.png" alt="Download Excel" style={{ width: '36px', height: '36px' }} />
                </button>
            </div>

            {policies.length === 0 ? (
                <div className="text-center text-muted" style={{ padding: '2rem' }}>
                    No policies found
                </div>
            ) : (
                <div className="table-container">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Registration No.</th>
                                <th>Policy Holder</th>
                                <th>Mobile</th>
                                <th>Company</th>
                                <th>Start Date</th>
                                <th>End Date</th>
                                <th>Premium</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {policies.map((policy) => (
                                <>
                                    <tr key={policy._id}>
                                        <td>
                                            <span className="badge badge-primary">
                                                {policy.registrationNumber}
                                            </span>
                                        </td>
                                        <td>
                                            <div>
                                                <div style={{ fontWeight: 500 }}>
                                                    {policy.policyHolderName}
                                                    {policy.addedByStaffId && (
                                                        <span className="badge" style={{ marginLeft: '0.5rem', fontSize: '0.65rem', backgroundColor: '#e0e7ff', color: '#4f46e5' }}>
                                                            Staff: {policy.addedByStaffName || policy.addedByStaffId}
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                                                    DOB: {formatDate(policy.policyHolderDOB)}
                                                </div>
                                            </div>
                                        </td>
                                        <td>{policy.mobileNumber}</td>
                                        <td>{policy.insuranceCompanyName}</td>
                                        <td>{formatDate(policy.policyStartDate)}</td>
                                        <td>
                                            <span className={
                                                new Date(policy.policyEndDate) < new Date()
                                                    ? 'badge badge-danger'
                                                    : 'badge badge-success'
                                            }>
                                                {formatDate(policy.policyEndDate)}
                                            </span>
                                        </td>
                                        <td>₹{policy.premiumAmount.toLocaleString()}</td>
                                        <td>
                                            <div className="flex gap-1 table-row-actions">
                                                <button
                                                    className="btn btn-sm btn-outline"
                                                    onClick={() => toggleRowExpansion(policy._id)}
                                                >
                                                    {expandedRow === policy._id ? 'Hide' : 'Details'}
                                                </button>
                                                {policy.policyCopyLink?.trim() && (
                                                    <a
                                                        href={policy.policyCopyLink.trim()}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="btn btn-sm btn-outline"
                                                    >
                                                        View
                                                    </a>
                                                )}
                                                {shouldShowRenewButton(policy.policyEndDate) && (
                                                    <button
                                                        className="btn btn-sm btn-accent"
                                                        onClick={() => onRenew(policy)}
                                                    >
                                                        Renew
                                                    </button>
                                                )}
                                                <button
                                                    className="btn btn-sm btn-secondary"
                                                    onClick={() => onEdit(policy)}
                                                    title="Edit policy"
                                                    aria-label="Edit policy"
                                                    style={{
                                                        background: '#f1f5f9',
                                                        border: '1px solid #6366f1',
                                                        color: '#6366f1',
                                                        display: 'inline-flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        minWidth: '36px',
                                                        padding: '0.35rem 0.5rem',
                                                        boxShadow: 'none',
                                                    }}
                                                >
                                                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">
                                                        <path fill="currentColor" d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75zM21.41 6.34l-3.75-3.75l-2.53 2.54l3.75 3.75z" />
                                                    </svg>
                                                </button>
                                                <button
                                                    className="btn btn-sm"
                                                    onClick={() => handleDelete(policy)}
                                                    title="Delete policy"
                                                    aria-label="Delete policy"
                                                    style={{
                                                        background: '#fef2f2',
                                                        border: '1px solid #ef4444',
                                                        color: '#ef4444',
                                                        display: 'inline-flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        minWidth: '36px',
                                                        padding: '0.35rem 0.5rem',
                                                        boxShadow: 'none',
                                                    }}
                                                >
                                                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">
                                                        <path fill="currentColor" d="m20.37 8.91l-1 1.73l-12.13-7l1-1.73l3.04 1.75l1.36-.37l4.33 2.5l.37 1.37zM6 19V7h5.07L18 11v8a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2m2 0h8v-6.8L10.46 9H8z" />
                                                    </svg>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                    {expandedRow === policy._id && (
                                        <tr>
                                            <td colSpan="8" style={{ backgroundColor: 'var(--bg-secondary)', padding: '1.5rem' }}>
                                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
                                                    <div>
                                                        <strong>Registration Number:</strong>
                                                        <div>{policy.registrationNumber}</div>
                                                    </div>
                                                    <div>
                                                        <strong>Policy Number:</strong>
                                                        <div>{policy.policyNumber}</div>
                                                    </div>
                                                    <div>
                                                        <strong>Policy Holder Name:</strong>
                                                        <div>{policy.policyHolderName}</div>
                                                    </div>
                                                    <div>
                                                        <strong>Policy Holder DOB:</strong>
                                                        <div>{formatDate(policy.policyHolderDOB)}</div>
                                                    </div>
                                                    <div>
                                                        <strong>Mobile Number:</strong>
                                                        <div>{policy.mobileNumber}</div>
                                                    </div>
                                                    <div>
                                                        <strong>Insurance Company:</strong>
                                                        <div>{policy.insuranceCompanyName}</div>
                                                    </div>
                                                    <div>
                                                        <strong>Service Provider:</strong>
                                                        <div>{policy.serviceProviderCompanyName}</div>
                                                    </div>
                                                    <div>
                                                        <strong>Policy Start Date:</strong>
                                                        <div>{formatDate(policy.policyStartDate)}</div>
                                                    </div>
                                                    <div>
                                                        <strong>Policy End Date:</strong>
                                                        <div>{formatDate(policy.policyEndDate)}</div>
                                                    </div>
                                                    <div>
                                                        <strong>Premium Amount:</strong>
                                                        <div>₹{policy.premiumAmount.toLocaleString()}</div>
                                                    </div>
                                                    <div>
                                                        <strong>Nominee Name:</strong>
                                                        <div>{policy.nomineeName}</div>
                                                    </div>
                                                    <div>
                                                        <strong>Nominee DOB:</strong>
                                                        <div>{formatDate(policy.nomineeDOB)}</div>
                                                    </div>
                                                    {policy.agentName && (
                                                        <div>
                                                            <strong>Agent Name:</strong>
                                                            <div>{policy.agentName}</div>
                                                        </div>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <DeleteConfirmModal
                isOpen={!!deleteTarget}
                title="Delete Motor Policy"
                message="Enter your login password to permanently delete this motor insurance entry."
                loading={deleteLoading}
                error={deleteError}
                onConfirm={handleConfirmDelete}
                onClose={() => {
                    if (deleteLoading) return;
                    setDeleteTarget(null);
                    setDeleteError('');
                }}
            />
        </div>
    );
};

export default MotorInsuranceTable;
