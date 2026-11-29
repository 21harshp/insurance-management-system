import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import './LandingPage.css';

const apkFilename = 'IMSYSTEM-android app.apk';
const apkUrl = `${import.meta.env.BASE_URL}downloads/${encodeURIComponent(apkFilename)}`;

const iconPaths = {
    arrow: 'M4 12h15m-6-6 6 6-6 6',
    diagonal: 'M6 18 18 6M8 6h10v10',
    download: 'M12 3v12m-4-4 4 4 4-4M4 16v4h16v-4',
    grid: 'M4 4h6v6H4zm10 0h6v6h-6zM4 14h6v6H4zm10 0h6v6h-6z',
    health: 'M3 12h4l3-6 4 12 3-6h4',
    motor: 'M5 17v2m14-2v2M3 13l2-5a2 2 0 0 1 2-1h10a2 2 0 0 1 2 1l2 5v4H3zm0 0h18M7 15h1m8 0h1',
    life: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Zm-3-10 2 2 4-4',
    tasks: 'M9 11l3 3 8-8m0 7v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h9',
    calendar: 'M7 3v4m10-4v4M4 10h16M6 5h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm2 9h2m4 0h2m-8 3h2',
    document: 'M13 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10m-7-7v7h7m-7-7 7 7M8 14h8m-8 3h5',
    phone: 'M8 3h8a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm3 15h2',
    menu: 'M4 7h16M4 12h16M4 17h16',
    close: 'm6 6 12 12M18 6 6 18',
};

const policyTypes = [
    { key: 'health', name: 'Health', count: 48, description: 'Keep policyholder details, providers, premiums, and renewal dates together.' },
    { key: 'motor', name: 'Motor', count: 32, description: 'Find vehicle registrations, insurers, and policy documents in one record.' },
    { key: 'life', name: 'Life', count: 24, description: 'Track nominees, premium schedules, and maturity details for each policy.' },
];

const workflow = [
    { icon: 'document', title: 'Start with the policy document', description: 'Upload a PDF or image to autofill supported fields, then review the details before saving.' },
    { icon: 'calendar', title: 'See who needs a follow-up', description: 'View upcoming renewals and customer birthdays from the dashboard.' },
    { icon: 'tasks', title: 'Give each task an owner', description: 'Assign work to staff, check its status, and review completed tasks in history.' },
];

const sampleRenewals = [
    { initials: 'AM', name: 'Aarav Mehta', type: 'Health', date: '12 Jun' },
    { initials: 'NS', name: 'Neha Shah', type: 'Motor', date: '15 Jun' },
    { initials: 'RP', name: 'Riya Patel', type: 'Life', date: '19 Jun' },
];

const Icon = ({ name, size = 20, className }) => (
    <svg
        className={className}
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
    >
        <path d={iconPaths[name]} />
    </svg>
);

const Brand = ({ onClick }) => (
    <Link className="lp-brand" to="/" onClick={onClick}>
        <img
            src={`${import.meta.env.BASE_URL}navbar-green.png`}
            alt="Insurance Management System home"
            width="769"
            height="233"
        />
    </Link>
);

const AndroidDownload = ({ className }) => (
    <a className={className} href={apkUrl} download={apkFilename} aria-describedby="android-build">
        <Icon name="download" size={19} />
        Download for Android
    </a>
);

const previewViews = [
    { id: 'overview', label: 'Overview', title: 'Portfolio overview', icon: 'grid' },
    { id: 'renewals', label: 'Renewals', title: 'Renewal calendar', icon: 'calendar' },
    { id: 'tasks', label: 'Team tasks', title: 'Team task list', icon: 'tasks' },
];

const sampleTasks = [
    { title: 'Review policy documents', owner: 'Anika Rao', status: 'In progress' },
    { title: 'Follow up on motor renewal', owner: 'Dev Patel', status: 'Pending' },
    { title: 'Update nominee details', owner: 'Anika Rao', status: 'Done' },
];

const RenewalList = () => (
    <ul className="lp-preview-list">
        {sampleRenewals.map(({ initials, name, type, date }) => (
            <li key={name}>
                <span className="lp-preview-initials" aria-hidden="true">{initials}</span>
                <span className="lp-preview-customer">{name}<small>{type} insurance</small></span>
                <span className="lp-preview-status" data-status="Pending">{date}</span>
            </li>
        ))}
    </ul>
);

const PolicyDistribution = () => (
    <div className="lp-preview-distribution">
        <h3>Policies by type</h3>
        <div className="lp-preview-bars" aria-hidden="true">
            {policyTypes.map(({ key, count }) => (
                <span key={key} data-type={key} style={{ flexGrow: count }} />
            ))}
        </div>
        <dl className="lp-preview-legend">
            {policyTypes.map(({ key, name, count }) => (
                <div key={key} data-type={key}>
                    <dt><i aria-hidden="true" />{name}</dt>
                    <dd>{count}</dd>
                </div>
            ))}
        </dl>
    </div>
);

const WorkspacePreview = () => {
    const [activeView, setActiveView] = useState(0);
    const previewId = useId();

    const navigatePreview = (event) => {
        let next;
        switch (event.key) {
            case 'ArrowRight':
                next = (activeView + 1) % previewViews.length;
                break;
            case 'ArrowLeft':
                next = (activeView + previewViews.length - 1) % previewViews.length;
                break;
            case 'Home':
                next = 0;
                break;
            case 'End':
                next = previewViews.length - 1;
                break;
            default:
                return;
        }
        event.preventDefault();
        setActiveView(next);
        event.currentTarget.querySelectorAll('[role="tab"]')[next].focus();
    };

    return (
        <figure className="lp-preview" aria-label="Illustrative insurance workspace">
            <div className="lp-preview-stage">
                <div className="lp-preview-window">
                    <div className="lp-preview-topbar">
                        <span className="lp-preview-dots" aria-hidden="true"><i /><i /><i /></span>
                        <span>IMSYSTEM Workspace</span>
                        <span className="lp-preview-sample">Sample data</span>
                    </div>
                    <div className="lp-preview-tabs" role="tablist" aria-label="Explore the workspace preview" onKeyDown={navigatePreview}>
                        {previewViews.map(({ id, label, icon }, index) => (
                            <button
                                key={id}
                                id={`${previewId}-${id}`}
                                type="button"
                                role="tab"
                                aria-selected={activeView === index}
                                aria-controls={`${previewId}-panel-${id}`}
                                tabIndex={activeView === index ? 0 : -1}
                                onClick={() => setActiveView(index)}
                            >
                                <Icon name={icon} size={15} /> {label}
                            </button>
                        ))}
                    </div>
                    {previewViews.map(({ id, title }, index) => (
                        <div
                            key={id}
                            className="lp-preview-main"
                            id={`${previewId}-panel-${id}`}
                            role="tabpanel"
                            aria-labelledby={`${previewId}-${id}`}
                            tabIndex={0}
                            hidden={activeView !== index}
                        >
                            {activeView === index && (
                                <>
                                    <h2>{title}</h2>
                                    {id === 'overview' && (
                                        <>
                                            <div className="lp-preview-totals">
                                                <div><span>Total policies</span><strong>104</strong></div>
                                                <div><span>Renewals due</span><strong>8</strong></div>
                                                <div><span>Open tasks</span><strong>5</strong></div>
                                            </div>
                                            <div className="lp-preview-widgets">
                                                <PolicyDistribution />
                                                <div className="lp-preview-panel">
                                                    <h3>Upcoming renewals</h3>
                                                    <RenewalList />
                                                </div>
                                            </div>
                                        </>
                                    )}
                                    {id === 'renewals' && (
                                        <div className="lp-preview-panel">
                                            <h3>Next renewals</h3>
                                            <RenewalList />
                                        </div>
                                    )}
                                    {id === 'tasks' && (
                                        <div className="lp-preview-panel">
                                            <ul className="lp-preview-list">
                                                {sampleTasks.map(({ title, owner, status }) => (
                                                    <li key={title}>
                                                        <span className="lp-preview-customer">{title}<small>{owner}</small></span>
                                                        <span className="lp-preview-status" data-status={status}>{status}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </figure>
    );
};

const LandingPage = () => {
    const [menuOpen, setMenuOpen] = useState(false);
    const page = useRef(null);
    const header = useRef(null);
    const menuButton = useRef(null);
    const closeMenu = () => setMenuOpen(false);

    useEffect(() => {
        if (!menuOpen) return;

        const dismissOutside = (event) => {
            if (!header.current?.contains(event.target)) setMenuOpen(false);
        };
        document.addEventListener('pointerdown', dismissOutside);
        return () => document.removeEventListener('pointerdown', dismissOutside);
    }, [menuOpen]);

    useEffect(() => {
        if (!('IntersectionObserver' in window)
            || !window.matchMedia('(prefers-reduced-motion: no-preference)').matches) return;

        const elements = Array.from(page.current.querySelectorAll('[data-lp-reveal]'))
            .filter((element) => element.getBoundingClientRect().top >= window.innerHeight);
        const observer = new IntersectionObserver((entries) => {
            for (const entry of entries) {
                if (!entry.isIntersecting) continue;
                entry.target.classList.remove('lp-awaiting-reveal');
                entry.target.classList.add('lp-revealed');
                observer.unobserve(entry.target);
            }
        }, { threshold: 0.08 });

        for (const element of elements) {
            element.classList.add('lp-awaiting-reveal');
            observer.observe(element);
        }
        return () => {
            observer.disconnect();
            for (const element of elements) element.classList.remove('lp-awaiting-reveal', 'lp-revealed');
        };
    }, []);

    return (
        <div className="lp-page" ref={page}>
            <a className="lp-skip" href="#landing-content">Skip to content</a>
            <header
                className="lp-header"
                ref={header}
                onKeyDown={(event) => {
                    if (event.key === 'Escape' && menuOpen) {
                        closeMenu();
                        menuButton.current?.focus();
                    }
                }}
                onBlur={(event) => {
                    if (!event.currentTarget.contains(event.relatedTarget)) closeMenu();
                }}
            >
                <div className="lp-shell lp-header-inner">
                    <Brand onClick={closeMenu} />
                    <button
                        className="lp-menu-button"
                        ref={menuButton}
                        type="button"
                        aria-label="Menu"
                        aria-controls="landing-navigation"
                        aria-expanded={menuOpen}
                        onClick={() => setMenuOpen((open) => !open)}
                    >
                        <Icon name={menuOpen ? 'close' : 'menu'} size={22} />
                    </button>
                    <nav
                        id="landing-navigation"
                        className={`lp-nav${menuOpen ? ' lp-nav-open' : ''}`}
                        aria-label="Main navigation"
                    >
                        <a href="#features" onClick={closeMenu}>Platform</a>
                        <a href="#how-it-works" onClick={closeMenu}>Workflow</a>
                        <a href="#android" onClick={closeMenu}>Android</a>
                        <Link to="/pricing" onClick={closeMenu}>Pricing</Link>
                    </nav>
                    <Link className="lp-header-signin" to="/login">Sign in <Icon name="diagonal" size={16} /></Link>
                </div>
            </header>

            <main id="landing-content" tabIndex={-1}>
                <section className="lp-hero-area" aria-labelledby="landing-title">
                    <div className="lp-shell lp-hero">
                        <div className="lp-hero-copy">
                            <p className="lp-eyebrow"><span aria-hidden="true" /> Made for insurance teams</p>
                            <h1 id="landing-title">Every policy.<br /><em>In its place.</em></h1>
                            <p className="lp-hero-description">
                                Manage health, motor, and life policies in one workspace. Keep upcoming renewals and your team’s next steps in view.
                            </p>
                            <div className="lp-actions">
                                <Link className="lp-button lp-button-primary" to="/login">
                                    Open workspace <Icon name="arrow" size={19} />
                                </Link>
                                <AndroidDownload className="lp-button lp-button-outline" />
                            </div>
                        </div>
                        <WorkspacePreview />
                    </div>
                </section>

                <section className="lp-platform" id="features" aria-labelledby="platform-title">
                    <div className="lp-shell">
                        <div className="lp-section-heading" data-lp-reveal>
                            <div>
                                <p className="lp-eyebrow"><span aria-hidden="true" /> Policy management</p>
                                <h2 id="platform-title">One view of your portfolio.</h2>
                            </div>
                            <p>Search and filter records across three insurance types, then export the results to Excel when you need them.</p>
                        </div>
                        <div className="lp-policy-grid">
                            {policyTypes.map(({ key, name, description }, index) => (
                                <article className="lp-policy-card" data-type={key} key={key} data-lp-reveal style={{ '--lp-reveal-delay': `${index * 90}ms` }}>
                                    <span className="lp-policy-icon"><Icon name={key} size={24} /></span>
                                    <h3>{name} insurance</h3>
                                    <p>{description}</p>
                                </article>
                            ))}
                        </div>
                    </div>
                </section>

                <section className="lp-shell lp-workflow" id="how-it-works" aria-labelledby="workflow-title">
                    <div className="lp-workflow-copy" data-lp-reveal>
                        <p className="lp-eyebrow"><span aria-hidden="true" /> Day-to-day workflow</p>
                        <h2 id="workflow-title">From new policy<br className="lp-workflow-break" /> to next renewal.</h2>
                        <ul className="lp-workflow-list">
                            {workflow.map(({ icon, title, description }) => (
                                <li key={icon}>
                                    <span className="lp-workflow-icon"><Icon name={icon} size={20} /></span>
                                    <div><h3>{title}</h3><p>{description}</p></div>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div className="lp-workflow-visual" data-lp-reveal>
                        <img
                            src={`${import.meta.env.BASE_URL}landing-workspace.webp`}
                            alt="Two colleagues reviewing a policy document at a desk"
                            width="1200"
                            height="960"
                            loading="lazy"
                            decoding="async"
                        />
                    </div>
                </section>

                <section className="lp-shell lp-android" id="android" aria-labelledby="android-title">
                    <div className="lp-android-panel" data-lp-reveal>
                        <div className="lp-android-copy">
                            <span className="lp-android-icon"><Icon name="phone" size={25} /></span>
                            <h2 id="android-title">Your workspace on Android.</h2>
                            <p>Download IMSYSTEM and sign in with your existing account.</p>
                            <div className="lp-android-action">
                                <AndroidDownload className="lp-button lp-button-lime" />
                                <small id="android-build">Android APK · Debug build</small>
                            </div>
                        </div>
                        <div className="lp-android-art" aria-hidden="true">
                            <div className="lp-device">
                                <div className="lp-device-screen">
                                    <img src={`${import.meta.env.BASE_URL}logo-green.png`} alt="" width="710" height="732" loading="lazy" decoding="async" />
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            <footer className="lp-footer">
                <div className="lp-shell">
                    <div className="lp-footer-top">
                        <div className="lp-footer-about">
                            <Brand />
                            <p>Policy and team management for insurance agencies.</p>
                        </div>
                        <nav aria-label="Footer navigation">
                            <a href="#features">Platform</a>
                            <a href="#how-it-works">Workflow</a>
                            <Link to="/pricing">Pricing</Link>
                        </nav>
                        <div className="lp-footer-contact">
                            <a href="mailto:mlcandteam@gmail.com">mlcandteam@gmail.com</a>
                            <a href="tel:+919825384548">+91 98253 84548</a>
                        </div>
                    </div>
                    <p className="lp-footer-bottom">© {new Date().getFullYear()} IMSYSTEM</p>
                </div>
            </footer>
        </div>
    );
};

export default LandingPage;
