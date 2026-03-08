import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const roleRedirect = { RIDER: '/rider', DRIVER: '/driver', ADMIN: '/admin' };

export default function LoginPage() {
    const [form, setForm] = useState({ email: '', password: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(''); setLoading(true);
        try {
            const user = await login(form.email, form.password);
            navigate(roleRedirect[user.role] || '/rider');
        } catch (err) {
            setError(err.message || err.response?.data?.error || 'Login failed. Check credentials.');
        } finally {
            setLoading(false);
        }
    };

    const demoLogin = async (email, password) => {
        setForm({ email, password });
        setError(''); setLoading(true);
        try {
            const user = await login(email, password);
            navigate(roleRedirect[user.role] || '/rider');
        } catch (err) {
            setError(err.message || err.response?.data?.error || 'Login failed');
        } finally { setLoading(false); }
    };

    return (
        <div className="auth-page">
            {/* Left Panel */}
            <div className="auth-left">
                <div style={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
                    <div style={{ fontSize: '4rem', marginBottom: '16px' }}>🚖</div>
                    <h1 style={{ fontSize: '2.5rem', fontWeight: 800, color: 'white', marginBottom: '16px', fontFamily: 'Plus Jakarta Sans' }}>
                        CabRush
                    </h1>
                    <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '1.1rem', maxWidth: 320, lineHeight: 1.7 }}>
                        The next-generation ride booking platform. Fast, safe, and affordable rides at your fingertips.
                    </p>
                    <div style={{ marginTop: '40px', display: 'flex', gap: '24px', justifyContent: 'center' }}>
                        {[
                            { icon: '🗺️', label: 'Real-time Tracking' },
                            { icon: '🔒', label: 'Secure Payments' },
                            { icon: '⭐', label: 'Top Rated Drivers' },
                        ].map(f => (
                            <div key={f.label} style={{ background: 'rgba(255,255,255,0.12)', borderRadius: '12px', padding: '16px', backdropFilter: 'blur(8px)' }}>
                                <div style={{ fontSize: '1.5rem' }}>{f.icon}</div>
                                <div style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.75rem', marginTop: '8px', fontWeight: 500 }}>{f.label}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Right Panel */}
            <div className="auth-right">
                <div className="auth-form-wrapper">
                    <div style={{ marginBottom: '8px', color: 'var(--accent-primary)', fontWeight: 600, fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '1px' }}>
                        Welcome back
                    </div>
                    <h2 className="auth-title">Sign in to CabRush</h2>
                    <p className="auth-subtitle">Enter your credentials to access your dashboard</p>

                    {error && <div className="alert alert-error">⚠️ {error}</div>}

                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label className="form-label">Email Address</label>
                            <div className="form-input-icon">
                                <span className="input-icon">📧</span>
                                <input type="email" className="form-input" placeholder="you@example.com"
                                    value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} required />
                            </div>
                        </div>
                        <div className="form-group">
                            <label className="form-label">Password</label>
                            <div className="form-input-icon">
                                <span className="input-icon">🔑</span>
                                <input type="password" className="form-input" placeholder="••••••••"
                                    value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} required />
                            </div>
                        </div>

                        <button id="login-btn" className="btn btn-primary btn-full btn-lg" type="submit" disabled={loading}>
                            {loading ? <><span className="spinner" /> Signing in...</> : '🚀 Sign In'}
                        </button>
                    </form>

                    <div className="divider">Quick Demo Access</div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
                        {[
                            { label: '👤 Rider', email: 'rider@cabapp.com', pass: 'rider123', color: '#6C63FF' },
                            { label: '🚖 Driver', email: 'driver@cabapp.com', pass: 'driver123', color: '#10B981' },
                            { label: '⚙️ Admin', email: 'admin@cabapp.com', pass: 'admin123', color: '#F5A623' },
                        ].map(d => (
                            <button key={d.label} id={`demo-${d.label.split(' ')[1].toLowerCase()}`}
                                className="btn btn-ghost btn-sm"
                                onClick={() => demoLogin(d.email, d.pass)}
                                style={{ border: `1px solid ${d.color}33`, fontSize: '0.8rem' }}>
                                {d.label}
                            </button>
                        ))}
                    </div>

                    <p style={{ textAlign: 'center', marginTop: '24px', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                        Don't have an account?{' '}
                        <Link to="/register" style={{ color: 'var(--accent-primary)', fontWeight: 600 }}>
                            Create account →
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
