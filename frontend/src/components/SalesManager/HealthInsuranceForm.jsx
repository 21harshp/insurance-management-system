import { useState } from 'react';
import { healthInsuranceAPI } from '../../services/api';
import { successMessage } from '../../utils/message';
import DateInput from '../Common/DateInput';
import DocumentAutoFill from '../Common/DocumentAutoFill';

const HealthInsuranceForm = ({ onSuccess, editingPolicy, loading, setLoading, formMode = 'create' }) => {
    const [formData, setFormData] = useState(() => ({
        policyStartDate: editingPolicy?.policyStartDate?.split('T')[0] ?? '',
        policyEndDate: editingPolicy?.policyEndDate?.split('T')[0] ?? '',
        mobileNumber: editingPolicy?.mobileNumber ?? '',
        policyHolderName: editingPolicy?.policyHolderName ?? '',
        policyHolderDOB: editingPolicy?.policyHolderDOB?.split('T')[0] ?? '',
        nomineeName: editingPolicy?.nomineeName ?? '',
        nomineeDOB: editingPolicy?.nomineeDOB?.split('T')[0] ?? '',
        companyName: editingPolicy?.companyName ?? '',
        tpaName: editingPolicy?.tpaName ?? '',
        premiumAmount: editingPolicy?.premiumAmount ?? '',
        policyCopyLink: editingPolicy?.policyCopyLink ?? '',
        agentName: editingPolicy?.agentName ?? '',
    }));
    const [error, setError] = useState('');

    const handleAutoFill = (fields) => {
        setFormData((prev) => {
            const updated = { ...prev };
            for (const [key, value] of Object.entries(fields)) {
                if (value !== '' && value !== 0 && value !== null && value !== undefined && key in updated) {
                    updated[key] = String(value);
                }
            }
            return updated;
        });
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((previous) => ({ ...previous, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (loading) return;
        setError('');
        setLoading(true);

        try {
            if (formMode === 'edit' && editingPolicy?._id) {
                await healthInsuranceAPI.update(editingPolicy._id, formData);
                successMessage('Health insurance policy updated successfully');
            } else {
                await healthInsuranceAPI.create(formData);
                successMessage('Health insurance policy created successfully');
            }
            onSuccess();
        } catch (err) {
            setError(err.response?.data?.message || 'The policy could not be saved. Try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            {formMode === 'create' && (
                <DocumentAutoFill
                    insuranceType="health"
                    onFieldsExtracted={handleAutoFill}
                />
            )}
            <form onSubmit={handleSubmit} className="policy-form">
                <div className="form-group">
                    <label className="form-label required" htmlFor="health-policyStartDate">Policy Start Date</label>
                    <DateInput
                        id="health-policyStartDate"
                        name="policyStartDate"
                        className="form-input"
                        value={formData.policyStartDate}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="form-group">
                    <label className="form-label required" htmlFor="health-policyEndDate">Policy End Date</label>
                    <DateInput
                        id="health-policyEndDate"
                        name="policyEndDate"
                        className="form-input"
                        value={formData.policyEndDate}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="form-group">
                    <label className="form-label required" htmlFor="health-mobileNumber">Mobile Number</label>
                    <input
                        id="health-mobileNumber"
                        type="tel"
                        name="mobileNumber"
                        className="form-input"
                        value={formData.mobileNumber}
                        onChange={handleChange}
                        placeholder="Enter mobile number"
                        required
                    />
                </div>

                <div className="form-group">
                    <label className="form-label required" htmlFor="health-policyHolderName">Policy Holder Name</label>
                    <input
                        id="health-policyHolderName"
                        type="text"
                        name="policyHolderName"
                        className="form-input"
                        value={formData.policyHolderName}
                        onChange={handleChange}
                        placeholder="Enter policy holder name"
                        required
                    />
                </div>

                <div className="form-group">
                    <label className="form-label required" htmlFor="health-policyHolderDOB">Policy Holder DOB</label>
                    <DateInput
                        id="health-policyHolderDOB"
                        name="policyHolderDOB"
                        className="form-input"
                        value={formData.policyHolderDOB}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="form-group">
                    <label className="form-label required" htmlFor="health-nomineeName">Nominee Name</label>
                    <input
                        id="health-nomineeName"
                        type="text"
                        name="nomineeName"
                        className="form-input"
                        value={formData.nomineeName}
                        onChange={handleChange}
                        placeholder="Enter nominee name"
                        required
                    />
                </div>

                <div className="form-group">
                    <label className="form-label required" htmlFor="health-nomineeDOB">Nominee DOB</label>
                    <DateInput
                        id="health-nomineeDOB"
                        name="nomineeDOB"
                        className="form-input"
                        value={formData.nomineeDOB}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="form-group">
                    <label className="form-label required" htmlFor="health-companyName">Company Name</label>
                    <input
                        id="health-companyName"
                        type="text"
                        name="companyName"
                        className="form-input"
                        value={formData.companyName}
                        onChange={handleChange}
                        placeholder="Enter insurance company name"
                        required
                    />
                </div>

                <div className="form-group">
                    <label className="form-label required" htmlFor="health-tpaName">TPA Name</label>
                    <input
                        id="health-tpaName"
                        type="text"
                        name="tpaName"
                        className="form-input"
                        value={formData.tpaName}
                        onChange={handleChange}
                        placeholder="Enter TPA name"
                        required
                    />
                </div>

                <div className="form-group">
                    <label className="form-label required" htmlFor="health-premiumAmount">Premium Amount</label>
                    <input
                        id="health-premiumAmount"
                        type="number"
                        name="premiumAmount"
                        className="form-input"
                        value={formData.premiumAmount}
                        onChange={handleChange}
                        placeholder="Enter premium amount"
                        min="0"
                        step="0.01"
                        required
                    />
                </div>

                <div className="form-group policy-form-wide">
                    <label className="form-label" htmlFor="health-policyCopyLink">Policy Copy</label>
                    <div className="policy-copy-row">
                        <input
                            id="health-policyCopyLink"
                            type="url"
                            name="policyCopyLink"
                            className="form-input"
                            value={formData.policyCopyLink}
                            onChange={handleChange}
                            placeholder="Paste a policy document link"
                        />
                        {formData.policyCopyLink?.trim() && (
                            <a
                                href={formData.policyCopyLink.trim()}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn btn-outline btn-sm"
                            >
                                View
                            </a>
                        )}
                    </div>
                </div>

                <div className="form-group">
                    <label className="form-label" htmlFor="health-agentName">Agent Name (Optional)</label>
                    <input
                        id="health-agentName"
                        type="text"
                        name="agentName"
                        className="form-input"
                        value={formData.agentName}
                        onChange={handleChange}
                        placeholder="Enter agent name"
                    />
                </div>

                {error && <div className="alert alert-error policy-form-wide" role="alert">{error}</div>}
                <button
                    type="submit"
                    className="btn btn-primary policy-form-wide"
                    disabled={loading}
                >
                    {loading
                        ? 'Saving...'
                        : formMode === 'edit'
                            ? 'Update Policy'
                            : formMode === 'renew'
                                ? 'Create Renewed Policy'
                                : 'Create Policy'}
                </button>
            </form>
        </div>
    );
};

export default HealthInsuranceForm;
