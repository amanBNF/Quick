import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { bookingsAPI } from '../../utils/api';

const FILTERS = [
  { key: '', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'accepted', label: 'Accepted' },
  { key: 'in_progress', label: 'In Progress' },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled', label: 'Cancelled' },
];

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    setLoading(true);
    bookingsAPI.getMy(filter ? { status: filter } : {})
      .then(r => setBookings(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [filter]);

  return (
    <div>
      <div className="page-header">
        <h1>My Bookings</h1>
        <p>Track and manage all your service bookings</p>
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
        {FILTERS.map(f => (
          <button key={f.key} className={`cat-pill ${filter === f.key ? 'active' : ''}`} onClick={() => setFilter(f.key)}>{f.label}</button>
        ))}
      </div>

      {loading ? (
        <div className="loading-center"><div className="spinner"></div></div>
      ) : bookings.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-icon">📋</div>
            <h3>No bookings found</h3>
            <p>Your bookings will show up here</p>
            <Link to="/services" className="btn btn-primary" style={{ marginTop: '1rem' }}>Browse Services</Link>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {bookings.map(b => (
            <Link key={b._id} to={`/bookings/${b._id}`} style={{ textDecoration: 'none' }}>
              <div className="card card-hover" style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap' }}>
                <div style={{ fontSize: '2rem' }}>{b.service?.icon || '🔧'}</div>
                <div style={{ flex: 1, minWidth: 180 }}>
                  <div style={{ fontWeight: 700 }}>{b.service?.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--gray-500)', marginTop: 2 }}>{b.address}</div>
                  {b.worker && <div style={{ fontSize: 12, color: 'var(--gray-600)', marginTop: 2 }}>👷 {b.worker.name}</div>}
                </div>
                <div style={{ fontSize: 12, color: 'var(--gray-400)' }}>{new Date(b.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}</div>
                {b.price > 0 && <div style={{ fontWeight: 700, color: 'var(--primary)' }}>₹{b.price}</div>}
                <span className={`badge badge-${b.status}`}>{b.status.replace('_',' ')}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
