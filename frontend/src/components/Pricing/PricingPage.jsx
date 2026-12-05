import { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../Common/Icon';
import './PricingPage.css';

const PricingPage = () => {
    const [isAnnual, setIsAnnual] = useState(false);
    return (
        <div className="pricing-page">
            {/* Navigation */}
            <nav className="pricing-nav" aria-label="Main navigation">
                <Link className="pricing-nav-logo" to="/">
                    <img src={`${import.meta.env.BASE_URL}navbar-green.png`} alt="Insurance Management System home" width="769" height="233" />
                </Link>
                <div className="pricing-nav-actions">
                    <Link className="pricing-nav-btn" to="/"><Icon name="arrowLeft" size={16} /> Home</Link>
                    <Link className="pricing-nav-cta" to="/login">Sign In <Icon name="arrow" size={16} /></Link>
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

                <div className="pricing-toggle" role="group" aria-label="Billing period">
                    <button type="button" aria-pressed={!isAnnual} onClick={() => setIsAnnual(false)}>Monthly</button>
                    <button type="button" aria-pressed={isAnnual} onClick={() => setIsAnnual(true)}>
                        Annual <span className="pricing-save-badge">Save 18%</span>
                    </button>
                </div>

                <div className="pricing-grid">
                    {/* Professional Plan */}
                    <div className="pricing-card">
                        <div className="pricing-icon">
                            <img src={`${import.meta.env.BASE_URL}Professional.png`} alt="" width="512" height="512" decoding="async" />
                        </div>
                        <h2 className="pricing-plan-name">Professional</h2>
                        <p className="pricing-plan-desc">Ideal for teams and growing businesses with full coverage needs.</p>
                        <div className="pricing-price-wrapper" aria-live="polite">
                            <div className="pricing-price">
                                <span className="pricing-currency">₹</span>
                                <span className="pricing-amount">{isAnnual ? '819' : '999'}</span>
                                <span className="pricing-period">/mo</span>
                            </div>
                            {isAnnual && <div className="pricing-original">₹999/mo</div>}
                        </div>
                        <ul className="pricing-features">
                            {['Unlimited policies', 'Health, Motor & Life', 'Advanced analytics', 'Priority support', 'Claim management', 'Team collaboration'].map((feature) => (
                                <li key={feature}><Icon name="check" size={16} /> {feature}</li>
                            ))}
                        </ul>
                        <Link className="pricing-btn pricing-btn-primary" to="/login">Get Started <Icon name="arrow" size={17} /></Link>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default PricingPage;
