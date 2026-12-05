import { Fragment } from 'react';
import Icon from '../Common/Icon';
import './InsuranceSelector.css';

const TABS = [
    { id: 'dashboard', label: 'Overview', fullLabel: 'Overview', icon: 'grid' },
    { id: 'health', label: 'Health', fullLabel: 'Health Insurance', icon: 'health', group: 'Policies' },
    { id: 'motor', label: 'Motor', fullLabel: 'Motor Insurance', icon: 'motor' },
    { id: 'life', label: 'Life', fullLabel: 'Life Insurance', icon: 'life' },
    { id: 'tasks', label: 'Tasks', fullLabel: 'Task Management', icon: 'tasks', group: 'Operations' },
    { id: 'staff', label: 'Staff', fullLabel: 'Staff Accounts', icon: 'staff' },
];

const InsuranceSelector = ({ selected, onChange, variant, showStaff = false }) => {
    const isNavbar = variant === 'navbar';
    const tabs = showStaff ? TABS : TABS.filter(({ id }) => id !== 'staff');

    return (
        <div
            className={`insurance-selector${isNavbar ? ' insurance-selector--navbar' : ''}${showStaff ? ' insurance-selector--with-staff' : ''}`}
        >
            {tabs.map(({ id, label, fullLabel, icon, group }) => (
                <Fragment key={id}>
                    {group && <span className="selector-group" aria-hidden="true">{group}</span>}
                    <button
                        type="button"
                        aria-label={fullLabel}
                        aria-current={selected === id ? 'page' : undefined}
                        className={`selector-btn${selected === id ? ' active' : ''}`}
                        onClick={() => onChange(id)}
                    >
                        <span className="selector-icon-wrap">
                            <Icon name={icon} className="selector-svg" />
                        </span>
                        <span className="selector-label selector-label--short">{label}</span>
                        <span className="selector-label selector-label--full">{fullLabel}</span>
                    </button>
                </Fragment>
            ))}
        </div>
    );
};

export default InsuranceSelector;
