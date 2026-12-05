import { useEffect, useRef, useState } from 'react';
import Icon from '../Common/Icon';

const PolicyRowActions = ({
    expanded, detailsId, policyName, onToggleDetails, onEdit, onDelete, onRenew, documents = [],
}) => {
    const triggerRef = useRef(null);
    const menuRef = useRef(null);
    const [menuOpen, setMenuOpen] = useState(false);
    const menuId = `${detailsId}-actions`;
    const [primaryDocument, ...additionalDocuments] = documents;

    useEffect(() => {
        if (!menuOpen) return;

        const dismiss = (event) => {
            const menu = menuRef.current;
            if (menu?.matches(':popover-open') && !(event.target instanceof Node && menu.contains(event.target))) {
                menu.hidePopover();
            }
        };

        window.addEventListener('scroll', dismiss, true);
        window.addEventListener('resize', dismiss);
        return () => {
            window.removeEventListener('scroll', dismiss, true);
            window.removeEventListener('resize', dismiss);
        };
    }, [menuOpen]);

    const handleToggle = (event) => {
        const isOpen = event.newState === 'open';
        setMenuOpen(isOpen);
        if (!isOpen) return;

        const menu = event.currentTarget;
        const trigger = triggerRef.current.getBoundingClientRect();
        const viewport = document.documentElement;
        const margin = 8;
        const below = viewport.clientHeight - trigger.bottom - margin;
        const above = trigger.top - margin;
        const openUp = menu.offsetHeight > below && above > below;
        const top = openUp ? trigger.top - menu.offsetHeight - margin : trigger.bottom + margin;

        const left = Math.min(trigger.right, viewport.clientWidth - margin) - menu.offsetWidth;
        menu.style.left = `${Math.max(margin, left)}px`;
        menu.style.top = `${Math.max(margin, Math.min(top, viewport.clientHeight - menu.offsetHeight - margin))}px`;
    };

    const closeMenu = () => {
        if (menuRef.current.hidePopover) {
            menuRef.current.hidePopover();
            triggerRef.current.focus({ preventScroll: true });
        }
    };

    const runAction = (action) => {
        closeMenu();
        action();
    };

    return (
        <div className="policy-row-actions">
            <button
                type="button"
                className="btn btn-sm btn-outline policy-details-toggle"
                aria-label={expanded ? 'Hide details' : 'Details'}
                aria-expanded={expanded}
                aria-controls={expanded ? detailsId : undefined}
                onClick={onToggleDetails}
            >
                Details <Icon name="chevron" size={14} />
            </button>
            {primaryDocument && (
                <a
                    className="btn btn-icon btn-outline policy-action-icon"
                    href={primaryDocument.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={`${primaryDocument.label} (opens in a new tab)`}
                    aria-label={`${primaryDocument.label} for ${policyName} (opens in a new tab)`}
                >
                    <Icon name="document" size={18} />
                </a>
            )}
            <button
                type="button"
                ref={triggerRef}
                className="btn btn-icon btn-outline policy-action-icon policy-more-trigger"
                popoverTarget={menuId}
                aria-expanded={menuOpen}
                title="More actions"
                aria-label={`More actions for ${policyName}`}
            >
                <Icon name="more" size={19} />
            </button>

            <div id={menuId} ref={menuRef} className="policy-action-menu" popover="auto" role="group" aria-label={`Actions for ${policyName}`} onToggle={handleToggle}>
                <button type="button" className="policy-action-option" onClick={() => runAction(onEdit)}>
                    <Icon name="edit" size={17} /> Edit policy
                </button>
                {onRenew && (
                    <button type="button" className="policy-action-option" onClick={() => runAction(onRenew)}>
                        <Icon name="retry" size={17} /> Renew
                    </button>
                )}
                {additionalDocuments.map(({ label, url }) => (
                    <a
                        key={label}
                        className="policy-action-option"
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${label} for ${policyName} (opens in a new tab)`}
                        onClick={closeMenu}
                    >
                        <Icon name="document" size={17} /> {label}
                    </a>
                ))}
                <button type="button" className="policy-action-option policy-action-option--danger" onClick={() => runAction(onDelete)}>
                    <Icon name="delete" size={17} /> Delete policy
                </button>
            </div>
        </div>
    );
};

export default PolicyRowActions;
