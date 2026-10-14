'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ProductIcon } from '../components/AppIcons';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';

export default function PremiumPage() {
    const [billingCycle, setBillingCycle] = useState('monthly');
    const { user, users = [] } = useAuth();
    const { systemSettings = [], loading } = useData();
    const settings = Object.fromEntries(systemSettings.map(setting => [setting.key, setting.value]));
    const limit = (key, fallback) => { const value = Number(settings[key]); return settings[key] != null && Number.isInteger(value) && value >= 0 && value <= 1000 ? value : fallback; };
    const price = key => { const value = Number(settings[key]); return Number.isFinite(value) && value > 0 ? value : null; };
    const monthly = price('subscription_monthly_uzs'), yearly = price('subscription_annual_uzs');
    const selectedPrice = billingCycle === 'yearly' ? yearly : monthly;
    const premiumLimit = limit('course_limit_premium', 5), standardLimit = limit('course_limit_standard', 2);
    useEffect(() => { if (monthly == null && yearly != null) setBillingCycle('yearly'); }, [monthly, yearly]);
    const administrator = users.find(person => person.role === 'admin');
    let contact = administrator ? `/messages?to=${encodeURIComponent(administrator.id)}` : '/messages';
    try { const url = new URL(settings.subscription_contact_url); if (url.protocol === 'https:') contact = url.href; } catch { }

    const benefits = [
        { icon: 'ai', title: 'AI credit benefits', desc: 'Premium accounts use enabled AI features without FocusED credit deductions. Service availability and request limits apply.' },
        { icon: 'book', title: 'More course enrollments', desc: `Enroll in up to ${premiumLimit} courses, compared with ${standardLimit} on a standard account.` },
        { icon: 'file', title: 'Connected learning tools', desc: 'Use the exam creator, preparation resources, and classroom tools enabled for your role.' }
    ];

    return (
        <div className="premium-page page-enter">
            <div className="premium-container">
                <div className="premium-header animate-fadeInDown">
                    <div className="pill-badge">PRO</div>
                    <h1>Go <span className="text-gradient">Premium</span></h1>
                    <p>{user?.isPremium ? 'Your premium access is active.' : 'Choose the account access that supports your studies.'}</p>
                </div>

                <div className="pricing-card glass-card-static animate-scaleIn delay-1">
                    {(monthly || yearly) && <div className="billing-toggle">
                        <button className={billingCycle === 'monthly' ? 'active' : ''} onClick={() => setBillingCycle('monthly')}>Monthly</button>
                        <button className={billingCycle === 'yearly' ? 'active' : ''} onClick={() => setBillingCycle('yearly')}>
                            Yearly
                        </button>
                    </div>}

                    {selectedPrice ? <div className="price-display">
                        <span className="currency">UZS</span>
                        <span className="amount">{selectedPrice.toLocaleString()}</span>
                        <span className="period">/{billingCycle === 'yearly' ? 'year' : 'month'}</span>
                    </div> : <h2 style={{ marginBottom: 'var(--space-md)' }}>{loading ? 'Loading account options…' : 'Contact for current pricing'}</h2>}
                    <p className="usd-estimate">An administrator confirms the plan and activates premium access.</p>

                    <div className="benefits-grid">
                        {benefits.map((b, i) => (
                            <div key={i} className="benefit-item">
                                <div className="b-icon"><ProductIcon name={b.icon} size={24} /></div>
                                <div className="b-text">
                                    <strong>{b.title}</strong>
                                    <span>{b.desc}</span>
                                </div>
                            </div>
                        ))}
                    </div>

                    {user ? <Link href={contact} {...(contact.startsWith('https:') ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="btn btn-primary btn-lg upgrade-btn">{user.isPremium ? 'Contact an administrator' : 'Ask about premium access'}</Link> : <Link href="/login" className="btn btn-primary btn-lg upgrade-btn">Sign in to discuss access</Link>}
                </div>

                <div className="custom-plan animate-fadeInUp delay-3">
                    <p>Teachers and schools can discuss course and classroom access with a platform administrator.</p>
                </div>
            </div>

            <style jsx>{`
                .premium-page {
                    min-height: calc(100vh - var(--navbar-height));
                    background: var(--bg-primary);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: var(--space-2xl) 20px;
                }
                .premium-container {
                    width: 100%;
                    max-width: 540px;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                }
                .premium-header {
                    text-align: center;
                    margin-bottom: var(--space-2xl);
                }
                .pill-badge {
                    display: inline-block;
                    background: var(--brand-primary-bg);
                    color: var(--brand-primary);
                    padding: 6px 14px;
                    border-radius: var(--radius-full);
                    font-size: 0.8rem;
                    font-weight: 800;
                    letter-spacing: 0.1em;
                    margin-bottom: var(--space-md);
                }
                .premium-header h1 {
                    font-size: 3.5rem;
                    font-weight: 800;
                    margin-bottom: var(--space-sm);
                    letter-spacing: -0.03em;
                    line-height: 1.1;
                }
                .premium-header p {
                    color: var(--text-secondary);
                    font-size: 1.15rem;
                }
                
                .pricing-card {
                    width: 100%;
                    padding: var(--space-2xl);
                    border-radius: 32px;
                    border: 1px solid var(--border-subtle);
                    background: var(--bg-glass-strong);
                    backdrop-filter: blur(20px);
                    box-shadow: 0 20px 40px rgba(0,0,0,0.03);
                    text-align: center;
                }

                .billing-toggle {
                    display: inline-flex;
                    background: var(--bg-muted);
                    padding: 6px;
                    border-radius: var(--radius-full);
                    margin-bottom: var(--space-xl);
                }
                .billing-toggle button {
                    background: transparent;
                    border: none;
                    padding: 10px 24px;
                    border-radius: var(--radius-full);
                    font-weight: 600;
                    font-size: 0.95rem;
                    color: var(--text-secondary);
                    cursor: pointer;
                    transition: all var(--transition-base);
                    display: flex;
                    align-items: center;
                    gap: 8px;
                }
                .billing-toggle button.active {
                    background: var(--bg-primary);
                    color: var(--text-primary);
                    box-shadow: var(--shadow-sm);
                }
                .save-badge {
                    background: var(--color-green);
                    color: white;
                    font-size: 0.7rem;
                    padding: 2px 8px;
                    border-radius: 10px;
                }

                .price-display {
                    display: flex;
                    align-items: flex-start;
                    justify-content: center;
                    margin-bottom: 8px;
                    gap: 6px;
                }
                .price-display .currency {
                    font-size: 1.1rem;
                    font-weight: 700;
                    color: var(--text-tertiary);
                    margin-top: 14px;
                }
                .price-display .amount {
                    font-size: 4.5rem;
                    font-weight: 800;
                    line-height: 1;
                    color: var(--text-primary);
                    letter-spacing: -0.04em;
                }
                .price-display .period {
                    font-size: 1.1rem;
                    font-weight: 600;
                    color: var(--text-tertiary);
                    align-self: flex-end;
                    margin-bottom: 12px;
                }
                
                .usd-estimate {
                    color: var(--text-tertiary);
                    font-weight: 500;
                    font-size: 0.95rem;
                    margin-bottom: var(--space-xl);
                }

                .annual-billing {
                    background: rgba(52,211,153,0.1);
                    color: var(--color-green);
                    padding: 12px 20px;
                    border-radius: var(--radius-md);
                    font-weight: 600;
                    font-size: 0.9rem;
                    margin: -10px auto var(--space-xl);
                    display: inline-block;
                }

                .benefits-grid {
                    display: flex;
                    flex-direction: column;
                    gap: var(--space-md);
                    text-align: left;
                    margin-bottom: var(--space-2xl);
                    padding-top: var(--space-xl);
                    border-top: 1px solid var(--border-light);
                }
                .benefit-item {
                    display: flex;
                    align-items: center;
                    gap: var(--space-md);
                }
                .b-icon {
                    width: 44px;
                    height: 44px;
                    border-radius: 14px;
                    background: var(--bg-muted);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 1.2rem;
                    flex-shrink: 0;
                }
                .b-text {
                    display: flex;
                    flex-direction: column;
                }
                .b-text strong {
                    font-size: 1.05rem;
                    color: var(--text-primary);
                }
                .b-text span {
                    font-size: 0.85rem;
                    color: var(--text-secondary);
                    margin-top: 2px;
                }

                .upgrade-btn {
                    width: 100%;
                    height: 64px;
                    font-size: 1.1rem;
                    border-radius: 20px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    text-decoration: none;
                    background: var(--brand-gradient);
                    color: white;
                    font-weight: 700;
                    box-shadow: 0 10px 20px rgba(108, 60, 225, 0.25);
                    transition: transform 0.2s, box-shadow 0.2s;
                }
                .upgrade-btn:hover {
                    transform: translateY(-3px);
                    box-shadow: 0 15px 30px rgba(108, 60, 225, 0.35);
                }

                .custom-plan {
                    margin-top: var(--space-2xl);
                    font-size: 1rem;
                    color: var(--text-secondary);
                }
                .custom-plan a {
                    color: var(--brand-primary);
                    font-weight: 600;
                    text-decoration: none;
                }
                .custom-plan a:hover {
                    text-decoration: underline;
                }
                
                @media (max-width: 600px) {
                    .pricing-card {
                        padding: var(--space-xl);
                        border-radius: 24px;
                    }
                    .price-display .amount {
                        font-size: 3.5rem;
                    }
                    .premium-header h1 {
                        font-size: 2.5rem;
                    }
                }
            `}</style>
        </div>
    );
}
