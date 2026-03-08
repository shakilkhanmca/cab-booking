import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
    const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', role: 'RIDER' });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(''); setLoading(true);
        try {
            const res = await register(form);
            setSuccess(res.message || 'Account created! Check your email to verify.');
            setTimeout(() => navigate('/login'), 3000);
        } catch (err) {
            setError(err.response?.data?.error || 'Registration failed');
        } finally { setLoading(false); }
    };

    return (
        <div className="auth-page">
            <div className="auth-left">
                <div style={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
                    <div style={{ fontSize: '4rem', marginBottom: '16px' }}>🚖</div>
                    <h1 style={{ fontSize: '2.5rem', fontWeight: 800, color: 'white', marginBottom: '16px', fontFamily: 'Plus Jakarta Sans' }}>
                        Join CabRush
                    </h1>
                    <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '1.1rem', maxWidth: 300, lineHeight: 1.7 }}>
                        Register as a rider and enjoy premium rides, or as a driver and start earning today.
                    </p>
                    <div style={{ marginTop: '40px', display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: 280, margin: '40px auto 0' }}>
                        {['📧 Email verification for security', '🗺️ Free live tracking with maps', '💳 Demo payment system', '⭐ Rating & review platform'].map(f => (
                            <div key={f} style={{ display: 'flex', alignItems: 'center', gap: '12px', color: 'rgba(255,255,255,0.85)', fontSize: '0.9rem', background: 'rgba(255,255,255,0.08)', padding: '12px 16px', borderRadius: '10px' }}>
                                {f}
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="auth-right">
                <div className="auth-form-wrapper">
                    <div style={{ color: 'var(--accent-primary)', fontWeight: 600, fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '8px' }}>
                        New to CabRush
                    </div>
                    <h2 className="auth-title">Create Account</h2>
                    <p className="auth-subtitle">Join thousands of happy riders and drivers</p>

                    {error && <div className="alert alert-error">⚠️ {error}</div>}
                    {success && <div className="alert alert-success">✅ {success}</div>}

                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label className="form-label">Account Type</label>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                                {['RIDER', 'DRIVER'].map(role => (
                                    <div key={role}
                                        onClick={() => setForm(p => ({ ...p, role }))}
                                        style={{
                                            border: `2px solid ${form.role === role ? 'var(--accent-primary)' : 'var(--border)'}`,
                                            background: form.role === role ? 'rgba(108,99,255,0.1)' : 'transparent',
                                            borderRadius: 'var(--radius-md)', padding: '12px', cursor: 'pointer',
                                            textAlign: 'center', transition: 'all 0.2s'
                                        }}>
                                        <div style={{ fontSize: '1.5rem' }}>{role === 'RIDER' ? '🧑' : '🚖'}</div>
                                        <div style={{ fontWeight: 600, fontSize: '0.85rem', marginTop: '4px' }}>{role}</div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Full Name</label>
                            <input name="name" type="text" className="form-input" placeholder="John Doe"
                                value={form.name} onChange={handleChange} required />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Email Address</label>
                            <input name="email" type="email" className="form-input" placeholder="you@example.com"
                                value={form.email} onChange={handleChange} required />
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                            <div className="form-group">
                                <label className="form-label">Phone</label>
                                <input name="phone" type="tel" className="form-input" placeholder="9XXXXXXXXX"
                                    value={form.phone} onChange={handleChange} required />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Password</label>
                                <input name="password" type="password" className="form-input" placeholder="Min 6 chars"
                                    value={form.password} onChange={handleChange} required minLength={6} />
                            </div>
                        </div>

                        <button id="register-btn" className="btn btn-primary btn-full btn-lg" type="submit" disabled={loading}>
                            {loading ? <><span className="spinner" /> Creating account...</> : '🚀 Create Account'}
                        </button>
                    </form>

                    <p style={{ textAlign: 'center', marginTop: '24px', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                        Already have an account?{' '}
                        <Link to="/login" style={{ color: 'var(--accent-primary)', fontWeight: 600 }}>
                            Sign in →
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
