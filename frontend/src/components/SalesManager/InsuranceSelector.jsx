import './InsuranceSelector.css';

const HealthIcon = () => (
    <svg className="selector-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
    </svg>
);

const MotorIcon = () => (
    <svg className="selector-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M5 17h14v-5H5v5z" />
        <path d="M5 12V7l3-3h8l3 3v5" />
        <circle cx="7.5" cy="17" r="1.5" />
        <circle cx="16.5" cy="17" r="1.5" />
    </svg>
);

const LifeIcon = () => (
    <svg className="selector-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
);

const DashboardIcon = () => (
    <svg className="selector-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="3" width="7" height="9" rx="1" />
        <rect x="14" y="3" width="7" height="5" rx="1" />
        <rect x="14" y="12" width="7" height="9" rx="1" />
        <rect x="3" y="16" width="7" height="5" rx="1" />
    </svg>
);

const TasksIcon = () => (
    <svg className="selector-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M9 11l3 3L22 4" />
        <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
    </svg>
);

const InsuranceSelector = ({ selected, onChange, variant }) => {
    const isNavbar = variant === 'navbar';

    const TABS = [
        { id: 'dashboard', label: 'Dashboard', fullLabel: 'Dashboard', icon: DashboardIcon },
        { id: 'health', label: 'Health', fullLabel: 'Health Insurance', icon: HealthIcon },
        { id: 'motor', label: 'Motor', fullLabel: 'Motor Insurance', icon: MotorIcon },
        { id: 'life', label: 'Life', fullLabel: 'Life Insurance', icon: LifeIcon },
        { id: 'tasks', label: 'Tasks', fullLabel: 'Task Management', icon: TasksIcon },
    ];

    return (
        <div
            className={`insurance-selector${isNavbar ? ' insurance-selector--navbar' : ''}`}
            role="tablist"
            aria-label="Main navigation"
        >
            {TABS.map(({ id, label, fullLabel, icon: Icon }) => (
                <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={selected === id}
                    className={`selector-btn${selected === id ? ' active' : ''}`}
                    onClick={() => onChange(id)}
                >
                    <span className="selector-icon-wrap">
                        <Icon />
                    </span>
                    <span className="selector-label selector-label--short">{label}</span>
                    <span className="selector-label selector-label--full">{fullLabel}</span>
                </button>
            ))}
        </div>
    );
};

export default InsuranceSelector;
