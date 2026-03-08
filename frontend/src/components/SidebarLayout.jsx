import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function SidebarLayout({ children, navItems, activeTab, setTab, role, userName }) {
    const { logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const roleColors = {
        RIDER: 'var(--accent-primary)',
        DRIVER: 'var(--accent-green)',
        ADMIN: 'var(--accent-secondary)',
    };
    const roleIcons = { RIDER: '🧑', DRIVER: '🚖', ADMIN: '⚙️' };

    return (
        <div className="layout">
            {/* Sidebar */}
            <aside className="sidebar">
                {/* Logo */}
                <div className="sidebar-logo">
                    <div className="logo-icon">🚖</div>
                    <div>
                        <div className="logo-text">CabRush</div>
                        <div className="logo-sub">Smart Rides</div>
                    </div>
                </div>

                {/* Role Badge */}
                <div style={{
                    display: 'flex', alignItems: 'center', gap: '10px',
                    background: `${roleColors[role]}15`, borderRadius: 'var(--radius-md)',
                    padding: '12px 14px', marginBottom: '20px',
                    border: `1px solid ${roleColors[role]}30`
                }}>
                    <div className="avatar" style={{ width: '36px', height: '36px', fontSize: '0.85rem', background: roleColors[role] }}>
                        {userName?.[0] || roleIcons[role]}
                    </div>
                    <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: '0.9rem', truncate: true, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {userName || 'User'}
                        </div>
                        <div style={{ fontSize: '0.7rem', color: roleColors[role], fontWeight: 600 }}>{role}</div>
                    </div>
                </div>

                {/* Nav Items */}
                <nav style={{ flex: 1 }}>
                    <div className="nav-section-label">Navigation</div>
                    {navItems.map(item => (
                        <button key={item.id} id={`nav-${item.id}`}
                            className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
                            onClick={() => setTab(item.id)}>
                            <span className="nav-icon">{item.icon}</span>
                            {item.label}
                        </button>
                    ))}
                </nav>

                {/* Bottom */}
                <div style={{ marginTop: 'auto', paddingTop: '16px', borderTop: '1px solid var(--border)' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', padding: '0 12px', marginBottom: '12px' }}>
                        🗺️ Maps: OpenStreetMap (Free)<br />
                        💳 Payments: Demo Mode<br />
                        📧 Email: Gmail SMTP (Free)
                    </div>
                    <button id="logout-btn" className="nav-item" onClick={handleLogout}
                        style={{ color: 'var(--accent-red)', width: '100%' }}>
                        <span className="nav-icon">🚪</span>
                        Logout
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="main-content">
                {children}
            </main>
        </div>
    );
}
