import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Login.css';

const LoginIcon = ({ children, size = 20, className }) => (
    <svg
        className={className}
        viewBox="0 0 24 24"
        width={size}
        height={size}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
    >
        {children}
    </svg>
);

const Login = () => {
    const [userId, setUserId] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (loading) return;
        setError('');
        setLoading(true);

        try {
            const result = await login(userId, password);
            if (!result.success) {
                setError(result.message);
                return;
            }

            const { role } = JSON.parse(localStorage.getItem('user'));
            navigate(role === 'admin' ? '/admin' : '/dashboard');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-container">
            <header className="login-topbar">
                <Link to="/" className="login-brand" aria-label="Insurance Management System home">
                    <img
                        src={`${import.meta.env.BASE_URL}navbar-green.png`}
                        alt=""
                        width="769"
                        height="233"
                    />
                </Link>
                <Link to="/" className="login-back">
                    <LoginIcon size={18}><path d="M19 12H5m6-6-6 6 6 6" /></LoginIcon>
                    Back to home
                </Link>
            </header>

            <aside className="login-context">
                <svg className="login-shield" viewBox="0 0 420 550" fill="none" aria-hidden="true">
                    <path d="M210 2 418 78v166c0 134-68 233-208 304C70 477 2 378 2 244V78L210 2Z" />
                    <path d="M210 52 374 110v134c0 104-54 186-164 245C100 430 46 348 46 244V110l164-58Z" />
                    <path d="m210 101 120 40v103c0 76-40 138-120 183-80-45-120-107-120-183V141l120-40Z" />
                    <path className="login-shield-check" d="m145 251 49 50 90-104" />
                </svg>
                <div className="login-context-copy">
                    <p className="login-context-title">Policies, clients and renewals, all in one place.</p>
                    <p>Sign in to pick up where you left off.</p>
                </div>
            </aside>

            <main className="login-layout">
                <div className="login-card">
                    <div className="login-header">
                        <h1>Sign in</h1>
                        <p>Use the User ID and password provided by your administrator.</p>
                    </div>

                    {error && (
                        <div className="login-error" role="alert">
                            <LoginIcon size={19}>
                                <circle cx="12" cy="12" r="9" />
                                <path d="M12 8v4m0 4h.01" />
                            </LoginIcon>
                            <span>{error}</span>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="login-form">
                        <div className="login-field">
                            <label htmlFor="login-user">User ID</label>
                            <div className="login-input-wrap">
                                <LoginIcon className="login-field-icon">
                                    <circle cx="12" cy="8" r="3.25" />
                                    <path d="M5.5 20v-1.25A4.75 4.75 0 0 1 10.25 14h3.5a4.75 4.75 0 0 1 4.75 4.75V20" />
                                </LoginIcon>
                                <input
                                    id="login-user"
                                    name="username"
                                    type="text"
                                    autoComplete="username"
                                    autoCapitalize="none"
                                    spellCheck={false}
                                    className="login-input"
                                    value={userId}
                                    onChange={(event) => setUserId(event.target.value)}
                                    placeholder="Enter your user ID"
                                    required
                                />
                            </div>
                        </div>

                        <div className="login-field">
                            <label htmlFor="login-password">Password</label>
                            <div className="login-input-wrap login-password">
                                <LoginIcon className="login-field-icon">
                                    <rect x="5.5" y="11" width="13" height="9" rx="2" />
                                    <path d="M8 11V8a4 4 0 0 1 8 0v3m-4 4v1.5" />
                                </LoginIcon>
                                <input
                                    id="login-password"
                                    name="password"
                                    type={showPassword ? 'text' : 'password'}
                                    className="login-input"
                                    autoComplete="current-password"
                                    value={password}
                                    onChange={(event) => setPassword(event.target.value)}
                                    placeholder="Enter your password"
                                    required
                                />
                                <button
                                    type="button"
                                    className="login-password-toggle"
                                    onClick={() => setShowPassword((visible) => !visible)}
                                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                                    aria-controls="login-password"
                                >
                                    <LoginIcon>
                                        <path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" />
                                        <circle cx="12" cy="12" r="2.5" />
                                        {showPassword && <path d="M3 3l18 18" />}
                                    </LoginIcon>
                                </button>
                            </div>
                        </div>

                        <button type="submit" className="login-submit" disabled={loading}>
                            {loading ? (
                                <><span className="login-spinner" aria-hidden="true" /> Signing in…</>
                            ) : (
                                <>Sign in <LoginIcon size={18}><path d="M5 12h14m-6-6 6 6-6 6" /></LoginIcon></>
                            )}
                        </button>
                    </form>

                    <p className="login-help">
                        <LoginIcon size={17}>
                            <circle cx="12" cy="12" r="9" />
                            <path d="M12 11v5m0-8h.01" />
                        </LoginIcon>
                        <span>For password assistance, contact your administrator.</span>
                    </p>
                </div>
            </main>
        </div>
    );
};

export default Login;
