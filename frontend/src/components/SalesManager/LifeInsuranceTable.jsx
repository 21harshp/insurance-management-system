import TableRegion from '../Common/TableRegion';
import { Fragment, useCallback, useEffect, useRef, useState } from 'react';
import PolicyFilters from './PolicyFilters';
import { lifeInsuranceAPI, staffAPI } from '../../services/api';
import { successMessage } from '../../utils/message';
import { exportToExcel } from '../../utils/exportExcel';
import { formatDisplayDate } from '../../utils/dashboardHelpers';
import DeleteConfirmModal from '../Common/DeleteConfirmModal';

const LifeInsuranceTable = ({ refreshTrigger, onEdit }) => {
    const [policies, setPolicies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState(false);
    const latestRequest = useRef(0);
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


    const fetchPolicies = useCallback(async () => {
        const request = ++latestRequest.current;
        try {
            setLoading(true);
            setLoadError(false);
            const params = {};

            // Parse month-year picker value (format: YYYY-MM)
            if (appliedMonthYear) {
                const [year, month] = appliedMonthYear.split('-');
                params.year = year;
                params.month = parseInt(month) - 1;
            }

            if (appliedSearch) params.search = appliedSearch;
            if (appliedCreatedBy) params.addedBy = appliedCreatedBy;

            const response = await lifeInsuranceAPI.getAll(params);
            if (request === latestRequest.current) setPolicies(response.data);
        } catch (err) {
            if (request === latestRequest.current) setLoadError(true);
            console.error('Failed to fetch policies:', err);
        } finally {
            if (request === latestRequest.current) setLoading(false);
        }
    }, [appliedSearch, appliedMonthYear, appliedCreatedBy]);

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
    }, [refreshTrigger, fetchPolicies]);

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
            const response = await lifeInsuranceAPI.delete(deleteTarget._id, password);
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

    const formatDate = (date) => formatDisplayDate(date, 'UTC');

    const formatCurrency = (amount) => {
        return amount == null ? '—' : `₹${amount.toLocaleString('en-IN')}`;
    };

    const toggleRowExpansion = (policyId) => {
        setExpandedRow(expandedRow === policyId ? null : policyId);
    };

    const handleExport = () => {
        const rows = policies.map((p) => ({
            'Policy Number': p.policyNumber || '',
            'Policy Holder Name': p.policyHolderName || '',
            'Date of Birth': formatDate(p.dateOfBirth),
            'Mobile Number': p.mobileNumber || '',
            'Address': p.policyHolderAddress || '',
            'Plan / Term / PPT': p.planTermPPT || '',
            'Date of Commencement': formatDate(p.dateOfCommencement),
            'Payment Mode': p.paymentMode || '',
            'Premium Amount': p.premiumAmount || '',
            'Sum Assured': p.sumAssured || '',
            'Maturity Amount': p.maturityAmount || '',
            'First Unpaid Premium': formatDate(p.firstUnpaidPremium),
            'Date of Last Premium': formatDate(p.dateOfLastPremium),
            'Agent Code': p.agentCode || '',
            'Nominee Name': p.nomineeName || '',
            'Nominee Relation': p.nomineeRelation || '',
            'Nominee DOB': formatDate(p.nomineeDOB),
            'Document Link': p.document || '',
            'Proposal Form Link': p.proposalForm || '',
        }));
        const label = appliedMonthYear ? `Life_${appliedMonthYear}` : 'Life_Insurance';
        return exportToExcel(rows, label);
    };

    return (
        <div>
            <PolicyFilters
                search={searchName}
                month={selectedMonthYear}
                creator={selectedCreatedBy}
                staff={staffList}
                onSearchChange={setSearchName}
                onMonthChange={setSelectedMonthYear}
                onCreatorChange={setSelectedCreatedBy}
                onApply={handleSearch}
                onReset={handleReset}
                onClearMonth={handleClearMonth}
                onExport={handleExport}
                canExport={!loading && !loadError && policies.length > 0}
            />

            {loading ? (
                <div className="table-status" role="status">
                    <span className="spinner spinner-sm" aria-hidden="true" />
                    Loading policies…
                </div>
            ) : loadError ? (
                <div className="table-status">
                    <p role="alert">Policies could not be loaded.</p>
                    <button type="button" className="btn btn-outline" onClick={fetchPolicies}>Retry</button>
                </div>
            ) : policies.length === 0 ? (
                <div className="text-center text-muted" style={{ padding: '2rem' }}>
                    No policies found
                </div>
            ) : (
                <TableRegion className="table-container policy-table-region" label="Life insurance policy records">
                    <table className="table policy-table" role="table">
                        <thead role="rowgroup">
                            <tr role="row">
                                <th scope="col" role="columnheader">Policy Number</th>
                                <th scope="col" role="columnheader">Policy Holder</th>
                                <th scope="col" role="columnheader">Mobile</th>
                                <th scope="col" role="columnheader">Plan/Term/PPT</th>
                                <th scope="col" role="columnheader">Premium</th>
                                <th scope="col" role="columnheader">Sum Assured</th>
                                <th scope="col" role="columnheader">Actions</th>
                            </tr>
                        </thead>
                        <tbody role="rowgroup">
                            {policies.map((policy) => (
                                <Fragment key={policy._id}>
                                    <tr className="policy-row" role="row">
                                        <td role="cell">
                                            <span className="policy-cell-label" aria-hidden="true">Policy Number</span>
                                            <div className="policy-cell-value">
                                                <span className="badge badge-primary">
                                                    {policy.policyNumber}
                                                </span>
                                            </div>
                                        </td>
                                        <td role="cell" className="policy-holder-cell">
                                            <div className="policy-cell-value">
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
                                                        DOB: {formatDate(policy.dateOfBirth)}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td role="cell"><span className="policy-cell-label" aria-hidden="true">Mobile</span><div className="policy-cell-value">{policy.mobileNumber}</div></td>
                                        <td role="cell">
                                            <span className="policy-cell-label" aria-hidden="true">Plan/Term/PPT</span>
                                            <div className="policy-cell-value">
                                                <span className="badge badge-info">
                                                    {policy.planTermPPT}
                                                </span>
                                            </div>
                                        </td>
                                        <td role="cell"><span className="policy-cell-label" aria-hidden="true">Premium</span><div className="policy-cell-value">{formatCurrency(policy.premiumAmount)}</div></td>
                                        <td role="cell"><span className="policy-cell-label" aria-hidden="true">Sum Assured</span><div className="policy-cell-value">{formatCurrency(policy.sumAssured)}</div></td>
                                        <td role="cell" className="policy-actions-cell">
                                            <div className="policy-cell-value">
                                                <div className="table-row-actions">
                                                    <button
                                                        className="btn btn-sm btn-outline"
                                                        aria-expanded={expandedRow === policy._id}
                                                        onClick={() => toggleRowExpansion(policy._id)}
                                                    >
                                                        {expandedRow === policy._id ? 'Hide details' : 'Details'}
                                                    </button>
                                                    {policy.document && (
                                                        <a
                                                            href={policy.document}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="btn btn-sm btn-outline"
                                                        >
                                                            Doc
                                                        </a>
                                                    )}
                                                    {policy.proposalForm && (
                                                        <a
                                                            href={policy.proposalForm}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="btn btn-sm btn-outline"
                                                        >
                                                            Proposal
                                                        </a>
                                                    )}
                                                    <button
                                                        className="btn btn-icon btn-outline"
                                                        onClick={() => onEdit(policy)}
                                                        title="Edit policy"
                                                        aria-label="Edit policy"
                                                    >
                                                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                                                            <path fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" d="m13.5 6.5 4 4M4 20l4.5-1 11-11a2.8 2.8 0 0 0-4-4l-11 11L4 20Z" />
                                                        </svg>
                                                    </button>
                                                    <button
                                                        className="btn btn-icon btn-danger-outline"
                                                        onClick={() => handleDelete(policy)}
                                                        title="Delete policy"
                                                        aria-label="Delete policy"
                                                    >
                                                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                                                            <path fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" d="M3 6h18M9 6V4h6v2m4 0-1 15H6L5 6m5 4v7m4-7v7" />
                                                        </svg>
                                                    </button>
                                                </div>
                                            </div>
                                        </td>
                                    </tr>
                                    {expandedRow === policy._id && (
                                        <tr className="policy-details-row" role="row">
                                            <td colSpan="7" role="cell">
                                                <div className="policy-details-grid">
                                                    <div>
                                                        <strong>Address:</strong>
                                                        <div>{policy.policyHolderAddress}</div>
                                                    </div>
                                                    <div>
                                                        <strong>Date of Commencement:</strong>
                                                        <div>{formatDate(policy.dateOfCommencement)}</div>
                                                    </div>
                                                    <div>
                                                        <strong>Payment Mode:</strong>
                                                        <div>{policy.paymentMode}</div>
                                                    </div>
                                                    <div>
                                                        <strong>First Unpaid Premium:</strong>
                                                        <div>{formatDate(policy.firstUnpaidPremium)}</div>
                                                    </div>
                                                    <div>
                                                        <strong>Date of Last Premium:</strong>
                                                        <div>{formatDate(policy.dateOfLastPremium)}</div>
                                                    </div>
                                                    <div>
                                                        <strong>Maturity Amount:</strong>
                                                        <div>{formatCurrency(policy.maturityAmount)}</div>
                                                    </div>
                                                    <div>
                                                        <strong>Agent Code:</strong>
                                                        <div>{policy.agentCode}</div>
                                                    </div>
                                                    <div>
                                                        <strong>Nominee Name:</strong>
                                                        <div>{policy.nomineeName}</div>
                                                    </div>
                                                    <div>
                                                        <strong>Nominee Relation:</strong>
                                                        <div>{policy.nomineeRelation}</div>
                                                    </div>
                                                    <div>
                                                        <strong>Nominee DOB:</strong>
                                                        <div>{formatDate(policy.nomineeDOB)}</div>
                                                    </div>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </Fragment>
                            ))}
                        </tbody>
                    </table>
                </TableRegion>
            )}

            <DeleteConfirmModal
                isOpen={!!deleteTarget}
                title="Delete Life Policy"
                message="Enter your login password to permanently delete this life insurance entry."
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

export default LifeInsuranceTable;
