import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminAPI } from '../../utils/api';

const STATUSES = ['', 'pending', 'accepted', 'on_the_way', 'in_progress', 'completed', 'cancelled'];

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetch = () => {
    setLoading(true);
    adminAPI.getBookings(status ? { status } : {})
      .then(r => setBookings(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetch(); }, [status]);

  const filtered = bookings.filter(b => {
    if (!search) return true;
    const q = search.toLowerCase();
    return b.customer?.name?.toLowerCase().includes(q) ||
           b.worker?.name?.toLowerCase().includes(q) ||
           b.service?.name?.toLowerCase().includes(q);
  });

  const counts = STATUSES.slice(1).reduce((acc, s) => {
    acc[s] = bookings.filter(b => b.status === s).length;
    return acc;
  }, {});

  return (
    <div>
      <div className="page-header">
        <h1>All Bookings</h1>
        <p>Live view of every booking across the platform</p>
      </div>

      {/* Status summary cards */}
      <div className="grid-4" style={{ marginBottom: '1.5rem' }}>
        <div className="stat-card">
          <div className="stat-label">Total</div>
          <div className="stat-value">{bookings.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Active</div>
          <div className="stat-value" style={{ color: 'var(--info)' }}>
            {(counts.pending || 0) + (counts.accepted || 0) + (counts.on_the_way || 0) + (counts.in_progress || 0)}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Completed</div>
          <div className="stat-value" style={{ color: 'var(--success)' }}>{counts.completed || 0}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Cancelled</div>
          <div className="stat-value" style={{ color: 'var(--danger)' }}>{counts.cancelled || 0}</div>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.25rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <input className="form-input" placeholder="Search customer, worker, or service…" value={search} onChange={e => setSearch(e.target.value)} style={{ maxWidth: 280 }} />
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {STATUSES.map(s => (
            <button key={s || 'all'} className={`cat-pill ${status === s ? 'active' : ''}`} onClick={() => setStatus(s)}>
              {s ? s.replace('_', ' ') : 'All'}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="loading-center"><div className="spinner"></div></div>
      ) : filtered.length === 0 ? (
        <div className="card"><div className="empty-state"><div className="empty-icon">📋</div><p>No bookings found</p></div></div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Service</th>
                <th>Customer</th>
                <th>Worker</th>
                <th>Address</th>
                <th>Price</th>
                <th>Status</th>
                <th>Date</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(b => (
                <tr key={b._id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: 18 }}>{b.service?.icon}</span>
                      <div>
                        <div style={{ fontWeight: 600 }}>{b.service?.name}</div>
                        <div style={{ fontSize: 11, color: 'var(--gray-500)' }}>{b.service?.category}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div style={{ fontWeight: 500 }}>{b.customer?.name || '—'}</div>
                    <div style={{ fontSize: 11, color: 'var(--gray-500)' }}>{b.customer?.phone || '—'}</div>
                  </td>
                  <td>
                    {b.worker ? (
                      <>
                        <div style={{ fontWeight: 500 }}>{b.worker.name}</div>
                        <div style={{ fontSize: 11, color: 'var(--gray-500)' }}>{b.worker.phone}</div>
                      </>
                    ) : <span style={{ color: 'var(--gray-400)', fontSize: 12 }}>Unassigned</span>}
                  </td>
                  <td style={{ fontSize: 12, color: 'var(--gray-600)', maxWidth: 160 }}>{b.address}</td>
                  <td style={{ fontWeight: 700 }}>{b.price ? `₹${b.price}` : '—'}</td>
                  <td><span className={`badge badge-${b.status}`}>{b.status.replace('_', ' ')}</span></td>
                  <td style={{ fontSize: 12, color: 'var(--gray-500)', whiteSpace: 'nowrap' }}>
                    {new Date(b.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                  </td>
                  <td>
                    <Link to={`/bookings/${b._id}`} className="btn btn-ghost btn-sm">View</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
