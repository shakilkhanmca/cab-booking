import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { bookRide, getFareEstimate, getMyRides, processPayment } from '../services/api';
import SidebarLayout from '../components/SidebarLayout';
import MapView from '../components/MapView';

const VEHICLE_TYPES = [
    { type: 'Economy', emoji: '🚗', desc: 'Budget ride', fareKey: 'economyFare' },
    { type: 'Sedan', emoji: '🚖', desc: 'Comfortable', fareKey: 'sedanFare' },
    { type: 'SUV', emoji: '🚙', desc: 'Spacious', fareKey: 'suvFare' },
    { type: 'Auto', emoji: '🛺', desc: 'Quick & cheap', fareKey: 'autoFare' },
];

// Demo coordinates (India)
const DEFAULT_CENTER = [28.6139, 77.2090];

export default function RiderDashboard() {
    const { user } = useAuth();
    const [tab, setTab] = useState('book');
    const [pickupAddr, setPickupAddr] = useState('Connaught Place, New Delhi');
    const [dropAddr, setDropAddr] = useState('India Gate, New Delhi');
    const [pickupCoords, setPickupCoords] = useState([28.6315, 77.2167]);
    const [dropCoords, setDropCoords] = useState([28.6129, 77.2295]);
    const [vehicleType, setVehicleType] = useState('Sedan');
    const [fares, setFares] = useState(null);
    const [booking, setBooking] = useState(null);
    const [rides, setRides] = useState([]);
    const [loading, setLoading] = useState(false);
    const [alert, setAlert] = useState(null);
    const [paymentModal, setPaymentModal] = useState(null);
    const [paymentLoading, setPaymentLoading] = useState(false);
    const [rideStatus, setRideStatus] = useState(null);

    useEffect(() => { if (tab === 'history') loadRides(); }, [tab]);

    const loadRides = async () => {
        try {
            const res = await getMyRides();
            setRides(res.data);
        } catch { }
    };

    const estimateFare = async () => {
        try {
            const res = await getFareEstimate({
                pickupLat: pickupCoords[0], pickupLng: pickupCoords[1],
                dropLat: dropCoords[0], dropLng: dropCoords[1], vehicleType
            });
            setFares(res.data);
        } catch {
            // calculate client-side as fallback
            const R = 6371;
            const dLat = ((dropCoords[0] - pickupCoords[0]) * Math.PI) / 180;
            const dLon = ((dropCoords[1] - pickupCoords[1]) * Math.PI) / 180;
            const a = Math.sin(dLat / 2) ** 2 + Math.cos(pickupCoords[0] * Math.PI / 180) * Math.cos(dropCoords[0] * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
            const dist = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
            setFares({
                distanceKm: dist.toFixed(2),
                economyFare: (50 + dist * 12).toFixed(2),
                sedanFare: (50 + dist * 15).toFixed(2),
                suvFare: (50 + dist * 20).toFixed(2),
                autoFare: (50 + dist * 8).toFixed(2),
            });
        }
    };

    const handleBookRide = async () => {
        setLoading(true); setAlert(null);
        try {
            const res = await bookRide({
                pickupAddress: pickupAddr, dropAddress: dropAddr,
                pickupLat: pickupCoords[0], pickupLng: pickupCoords[1],
                dropLat: dropCoords[0], dropLng: dropCoords[1],
                vehicleType
            });
            setBooking(res.data);
            setRideStatus('REQUESTED');
            setAlert({ type: 'success', msg: `🚖 Ride booked! #${res.data.rideId} — Searching for driver...` });

            // Simulate driver accepting after 3 seconds (demo)
            setTimeout(() => {
                setRideStatus('ACCEPTED');
                setAlert({ type: 'info', msg: '🎉 Driver Amit Kumar accepted your ride! ETA: 5 min' });
            }, 3000);
        } catch (err) {
            setAlert({ type: 'error', msg: err.response?.data?.error || 'Booking failed. Try again.' });
        } finally { setLoading(false); }
    };

    const handlePayment = async (method) => {
        setPaymentLoading(true);
        try {
            const res = await processPayment(paymentModal.rideId, method);
            setAlert({ type: 'success', msg: `✅ Payment of ₹${res.data.amount} successful! TX: ${res.data.transactionId}` });
            setPaymentModal(null);
            loadRides();
        } catch (err) {
            // Demo mode: simulate success
            setAlert({ type: 'success', msg: `✅ Demo payment processed! Transaction: DEMO_${Math.random().toString(36).substr(2, 8).toUpperCase()}` });
            setPaymentModal(null);
        } finally { setPaymentLoading(false); }
    };

    const navItems = [
        { id: 'book', icon: '🗺️', label: 'Book a Ride' },
        { id: 'history', icon: '📋', label: 'My Rides' },
        { id: 'profile', icon: '👤', label: 'Profile' },
    ];

    return (
        <SidebarLayout navItems={navItems} activeTab={tab} setTab={setTab} role="RIDER" userName={user?.name}>
            {tab === 'book' && (
                <div>
                    <div className="page-header">
                        <h1>Book a Ride</h1>
                        <p>Enter your pickup and destination to get started</p>
                    </div>

                    {alert && (
                        <div className={`alert alert-${alert.type === 'success' ? 'success' : alert.type === 'error' ? 'error' : 'info'}`}>
                            {alert.msg}
                        </div>
                    )}

                    {/* Live Ride Status */}
                    {booking && rideStatus && (
                        <div className="card" style={{ marginBottom: '24px', borderColor: rideStatus === 'ACCEPTED' ? 'var(--accent-green)' : 'var(--accent-primary)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                                <h3>Live Ride Status</h3>
                                <span className={`badge badge-${rideStatus.toLowerCase()}`}>{rideStatus}</span>
                            </div>
                            <div className="timeline">
                                {[
                                    { step: 'REQUESTED', icon: '📍', label: 'Ride Requested', done: true },
                                    { step: 'ACCEPTED', icon: '🚖', label: 'Driver Assigned', done: ['ACCEPTED', 'STARTED', 'COMPLETED'].includes(rideStatus) },
                                    { step: 'STARTED', icon: '🛣️', label: 'Trip in Progress', done: ['STARTED', 'COMPLETED'].includes(rideStatus) },
                                    { step: 'COMPLETED', icon: '🎯', label: 'Arrived at Destination', done: rideStatus === 'COMPLETED' },
                                ].map(s => (
                                    <div key={s.step} className="timeline-item">
                                        <div className={`timeline-dot ${s.done ? 'completed' : s.step === rideStatus ? 'active' : 'pending'}`}>{s.icon}</div>
                                        <div style={{ paddingTop: '8px' }}>
                                            <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{s.label}</div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            {rideStatus === 'ACCEPTED' && (
                                <div style={{ marginTop: '12px', display: 'flex', gap: '10px' }}>
                                    <button className="btn btn-green btn-sm" onClick={() => setPaymentModal({ rideId: booking.rideId, amount: booking.estimatedFare })}>
                                        💳 Pay ₹{booking.estimatedFare?.toFixed(0)}
                                    </button>
                                </div>
                            )}
                        </div>
                    )}

                    <div className="grid-cols-2-1" style={{ gap: '24px' }}>
                        {/* Map */}
                        <div>
                            <div className="map-container" style={{ height: '360px' }}>
                                <MapView
                                    center={DEFAULT_CENTER}
                                    markers={[
                                        { pos: pickupCoords, icon: '📍', label: pickupAddr },
                                        { pos: dropCoords, icon: '🎯', label: dropAddr },
                                    ]}
                                    route={[pickupCoords, dropCoords]}
                                    onMapClick={(coords) => setDropCoords(coords)}
                                />
                            </div>
                            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '8px', textAlign: 'center' }}>
                                🗺️ Powered by OpenStreetMap (free) · Click map to set destination
                            </p>
                        </div>

                        {/* Booking Form */}
                        <div>
                            <div className="card">
                                <h3 style={{ marginBottom: '20px', fontFamily: 'var(--font-heading)', fontSize: '1.1rem' }}>
                                    📍 Trip Details
                                </h3>
                                <div className="form-group">
                                    <label className="form-label">Pickup Location</label>
                                    <input className="form-input" placeholder="Enter pickup address"
                                        value={pickupAddr} onChange={e => setPickupAddr(e.target.value)} />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Drop Location</label>
                                    <input className="form-input" placeholder="Enter destination"
                                        value={dropAddr} onChange={e => setDropAddr(e.target.value)} />
                                </div>

                                <label className="form-label" style={{ marginBottom: '12px', display: 'block' }}>Vehicle Type</label>
                                <div className="vehicle-grid">
                                    {VEHICLE_TYPES.map(v => (
                                        <div key={v.type} className={`vehicle-card ${vehicleType === v.type ? 'selected' : ''}`}
                                            onClick={() => { setVehicleType(v.type); estimateFare(); }}>
                                            <span className="vehicle-emoji">{v.emoji}</span>
                                            <div className="vehicle-type">{v.type}</div>
                                            <div className="vehicle-fare">{fares ? `₹${fares[v.fareKey]}` : v.desc}</div>
                                        </div>
                                    ))}
                                </div>

                                {fares && (
                                    <div style={{ background: 'rgba(108,99,255,0.08)', borderRadius: 'var(--radius-md)', padding: '12px', marginBottom: '16px' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                                            <span style={{ color: 'var(--text-secondary)' }}>📏 Distance</span>
                                            <span style={{ fontWeight: 700 }}>{fares.distanceKm} km</span>
                                        </div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginTop: '6px' }}>
                                            <span style={{ color: 'var(--text-secondary)' }}>💰 Estimated Fare</span>
                                            <span style={{ fontWeight: 700, color: 'var(--accent-secondary)' }}>
                                                ₹{VEHICLE_TYPES.find(v => v.type === vehicleType) ? fares[VEHICLE_TYPES.find(v => v.type === vehicleType).fareKey] : '--'}
                                            </span>
                                        </div>
                                    </div>
                                )}

                                <div style={{ display: 'flex', gap: '10px' }}>
                                    <button id="estimate-fare-btn" className="btn btn-ghost btn-full" onClick={estimateFare}>
                                        💰 Estimate Fare
                                    </button>
                                    <button id="book-ride-btn" className="btn btn-amber btn-full" onClick={handleBookRide} disabled={loading}>
                                        {loading ? <><span className="spinner" /> Booking...</> : '🚀 Book Now'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {tab === 'history' && (
                <div>
                    <div className="page-header">
                        <h1>My Rides</h1>
                        <p>Your complete ride history</p>
                    </div>
                    {rides.length === 0 ? (
                        <div className="card" style={{ textAlign: 'center', padding: '48px' }}>
                            <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🚖</div>
                            <h3>No rides yet</h3>
                            <p style={{ color: 'var(--text-secondary)', marginTop: '8px' }}>Book your first ride to see it here</p>
                            <button className="btn btn-primary" style={{ marginTop: '16px' }} onClick={() => setTab('book')}>
                                Book a Ride →
                            </button>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                            {rides.map((ride, idx) => (
                                <div key={idx} className="ride-request-card">
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                        <div>
                                            <div style={{ fontWeight: 700, marginBottom: '6px' }}>
                                                📍 {ride.pickupAddress} → 🎯 {ride.dropAddress}
                                            </div>
                                            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                                {ride.vehicleType} · {ride.distanceKm?.toFixed(1)} km · ₹{ride.estimatedFare?.toFixed(0)}
                                            </div>
                                        </div>
                                        <div style={{ textAlign: 'right' }}>
                                            <span className={`badge badge-${ride.status?.toLowerCase()}`}>{ride.status}</span>
                                            {ride.status === 'COMPLETED' && (
                                                <button className="btn btn-primary btn-sm" style={{ marginTop: '8px', display: 'block' }}
                                                    onClick={() => setPaymentModal({ rideId: ride.id, amount: ride.estimatedFare })}>
                                                    💳 Pay Now
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {tab === 'profile' && (
                <div>
                    <div className="page-header"><h1>My Profile</h1></div>
                    <div className="card" style={{ maxWidth: '480px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '24px' }}>
                            <div className="avatar avatar-lg">{user?.name?.[0]}</div>
                            <div>
                                <h3>{user?.name}</h3>
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{user?.email}</p>
                                <span className="badge badge-accepted" style={{ marginTop: '6px' }}>
                                    {user?.emailVerified ? '✅ Verified' : '⏳ Pending Verification'}
                                </span>
                            </div>
                        </div>
                        {[
                            ['Email', user?.email], ['Phone', user?.phone || 'Not set'], ['Role', user?.role],
                        ].map(([k, v]) => (
                            <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderTop: '1px solid var(--border)' }}>
                                <span style={{ color: 'var(--text-secondary)' }}>{k}</span>
                                <span style={{ fontWeight: 500 }}>{v}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Payment Modal */}
            {paymentModal && (
                <div style={{
                    position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex',
                    alignItems: 'center', justifyContent: 'center', zIndex: 200, backdropFilter: 'blur(8px)'
                }}>
                    <div className="card" style={{ width: '100%', maxWidth: '440px', position: 'relative' }}>
                        <button onClick={() => setPaymentModal(null)} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: '1.2rem', cursor: 'pointer' }}>✕</button>
                        <h3 style={{ marginBottom: '24px', fontFamily: 'var(--font-heading)' }}>💳 Complete Payment</h3>

                        {/* Demo Card */}
                        <div className="payment-demo-card" style={{ marginBottom: '24px' }}>
                            <div className="card-chip"></div>
                            <div className="card-number">4242  4242  4242  4242</div>
                            <div className="card-row">
                                <div>
                                    <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase' }}>Card Holder</div>
                                    <div style={{ fontWeight: 600 }}>{user?.name?.toUpperCase()}</div>
                                </div>
                                <div>
                                    <div style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase' }}>Expires</div>
                                    <div style={{ fontWeight: 600 }}>12/28</div>
                                </div>
                                <div style={{ fontSize: '1.5rem' }}>💳</div>
                            </div>
                        </div>

                        <div style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 'var(--radius-md)', padding: '12px 16px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between' }}>
                            <span>Amount to Pay</span>
                            <strong style={{ color: 'var(--accent-green)', fontSize: '1.1rem' }}>₹{paymentModal.amount?.toFixed(0)}</strong>
                        </div>

                        <div style={{ display: 'flex', gap: '10px' }}>
                            {['DEMO_CARD', 'CASH', 'WALLET'].map(m => (
                                <button key={m} id={`pay-${m.toLowerCase()}`} className="btn btn-green btn-full"
                                    onClick={() => handlePayment(m)} disabled={paymentLoading}>
                                    {paymentLoading ? <span className="spinner" /> : m === 'DEMO_CARD' ? '💳 Card' : m === 'CASH' ? '💵 Cash' : '👛 Wallet'}
                                </button>
                            ))}
                        </div>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: '12px' }}>
                            🛡️ Demo mode — no real charges are made
                        </p>
                    </div>
                </div>
            )}
        </SidebarLayout>
    );
}
