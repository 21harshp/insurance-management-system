import { useState } from 'react';
import { motorInsuranceAPI } from '../../services/api';
import { successMessage } from '../../utils/message';
import DateInput from '../Common/DateInput';
import DocumentAutoFill from '../Common/DocumentAutoFill';

const MotorInsuranceForm = ({ onSuccess, editingPolicy, loading, setLoading, formMode = 'create' }) => {
    const [formData, setFormData] = useState(() => ({
        registrationNumber: editingPolicy?.registrationNumber ?? '',
        policyStartDate: editingPolicy?.policyStartDate?.split('T')[0] ?? '',
        policyEndDate: editingPolicy?.policyEndDate?.split('T')[0] ?? '',
        policyNumber: editingPolicy?.policyNumber ?? '',
        insuranceCompanyName: editingPolicy?.insuranceCompanyName ?? '',
        mobileNumber: editingPolicy?.mobileNumber ?? '',
        policyHolderName: editingPolicy?.policyHolderName ?? '',
        policyHolderDOB: editingPolicy?.policyHolderDOB?.split('T')[0] ?? '',
        nomineeName: editingPolicy?.nomineeName ?? '',
        nomineeDOB: editingPolicy?.nomineeDOB?.split('T')[0] ?? '',
        agentName: editingPolicy?.agentName ?? '',
        serviceProviderCompanyName: editingPolicy?.serviceProviderCompanyName ?? '',
        premiumAmount: editingPolicy?.premiumAmount ?? '',
        policyCopyLink: editingPolicy?.policyCopyLink ?? '',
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
                await motorInsuranceAPI.update(editingPolicy._id, formData);
                successMessage('Motor insurance policy updated successfully');
            } else {
                await motorInsuranceAPI.create(formData);
                successMessage('Motor insurance policy created successfully');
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
                    insuranceType="motor"
                    onFieldsExtracted={handleAutoFill}
                />
            )}
            <form onSubmit={handleSubmit} className="policy-form">
                <div className="form-group">
                    <label className="form-label required" htmlFor="motor-registrationNumber">Car/Bike Registration Number</label>
                    <input
                        id="motor-registrationNumber"
                        type="text"
                        name="registrationNumber"
                        className="form-input"
                        value={formData.registrationNumber}
                        onChange={handleChange}
                        placeholder="Enter registration number"
                        required
                    />
                </div>

                <div className="form-group">
                    <label className="form-label required" htmlFor="motor-policyStartDate">Policy Start Date</label>
                    <DateInput
                        id="motor-policyStartDate"
                        name="policyStartDate"
                        className="form-input"
                        value={formData.policyStartDate}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="form-group">
                    <label className="form-label required" htmlFor="motor-policyEndDate">Policy End Date</label>
                    <DateInput
                        id="motor-policyEndDate"
                        name="policyEndDate"
                        className="form-input"
                        value={formData.policyEndDate}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="form-group">
                    <label className="form-label required" htmlFor="motor-policyNumber">Policy Number</label>
                    <input
                        id="motor-policyNumber"
                        type="text"
                        name="policyNumber"
                        className="form-input"
                        value={formData.policyNumber}
                        onChange={handleChange}
                        placeholder="Enter policy number"
                        required
                    />
                </div>

                <div className="form-group">
                    <label className="form-label required" htmlFor="motor-insuranceCompanyName">Insurance Company Name</label>
                    <input
                        id="motor-insuranceCompanyName"
                        type="text"
                        name="insuranceCompanyName"
                        className="form-input"
                        value={formData.insuranceCompanyName}
                        onChange={handleChange}
                        placeholder="Enter insurance company name"
                        required
                    />
                </div>

                <div className="form-group">
                    <label className="form-label required" htmlFor="motor-mobileNumber">Mobile Number</label>
                    <input
                        id="motor-mobileNumber"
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
                    <label className="form-label required" htmlFor="motor-policyHolderName">Policy Holder Name</label>
                    <input
                        id="motor-policyHolderName"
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
                    <label className="form-label required" htmlFor="motor-policyHolderDOB">Policy Holder DOB</label>
                    <DateInput
                        id="motor-policyHolderDOB"
                        name="policyHolderDOB"
                        className="form-input"
                        value={formData.policyHolderDOB}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="form-group">
                    <label className="form-label required" htmlFor="motor-nomineeName">Nominee Name</label>
                    <input
                        id="motor-nomineeName"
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
                    <label className="form-label required" htmlFor="motor-nomineeDOB">Nominee DOB</label>
                    <DateInput
                        id="motor-nomineeDOB"
                        name="nomineeDOB"
                        className="form-input"
                        value={formData.nomineeDOB}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="form-group">
                    <label className="form-label required" htmlFor="motor-agentName">Agent Name</label>
                    <input
                        id="motor-agentName"
                        type="text"
                        name="agentName"
                        className="form-input"
                        value={formData.agentName}
                        onChange={handleChange}
                        placeholder="Enter agent name"
                        required
                    />
                </div>

                <div className="form-group">
                    <label className="form-label required" htmlFor="motor-serviceProviderCompanyName">Service Provider Company Name</label>
                    <input
                        id="motor-serviceProviderCompanyName"
                        type="text"
                        name="serviceProviderCompanyName"
                        className="form-input"
                        value={formData.serviceProviderCompanyName}
                        onChange={handleChange}
                        placeholder="Enter service provider company name"
                        required
                    />
                </div>

                <div className="form-group">
                    <label className="form-label required" htmlFor="motor-premiumAmount">Premium Amount</label>
                    <input
                        id="motor-premiumAmount"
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
                    <label className="form-label" htmlFor="motor-policyCopyLink">Policy Copy</label>
                    <div className="policy-copy-row">
                        <input
                            id="motor-policyCopyLink"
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

export default MotorInsuranceForm;
