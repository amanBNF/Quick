import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { bookingsAPI } from '../../utils/api';

const FILTERS = [
  { key: '', label: 'All' },
  { key: 'accepted', label: 'Accepted' },
  { key: 'on_the_way', label: 'On the Way' },
  { key: 'in_progress', label: 'In Progress' },
  { key: 'completed', label: 'Completed' },
];

export default function WorkerBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    setLoading(true);
    bookingsAPI.getMy(filter ? { status: filter } : {})
      .then(r => setBookings(r.data))
      .finally(() => setLoading(false));
  }, [filter]);

  return (
    <div>
      <div className="page-header">
        <h1>My Jobs</h1>
        <p>All jobs you've accepted, in progress or completed</p>
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
        {FILTERS.map(f => (
          <button key={f.key} className={`cat-pill ${filter === f.key ? 'active' : ''}`} onClick={() => setFilter(f.key)}>{f.label}</button>
        ))}
      </div>

      {loading ? (
        <div className="loading-center"><div className="spinner"></div></div>
      ) : bookings.length === 0 ? (
        <div className="card"><div className="empty-state"><div className="empty-icon">📋</div><p>No jobs found in this filter</p></div></div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {bookings.map(b => (
            <Link key={b._id} to={`/bookings/${b._id}`} style={{ textDecoration: 'none' }}>
              <div className="card card-hover" style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap' }}>
                <div style={{ fontSize: '2rem' }}>{b.service?.icon}</div>
                <div style={{ flex: 1, minWidth: 180 }}>
                  <div style={{ fontWeight: 700 }}>{b.service?.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--gray-500)', marginTop: 2 }}>{b.address}</div>
                  <div style={{ fontSize: 12, color: 'var(--gray-600)', marginTop: 2 }}>👤 {b.customer?.name}</div>
                </div>
                <div style={{ fontSize: 12, color: 'var(--gray-400)' }}>{new Date(b.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}</div>
                {b.price > 0 && <div style={{ fontWeight: 700, color: 'var(--success)' }}>₹{b.price}</div>}
                <span className={`badge badge-${b.status}`}>{b.status.replace('_',' ')}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
