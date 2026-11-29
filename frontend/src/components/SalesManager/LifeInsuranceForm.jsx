import { useState } from 'react';
import { lifeInsuranceAPI } from '../../services/api';
import { successMessage } from '../../utils/message';
import DateInput from '../Common/DateInput';
import DocumentAutoFill from '../Common/DocumentAutoFill';

const LifeInsuranceForm = ({ onSuccess, editingPolicy, loading, setLoading, formMode = 'create' }) => {
    const [error, setError] = useState('');
    const [formData, setFormData] = useState(() => ({
        policyHolderName: editingPolicy?.policyHolderName ?? '',
        policyHolderAddress: editingPolicy?.policyHolderAddress ?? '',
        policyNumber: editingPolicy?.policyNumber ?? '',
        dateOfCommencement: editingPolicy?.dateOfCommencement?.split('T')[0] ?? '',
        planTermPPT: editingPolicy?.planTermPPT ?? '',
        premiumAmount: editingPolicy?.premiumAmount ?? '',
        firstUnpaidPremium: editingPolicy?.firstUnpaidPremium?.split('T')[0] ?? '',
        paymentMode: editingPolicy?.paymentMode ?? '',
        sumAssured: editingPolicy?.sumAssured ?? '',
        dateOfLastPremium: editingPolicy?.dateOfLastPremium?.split('T')[0] ?? '',
        maturityAmount: editingPolicy?.maturityAmount ?? '',
        mobileNumber: editingPolicy?.mobileNumber ?? '',
        dateOfBirth: editingPolicy?.dateOfBirth?.split('T')[0] ?? '',
        agentCode: editingPolicy?.agentCode ?? '',
        nomineeName: editingPolicy?.nomineeName ?? '',
        nomineeRelation: editingPolicy?.nomineeRelation ?? '',
        nomineeDOB: editingPolicy?.nomineeDOB?.split('T')[0] ?? '',
        document: editingPolicy?.document ?? '',
        proposalForm: editingPolicy?.proposalForm ?? '',
        policyCopyLink: editingPolicy?.policyCopyLink ?? '',
    }));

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

        // Special handling for Plan/Term/PPT field
        if (name === 'planTermPPT') {
            // Remove non-numeric and non-slash characters
            let cleaned = value.replace(/[^\d/]/g, '');

            // Auto-format as user types (nnn/nn/nn)
            if (cleaned.length > 0) {
                let parts = cleaned.split('/');
                if (parts[0] && parts[0].length > 3) {
                    parts[0] = parts[0].substring(0, 3);
                }
                if (parts[1] && parts[1].length > 2) {
                    parts[1] = parts[1].substring(0, 2);
                }
                if (parts[2] && parts[2].length > 2) {
                    parts[2] = parts[2].substring(0, 2);
                }
                cleaned = parts.join('/');
            }

            setFormData((previous) => ({ ...previous, [name]: cleaned }));
        } else {
            setFormData((previous) => ({ ...previous, [name]: value }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (loading) return;
        setError('');
        setLoading(true);

        try {
            if (formMode === 'edit' && editingPolicy?._id) {
                await lifeInsuranceAPI.update(editingPolicy._id, formData);
                successMessage('Life insurance policy updated successfully');
            } else {
                await lifeInsuranceAPI.create(formData);
                successMessage('Life insurance policy created successfully');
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
                    insuranceType="life"
                    onFieldsExtracted={handleAutoFill}
                />
            )}
            <form onSubmit={handleSubmit} className="policy-form">
                <div className="form-group">
                    <label className="form-label required" htmlFor="life-policyHolderName">Policy Holder Name</label>
                    <input
                        id="life-policyHolderName"
                        type="text"
                        name="policyHolderName"
                        className="form-input"
                        value={formData.policyHolderName}
                        onChange={handleChange}
                        placeholder="Enter policy holder name"
                        required
                    />
                </div>

                <div className="form-group policy-form-wide">
                    <label className="form-label required" htmlFor="life-policyHolderAddress">Policy Holder Address</label>
                    <textarea
                        id="life-policyHolderAddress"
                        name="policyHolderAddress"
                        className="form-input"
                        value={formData.policyHolderAddress}
                        onChange={handleChange}
                        placeholder="Enter policy holder address"
                        rows="3"
                        required
                    />
                </div>

                <div className="form-group">
                    <label className="form-label required" htmlFor="life-policyNumber">Policy Number</label>
                    <input
                        id="life-policyNumber"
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
                    <label className="form-label required" htmlFor="life-dateOfCommencement">Date of Commencement (DOC)</label>
                    <DateInput
                        id="life-dateOfCommencement"
                        name="dateOfCommencement"
                        className="form-input"
                        value={formData.dateOfCommencement}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="form-group">
                    <label className="form-label required" htmlFor="life-planTermPPT">Plan / Term / PPT</label>
                    <input
                        id="life-planTermPPT"
                        type="text"
                        name="planTermPPT"
                        className="form-input"
                        value={formData.planTermPPT}
                        onChange={handleChange}
                        placeholder="Format: nnn/nn/nn (e.g., 100/20/15)"
                        pattern="^\d{1,3}/\d{1,2}/\d{1,2}$"
                        title="Please use format: nnn/nn/nn (e.g., 100/20/15)"
                        required
                    />
                </div>

                <div className="form-group">
                    <label className="form-label required" htmlFor="life-premiumAmount">Premium Amount</label>
                    <input
                        id="life-premiumAmount"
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

                <div className="form-group">
                    <label className="form-label required" htmlFor="life-firstUnpaidPremium">First Unpaid Premium (FUP)</label>
                    <DateInput
                        id="life-firstUnpaidPremium"
                        name="firstUnpaidPremium"
                        className="form-input"
                        value={formData.firstUnpaidPremium}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="form-group">
                    <label className="form-label required" htmlFor="life-paymentMode">Payment Mode</label>
                    <select
                        id="life-paymentMode"
                        name="paymentMode"
                        className="form-input"
                        value={formData.paymentMode}
                        onChange={handleChange}
                        required
                    >
                        <option value="">Select payment mode</option>
                        <option value="Monthly ECS">Monthly ECS</option>
                        <option value="Quarterly">Quarterly</option>
                        <option value="Half-Yearly">Half-Yearly</option>
                        <option value="Yearly">Yearly</option>
                    </select>
                </div>

                <div className="form-group">
                    <label className="form-label required" htmlFor="life-sumAssured">Sum Assured</label>
                    <input
                        id="life-sumAssured"
                        type="number"
                        name="sumAssured"
                        className="form-input"
                        value={formData.sumAssured}
                        onChange={handleChange}
                        placeholder="Enter sum assured"
                        min="0"
                        step="0.01"
                        required
                    />
                </div>

                <div className="form-group">
                    <label className="form-label required" htmlFor="life-dateOfLastPremium">Date of Last Premium</label>
                    <DateInput
                        id="life-dateOfLastPremium"
                        name="dateOfLastPremium"
                        className="form-input"
                        value={formData.dateOfLastPremium}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="form-group">
                    <label className="form-label required" htmlFor="life-maturityAmount">Maturity Amount</label>
                    <input
                        id="life-maturityAmount"
                        type="number"
                        name="maturityAmount"
                        className="form-input"
                        value={formData.maturityAmount}
                        onChange={handleChange}
                        placeholder="Enter maturity amount"
                        min="0"
                        step="0.01"
                        required
                    />
                </div>

                <div className="form-group">
                    <label className="form-label required" htmlFor="life-mobileNumber">Mobile Number</label>
                    <input
                        id="life-mobileNumber"
                        type="tel"
                        name="mobileNumber"
                        className="form-input"
                        value={formData.mobileNumber}
                        onChange={handleChange}
                        placeholder="Enter mobile number"
                        pattern="[0-9]{10}"
                        title="Please enter a 10-digit mobile number"
                        required
                    />
                </div>

                <div className="form-group">
                    <label className="form-label required" htmlFor="life-dateOfBirth">Date of Birth (DOB)</label>
                    <DateInput
                        id="life-dateOfBirth"
                        name="dateOfBirth"
                        className="form-input"
                        value={formData.dateOfBirth}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="form-group">
                    <label className="form-label required" htmlFor="life-agentCode">Agent Code</label>
                    <input
                        id="life-agentCode"
                        type="text"
                        name="agentCode"
                        className="form-input"
                        value={formData.agentCode}
                        onChange={handleChange}
                        placeholder="Enter agent code"
                        required
                    />
                </div>

                <div className="form-group">
                    <label className="form-label required" htmlFor="life-nomineeName">Nominee Name</label>
                    <input
                        id="life-nomineeName"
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
                    <label className="form-label required" htmlFor="life-nomineeRelation">Nominee Relation</label>
                    <input
                        id="life-nomineeRelation"
                        type="text"
                        name="nomineeRelation"
                        className="form-input"
                        value={formData.nomineeRelation}
                        onChange={handleChange}
                        placeholder="Enter nominee relation"
                        required
                    />
                </div>

                <div className="form-group">
                    <label className="form-label required" htmlFor="life-nomineeDOB">Nominee DOB</label>
                    <DateInput
                        id="life-nomineeDOB"
                        name="nomineeDOB"
                        className="form-input"
                        value={formData.nomineeDOB}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="form-group">
                    <label className="form-label" htmlFor="life-document">Document (Optional)</label>
                    <input
                        id="life-document"
                        type="text"
                        name="document"
                        className="form-input"
                        value={formData.document}
                        onChange={handleChange}
                        placeholder="Enter document link (URL)"
                    />
                </div>

                <div className="form-group">
                    <label className="form-label" htmlFor="life-proposalForm">Proposal Form (Optional)</label>
                    <input
                        id="life-proposalForm"
                        type="text"
                        name="proposalForm"
                        className="form-input"
                        value={formData.proposalForm}
                        onChange={handleChange}
                        placeholder="Enter proposal form link (URL)"
                    />
                </div>

                <div className="form-group policy-form-wide">
                    <label className="form-label" htmlFor="life-policyCopyLink">Policy Copy (Optional)</label>
                    <div className="policy-copy-row">
                        <input
                            id="life-policyCopyLink"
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

export default LifeInsuranceForm;
