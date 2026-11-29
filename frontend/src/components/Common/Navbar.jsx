import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import InsuranceSelector from '../SalesManager/InsuranceSelector';
import './Navbar.css';

const formatRole = (role) => {
    if (!role) return '';
    if (role === 'salesManager') return 'Sales Manager';
    if (role === 'staff') return 'Staff';
    if (role === 'admin') return 'Administrator';
    return role.charAt(0).toUpperCase() + role.slice(1);
};

const getInitials = (name) => {
    if (!name) return '?';
    const parts = String(name).trim().split(/\s+/);
    if (parts.length >= 2) {
        return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return String(name).slice(0, 2).toUpperCase();
};

const getAvatarInitials = (user) => {
    if (!user) return '?';
    if ((user.role === 'salesManager' || user.role === 'staff') && user.name?.trim()) {
        return getInitials(user.name);
    }
    return getInitials(user.userId);
};

const getNavbarDisplayName = (user) => {
    if (!user) return '';
    if (user.role === 'salesManager' && user.name?.trim()) {
        return user.name.trim();
    }
    return user.userId || '';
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

const StaffIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
);

const Navbar = ({
    onChangePassword,
    activeTab,
    onActiveTabChange,
}) => {
    const { user, logout } = useAuth();
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const dropdownRef = useRef(null);
    const accountButton = useRef(null);

    const showInsuranceNav = (user?.role === 'salesManager' || user?.role === 'staff') && onActiveTabChange;
    const showStaffMenu = user?.role === 'salesManager' && user?.maxStaffAllowed > 0;

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsDropdownOpen(false);
            }
        };
        document.addEventListener('pointerdown', handleClickOutside);
        return () => document.removeEventListener('pointerdown', handleClickOutside);
    }, []);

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

                <div
                    className="navbar-actions"
                    ref={dropdownRef}
                    onBlur={(event) => {
                        if (!event.currentTarget.contains(event.relatedTarget)) setIsDropdownOpen(false);
                    }}
                    onKeyDown={(event) => {
                        if (event.key === 'Escape' && isDropdownOpen) {
                            setIsDropdownOpen(false);
                            accountButton.current?.focus();
                        }
                    }}
                >
                    <button
                        type="button"
                        className="navbar-user-btn"
                        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                        ref={accountButton}
                        aria-label={`Account menu for ${getNavbarDisplayName(user)}`}
                        aria-controls={isDropdownOpen ? 'account-actions' : undefined}
                        aria-expanded={isDropdownOpen}
                    >
                        <div className="navbar-user">
                            <div className="navbar-avatar" aria-hidden="true">
                                {getAvatarInitials(user)}
                            </div>
                            <div className="navbar-user-meta">
                                <span className="navbar-user-name" title={user?.userId}>
                                    {getNavbarDisplayName(user)}
                                </span>
                                <span className="navbar-user-role">{formatRole(user?.role)}</span>
                            </div>
                            <svg aria-hidden="true" className={`dropdown-arrow ${isDropdownOpen ? 'open' : ''}`} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="6 9 12 15 18 9" />
                            </svg>
                        </div>
                    </button>

                    {isDropdownOpen && (
                        <div className="navbar-dropdown" id="account-actions">
                            <div className="navbar-dropdown-header">
                                <span className="navbar-dropdown-name">
                                    {user?.role === 'salesManager' && user?.name?.trim()
                                        ? user.name.trim()
                                        : user?.userId}
                                </span>
                                <span className="navbar-dropdown-role">{formatRole(user?.role)}</span>
                                {user?.role === 'salesManager' && user?.name?.trim() && (
                                    <span className="navbar-dropdown-id">{user.userId}</span>
                                )}
                            </div>

                            {showStaffMenu && (
                                <button
                                    type="button"
                                    className="navbar-dropdown-item"
                                    onClick={() => {
                                        accountButton.current?.focus();
                                        onActiveTabChange('staff');
                                        setIsDropdownOpen(false);
                                    }}
                                >
                                    <StaffIcon />
                                    <span>My Staff</span>
                                </button>
                            )}

                            {(user?.role === 'salesManager' || user?.role === 'staff') && (
                                <button
                                    type="button"
                                    className="navbar-dropdown-item"
                                    onClick={() => {
                                        accountButton.current?.focus();
                                        onChangePassword();
                                        setIsDropdownOpen(false);
                                    }}
                                >
                                    <KeyIcon />
                                    <span>Change Password</span>
                                </button>
                            )}

                            <div className="navbar-dropdown-divider" />

                            <button
                                type="button"
                                className="navbar-dropdown-item text-danger"
                                onClick={() => {
                                    logout();
                                    setIsDropdownOpen(false);
                                }}
                            >
                                <LogoutIcon />
                                <span>Logout</span>
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
};

export default Navbar;
