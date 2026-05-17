import { useState, useEffect, useMemo } from 'react';
import { healthInsuranceAPI, motorInsuranceAPI, lifeInsuranceAPI } from '../../services/api';
import {
    getBirthdayWindowRange,
    getBirthdaysThisWeek,
    getExpiringThisMonth,
    formatDisplayDate,
    getBirthdayWhatsAppUrl,
    INSURANCE_TYPE_LABELS,
} from '../../utils/dashboardHelpers';
import { useAuth } from '../../context/AuthContext';
import ExpiringPoliciesModal from './ExpiringPoliciesModal';
import './SalesManagerOverview.css';

const TOTAL_QUICK_CARD = {
    id: 'total',
    title: 'Total Policies',
    description: 'Health, motor & life combined',
    accent: '#4f46e5',
    icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="7" height="7" rx="1" />
            <rect x="14" y="3" width="7" height="7" rx="1" />
            <rect x="3" y="14" width="7" height="7" rx="1" />
            <rect x="14" y="14" width="7" height="7" rx="1" />
        </svg>
    ),
};

const OVERVIEW_CARDS = [
    {
        id: 'health',
        title: 'Health Insurance',
        description: 'Policies, renewals & copies',
        accent: '#6366f1',
        icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
            </svg>
        ),
    },
    {
        id: 'motor',
        title: 'Motor Insurance',
        description: 'Vehicles, premiums & dates',
        accent: '#0d9488',
        icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 17h14v-5H5v5zM5 12V7l3-3h8l3 3v5" />
                <circle cx="7.5" cy="17" r="1.5" /><circle cx="16.5" cy="17" r="1.5" />
            </svg>
        ),
    },
    {
        id: 'life',
        title: 'Life Insurance',
        description: 'Sum assured & proposals',
        accent: '#db2777',
        icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
        ),
    },
];

const getInitials = (name) => {
    if (!name) return '?';
    const parts = String(name).trim().split(/\s+/);
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return String(name).slice(0, 2).toUpperCase();
};

const getDaysUntil = (date) => {
    const end = new Date(date);
    end.setHours(0, 0, 0, 0);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return Math.ceil((end - today) / (1000 * 60 * 60 * 24));
};

const WhatsAppIcon = () => (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.435 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
);

const BIRTHDAY_VISIBLE_COUNT = 5;

const formatWeekRange = (start, end) => {
    const opts = { day: 'numeric', month: 'short' };
    const yOpts = { ...opts, year: 'numeric' };
    const sameYear = start.getFullYear() === end.getFullYear();
    return `${start.toLocaleDateString('en-GB', sameYear ? opts : yOpts)} – ${end.toLocaleDateString('en-GB', yOpts)}`;
};

const SalesManagerOverview = ({ onNavigate, refreshTrigger }) => {
    const { user } = useAuth();
    const smName = user?.name || user?.userId || 'Sales Manager';
    const [counts, setCounts] = useState({ health: 0, motor: 0, life: 0 });
    const [birthdayCustomers, setBirthdayCustomers] = useState([]);
    const [expiringPolicies, setExpiringPolicies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showExpiringModal, setShowExpiringModal] = useState(false);

    const birthdayWindow = useMemo(() => getBirthdayWindowRange(), []);
    const monthLabel = useMemo(
        () => new Date().toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }),
        []
    );
    const birthdayWindowLabel = useMemo(
        () => formatWeekRange(birthdayWindow.start, birthdayWindow.end),
        [birthdayWindow]
    );
    const todayLabel = useMemo(
        () => new Date().toLocaleDateString('en-GB', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        }),
        []
    );

    const topExpiring = expiringPolicies.slice(0, 5);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                setLoading(true);
                const [healthRes, motorRes, lifeRes] = await Promise.all([
                    healthInsuranceAPI.getAll(),
                    motorInsuranceAPI.getAll(),
                    lifeInsuranceAPI.getAll(),
                ]);
                const health = healthRes.data ?? [];
                const motor = motorRes.data ?? [];
                const life = lifeRes.data ?? [];

                setCounts({ health: health.length, motor: motor.length, life: life.length });
                setBirthdayCustomers(getBirthdaysThisWeek(health, motor, life, birthdayWindow));
                setExpiringPolicies(getExpiringThisMonth(health, motor, life));
            } catch (err) {
                console.error('Failed to load dashboard stats:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, [refreshTrigger, birthdayWindow]);

    const handleOpenInsuranceTab = (type) => {
        setShowExpiringModal(false);
        onNavigate(type);
    };

    const totalPolicies = counts.health + counts.motor + counts.life;

    return (
        <div className="sm-overview">
            <header className="sm-hero">
                <div className="sm-hero-text">
                    <p className="sm-hero-eyebrow">Dashboard overview</p>
                    <h2 className="sm-hero-title">Hey {smName}, ready for today?</h2>
                    <p className="sm-hero-desc">
                        Monitor policy activity, track renewals, and never miss an important client date.
                    </p>
                </div>
                <div className="sm-hero-date">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <rect x="3" y="4" width="18" height="18" rx="2" />
                        <path d="M16 2v4M8 2v4M3 10h18" />
                    </svg>
                    <span>{todayLabel}</span>
                </div>
            </header>

            <section className="sm-section">
                <h3 className="sm-section-title">Quick access</h3>
                <div className="sm-quick-grid">
                    <div
                        className="sm-quick-card sm-quick-card--total"
                        style={{ '--card-accent': TOTAL_QUICK_CARD.accent }}
                    >
                        <span className="sm-quick-icon" style={{ color: TOTAL_QUICK_CARD.accent }}>
                            {TOTAL_QUICK_CARD.icon}
                        </span>
                        <span className="sm-quick-count">
                            {loading ? '…' : totalPolicies} <small>policies</small>
                        </span>
                        <span className="sm-quick-title">{TOTAL_QUICK_CARD.title}</span>
                        <span className="sm-quick-desc">{TOTAL_QUICK_CARD.description}</span>
                    </div>
                    {OVERVIEW_CARDS.map(({ id, title, description, accent, icon }) => (
                        <button
                            key={id}
                            type="button"
                            className="sm-quick-card"
                            style={{ '--card-accent': accent }}
                            onClick={() => onNavigate(id)}
                        >
                            <span className="sm-quick-icon" style={{ color: accent }}>{icon}</span>
                            <span className="sm-quick-count">
                                {loading ? '…' : counts[id]} <small>policies</small>
                            </span>
                            <span className="sm-quick-title">{title}</span>
                            <span className="sm-quick-desc">{description}</span>
                            <span className="sm-quick-arrow" aria-hidden="true">→</span>
                        </button>
                    ))}
                </div>
            </section>

            <section className="sm-section">
                <h3 className="sm-section-title">Insights</h3>
                <div className="sm-insights-grid">
                    <article className="sm-panel sm-panel--birthdays">
                        <header className="sm-panel-header">
                            <div className="sm-panel-title-wrap">
                                <span className="sm-panel-icon sm-panel-icon--birthday" aria-hidden="true">🎂</span>
                                <div>
                                    <h4 className="sm-panel-title">Upcoming birthdays</h4>
                                    <p className="sm-panel-subtitle">Today + 7 days · {birthdayWindowLabel}</p>
                                </div>
                            </div>
                            <span className="sm-panel-badge sm-panel-badge--amber">
                                {loading ? '…' : birthdayCustomers.length}
                            </span>
                        </header>
                        <div className="sm-panel-body">
                            {loading ? (
                                <div className="sm-skeleton-list">
                                    {[1, 2, 3].map((i) => (
                                        <div key={i} className="sm-skeleton-row" />
                                    ))}
                                </div>
                            ) : birthdayCustomers.length === 0 ? (
                                <div className="sm-empty-state">
                                    <span className="sm-empty-icon">🎈</span>
                                    <p>No birthdays in the next 7 days</p>
                                </div>
                            ) : (
                                <>
                                    {birthdayCustomers.length > BIRTHDAY_VISIBLE_COUNT && (
                                        <p className="sm-list-scroll-hint">
                                            {birthdayCustomers.length} birthdays — scroll to see all
                                        </p>
                                    )}
                                    <div className="sm-birthday-list-scroll">
                                        <ul className="sm-person-list">
                                    {birthdayCustomers.map((customer) => {
                                        const whatsappUrl = getBirthdayWhatsAppUrl(customer.name, customer.mobile);
                                        return (
                                            <li key={customer.id} className="sm-person-item">
                                                <span
                                                    className={`sm-person-avatar sm-person-avatar--${customer.insuranceType}`}
                                                    aria-hidden="true"
                                                >
                                                    {getInitials(customer.name)}
                                                </span>
                                                <div className="sm-person-info">
                                                    <span className="sm-person-name">{customer.name}</span>
                                                    <span className="sm-person-meta">
                                                        {formatDisplayDate(customer.dob)}
                                                        {customer.personType === 'nominee' && customer.policyHolderName && (
                                                            <> · Policy: {customer.policyHolderName}</>
                                                        )}
                                                    </span>
                                                </div>
                                                <div className="sm-person-tags">
                                                    {customer.personType === 'nominee' && (
                                                        <span className="sm-role-pill sm-role-pill--nominee">Nominee</span>
                                                    )}
                                                    <span className={`sm-type-pill sm-type-pill--${customer.insuranceType}`}>
                                                        {INSURANCE_TYPE_LABELS[customer.insuranceType]}
                                                    </span>
                                                </div>
                                                {whatsappUrl && (
                                                    <a
                                                        href={whatsappUrl}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="sm-whatsapp-btn"
                                                        title={`Send birthday wishes to ${customer.name}`}
                                                        aria-label={`WhatsApp ${customer.name}`}
                                                    >
                                                        <WhatsAppIcon />
                                                    </a>
                                                )}
                                            </li>
                                        );
                                    })}
                                        </ul>
                                    </div>
                                </>
                            )}
                        </div>
                    </article>

                    <article className="sm-panel sm-panel--expiring">
                        <header className="sm-panel-header">
                            <div className="sm-panel-title-wrap">
                                <span className="sm-panel-icon sm-panel-icon--expiring" aria-hidden="true">⏰</span>
                                <div>
                                    <h4 className="sm-panel-title">Expiring this month</h4>
                                    <p className="sm-panel-subtitle">{monthLabel}</p>
                                </div>
                            </div>
                            {!loading && expiringPolicies.length > 5 && (
                                <button
                                    type="button"
                                    className="btn btn-outline btn-sm"
                                    onClick={() => setShowExpiringModal(true)}
                                >
                                    View all
                                </button>
                            )}
                        </header>
                        <div className="sm-panel-body">
                            {loading ? (
                                <div className="sm-skeleton-list">
                                    {[1, 2, 3].map((i) => (
                                        <div key={i} className="sm-skeleton-row" />
                                    ))}
                                </div>
                            ) : topExpiring.length === 0 ? (
                                <div className="sm-empty-state">
                                    <span className="sm-empty-icon">✓</span>
                                    <p>No policies expiring this month</p>
                                </div>
                            ) : (
                                <>
                                    <ul className="sm-person-list">
                                        {topExpiring.map((item, index) => {
                                            const daysLeft = getDaysUntil(item.endDate);
                                            const urgency =
                                                daysLeft <= 7 ? 'critical' : daysLeft <= 14 ? 'warning' : 'normal';
                                            return (
                                                <li key={item.id} className="sm-person-item sm-person-item--expiring">
                                                    <span className="sm-expiring-rank">{index + 1}</span>
                                                    <div className="sm-person-info">
                                                        <span className="sm-person-name">{item.name}</span>
                                                        <span className="sm-person-meta">
                                                            {item.detail || '—'} · {formatDisplayDate(item.endDate)}
                                                        </span>
                                                    </div>
                                                    <span className={`sm-days-pill sm-days-pill--${urgency}`}>
                                                        {daysLeft === 0 ? 'Today' : daysLeft === 1 ? '1 day' : `${daysLeft} days`}
                                                    </span>
                                                    <span className={`sm-type-pill sm-type-pill--${item.type}`}>
                                                        {item.label}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        className="btn btn-sm btn-outline"
                                                        onClick={() => handleOpenInsuranceTab(item.type)}
                                                    >
                                                        View
                                                    </button>
                                                </li>
                                            );
                                        })}
                                    </ul>
                                    {expiringPolicies.length > 5 && (
                                        <footer className="sm-panel-footer">
                                            <button
                                                type="button"
                                                className="btn btn-primary btn-sm w-full"
                                                onClick={() => setShowExpiringModal(true)}
                                            >
                                                View all {expiringPolicies.length} expiring policies
                                            </button>
                                        </footer>
                                    )}
                                </>
                            )}
                        </div>
                    </article>
                </div>
            </section>

            {showExpiringModal && (
                <ExpiringPoliciesModal
                    policies={expiringPolicies}
                    monthLabel={monthLabel}
                    onClose={() => setShowExpiringModal(false)}
                    onOpenPolicy={handleOpenInsuranceTab}
                />
            )}
        </div>
    );
};

export default SalesManagerOverview;
