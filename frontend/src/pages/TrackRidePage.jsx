import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import MapView from '../components/MapView';

// Simulate live driver position moving toward pickup
function useLiveDriverPos(start, end, active) {
    const [pos, setPos] = useState(start);
    const [step, setStep] = useState(0);
    useEffect(() => {
        if (!active) return;
        const id = setInterval(() => {
            setStep(s => {
                const next = Math.min(s + 1, 20);
                const t = next / 20;
                setPos([start[0] + (end[0] - start[0]) * t, start[1] + (end[1] - start[1]) * t]);
                return next;
            });
        }, 800);
        return () => clearInterval(id);
    }, [active]);
    return pos;
}

const STATUS_STEPS = [
    { status: 'REQUESTED', icon: '📋', label: 'Ride Requested', detail: 'Looking for a driver near you...' },
    { status: 'ACCEPTED', icon: '🚖', label: 'Driver Assigned', detail: 'Your driver is on the way!' },
    { status: 'DRIVER_ARRIVED', icon: '📍', label: 'Driver Arrived', detail: 'Your driver is waiting at pickup.' },
    { status: 'STARTED', icon: '🛣️', label: 'Trip in Progress', detail: 'Sit back and enjoy the ride.' },
    { status: 'COMPLETED', icon: '🎯', label: 'Arrived!', detail: 'You have reached your destination.' },
];

export default function TrackRidePage() {
    const { rideId } = useParams();
    const navigate = useNavigate();
    const [statusIdx, setStatusIdx] = useState(0);

    // Simulate ride progression in demo mode
    useEffect(() => {
        const timers = [
            setTimeout(() => setStatusIdx(1), 3000),
            setTimeout(() => setStatusIdx(2), 7000),
            setTimeout(() => setStatusIdx(3), 11000),
            setTimeout(() => setStatusIdx(4), 18000),
        ];
        return () => timers.forEach(clearTimeout);
    }, []);

    const driverPos = useLiveDriverPos([28.6200, 77.2100], [28.6315, 77.2167], statusIdx < 2);
    const currentStatus = STATUS_STEPS[statusIdx];

    return (
        <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', padding: '24px' }}>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
                <button className="btn btn-ghost btn-sm" onClick={() => navigate(-1)}>← Back</button>
                <div>
                    <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.5rem' }}>Live Tracking</h1>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Ride #{rideId || '101'}</p>
                </div>
            </div>

            <div className="grid-cols-2-1" style={{ gap: '24px', alignItems: 'start' }}>
                {/* Map */}
                <div className="map-container" style={{ height: '500px' }}>
                    <MapView
                        center={[28.6240, 77.2130]}
                        markers={[
                            { pos: driverPos, icon: '🚖', label: 'Driver Location' },
                            { pos: [28.6315, 77.2167], icon: '📍', label: 'Pickup: Connaught Place' },
                            { pos: [28.6129, 77.2295], icon: '🎯', label: 'Drop: India Gate' },
                        ]}
                        route={[driverPos, [28.6315, 77.2167], [28.6129, 77.2295]]}
                    />
                </div>

                {/* Status Panel */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {/* Current Status */}
                    <div className="card" style={{
                        borderColor: 'var(--accent-primary)',
                        background: 'linear-gradient(135deg, rgba(108,99,255,0.1) 0%, var(--bg-card) 100%)'
                    }}>
                        <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>{currentStatus.icon}</div>
                        <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.2rem', marginBottom: '6px' }}>
                            {currentStatus.label}
                        </h3>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{currentStatus.detail}</p>
                        {statusIdx < 4 && (
                            <div style={{ marginTop: '16px', display: 'flex', gap: '4px' }}>
                                {[0, 1, 2].map(i => (
                                    <div key={i} style={{
                                        width: '8px', height: '8px', borderRadius: '50%',
                                        background: 'var(--accent-primary)',
                                        animation: `pulse 1.4s ${i * 0.3}s ease-in-out infinite`
                                    }} />
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Timeline */}
                    <div className="card">
                        <h4 style={{ marginBottom: '16px', color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.8px' }}>Ride Progress</h4>
                        <div className="timeline">
                            {STATUS_STEPS.map((s, i) => (
                                <div key={s.status} className="timeline-item">
                                    <div className={`timeline-dot ${i < statusIdx ? 'completed' : i === statusIdx ? 'active' : 'pending'}`}>
                                        {i < statusIdx ? '✓' : s.icon}
                                    </div>
                                    <div style={{ paddingTop: '8px' }}>
                                        <div style={{ fontWeight: 600, fontSize: '0.9rem', color: i <= statusIdx ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                                            {s.label}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Driver Info */}
                    <div className="card">
                        <h4 style={{ marginBottom: '14px', fontSize: '0.85rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Driver Info</h4>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '14px' }}>
                            <div className="avatar avatar-lg" style={{ background: 'var(--grad-green)' }}>A</div>
                            <div>
                                <div style={{ fontWeight: 700, fontSize: '1rem' }}>Amit Kumar</div>
                                <div style={{ color: 'var(--accent-secondary)', fontSize: '0.85rem' }}>4.7 ⭐ · 142 rides</div>
                            </div>
                        </div>
                        {[
                            ['Vehicle', 'Sedan · DL 01 AB 1234'],
                            ['Phone', '+91 93333 33333'],
                            ['ETA', statusIdx === 0 ? 'Searching...' : statusIdx < 2 ? '~5 min' : statusIdx < 3 ? 'Arrived!' : 'In transit'],
                        ].map(([k, v]) => (
                            <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderTop: '1px solid var(--border)', fontSize: '0.85rem' }}>
                                <span style={{ color: 'var(--text-secondary)' }}>{k}</span>
                                <span style={{ fontWeight: 500 }}>{v}</span>
                            </div>
                        ))}
                    </div>

                    {statusIdx === 4 && (
                        <button className="btn btn-primary btn-full" onClick={() => navigate('/rider')}>
                            ⭐ Rate Your Ride
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
