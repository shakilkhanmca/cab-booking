import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function RatePage({ rideId, driverName, onClose, onSubmit }) {
    const [stars, setStars] = useState(0);
    const [hovered, setHovered] = useState(0);
    const [comment, setComment] = useState('');
    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = async () => {
        if (stars === 0) return;
        // Try API, fallback to demo
        try {
            await fetch('/api/ratings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('cabtoken')}` },
                body: JSON.stringify({ rideId, stars, comment }),
            });
        } catch { }
        setSubmitted(true);
        setTimeout(() => { onSubmit?.(); onClose?.(); }, 2000);
    };

    if (submitted) return (
        <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
            <div style={{ fontSize: '3rem' }}>🎉</div>
            <h3 style={{ marginTop: '16px' }}>Thanks for your rating!</h3>
            <p style={{ color: 'var(--text-secondary)', marginTop: '8px' }}>Your feedback helps us improve.</p>
        </div>
    );

    return (
        <div className="card">
            <h3 style={{ marginBottom: '8px', fontFamily: 'var(--font-heading)' }}>⭐ Rate Your Ride</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '24px' }}>
                How was your experience with {driverName || 'your driver'}?
            </p>

            {/* Stars */}
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginBottom: '24px' }}>
                {[1, 2, 3, 4, 5].map(n => (
                    <button key={n}
                        style={{
                            fontSize: '2.5rem', background: 'none', border: 'none', cursor: 'pointer',
                            transform: (hovered || stars) >= n ? 'scale(1.2)' : 'scale(1)',
                            filter: (hovered || stars) >= n ? 'brightness(1)' : 'brightness(0.4)',
                            transition: 'all 0.15s ease'
                        }}
                        onMouseEnter={() => setHovered(n)}
                        onMouseLeave={() => setHovered(0)}
                        onClick={() => setStars(n)}>
                        ⭐
                    </button>
                ))}
            </div>

            {stars > 0 && (
                <div style={{ textAlign: 'center', marginBottom: '16px', color: 'var(--accent-secondary)', fontWeight: 700 }}>
                    {['', '😞 Poor', '😐 Fair', '🙂 Good', '😊 Great', '🤩 Excellent!'][stars]}
                </div>
            )}

            <div className="form-group">
                <label className="form-label">Leave a comment (optional)</label>
                <textarea className="form-input" rows={3}
                    placeholder="Tell us about your experience..."
                    value={comment} onChange={e => setComment(e.target.value)}
                    style={{ resize: 'vertical' }} />
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
                <button className="btn btn-ghost" onClick={onClose} style={{ flex: 1 }}>Skip</button>
                <button className="btn btn-amber" onClick={handleSubmit} disabled={stars === 0} style={{ flex: 2 }}>
                    Submit Rating
                </button>
            </div>
        </div>
    );
}
