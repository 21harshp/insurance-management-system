import { useState, useEffect, useMemo } from 'react';
import { healthInsuranceAPI, motorInsuranceAPI, lifeInsuranceAPI, taskAPI } from '../../services/api';
import {
    getBirthdayWindowRange,
    getBirthdaysThisWeek,
    getExpiringThisMonth,
    formatDisplayDate,
    getBirthdayWhatsAppUrl,
    DEFAULT_BIRTHDAY_MESSAGE_TEMPLATE,
    INSURANCE_TYPE_LABELS,
} from '../../utils/dashboardHelpers';
import { useAuth } from '../../context/AuthContext';
import ExpiringPoliciesModal from './ExpiringPoliciesModal';
import BirthdayMessageModal from './BirthdayMessageModal';
import './SalesManagerOverview.css';

const PORTFOLIO_CARDS = [
    {
        id: 'health',
        title: 'Health',
        tagline: 'Policies & renewals',
        accent: '#6366f1',
        accentSoft: 'rgba(99, 102, 241, 0.12)',
        icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
            </svg>
        ),
    },
    {
        id: 'motor',
        title: 'Motor',
        tagline: 'Vehicles & premiums',
        accent: '#0d9488',
        accentSoft: 'rgba(13, 148, 136, 0.12)',
        icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 17h14v-5H5v5zM5 12V7l3-3h8l3 3v5" />
                <circle cx="7.5" cy="17" r="1.5" /><circle cx="16.5" cy="17" r="1.5" />
            </svg>
        ),
    },
    {
        id: 'life',
        title: 'Life',
        tagline: 'Sum assured & proposals',
        accent: '#db2777',
        accentSoft: 'rgba(219, 39, 119, 0.12)',
        icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
        ),
    },
];

const BIRTHDAY_VISIBLE_COUNT = 5;
const PENDING_TASKS_VISIBLE_COUNT = 4;

const isSalesManager = (user) => user?.role === 'salesManager';

const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
};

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

const formatWeekRange = (start, end) => {
    const opts = { day: 'numeric', month: 'short' };
    const yOpts = { ...opts, year: 'numeric' };
    const sameYear = start.getFullYear() === end.getFullYear();
    return `${start.toLocaleDateString('en-GB', sameYear ? opts : yOpts)} – ${end.toLocaleDateString('en-GB', yOpts)}`;
};

const WhatsAppIcon = () => (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.435 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
);

const MessageSettingsIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 5h16v11H7l-3 3V5Z" />
        <path d="M8 9h8M8 12h5" />
    </svg>
);

const CalendarIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="4" width="18" height="18" rx="2" />
        <path d="M16 2v4M8 2v4M3 10h18" />
    </svg>
);

const TasksIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M9 11l3 3L22 4" />
        <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
    </svg>
);

const SalesManagerOverview = ({ onNavigate, refreshTrigger }) => {
    const { user } = useAuth();
    const displayName = user?.name || user?.userId || 'there';
    const roleLabel = user?.role === 'staff' ? 'Staff' : 'Sales Manager';

    const [counts, setCounts] = useState({ health: 0, motor: 0, life: 0 });
    const [birthdayCustomers, setBirthdayCustomers] = useState([]);
    const [expiringPolicies, setExpiringPolicies] = useState([]);
    const [pendingTasks, setPendingTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [tasksLoading, setTasksLoading] = useState(true);
    const [showExpiringModal, setShowExpiringModal] = useState(false);
    const [showBirthdayMessageModal, setShowBirthdayMessageModal] = useState(false);
    const [birthdayMessageTemplate, setBirthdayMessageTemplate] = useState(
        DEFAULT_BIRTHDAY_MESSAGE_TEMPLATE
    );

    const showSmView = isSalesManager(user);
    const greeting = useMemo(() => getGreeting(), []);

    const birthdayWindow = useMemo(() => getBirthdayWindowRange(), []);
    const monthLabel = useMemo(
        () => new Date().toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }),
        []
    );
    const birthdayWindowLabel = useMemo(
        () => formatWeekRange(birthdayWindow.start, birthdayWindow.end),
        [birthdayWindow]
    );
    const todayShort = useMemo(
        () => new Date().toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }),
        []
    );
    const todayFull = useMemo(
        () => new Date().toLocaleDateString('en-GB', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        }),
        []
    );

    const topExpiring = expiringPolicies.slice(0, 5);
    const visiblePendingTasks = pendingTasks.slice(0, PENDING_TASKS_VISIBLE_COUNT);
    const hasPendingTasks = pendingTasks.length > 0;
    const totalPolicies = counts.health + counts.motor + counts.life;
    const criticalExpiring = expiringPolicies.filter((p) => getDaysUntil(p.endDate) <= 7).length;
    const birthdayMessageStorageKey = `birthday-whatsapp-message:${user?.userId || 'default'}`;

    useEffect(() => {
        const savedTemplate = localStorage.getItem(birthdayMessageStorageKey);
        setBirthdayMessageTemplate(savedTemplate || DEFAULT_BIRTHDAY_MESSAGE_TEMPLATE);
    }, [birthdayMessageStorageKey]);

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

    useEffect(() => {
        const fetchPendingTasks = async () => {
            try {
                setTasksLoading(true);
                const res = await taskAPI.getAll({
                    archived: 'false',
                    status: 'pending',
                });
                setPendingTasks(res.data ?? []);
            } catch (err) {
                console.error('Failed to load pending tasks:', err);
                setPendingTasks([]);
            } finally {
                setTasksLoading(false);
            }
        };

        fetchPendingTasks();
    }, [refreshTrigger]);

    const handleOpenInsuranceTab = (type) => {
        setShowExpiringModal(false);
        onNavigate(type);
    };

    const getSharePercent = (count) => (
        totalPolicies > 0 ? Math.round((count / totalPolicies) * 100) : 0
    );

    const handleSaveBirthdayMessage = (template) => {
        localStorage.setItem(birthdayMessageStorageKey, template);
        setBirthdayMessageTemplate(template);
        setShowBirthdayMessageModal(false);
    };

    return (
        <div className="sm-overview">
            <header className="sm-hero">
                <div className="sm-hero-bg" aria-hidden="true">
                    <span className="sm-hero-orb sm-hero-orb--1" />
                    <span className="sm-hero-orb sm-hero-orb--2" />
                    <span className="sm-hero-grid" />
                </div>

                <div className="sm-hero-top">
                    <div className="sm-hero-profile">
                        <div className="sm-hero-avatar" aria-hidden="true">
                            {getInitials(displayName)}
                        </div>
                        <div className="sm-hero-copy">
                            <p className="sm-hero-eyebrow">{greeting}</p>
                            <h1 className="sm-hero-title">{displayName}</h1>
                            <span className="sm-hero-role">{roleLabel}</span>
                        </div>
                    </div>
                    <div className="sm-hero-date" title={todayFull}>
                        <CalendarIcon />
                        <div>
                            <span className="sm-hero-date-day">{todayShort}</span>
                            <span className="sm-hero-date-year">{new Date().getFullYear()}</span>
                        </div>
                    </div>
                </div>

                <p className="sm-hero-tagline">
                    Your portfolio at a glance — policies, renewals, birthdays, and team tasks.
                </p>

                <div className="sm-kpi-row">
                    <div className="sm-kpi sm-kpi--primary">
                        <span className="sm-kpi-label">Total policies</span>
                        <span className="sm-kpi-value">{loading ? '—' : totalPolicies}</span>
                    </div>
                    <button
                        type="button"
                        className="sm-kpi sm-kpi--clickable sm-kpi--amber"
                        onClick={() => document.getElementById('sm-birthdays-panel')?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })}
                    >
                        <span className="sm-kpi-label">Birthdays</span>
                        <span className="sm-kpi-value">{loading ? '—' : birthdayCustomers.length}</span>
                        <span className="sm-kpi-hint">Next 7 days</span>
                    </button>
                    <button
                        type="button"
                        className={`sm-kpi sm-kpi--clickable sm-kpi--rose${criticalExpiring > 0 ? ' sm-kpi--alert' : ''}`}
                        onClick={() => document.getElementById('sm-expiring-panel')?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })}
                    >
                        <span className="sm-kpi-label">Expiring</span>
                        <span className="sm-kpi-value">{loading ? '—' : expiringPolicies.length}</span>
                        <span className="sm-kpi-hint">{monthLabel}</span>
                    </button>
                    <button
                        type="button"
                        className={`sm-kpi sm-kpi--clickable sm-kpi--tasks${hasPendingTasks ? ' sm-kpi--alert' : ''}`}
                        onClick={() => onNavigate('tasks')}
                    >
                        <span className="sm-kpi-label">Pending tasks</span>
                        <span className="sm-kpi-value">{tasksLoading ? '—' : pendingTasks.length}</span>
                        <span className="sm-kpi-hint">Needs action</span>
                    </button>
                </div>
            </header>

            <div className="sm-dashboard-body">
                <section className="sm-section">
                    <div className="sm-section-head">
                        <h2 className="sm-section-heading">Portfolio</h2>
                        <p className="sm-section-sub">Jump into insurance modules</p>
                    </div>

                    <div className="sm-bento">
                        <div className={`sm-bento-pending${hasPendingTasks ? ' sm-bento-pending--active' : ''}`}>
                            <div className="sm-bento-pending-head">
                                <div>
                                    <span className="sm-bento-pending-label">Pending tasks</span>
                                    <span className="sm-bento-pending-value">
                                        {tasksLoading ? '—' : pendingTasks.length}
                                    </span>
                                    <span className="sm-bento-pending-unit">
                                        {showSmView
                                            ? 'waiting for your team'
                                            : 'assigned to you'}
                                    </span>
                                </div>
                                <button
                                    type="button"
                                    className="sm-bento-pending-cta"
                                    onClick={() => onNavigate('tasks')}
                                >
                                    Open tasks
                                </button>
                            </div>

                            {tasksLoading ? (
                                <div className="sm-bento-pending-list">
                                    {[1, 2, 3].map((i) => (
                                        <div key={i} className="sm-skeleton-row sm-bento-pending-skeleton" />
                                    ))}
                                </div>
                            ) : hasPendingTasks ? (
                                <ul className="sm-bento-pending-list">
                                    {visiblePendingTasks.map((task) => (
                                        <li key={task._id} className="sm-bento-pending-item">
                                            <span className="sm-bento-pending-pulse" aria-hidden="true" />
                                            <div className="sm-bento-pending-item-body">
                                                <span className="sm-bento-pending-item-title">{task.title}</span>
                                                {showSmView && task.assignedTo && (
                                                    <span className="sm-bento-pending-item-meta">
                                                        {task.assignedTo.name || task.assignedTo.userId}
                                                    </span>
                                                )}
                                            </div>
                                            <span className="sm-bento-pending-chip">Pending</span>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <div className="sm-bento-pending-empty">
                                    <TasksIcon />
                                    <p>No pending tasks right now</p>
                                    <p>Add a task to get started</p>
                                </div>
                            )}

                            {!tasksLoading && pendingTasks.length > PENDING_TASKS_VISIBLE_COUNT && (
                                <button
                                    type="button"
                                    className="sm-bento-pending-view-all"
                                    onClick={() => onNavigate('tasks')}
                                >
                                    View all {pendingTasks.length} tasks →
                                </button>
                            )}
                        </div>

                        {PORTFOLIO_CARDS.map(({ id, title, tagline, accent, accentSoft, icon }) => {
                            const count = counts[id];
                            const pct = getSharePercent(count);
                            return (
                                <button
                                    key={id}
                                    type="button"
                                    className="sm-bento-card"
                                    style={{ '--bento-accent': accent, '--bento-soft': accentSoft }}
                                    onClick={() => onNavigate(id)}
                                >
                                    <span className="sm-bento-card-icon">{icon}</span>
                                    <span className="sm-bento-card-title">{title}</span>
                                    <span className="sm-bento-card-count">
                                        {loading ? '—' : count}
                                        <small>{count === 1 ? 'policy' : 'policies'}</small>
                                    </span>
                                    <span className="sm-bento-card-tagline">{tagline}</span>
                                    <div className="sm-bento-progress" aria-hidden="true">
                                        <span
                                            className="sm-bento-progress-fill"
                                            style={{ width: `${pct}%` }}
                                        />
                                    </div>
                                    <span className="sm-bento-card-pct">{loading ? '' : `${pct}% of portfolio`}</span>
                                    <span className="sm-bento-card-arrow" aria-hidden="true">→</span>
                                </button>
                            );
                        })}

                        <button
                            type="button"
                            className="sm-bento-card sm-bento-card--tasks"
                            onClick={() => onNavigate('tasks')}
                        >
                            <span className="sm-bento-card-icon"><TasksIcon /></span>
                            <span className="sm-bento-card-title">Tasks</span>
                            <span className="sm-bento-card-count">
                                {tasksLoading ? '—' : pendingTasks.length}
                                <small>pending</small>
                            </span>
                            <span className="sm-bento-card-tagline">Team to-do & history</span>
                            <span className="sm-bento-card-arrow" aria-hidden="true">→</span>
                        </button>
                    </div>
                </section>

                <section className="sm-section">
                    <div className="sm-section-head">
                        <h2 className="sm-section-heading">Insights</h2>
                        <p className="sm-section-sub">Action items for this week and month</p>
                    </div>

                    <div className="sm-insights-grid">
                        <article id="sm-birthdays-panel" className="sm-panel sm-panel--birthdays">
                            <header className="sm-panel-header">
                                <div className="sm-panel-brand">
                                    <span className="sm-panel-icon sm-panel-icon--birthday" aria-hidden="true">🎂</span>
                                    <div>
                                        <h3 className="sm-panel-title">Upcoming birthdays</h3>
                                        <p className="sm-panel-subtitle">{birthdayWindowLabel}</p>
                                    </div>
                                </div>
                                <div className="sm-birthday-header-actions">
                                    <button
                                        type="button"
                                        className="sm-message-settings-btn"
                                        onClick={() => setShowBirthdayMessageModal(true)}
                                        title="Manage birthday WhatsApp message"
                                        aria-label="Manage birthday WhatsApp message"
                                    >
                                        <MessageSettingsIcon />
                                    </button>
                                    <span className="sm-panel-count sm-panel-count--amber">
                                        {loading ? '…' : birthdayCustomers.length}
                                    </span>
                                </div>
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
                                        <div className="sm-empty-graphic">🎈</div>
                                        <p className="sm-empty-title">All clear</p>
                                        <p className="sm-empty-text">No birthdays in the next 7 days</p>
                                    </div>
                                ) : (
                                    <>
                                        {birthdayCustomers.length > BIRTHDAY_VISIBLE_COUNT && (
                                            <p className="sm-list-hint">
                                                {birthdayCustomers.length} clients — scroll for more
                                            </p>
                                        )}
                                        <div className="sm-scroll-area">
                                            <ul className="sm-feed">
                                                {birthdayCustomers.map((customer) => {
                                                    const whatsappUrl = getBirthdayWhatsAppUrl(
                                                        customer.name,
                                                        customer.mobile,
                                                        birthdayMessageTemplate
                                                    );
                                                    return (
                                                        <li key={customer.id} className="sm-feed-item">
                                                            <span
                                                                className={`sm-avatar sm-avatar--${customer.insuranceType}`}
                                                                aria-hidden="true"
                                                            >
                                                                {getInitials(customer.name)}
                                                            </span>
                                                            <div className="sm-feed-content">
                                                                <span className="sm-feed-name">{customer.name}</span>
                                                                <span className="sm-feed-meta">
                                                                    {formatDisplayDate(customer.dob)}
                                                                    {customer.personType === 'nominee' && customer.policyHolderName && (
                                                                        <> · {customer.policyHolderName}</>
                                                                    )}
                                                                </span>
                                                            </div>
                                                            <div className="sm-feed-tags">
                                                                {customer.personType === 'nominee' && (
                                                                    <span className="sm-tag sm-tag--purple">Nominee</span>
                                                                )}
                                                                <span className={`sm-tag sm-tag--${customer.insuranceType}`}>
                                                                    {INSURANCE_TYPE_LABELS[customer.insuranceType]}
                                                                </span>
                                                            </div>
                                                            {whatsappUrl && (
                                                                <a
                                                                    href={whatsappUrl}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    className="sm-wa-btn"
                                                                    title={`WhatsApp ${customer.name}`}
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

                        <article id="sm-expiring-panel" className="sm-panel sm-panel--expiring">
                            <header className="sm-panel-header">
                                <div className="sm-panel-brand">
                                    <span className="sm-panel-icon sm-panel-icon--expiring" aria-hidden="true">⏰</span>
                                    <div>
                                        <h3 className="sm-panel-title">Expiring this month</h3>
                                        <p className="sm-panel-subtitle">{monthLabel}</p>
                                    </div>
                                </div>
                                {!loading && expiringPolicies.length > 5 && (
                                    <button
                                        type="button"
                                        className="sm-panel-link-btn"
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
                                        <div className="sm-empty-graphic sm-empty-graphic--success">✓</div>
                                        <p className="sm-empty-title">No renewals due</p>
                                        <p className="sm-empty-text">Nothing expiring this month</p>
                                    </div>
                                ) : (
                                    <>
                                        <ul className="sm-feed">
                                            {topExpiring.map((item, index) => {
                                                const daysLeft = getDaysUntil(item.endDate);
                                                const urgency =
                                                    daysLeft <= 7 ? 'critical' : daysLeft <= 14 ? 'warning' : 'normal';
                                                return (
                                                    <li key={item.id} className="sm-feed-item sm-feed-item--expiring">
                                                        <span className={`sm-rank sm-rank--${urgency}`}>{index + 1}</span>
                                                        <div className="sm-feed-content">
                                                            <span className="sm-feed-name">{item.name}</span>
                                                            <span className="sm-feed-meta">
                                                                {item.detail || '—'} · {formatDisplayDate(item.endDate)}
                                                            </span>
                                                        </div>
                                                        <span className={`sm-urgency sm-urgency--${urgency}`}>
                                                            {daysLeft === 0 ? 'Today' : daysLeft === 1 ? '1 day' : `${daysLeft}d`}
                                                        </span>
                                                        <span className={`sm-tag sm-tag--${item.type}`}>{item.label}</span>
                                                        <button
                                                            type="button"
                                                            className="sm-feed-action"
                                                            onClick={() => handleOpenInsuranceTab(item.type)}
                                                        >
                                                            Open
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
                                                    View all {expiringPolicies.length} {expiringPolicies.length === 1 ? 'policy' : 'policies'}
                                                </button>
                                            </footer>
                                        )}
                                    </>
                                )}
                            </div>
                        </article>
                    </div>
                </section>
            </div>

            {showExpiringModal && (
                <ExpiringPoliciesModal
                    policies={expiringPolicies}
                    monthLabel={monthLabel}
                    onClose={() => setShowExpiringModal(false)}
                    onOpenPolicy={handleOpenInsuranceTab}
                />
            )}

            <BirthdayMessageModal
                isOpen={showBirthdayMessageModal}
                template={birthdayMessageTemplate}
                onSave={handleSaveBirthdayMessage}
                onClose={() => setShowBirthdayMessageModal(false)}
            />
        </div>
    );
};

export default SalesManagerOverview;
