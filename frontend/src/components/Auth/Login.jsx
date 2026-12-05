import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import BrandShield from '../Common/BrandShield';
import Icon from '../Common/Icon';
import './Login.css';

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
                    <Icon name="arrowLeft" size={18} />
                    Back to home
                </Link>
            </header>

            <aside className="login-context">
                <BrandShield className="login-shield" />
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
                            <Icon name="warning" size={19} />
                            <span>{error}</span>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="login-form">
                        <div className="login-field">
                            <label htmlFor="login-user">User ID</label>
                            <div className="login-input-wrap">
                                <Icon name="user" className="login-field-icon" />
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
                                <Icon name="lock" className="login-field-icon" />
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
                                    <Icon name={showPassword ? 'eyeOff' : 'eye'} />
                                </button>
                            </div>
                        </div>

                        <button type="submit" className="login-submit" disabled={loading}>
                            {loading ? (
                                <><span className="login-spinner" aria-hidden="true" /> Signing in…</>
                            ) : (
                                <>Sign in <Icon name="arrow" size={18} /></>
                            )}
                        </button>
                    </form>

                    <p className="login-help">
                        <Icon name="info" size={17} />
                        <span>For password assistance, contact your administrator.</span>
                    </p>
                </div>
            </main>
        </div>
    );
};

export default Login;
