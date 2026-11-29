import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import './LandingPage.css';

const androidApkFilename = 'IMSYSTEM-android app.apk';

const useCounter = (end, duration) => {
    const [count, setCount] = useState(end);
    const ref = useRef(null);

    useEffect(() => {
        const element = ref.current;
        if (!element || !('IntersectionObserver' in window)
            || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

        let frame;
        const observer = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return;
            observer.disconnect();
            let start;
            const tick = (now) => {
                start ??= now;
                const progress = Math.min((now - start) / duration, 1);
                setCount(Math.floor(end * progress));
                if (progress < 1) frame = requestAnimationFrame(tick);
            };
            frame = requestAnimationFrame(tick);
        }, { threshold: 0.5 });

        observer.observe(element);
        return () => {
            observer.disconnect();
            cancelAnimationFrame(frame);
        };
    }, [end, duration]);

    return [count, ref];
};

const LandingPage = () => {
    const [scrolled, setScrolled] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const menuRef = useRef(null);

    // Navbar scroll effect
    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 50);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Scroll reveal (Intersection Observer)
    useEffect(() => {
        if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('visible');
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.15, rootMargin: '0px 0px -50px 0px' }
        );

        const elements = document.querySelectorAll('.reveal');
        elements.forEach((el) => el.classList.add('will-reveal'));
        elements.forEach((el) => observer.observe(el));
        return () => elements.forEach((el) => observer.unobserve(el));
    }, []);

    const [policies, policiesRef] = useCounter(10000, 2200);
    const [satisfaction, satisfactionRef] = useCounter(99, 1800);
    const [claims, claimsRef] = useCounter(5000, 2000);
    const [support, supportRef] = useCounter(24, 1200);

    const closeMenu = () => setMenuOpen(false);

    return (
        <div className="landing-page">
            <nav
                className={`landing-nav${scrolled ? ' scrolled' : ''}${menuOpen ? ' menu-open' : ''}`}
                aria-label="Main navigation"
                onKeyDown={(event) => {
                    if (event.key === 'Escape' && menuOpen) {
                        closeMenu();
                        menuRef.current?.focus();
                    }
                }}
                onBlur={(event) => {
                    if (!event.currentTarget.contains(event.relatedTarget)) closeMenu();
                }}
            >
                <Link className="nav-logo" to="/" onClick={closeMenu}>
                    <img src="/navbar.jpg" alt="Insurance Management System home" />
                </Link>
                <button
                    type="button"
                    className="nav-menu-toggle"
                    ref={menuRef}
                    aria-expanded={menuOpen}
                    aria-controls="landing-nav-links"
                    onClick={() => setMenuOpen((open) => !open)}
                >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                        <path d={menuOpen ? 'm6 6 12 12M18 6 6 18' : 'M4 6h16M4 12h16M4 18h16'} />
                    </svg>
                    Menu
                </button>
                <div className="nav-actions">
                    <div className="nav-links" id="landing-nav-links">
                        <a className="nav-link" href="#features" onClick={closeMenu}>Features</a>
                        <Link className="nav-link" to="/pricing">Pricing</Link>
                        <a className="nav-link" href="#how-it-works" onClick={closeMenu}>How It Works</a>
                        <a className="nav-link" href="#testimonials" onClick={closeMenu}>Testimonials</a>
                    </div>
                    <Link className="nav-cta" to="/login">Sign In <span aria-hidden="true">→</span></Link>
                </div>
            </nav>

            {/* ── Hero ── */}
            <main>
                <section className="hero-section">
                    <div className="hero-particles">
                        <div className="particle particle-1" />
                        <div className="particle particle-2" />
                        <div className="particle particle-3" />
                        <div className="particle particle-4" />
                        <div className="particle particle-5" />
                    </div>

                    <div className="hero-content">
                        <div className="hero-text">
                            <div className="hero-badge">
                                <span className="hero-badge-dot" />
                                Trusted Insurance Platform
                            </div>
                            <h1 className="hero-title">
                                Manage Your<br />
                                <span className="gradient-text">Insurance Policies</span><br />
                                With Confidence
                            </h1>
                            <p className="hero-subtitle">
                                Streamline your insurance operations with our powerful management system.
                                From health to motor and life insurance — everything in one place.
                            </p>
                            <p className="hero-subtitle" style={{ marginTop: '-30px', color: '#1e3867' }}>
                                Your privacy is our priority. Enterprise-grade security included.
                            </p>
                            <div className="hero-buttons">
                                <Link className="hero-btn-primary" to="/login">
                                    Get Started →
                                </Link>
                                <a
                                    className="hero-btn-secondary hero-btn-android"
                                    href={`${import.meta.env.BASE_URL}downloads/${encodeURIComponent(androidApkFilename)}`}
                                    download={androidApkFilename}
                                    aria-label="Download for Android"
                                    aria-describedby="android-download-build"
                                >
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                        <path d="M12 3v12m-4-4 4 4 4-4M4 16v4h16v-4" />
                                    </svg>
                                    <span className="hero-download-label">
                                        Download for Android
                                        <small id="android-download-build">Debug APK</small>
                                    </span>
                                </a>
                                <a className="hero-btn-secondary" href="#features">
                                    Learn More ↓
                                </a>
                            </div>
                            <div className="hero-trust">
                                <span className="trust-item">
                                    <span className="trust-icon">🔒</span> Secure & Encrypted
                                </span>
                                <span className="trust-item">
                                    <span className="trust-icon">⚡</span> Lightning Fast
                                </span>
                                <span className="trust-item">
                                    <span className="trust-icon">🌐</span> Cloud Based
                                </span>
                            </div>
                        </div>

                        <div className="hero-visual">
                            <div className="hero-logo-wrapper">
                                <div className="hero-logo-glow" />
                                <div className="hero-logo-ring" />
                                <div className="hero-logo-ring-2" />
                                <img src="/logo.jpg" alt="Insurance Management System" className="hero-logo" />
                            </div>
                        </div>
                    </div>
                </section>

                {/* ── Features ── */}
                <section className="landing-section features-section" id="features">
                    <div className="section-header reveal">
                        <span className="section-badge">✦ Our Services</span>
                        <h2 className="section-title">Comprehensive Insurance Coverage</h2>
                        <p className="section-subtitle">
                            We offer a wide range of insurance products designed to protect what matters most to you and your loved ones.
                        </p>
                    </div>

                    <div className="features-grid">
                        <div className="feature-card reveal reveal-delay-1">
                            <div className="feature-icon">
                                <img src="/health-insurance.png" alt="Health Insurance" />
                            </div>
                            <h3 className="feature-title">Health Insurance</h3>
                            <p className="feature-desc">
                                Comprehensive healthcare coverage with cashless hospitalization, preventive care, and critical illness protection for your entire family.
                            </p>
                            <Link className="feature-link" to="/pricing">
                                Explore Plans →
                            </Link>
                        </div>

                        <div className="feature-card reveal reveal-delay-2">
                            <div className="feature-icon">
                                <img src="/motor-insurance.png" alt="Motor Insurance" />
                            </div>
                            <h3 className="feature-title">Motor Insurance</h3>
                            <p className="feature-desc">
                                Complete protection for your vehicles with collision coverage, third-party liability, roadside assistance, and hassle-free claim settlement.
                            </p>
                            <Link className="feature-link" to="/pricing">
                                Explore Plans →
                            </Link>
                        </div>

                        <div className="feature-card reveal reveal-delay-3">
                            <div className="feature-icon">
                                <img src="/life-insurance.png" alt="Life Insurance" />
                            </div>
                            <h3 className="feature-title">Life Insurance</h3>
                            <p className="feature-desc">
                                Secure your family's future with term life, whole life, and endowment plans. Flexible premiums with guaranteed returns and tax benefits.
                            </p>
                            <Link className="feature-link" to="/pricing">
                                Explore Plans →
                            </Link>
                        </div>
                    </div>
                </section>

                {/* ── Stats ── */}
                <section className="landing-section stats-section">
                    <div className="section-header reveal">
                        <span className="section-badge" style={{ color: 'rgba(255,255,255,0.9)', background: 'rgba(255,255,255,0.1)' }}>
                            📊 By The Numbers
                        </span>
                        <h2 className="section-title" style={{ color: 'white' }}>Trusted by Thousands</h2>
                        <p className="section-subtitle" style={{ color: 'rgba(255,255,255,0.7)' }}>
                            Our numbers speak for themselves — delivering excellence in insurance management every day.
                        </p>
                    </div>

                    <div className="stats-grid">
                        <div className="stat-item reveal reveal-delay-1" ref={policiesRef}>
                            <span className="stat-icon">📋</span>
                            <div className="stat-number">{policies.toLocaleString()}+</div>
                            <div className="stat-label">Policies Managed</div>
                        </div>
                        <div className="stat-item reveal reveal-delay-2" ref={satisfactionRef}>
                            <span className="stat-icon">⭐</span>
                            <div className="stat-number">{satisfaction}%</div>
                            <div className="stat-label">Client Satisfaction</div>
                        </div>
                        <div className="stat-item reveal reveal-delay-3" ref={claimsRef}>
                            <span className="stat-icon">✅</span>
                            <div className="stat-number">{claims.toLocaleString()}+</div>
                            <div className="stat-label">Claims Processed</div>
                        </div>
                        <div className="stat-item reveal reveal-delay-4" ref={supportRef}>
                            <span className="stat-icon">🕐</span>
                            <div className="stat-number">{support}/7</div>
                            <div className="stat-label">Customer Support</div>
                        </div>
                    </div>
                </section>

                {/* ── How It Works ── */}
                <section className="landing-section how-section" id="how-it-works">
                    <div className="section-header reveal">
                        <span className="section-badge">🚀 Simple Process</span>
                        <h2 className="section-title">How It Works</h2>
                        <p className="section-subtitle">
                            Get started with your insurance journey in three simple steps.
                        </p>
                    </div>

                    <div className="how-grid">
                        <div className="how-step reveal reveal-delay-1">
                            <div className="how-step-number">1</div>
                            <span className="how-step-icon">👤</span>
                            <h3 className="how-step-title">Create Account</h3>
                            <p className="how-step-desc">
                                Sign up with your credentials and get instant access to the management platform.
                            </p>
                        </div>

                        <div className="how-step reveal reveal-delay-2">
                            <div className="how-step-number">2</div>
                            <span className="how-step-icon">📝</span>
                            <h3 className="how-step-title">Choose Your Plan</h3>
                            <p className="how-step-desc">
                                Browse health, motor, and life insurance options and select the best plan for your needs.
                            </p>
                        </div>

                        <div className="how-step reveal reveal-delay-3">
                            <div className="how-step-number">3</div>
                            <span className="how-step-icon">🎉</span>
                            <h3 className="how-step-title">Get Covered</h3>
                            <p className="how-step-desc">
                                Submit your policy and enjoy comprehensive coverage with easy claim management.
                            </p>
                        </div>
                    </div>
                </section>

                {/* ── Testimonials ── */}
                <section className="landing-section testimonials-section" id="testimonials">
                    <div className="section-header reveal">
                        <span className="section-badge">💬 Testimonials</span>
                        <h2 className="section-title">What Our Clients Say</h2>
                        <p className="section-subtitle">
                            Don't just take our word for it — hear from some of our satisfied policyholders.
                        </p>
                    </div>

                    <div className="testimonials-grid">
                        <div className="testimonial-card reveal reveal-delay-1">
                            <div className="testimonial-stars">⭐⭐⭐⭐⭐</div>
                            <p className="testimonial-text">
                                "This platform has made managing our company's insurance policies incredibly simple. The dashboard is intuitive and the claim process is seamless."
                            </p>
                            <div className="testimonial-author">
                                <div className="testimonial-avatar">R</div>
                                <div>
                                    <div className="testimonial-name">Rahul Sharma</div>
                                    <div className="testimonial-role">Business Owner</div>
                                </div>
                            </div>
                        </div>

                        <div className="testimonial-card reveal reveal-delay-2">
                            <div className="testimonial-stars">⭐⭐⭐⭐⭐</div>
                            <p className="testimonial-text">
                                "Switched to this system six months ago and it has transformed our workflow. The real-time tracking and reports save us hours every week."
                            </p>
                            <div className="testimonial-author">
                                <div className="testimonial-avatar">P</div>
                                <div>
                                    <div className="testimonial-name">Priya Patel</div>
                                    <div className="testimonial-role">Sales Manager</div>
                                </div>
                            </div>
                        </div>

                        <div className="testimonial-card reveal reveal-delay-3">
                            <div className="testimonial-stars">⭐⭐⭐⭐⭐</div>
                            <p className="testimonial-text">
                                "Outstanding support and a clean interface. Filing and renewing policies takes minutes instead of days. Highly recommend for any insurance team."
                            </p>
                            <div className="testimonial-author">
                                <div className="testimonial-avatar">A</div>
                                <div>
                                    <div className="testimonial-name">Amit Desai</div>
                                    <div className="testimonial-role">Insurance Agent</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>


                {/* ── CTA ── */}
                <section className="cta-section">
                    <div className="cta-content reveal">
                        <h2 className="cta-title">Ready to Get Started?</h2>
                        <p className="cta-subtitle">
                            Join thousands of satisfied users and take control of your insurance management today.
                        </p>
                        <Link className="cta-btn" to="/login">
                            Start Managing Policies →
                        </Link>
                    </div>
                </section>
            </main>

            {/* ── Footer ── */}
            <footer className="landing-footer">
                <div className="footer-content">
                    <div className="footer-brand">
                        <img src="/navbar.jpg" alt="Insurance Management System" />
                        <p>
                            A comprehensive platform for managing health, motor, and life insurance policies
                            with real-time tracking, analytics, and seamless claim processing.
                        </p>
                    </div>

                    <div className="footer-col">
                        <h4>Products</h4>
                        <a href="#features">Health Insurance</a>
                        <a href="#features">Motor Insurance</a>
                        <a href="#features">Life Insurance</a>
                    </div>

                    <div className="footer-col">
                        <h4>Company</h4>
                        <a href="#how-it-works">About Us</a>
                        <a href="#testimonials">Testimonials</a>
                        <a href="#features">Services</a>
                    </div>

                    <div className="footer-col">
                        <h4>Contact Us</h4>
                        <a href="mailto:mlcandteam@gmail.com">📧 mlcandteam@gmail.com</a>
                        <a href="tel:+919825384548">📱 +91 9825384548</a>
                    </div>
                </div>

                <div className="footer-bottom">
                    <span>© 2026 Insurance Management System. All rights reserved.</span>
                </div>
            </footer>
        </div>
    );
};

export default LandingPage;
