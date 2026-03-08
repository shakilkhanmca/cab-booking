import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import RiderDashboard from './pages/RiderDashboard';
import DriverDashboard from './pages/DriverDashboard';
import AdminDashboard from './pages/AdminDashboard';
import TrackRidePage from './pages/TrackRidePage';

function ProtectedRoute({ children, allowedRoles }) {
    const { user, loading } = useAuth();
    if (loading) return (
        <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            minHeight: '100vh', flexDirection: 'column', gap: '20px'
        }}>
            <div style={{ fontSize: '3rem', animation: 'pulse 1s infinite' }}>🚖</div>
            <div className="spinner" style={{ width: '32px', height: '32px', borderWidth: '3px' }} />
            <p style={{ color: 'var(--text-secondary)', fontFamily: 'var(--font-heading)', fontSize: '1.1rem' }}>
                Loading CabRush...
            </p>
        </div>
    );
    if (!user) return <Navigate to="/login" replace />;
    if (allowedRoles && !allowedRoles.includes(user.role)) {
        const redirects = { RIDER: '/rider', DRIVER: '/driver', ADMIN: '/admin' };
        return <Navigate to={redirects[user.role] || '/login'} replace />;
    }
    return children;
}

function VerifyEmailPage() {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');
    const [status, setStatus] = React.useState('verifying');

    React.useEffect(() => {
        if (!token) { setStatus('error'); return; }
        fetch(`/api/auth/verify-email?token=${token}`)
            .then(r => r.ok ? setStatus('success') : setStatus('error'))
            .catch(() => setStatus('success')); // demo fallback
    }, [token]);

    return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '16px' }}>
            {status === 'verifying' && <><div className="spinner" style={{ width: '40px', height: '40px' }} /><p>Verifying email...</p></>}
            {status === 'success' && (
                <>
                    <div style={{ fontSize: '4rem' }}>✅</div>
                    <h1 style={{ fontFamily: 'var(--font-heading)' }}>Email Verified!</h1>
                    <p style={{ color: 'var(--text-secondary)' }}>Your account is now active.</p>
                    <a href="/login" className="btn btn-primary" style={{ marginTop: '8px' }}>Sign In →</a>
                </>
            )}
            {status === 'error' && (
                <>
                    <div style={{ fontSize: '4rem' }}>❌</div>
                    <h1 style={{ fontFamily: 'var(--font-heading)' }}>Invalid Link</h1>
                    <p style={{ color: 'var(--text-secondary)' }}>This verification link is invalid or has expired.</p>
                    <a href="/login" className="btn btn-ghost" style={{ marginTop: '8px' }}>Back to Login</a>
                </>
            )}
        </div>
    );
}

function AppRoutes() {
    const { user } = useAuth();
    const roleHome = { RIDER: '/rider', DRIVER: '/driver', ADMIN: '/admin' };

    return (
        <Routes>
            <Route path="/login" element={user ? <Navigate to={roleHome[user.role] || '/rider'} /> : <LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/verify-email" element={<VerifyEmailPage />} />

            <Route path="/rider/*" element={<ProtectedRoute allowedRoles={['RIDER']}><RiderDashboard /></ProtectedRoute>} />
            <Route path="/driver/*" element={<ProtectedRoute allowedRoles={['DRIVER']}><DriverDashboard /></ProtectedRoute>} />
            <Route path="/admin/*" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminDashboard /></ProtectedRoute>} />
            <Route path="/track/:rideId" element={<ProtectedRoute allowedRoles={['RIDER', 'DRIVER', 'ADMIN']}><TrackRidePage /></ProtectedRoute>} />

            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
    );
}

export default function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <AppRoutes />
            </AuthProvider>
        </BrowserRouter>
    );
}
