import { useAuth } from '../../context/AuthContext';
import InsuranceSelector from '../SalesManager/InsuranceSelector';
import './Navbar.css';

const formatRole = (role) => {
    if (!role) return '';
    if (role === 'salesManager') return 'Sales Manager';
    if (role === 'admin') return 'Administrator';
    return role.charAt(0).toUpperCase() + role.slice(1);
};

const getInitials = (userId) => {
    if (!userId) return '?';
    const parts = String(userId).trim().split(/\s+/);
    if (parts.length >= 2) {
        return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return String(userId).slice(0, 2).toUpperCase();
};

const KeyIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="8" cy="15" r="4" />
        <path d="M12 15V7a4 4 0 0 1 8 0v1" />
        <path d="M16 8h4v4" />
    </svg>
);

const LogoutIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
        <polyline points="16 17 21 12 16 7" />
        <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
);

const Navbar = ({
    onChangePassword,
    activeTab,
    onActiveTabChange,
}) => {
    const { user, logout } = useAuth();
    const showInsuranceNav = user?.role === 'salesManager' && onActiveTabChange;

    return (
        <header className="navbar">
            <div className="navbar-inner">
                <div className="navbar-brand">
                    <img
                        src="/navbar.jpg"
                        alt="Insurance Management System"
                        className="navbar-logo"
                    />
                </div>

                {showInsuranceNav && (
                    <nav className="navbar-center" aria-label="Main navigation">
                        <InsuranceSelector
                            selected={activeTab}
                            onChange={onActiveTabChange}
                            variant="navbar"
                        />
                    </nav>
                )}

                <div className="navbar-actions">
                    <div className="navbar-user">
                        <div className="navbar-avatar" aria-hidden="true">
                            {getInitials(user?.userId)}
                        </div>
                        <div className="navbar-user-meta">
                            <span className="navbar-user-name" title={user?.userId}>
                                {user?.userId}
                            </span>
                            <span className="navbar-user-role">{formatRole(user?.role)}</span>
                        </div>
                    </div>

                    <div className="navbar-action-group">
                        {user?.role === 'salesManager' && (
                            <button
                                type="button"
                                className="navbar-action-btn navbar-action-btn--ghost"
                                onClick={onChangePassword}
                                title="Change Password"
                            >
                                <KeyIcon />
                                <span className="navbar-action-label">Password</span>
                            </button>
                        )}

                        <button
                            type="button"
                            className="navbar-action-btn navbar-action-btn--logout"
                            onClick={logout}
                            title="Logout"
                        >
                            <LogoutIcon />
                            <span className="navbar-action-label">Logout</span>
                        </button>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Navbar;
