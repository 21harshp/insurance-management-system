import { useState } from 'react';
import { userAPI } from '../../services/api';
import { successMessage } from '../../utils/message';

const SalesManagerForm = ({ onSuccess, loading, setLoading }) => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [packageStartDate, setPackageStartDate] = useState('');
    const [packageEndDate, setPackageEndDate] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!name.trim()) {
            setError('Name is required');
            return;
        }
        if (!email.trim()) {
            setError('Email is required');
            return;
        }
        if (password.length < 6) {
            setError('Password must be at least 6 characters');
            return;
        }

        setLoading(true);
        try {
            const response = await userAPI.createSalesManager({
                name: name.trim(),
                email: email.trim(),
                password,
                packageStartDate: packageStartDate || null,
                packageEndDate: packageEndDate || null,
            });
            successMessage(`Sales Manager created! User ID: ${response.data.userId}`);
            setName('');
            setEmail('');
            setPassword('');
            setPackageStartDate('');
            setPackageEndDate('');
            onSuccess();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to create sales manager');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            {error && <div className="alert alert-error" role="alert">{error}</div>}

            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label className="form-label required" htmlFor="manager-name">Name</label>
                    <input
                        id="manager-name"
                        type="text"
                        className="form-input"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Full name of the sales manager"
                        required
                    />
                </div>

                <div className="form-group">
                    <label className="form-label required" htmlFor="manager-email">Email ID</label>
                    <input
                        id="manager-email"
                        type="email"
                        className="form-input"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Email address"
                        required
                    />
                </div>

                <div className="form-group">
                    <label className="form-label required" htmlFor="manager-password">Password</label>
                    <input
                        id="manager-password"
                        type="password"
                        className="form-input"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter password (min 6 characters)"
                        required
                    />
                    <small className="text-muted">User ID will be auto-generated</small>
                </div>

                <div className="form-group">
                    <label className="form-label" htmlFor="manager-packageStartDate">Package Start Date</label>
                    <input
                        id="manager-packageStartDate"
                        type="date"
                        className="form-input"
                        value={packageStartDate}
                        onChange={(e) => setPackageStartDate(e.target.value)}
                    />
                </div>

                <div className="form-group">
                    <label className="form-label" htmlFor="manager-packageEndDate">Package End Date</label>
                    <input
                        id="manager-packageEndDate"
                        type="date"
                        className="form-input"
                        value={packageEndDate}
                        onChange={(e) => setPackageEndDate(e.target.value)}
                    />
                </div>

                <button
                    type="submit"
                    className="btn btn-primary w-full"
                    disabled={loading}
                >
                    {loading ? 'Creating...' : 'Create Sales Manager'}
                </button>
            </form>
        </div>
    );
};

export default SalesManagerForm;
