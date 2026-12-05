import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import InsuranceSelector from '../SalesManager/InsuranceSelector';
import Icon from './Icon';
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
    if ((user.role === 'salesManager' || user.role === 'staff') && user.name?.trim()) {
        return user.name.trim();
    }
    return user.userId || '';
};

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
    const showStaffTab = user?.role === 'salesManager' && user?.maxStaffAllowed > 0;
    const displayName = getNavbarDisplayName(user);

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
                        src={`${import.meta.env.BASE_URL}navbar-green.png`}
                        alt="Insurance Management System"
                        width="769"
                        height="233"
                        className="navbar-logo"
                    />
                </div>

                {showInsuranceNav && (
                    <nav className="navbar-center" aria-label="Main navigation">
                        <InsuranceSelector
                            selected={activeTab}
                            onChange={onActiveTabChange}
                            variant="navbar"
                            showStaff={showStaffTab}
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
                        aria-label={`Account menu for ${displayName}`}
                        aria-controls={isDropdownOpen ? 'account-actions' : undefined}
                        aria-expanded={isDropdownOpen}
                    >
                        <div className="navbar-user">
                            <div className="navbar-avatar" aria-hidden="true">
                                {getAvatarInitials(user)}
                            </div>
                            <div className="navbar-user-meta">
                                <span className="navbar-user-name" title={user?.userId}>
                                    {displayName}
                                </span>
                                <span className="navbar-user-role">{formatRole(user?.role)}</span>
                            </div>
                            <Icon name="chevron" size={16} className={`dropdown-arrow ${isDropdownOpen ? 'open' : ''}`} />
                        </div>
                    </button>

                    {isDropdownOpen && (
                        <div className="navbar-dropdown" id="account-actions">
                            <div className="navbar-dropdown-header">
                                <span className="navbar-dropdown-name">{displayName}</span>
                                <span className="navbar-dropdown-role">{formatRole(user?.role)}</span>
                                {user?.userId && displayName !== user.userId && (
                                    <span className="navbar-dropdown-id">{user.userId}</span>
                                )}
                            </div>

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
                                    <Icon name="key" size={18} />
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
                                <Icon name="logout" size={18} />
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
