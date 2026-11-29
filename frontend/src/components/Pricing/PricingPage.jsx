import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './PricingPage.css';

const PricingPage = () => {
    const [isAnnual, setIsAnnual] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    // Navbar scroll effect
    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 50);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <div className="pricing-page">
            {/* Navigation */}
            <nav className={`pricing-nav ${scrolled ? 'scrolled' : ''}`}>
                <Link className="pricing-nav-logo" to="/">
                    <img src="/navbar.jpg" alt="Insurance Management System home" />
                </Link>
                <div className="pricing-nav-actions">
                    <Link className="pricing-nav-btn" to="/"><span aria-hidden="true">←</span> Home</Link>
                    <Link className="pricing-nav-cta" to="/login">Sign In <span aria-hidden="true">→</span></Link>
                </div>
            </nav>

            {/* Pricing Section */}
            <main className="pricing-section-wrapper">
                <div className="pricing-section-header">
                    <h1 className="pricing-section-title">Simple, Transparent Pricing</h1>
                    <p className="pricing-section-subtitle">
                        Choose the plan that fits your needs. Switch between monthly and annual billing to save more.
                    </p>
                </div>

                <div className="pricing-toggle">
                    <span className={`pricing-toggle-label ${!isAnnual ? 'active' : ''}`}>Monthly</span>
                    <button
                        type="button"
                        role="switch"
                        aria-label="Annual billing"
                        aria-checked={isAnnual}
                        className={`pricing-switch ${isAnnual ? 'annual' : ''}`}
                        onClick={() => setIsAnnual(!isAnnual)}
                    >
                        <span className="pricing-switch-knob" />
                    </button>
                    <span className={`pricing-toggle-label ${isAnnual ? 'active' : ''}`}>Annual</span>
                    <span className="pricing-save-badge">Save 18%</span>
                </div>

                <div className="pricing-grid">
                    {/* Professional Plan */}
                    <div className="pricing-card">
                        <div className="pricing-icon">
                            <img src="/Professional.png" alt="Professional Plan" />
                        </div>
                        <h3 className="pricing-plan-name">Professional</h3>
                        <p className="pricing-plan-desc">Ideal for teams and growing businesses with full coverage needs.</p>
                        <div className="pricing-price-wrapper">
                            <div className="pricing-price">
                                <span className="pricing-currency">₹</span>
                                <span className="pricing-amount">{isAnnual ? '819' : '999'}</span>
                                <span className="pricing-period">/mo</span>
                            </div>
                            {isAnnual && <div className="pricing-original">₹999/mo</div>}
                        </div>
                        <ul className="pricing-features">
                            <li><span className="pricing-check" aria-hidden="true">✓</span> Unlimited policies</li>
                            <li><span className="pricing-check" aria-hidden="true">✓</span> Health, Motor & Life</li>
                            <li><span className="pricing-check" aria-hidden="true">✓</span> Advanced analytics</li>
                            <li><span className="pricing-check" aria-hidden="true">✓</span> Priority support</li>
                            <li><span className="pricing-check" aria-hidden="true">✓</span> Claim management</li>
                            <li><span className="pricing-check" aria-hidden="true">✓</span> Team collaboration</li>
                        </ul>
                        <Link className="pricing-btn pricing-btn-primary" to="/login">Get Started</Link>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default PricingPage;
