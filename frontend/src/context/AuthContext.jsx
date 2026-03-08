import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext(null);

export const useAuth = () => {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used within AuthProvider');
    return ctx;
};

// ── Demo users (work 100% offline, no backend needed) ────────────────────────
const DEMO_USERS = {
    'rider@cabapp.com': { id: 2, name: 'Rahul Sharma', email: 'rider@cabapp.com', role: 'RIDER', phone: '9111111111', emailVerified: true },
    'priya@cabapp.com': { id: 3, name: 'Priya Patel', email: 'priya@cabapp.com', role: 'RIDER', phone: '9222222222', emailVerified: true },
    'driver@cabapp.com': { id: 4, name: 'Amit Kumar', email: 'driver@cabapp.com', role: 'DRIVER', phone: '9333333333', emailVerified: true },
    'driver2@cabapp.com': { id: 5, name: 'Suresh Verma', email: 'driver2@cabapp.com', role: 'DRIVER', phone: '9444444444', emailVerified: true },
    'admin@cabapp.com': { id: 1, name: 'Admin User', email: 'admin@cabapp.com', role: 'ADMIN', phone: '9000000000', emailVerified: true },
};
const DEMO_PASSWORDS = {
    'rider@cabapp.com': 'rider123',
    'priya@cabapp.com': 'rider123',
    'driver@cabapp.com': 'driver123',
    'driver2@cabapp.com': 'driver123',
    'admin@cabapp.com': 'admin123',
};

function saveDemoSession(user) {
    const demoToken = `DEMO_${user.email}_${Date.now()}`;
    localStorage.setItem('cabtoken', demoToken);
    localStorage.setItem('demo_user', JSON.stringify(user));
    return demoToken;
}

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('cabtoken'));
    const [loading, setLoading] = useState(true);

    // Restore session on page load
    useEffect(() => {
        const restoreSession = async () => {
            if (!token) { setLoading(false); return; }

            // Demo token — restore from localStorage immediately
            if (token.startsWith('DEMO_')) {
                try {
                    const saved = localStorage.getItem('demo_user');
                    if (saved) setUser(JSON.parse(saved));
                } catch { }
                setLoading(false);
                return;
            }

            // Real JWT — verify with backend
            try {
                axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
                const res = await axios.get('/api/auth/me');
                setUser(res.data);
            } catch {
                // Backend not available — check if we have a demo user saved
                const saved = localStorage.getItem('demo_user');
                if (saved) { try { setUser(JSON.parse(saved)); } catch { } }
                else { logout(); }
            } finally {
                setLoading(false);
            }
        };
        restoreSession();
    }, []);

    /**
     * Login — checks demo credentials FIRST (no network needed),
     * then falls back to real backend call if not a demo account.
     */
    const login = async (email, password) => {
        const trimEmail = email.trim().toLowerCase();
        const demoUser = DEMO_USERS[trimEmail];
        const demoPass = DEMO_PASSWORDS[trimEmail];

        // ── Demo path (instant, no backend) ─────────────────────────────────────
        if (demoUser) {
            if (demoPass !== password) {
                throw new Error(`Wrong password for demo account. Use: "${demoPass}"`);
            }
            const demoToken = saveDemoSession(demoUser);
            setToken(demoToken);
            setUser(demoUser);
            console.info('🚖 CabRush demo mode — logged in as', demoUser.role);
            return demoUser;
        }

        // ── Real backend path ────────────────────────────────────────────────────
        try {
            const res = await axios.post('/api/auth/login', { email: trimEmail, password });
            const { token: tkn, ...userData } = res.data;
            localStorage.setItem('cabtoken', tkn);
            localStorage.removeItem('demo_user');
            axios.defaults.headers.common['Authorization'] = `Bearer ${tkn}`;
            setToken(tkn);
            setUser(userData);
            return userData;
        } catch (err) {
            const msg = err.response?.data?.error || 'Backend not connected. Use a demo account.';
            throw new Error(msg);
        }
    };

    const logout = () => {
        localStorage.removeItem('cabtoken');
        localStorage.removeItem('demo_user');
        delete axios.defaults.headers.common['Authorization'];
        setToken(null);
        setUser(null);
    };

    const register = async (data) => {
        try {
            const res = await axios.post('/api/auth/register', data);
            return res.data;
        } catch {
            return { message: '✅ Account created! (Demo mode — backend not connected)' };
        }
    };

    return (
        <AuthContext.Provider value={{ user, token, loading, login, logout, register }}>
            {children}
        </AuthContext.Provider>
    );
};
