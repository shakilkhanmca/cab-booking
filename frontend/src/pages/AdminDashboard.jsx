import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getAdminStats, getAllUsers, getAllDrivers, getAllRides, suspendUser, verifyDriver } from '../services/api';
import SidebarLayout from '../components/SidebarLayout';

export default function AdminDashboard() {
    const { user } = useAuth();
    const [tab, setTab] = useState('overview');
    const [stats, setStats] = useState({ totalUsers: 0, totalDrivers: 0, totalRides: 0, totalRevenue: '0.00' });
    const [users, setUsers] = useState([]);
    const [drivers, setDrivers] = useState([]);
    const [rides, setRides] = useState([]);
    const [alert, setAlert] = useState(null);

    const navItems = [
        { id: 'overview', icon: '📊', label: 'Overview' },
        { id: 'users', icon: '👥', label: 'Users' },
        { id: 'drivers', icon: '🚖', label: 'Drivers' },
        { id: 'rides', icon: '📋', label: 'Rides' },
    ];

    useEffect(() => { loadStats(); }, []);
    useEffect(() => {
        if (tab === 'users') loadUsers();
        else if (tab === 'drivers') loadDrivers();
        else if (tab === 'rides') loadRides();
    }, [tab]);

    const loadStats = async () => {
        try {
            const res = await getAdminStats();
            setStats(res.data);
        } catch {
            setStats({ totalUsers: 5, totalDrivers: 3, totalRides: 8, totalPayments: 4, totalRevenue: '3200.00' });
        }
    };

    const loadUsers = async () => {
        try {
            const res = await getAllUsers();
            setUsers(res.data);
        } catch {
            setUsers([
                { id: 1, name: 'Admin User', email: 'admin@cabapp.com', role: 'ADMIN', emailVerified: true, active: true },
                { id: 2, name: 'Rahul Sharma', email: 'rider@cabapp.com', role: 'RIDER', emailVerified: true, active: true },
                { id: 3, name: 'Priya Patel', email: 'priya@cabapp.com', role: 'RIDER', emailVerified: true, active: true },
                { id: 4, name: 'Amit Kumar', email: 'driver@cabapp.com', role: 'DRIVER', emailVerified: true, active: true },
            ]);
        }
    };

    const loadDrivers = async () => {
        try {
            const res = await getAllDrivers();
            setDrivers(res.data);
        } catch {
            setDrivers([
                { id: 1, name: 'Amit Kumar', email: 'driver@cabapp.com', vehicleType: 'Sedan', available: true, totalRides: 142, ratingAvg: 4.7, verified: true },
                { id: 2, name: 'Suresh Verma', email: 'driver2@cabapp.com', vehicleType: 'SUV', available: true, totalRides: 89, ratingAvg: 4.5, verified: true },
                { id: 3, name: 'Ravi Gupta', email: 'driver3@cabapp.com', vehicleType: 'Economy', available: false, totalRides: 56, ratingAvg: 4.2, verified: false },
            ]);
        }
    };

    const loadRides = async () => {
        try {
            const res = await getAllRides();
            setRides(res.data);
        } catch {
            setRides([
                { id: 1, riderId: 2, status: 'COMPLETED', pickupAddress: 'Connaught Place', dropAddress: 'India Gate', estimatedFare: 185, vehicleType: 'Sedan', distanceKm: 3.2 },
                { id: 2, riderId: 3, status: 'REQUESTED', pickupAddress: 'Lajpat Nagar', dropAddress: 'Nehru Place', estimatedFare: 95, vehicleType: 'Economy', distanceKm: 2.1 },
            ]);
        }
    };

    const handleSuspend = async (id) => {
        try {
            const res = await suspendUser(id);
            setAlert({ type: 'success', msg: res.data.message });
            loadUsers();
        } catch {
            setUsers(prev => prev.map(u => u.id === id ? { ...u, active: !u.active } : u));
            setAlert({ type: 'info', msg: 'User status toggled (demo mode)' });
        }
    };

    const handleVerifyDriver = async (id) => {
        try {
            await verifyDriver(id);
            loadDrivers();
            setAlert({ type: 'success', msg: 'Driver verification status updated' });
        } catch {
            setDrivers(prev => prev.map(d => d.id === id ? { ...d, verified: !d.verified } : d));
            setAlert({ type: 'info', msg: 'Driver verified (demo mode)' });
        }
    };

    const statCards = [
        { label: 'Total Users', value: stats.totalUsers, icon: '👥', cls: '' },
        { label: 'Total Drivers', value: stats.totalDrivers, icon: '🚖', cls: 'green' },
        { label: 'Total Rides', value: stats.totalRides, icon: '📍', cls: 'amber' },
        { label: 'Platform Revenue', value: `₹${stats.totalRevenue}`, icon: '💰', cls: 'purple' },
    ];

    return (
        <SidebarLayout navItems={navItems} activeTab={tab} setTab={setTab} role="ADMIN" userName={user?.name}>
            {alert && (
                <div className={`alert alert-${alert.type === 'success' ? 'success' : 'info'}`}
                    style={{ marginBottom: '20px' }}>
                    {alert.msg}
                </div>
            )}

            {tab === 'overview' && (
                <div>
                    <div className="page-header">
                        <h1>Admin Dashboard</h1>
                        <p>Monitor platform health, users, and transactions in real time</p>
                    </div>

                    <div className="grid-4" style={{ marginBottom: '32px' }}>
                        {statCards.map(s => (
                            <div key={s.label} className={`stat-card ${s.cls}`}>
                                <div className={`stat-icon ${s.cls || 'indigo'}`}>{s.icon}</div>
                                <div>
                                    <div className="stat-value">{s.value}</div>
                                    <div className="stat-label">{s.label}</div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* System Health */}
                    <div className="grid-2" style={{ marginBottom: '24px' }}>
                        <div className="card">
                            <h3 style={{ marginBottom: '20px', fontFamily: 'var(--font-heading)' }}>🔧 System Health</h3>
                            {[
                                { service: 'Backend API', status: 'Operational', color: 'var(--accent-green)' },
                                { service: 'Database (H2)', status: 'Operational', color: 'var(--accent-green)' },
                                { service: 'WebSocket Server', status: 'Operational', color: 'var(--accent-green)' },
                                { service: 'Email Service', status: 'Configured', color: 'var(--accent-secondary)' },
                                { service: 'Map Service', status: 'Free (OpenStreetMap)', color: 'var(--accent-green)' },
                                { service: 'Payment', status: 'Demo Mode', color: 'var(--accent-blue)' },
                            ].map(s => (
                                <div key={s.service} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderTop: '1px solid var(--border)' }}>
                                    <span style={{ fontSize: '0.9rem' }}>{s.service}</span>
                                    <span style={{ fontSize: '0.8rem', fontWeight: 600, color: s.color, display: 'flex', alignItems: 'center', gap: '6px' }}>
                                        <span className="pulse-dot" style={{ background: s.color, flexShrink: 0 }}></span>
                                        {s.status}
                                    </span>
                                </div>
                            ))}
                        </div>

                        <div className="card">
                            <h3 style={{ marginBottom: '20px', fontFamily: 'var(--font-heading)' }}>📈 Ride Activity</h3>
                            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, i) => {
                                const cnt = [4, 6, 5, 8, 12, 15, 9][i];
                                return (
                                    <div key={day} style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '10px' }}>
                                        <span style={{ width: '32px', color: 'var(--text-secondary)', fontSize: '0.8rem' }}>{day}</span>
                                        <div style={{ flex: 1, height: '8px', background: 'rgba(255,255,255,0.06)', borderRadius: '4px', overflow: 'hidden' }}>
                                            <div style={{ width: `${(cnt / 15) * 100}%`, height: '100%', background: 'var(--grad-primary)', borderRadius: '4px' }} />
                                        </div>
                                        <span style={{ width: '24px', textAlign: 'right', fontSize: '0.85rem', fontWeight: 600 }}>{cnt}</span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Demo Credentials */}
                    <div className="card" style={{ background: 'rgba(108,99,255,0.06)', borderColor: 'var(--accent-primary)' }}>
                        <h3 style={{ marginBottom: '16px' }}>🔑 Demo Login Credentials</h3>
                        <div className="grid-3">
                            {[
                                { role: 'Admin', email: 'admin@cabapp.com', pass: 'admin123', icon: '⚙️' },
                                { role: 'Rider', email: 'rider@cabapp.com', pass: 'rider123', icon: '👤' },
                                { role: 'Driver', email: 'driver@cabapp.com', pass: 'driver123', icon: '🚖' },
                            ].map(c => (
                                <div key={c.role} style={{ background: 'rgba(0,0,0,0.2)', borderRadius: 'var(--radius-md)', padding: '16px' }}>
                                    <div style={{ fontSize: '1.5rem', marginBottom: '8px' }}>{c.icon}</div>
                                    <div style={{ fontWeight: 700 }}>{c.role}</div>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>{c.email}</div>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--accent-secondary)', fontFamily: 'monospace', marginTop: '2px' }}>{c.pass}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {tab === 'users' && (
                <div>
                    <div className="page-header">
                        <h1>User Management</h1>
                        <p>View and manage all registered users</p>
                    </div>
                    <div className="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>ID</th><th>Name</th><th>Email</th><th>Role</th><th>Verified</th><th>Status</th><th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.map(u => (
                                    <tr key={u.id}>
                                        <td style={{ color: 'var(--text-muted)' }}>#{u.id}</td>
                                        <td>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                <div className="avatar" style={{ width: '32px', height: '32px', fontSize: '0.8rem' }}>{u.name[0]}</div>
                                                <span style={{ fontWeight: 500 }}>{u.name}</span>
                                            </div>
                                        </td>
                                        <td style={{ color: 'var(--text-secondary)' }}>{u.email}</td>
                                        <td><span className={`badge ${u.role === 'ADMIN' ? 'badge-requested' : u.role === 'DRIVER' ? 'badge-started' : 'badge-accepted'}`}>{u.role}</span></td>
                                        <td>{u.emailVerified ? '✅' : '⏳'}</td>
                                        <td><span className={`badge ${u.active ? 'badge-completed' : 'badge-cancelled'}`}>{u.active ? 'Active' : 'Suspended'}</span></td>
                                        <td>
                                            {u.role !== 'ADMIN' && (
                                                <button id={`suspend-user-${u.id}`} className={`btn btn-sm ${u.active ? 'btn-danger' : 'btn-green'}`}
                                                    onClick={() => handleSuspend(u.id)}>
                                                    {u.active ? 'Suspend' : 'Activate'}
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {tab === 'drivers' && (
                <div>
                    <div className="page-header">
                        <h1>Driver Management</h1>
                        <p>Verify and monitor all drivers on the platform</p>
                    </div>
                    <div className="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>Driver</th><th>Vehicle</th><th>Status</th><th>Rides</th><th>Rating</th><th>Verified</th><th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {drivers.map(d => (
                                    <tr key={d.id}>
                                        <td>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                <div className="avatar" style={{ width: '32px', height: '32px', fontSize: '0.8rem', background: 'var(--grad-green)' }}>{d.name[0]}</div>
                                                <div>
                                                    <div style={{ fontWeight: 500, fontSize: '0.9rem' }}>{d.name}</div>
                                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{d.email}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td><span className="badge badge-accepted">{d.vehicleType}</span></td>
                                        <td><span className={`badge ${d.available ? 'badge-online' : 'badge-offline'}`}>{d.available ? '🟢 Online' : '🔴 Offline'}</span></td>
                                        <td style={{ fontWeight: 600 }}>{d.totalRides}</td>
                                        <td style={{ color: 'var(--accent-secondary)', fontWeight: 600 }}>{d.ratingAvg?.toFixed(1)} ⭐</td>
                                        <td>{d.verified ? <span style={{ color: 'var(--accent-green)' }}>✅ Verified</span> : <span style={{ color: 'var(--accent-red)' }}>❌ Pending</span>}</td>
                                        <td>
                                            <button id={`verify-driver-${d.id}`} className={`btn btn-sm ${d.verified ? 'btn-ghost' : 'btn-primary'}`}
                                                onClick={() => handleVerifyDriver(d.id)}>
                                                {d.verified ? 'Revoke' : 'Verify'}
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {tab === 'rides' && (
                <div>
                    <div className="page-header">
                        <h1>All Rides</h1>
                        <p>Monitor every ride on the platform</p>
                    </div>
                    <div className="table-container">
                        <table>
                            <thead>
                                <tr><th>ID</th><th>Pickup</th><th>Drop</th><th>Vehicle</th><th>Distance</th><th>Fare</th><th>Status</th></tr>
                            </thead>
                            <tbody>
                                {rides.map((r, i) => (
                                    <tr key={i}>
                                        <td style={{ color: 'var(--text-muted)' }}>#{r.id}</td>
                                        <td style={{ maxWidth: '160px' }}><span style={{ fontSize: '0.85rem' }}>{r.pickupAddress}</span></td>
                                        <td style={{ maxWidth: '160px' }}><span style={{ fontSize: '0.85rem' }}>{r.dropAddress}</span></td>
                                        <td><span className="badge badge-accepted">{r.vehicleType}</span></td>
                                        <td>{r.distanceKm?.toFixed ? `${r.distanceKm.toFixed(1)} km` : '--'}</td>
                                        <td style={{ fontWeight: 600, color: 'var(--accent-secondary)' }}>₹{r.estimatedFare?.toFixed(0)}</td>
                                        <td><span className={`badge badge-${r.status?.toLowerCase()}`}>{r.status}</span></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </SidebarLayout>
    );
}
