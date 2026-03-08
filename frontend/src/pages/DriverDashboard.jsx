import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
    getDriverProfile, toggleAvailability, getDriverRequests, acceptRide, getDriverHistory, updateRideStatus
} from '../services/api';
import SidebarLayout from '../components/SidebarLayout';
import MapView from '../components/MapView';

export default function DriverDashboard() {
    const { user } = useAuth();
    const [tab, setTab] = useState('requests');
    const [profile, setProfile] = useState(null);
    const [requests, setRequests] = useState([]);
    const [history, setHistory] = useState([]);
    const [activeRide, setActiveRide] = useState(null);
    const [loadingAccept, setLoadingAccept] = useState({});
    const [alert, setAlert] = useState(null);
    const [polling, setPolling] = useState(true);

    const navItems = [
        { id: 'requests', icon: '🔔', label: 'Ride Requests' },
        { id: 'map', icon: '🗺️', label: 'Live Map' },
        { id: 'history', icon: '📋', label: 'Trip History' },
        { id: 'earnings', icon: '💰', label: 'Earnings' },
        { id: 'profile', icon: '👤', label: 'Profile' },
    ];

    useEffect(() => {
        loadProfile();
        if (tab === 'history') loadHistory();
    }, [tab]);

    // Poll for new requests every 5s
    useEffect(() => {
        loadRequests();
        const interval = setInterval(loadRequests, 5000);
        return () => clearInterval(interval);
    }, []);

    const loadProfile = async () => {
        try {
            const res = await getDriverProfile();
            setProfile(res.data);
        } catch {
            // Demo mode: use static data
            setProfile({
                name: user?.name || 'Demo Driver', email: user?.email,
                vehicleType: 'Sedan', vehicleNumber: 'DL 01 AB 1234',
                available: true, ratingAvg: 4.7, totalRides: 142, totalEarnings: 58000
            });
        }
    };

    const loadRequests = async () => {
        try {
            const res = await getDriverRequests();
            setRequests(res.data || []);
        } catch {
            // Demo mode static requests
            setRequests([
                {
                    rideId: 101, pickup: 'Connaught Place, Delhi', drop: 'India Gate, Delhi',
                    fare: 185, distance: 3.2, vehicleType: 'Sedan', riderName: 'Rahul Sharma',
                    createdAt: new Date().toISOString()
                },
                {
                    rideId: 102, pickup: 'Lajpat Nagar, Delhi', drop: 'Nehru Place, Delhi',
                    fare: 95, distance: 2.1, vehicleType: 'Economy', riderName: 'Priya Patel',
                    createdAt: new Date().toISOString()
                }
            ]);
        }
    };

    const loadHistory = async () => {
        try {
            const res = await getDriverHistory();
            setHistory(res.data || []);
        } catch { }
    };

    const handleAccept = async (rideId) => {
        setLoadingAccept(p => ({ ...p, [rideId]: true }));
        setAlert(null);
        try {
            const res = await acceptRide(rideId);
            setActiveRide({ ...res.data, rideId });
            setRequests(prev => prev.filter(r => r.rideId !== rideId));
            setAlert({ type: 'success', msg: `✅ Ride #${rideId} accepted! Navigate to pickup: ${res.data.pickup || 'Connaught Place, Delhi'}` });
            setTab('map');
        } catch (err) {
            // Demo mode
            const req = requests.find(r => r.rideId === rideId);
            setActiveRide({ rideId, pickup: req?.pickup, drop: req?.drop, fare: req?.fare, status: 'ACCEPTED' });
            setRequests(prev => prev.filter(r => r.rideId !== rideId));
            setAlert({ type: 'success', msg: `✅ Ride #${rideId} accepted! (Demo mode)` });
            setTab('map');
        } finally {
            setLoadingAccept(p => ({ ...p, [rideId]: false }));
        }
    };

    const handleReject = (rideId) => {
        setRequests(prev => prev.filter(r => r.rideId !== rideId));
        setAlert({ type: 'info', msg: `Ride #${rideId} declined.` });
    };

    const handleCompleteRide = async () => {
        if (!activeRide) return;
        try {
            await updateRideStatus(activeRide.rideId, 'COMPLETED');
        } catch { }
        setAlert({ type: 'success', msg: `🎉 Ride #${activeRide.rideId} completed! Earnings updated.` });
        if (profile) setProfile(p => ({ ...p, totalRides: p.totalRides + 1, totalEarnings: p.totalEarnings + (activeRide.fare || 150) * 0.8 }));
        setActiveRide(null);
        loadRequests();
    };

    const handleToggleAvail = async () => {
        try {
            await toggleAvailability(!profile?.available);
            setProfile(p => ({ ...p, available: !p.available }));
        } catch {
            setProfile(p => ({ ...p, available: !p?.available }));
        }
    };

    return (
        <SidebarLayout navItems={navItems} activeTab={tab} setTab={setTab} role="DRIVER" userName={user?.name}>
            {/* Status Bar */}
            <div style={{
                background: profile?.available ? 'rgba(16,185,129,0.1)' : 'rgba(100,116,139,0.1)',
                border: `1px solid ${profile?.available ? 'rgba(16,185,129,0.3)' : 'rgba(100,116,139,0.2)'}`,
                borderRadius: 'var(--radius-md)', padding: '12px 20px',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                marginBottom: '24px'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span className="pulse-dot" style={{ background: profile?.available ? 'var(--accent-green)' : '#64748B' }}></span>
                    <span style={{ fontWeight: 600 }}>
                        {profile?.available ? 'You are ONLINE — accepting rides' : 'You are OFFLINE'}
                    </span>
                </div>
                <button className={`btn btn-sm ${profile?.available ? 'btn-danger' : 'btn-green'}`}
                    onClick={handleToggleAvail}>
                    {profile?.available ? '🔴 Go Offline' : '🟢 Go Online'}
                </button>
            </div>

            {alert && (
                <div className={`alert alert-${alert.type === 'success' ? 'success' : alert.type === 'error' ? 'error' : 'info'}`}>
                    {alert.msg}
                </div>
            )}

            {tab === 'requests' && (
                <div>
                    <div className="page-header">
                        <h1>Ride Requests</h1>
                        <p>{requests.length} active requests near you</p>
                    </div>

                    {activeRide && (
                        <div className="card" style={{ marginBottom: '24px', borderColor: 'var(--accent-green)' }}>
                            <h3 style={{ marginBottom: '16px', color: 'var(--accent-green)' }}>🚖 Active Ride #{activeRide.rideId}</h3>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
                                <div>
                                    <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>PICKUP</span>
                                    <p style={{ fontWeight: 600 }}>{activeRide.pickup}</p>
                                </div>
                                <div>
                                    <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>DROP</span>
                                    <p style={{ fontWeight: 600 }}>{activeRide.drop}</p>
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: '10px' }}>
                                <button className="btn btn-green btn-full" onClick={handleCompleteRide}>
                                    ✅ Complete Ride
                                </button>
                            </div>
                        </div>
                    )}

                    {requests.length === 0 && !activeRide && (
                        <div className="card" style={{ textAlign: 'center', padding: '48px' }}>
                            <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🔍</div>
                            <h3>Searching for rides...</h3>
                            <p style={{ color: 'var(--text-secondary)', marginTop: '8px' }}>
                                Go online and we'll notify you when riders request a cab
                            </p>
                            <div style={{ marginTop: '16px', display: 'flex', justifyContent: 'center', gap: '4px' }}>
                                {[0, 1, 2].map(i => (
                                    <div key={i} style={{
                                        width: '8px', height: '8px', borderRadius: '50%', background: 'var(--accent-primary)',
                                        animation: `pulse 1.5s ${i * 0.3}s ease-in-out infinite`
                                    }} />
                                ))}
                            </div>
                        </div>
                    )}

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                        {requests.map(req => (
                            <div key={req.rideId} className="ride-request-card">
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                                    <div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                                            <span style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--accent-primary)' }}>
                                                Ride #{req.rideId}
                                            </span>
                                            <span className={`badge badge-${req.vehicleType?.toLowerCase() === 'economy' ? 'completed' : 'accepted'}`}>
                                                {req.vehicleType}
                                            </span>
                                        </div>
                                        <div style={{ fontWeight: 600, marginBottom: '4px' }}>👤 {req.riderName}</div>
                                        <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                            📍 {req.pickup} → 🎯 {req.drop}
                                        </div>
                                        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                                            📏 {req.distance?.toFixed(1)} km away
                                        </div>
                                    </div>
                                    <div style={{ textAlign: 'right' }}>
                                        <div style={{ fontFamily: 'var(--font-heading)', fontSize: '1.5rem', fontWeight: 800, color: 'var(--accent-secondary)' }}>
                                            ₹{req.fare?.toFixed(0)}
                                        </div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>estimated fare</div>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', gap: '10px' }}>
                                    <button id={`accept-ride-${req.rideId}`} className="btn btn-green btn-full"
                                        onClick={() => handleAccept(req.rideId)} disabled={loadingAccept[req.rideId] || !!activeRide}>
                                        {loadingAccept[req.rideId] ? <span className="spinner" /> : '✅ Accept Ride'}
                                    </button>
                                    <button id={`reject-ride-${req.rideId}`} className="btn btn-danger"
                                        onClick={() => handleReject(req.rideId)} style={{ minWidth: '100px' }}>
                                        ❌ Decline
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {tab === 'map' && (
                <div>
                    <div className="page-header">
                        <h1>Live Map</h1>
                        <p>Your current location and active ride route</p>
                    </div>
                    <div className="map-container" style={{ height: '480px' }}>
                        <MapView
                            center={[28.6139, 77.2090]}
                            markers={[
                                { pos: [28.6139, 77.2090], icon: '🚖', label: 'Your Location' },
                                ...(activeRide ? [
                                    { pos: [28.6315, 77.2167], icon: '📍', label: activeRide.pickup },
                                    { pos: [28.6129, 77.2295], icon: '🎯', label: activeRide.drop },
                                ] : [])
                            ]}
                            route={activeRide ? [[28.6139, 77.2090], [28.6315, 77.2167], [28.6129, 77.2295]] : []}
                        />
                    </div>
                    <p style={{ textAlign: 'center', marginTop: '8px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        🗺️ OpenStreetMap — 100% free · No API key needed
                    </p>
                </div>
            )}

            {tab === 'earnings' && (
                <div>
                    <div className="page-header"><h1>Earnings</h1></div>
                    <div className="grid-3" style={{ marginBottom: '24px' }}>
                        {[
                            { label: 'Total Earnings', value: `₹${profile?.totalEarnings?.toFixed(0) || 0}`, icon: '💰', cls: 'amber' },
                            { label: 'Total Rides', value: profile?.totalRides || 0, icon: '🚖', cls: '' },
                            { label: 'Rating', value: `${profile?.ratingAvg?.toFixed(1) || '0.0'} ⭐`, icon: '⭐', cls: 'green' },
                        ].map(s => (
                            <div key={s.label} className={`stat-card ${s.cls}`}>
                                <div className={`stat-icon ${s.cls || 'indigo'}`}>{s.icon}</div>
                                <div>
                                    <div className="stat-value">{s.value}</div>
                                    <div className="stat-label">{s.label}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="card">
                        <h3 style={{ marginBottom: '16px' }}>Weekly Earnings Breakdown</h3>
                        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, i) => {
                            const amt = [820, 1200, 950, 1450, 2100, 2800, 1600][i];
                            const pct = (amt / 2800 * 100).toFixed(0);
                            return (
                                <div key={day} style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                                    <span style={{ width: '32px', color: 'var(--text-secondary)', fontSize: '0.8rem' }}>{day}</span>
                                    <div style={{ flex: 1, height: '8px', background: 'rgba(255,255,255,0.06)', borderRadius: '4px', overflow: 'hidden' }}>
                                        <div style={{ width: `${pct}%`, height: '100%', background: 'var(--grad-amber)', borderRadius: '4px', transition: 'width 1s ease' }} />
                                    </div>
                                    <span style={{ width: '56px', textAlign: 'right', fontSize: '0.85rem', fontWeight: 600 }}>₹{amt}</span>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {tab === 'history' && (
                <div>
                    <div className="page-header"><h1>Trip History</h1></div>
                    {history.length === 0 ? (
                        <div className="card" style={{ textAlign: 'center', padding: '48px' }}>
                            <div style={{ fontSize: '3rem' }}>📋</div>
                            <h3 style={{ marginTop: '16px' }}>No completed trips yet</h3>
                            <p style={{ color: 'var(--text-secondary)', marginTop: '8px' }}>Accept rides to see them here</p>
                        </div>
                    ) : history.map((ride, i) => (
                        <div key={i} className="ride-request-card" style={{ marginBottom: '12px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <div>
                                    <div style={{ fontWeight: 700 }}>📍 {ride.pickupAddress} → 🎯 {ride.dropAddress}</div>
                                    <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                                        {ride.vehicleType} · ₹{ride.estimatedFare?.toFixed(0)} · {ride.distanceKm?.toFixed(1)} km
                                    </div>
                                </div>
                                <span className={`badge badge-${ride.status?.toLowerCase()}`}>{ride.status}</span>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {tab === 'profile' && (
                <div>
                    <div className="page-header"><h1>Driver Profile</h1></div>
                    <div className="card" style={{ maxWidth: '480px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '24px' }}>
                            <div className="avatar avatar-lg" style={{ background: 'var(--grad-green)' }}>{profile?.name?.[0] || '?'}</div>
                            <div>
                                <h3>{profile?.name}</h3>
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{profile?.email}</p>
                                <span className={`badge ${profile?.available ? 'badge-online' : 'badge-offline'}`}>
                                    {profile?.available ? '🟢 Online' : '🔴 Offline'}
                                </span>
                            </div>
                        </div>
                        {[
                            ['Vehicle Type', profile?.vehicleType], ['Vehicle No.', profile?.vehicleNumber],
                            ['Total Rides', profile?.totalRides], ['Rating', `${profile?.ratingAvg?.toFixed(1)} ⭐`],
                            ['Total Earnings', `₹${profile?.totalEarnings?.toFixed(0)}`]
                        ].map(([k, v]) => (
                            <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderTop: '1px solid var(--border)' }}>
                                <span style={{ color: 'var(--text-secondary)' }}>{k}</span>
                                <span style={{ fontWeight: 600 }}>{v}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </SidebarLayout>
    );
}
